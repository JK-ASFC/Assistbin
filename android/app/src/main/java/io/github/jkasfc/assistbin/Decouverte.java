package io.github.jkasfc.assistbin;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.LinkAddress;
import android.net.LinkProperties;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.RouteInfo;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.io.IOException;
import java.net.ConnectException;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.SocketTimeoutException;
import java.nio.charset.StandardCharsets;
import java.io.ByteArrayOutputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentSkipListMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

/** Découverte du réseau local, lancée par la page après ses deux confirmations.
 *  Rien n'est envoyé sur Internet ni enregistré : le résultat est rendu à la page. Android ne donne pas les adresses MAC des autres appareils. */
final class Decouverte {
    interface Retour { void suivi(int pourcent, String texte); }

    private static final int[] PORTS = {22, 25, 53, 80, 88, 139, 443, 445, 515, 554, 631, 902, 1433, 1521, 1880, 1883, 3306, 3389, 5000, 5060, 5432, 6379, 8006, 8007, 8009, 8080, 8096, 8123, 8443, 9100, 9443, 27017, 32400, 62078};
    private static final int[] PRESENCE = {80, 443, 445, 22, 62078};
    private final Context contexte;
    private final Retour retour;
    private ExecutorService equipe;
    private volatile boolean stop;

    Decouverte(Context contexte, Retour retour) { this.contexte = contexte; this.retour = retour; }

    void arreter() {
        stop = true;
        ExecutorService e = equipe;
        if (e != null) e.shutdownNow();
    }

    void lancer() {
        Thread t = new Thread(() -> {
            try { chercher(); }
            catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            catch (IOException | JSONException | RuntimeException e) { if (!stop) retour.suivi(-1, "La découverte n’a pas pu aller au bout. Vérifiez le Wi-Fi, puis recommencez."); }
            finally { if (equipe != null) equipe.shutdownNow(); }
        }, "decouverte");
        t.setDaemon(true);
        t.start();
    }

    private void chercher() throws InterruptedException, IOException, JSONException {
        ConnectivityManager cm = (ConnectivityManager) contexte.getSystemService(Context.CONNECTIVITY_SERVICE);
        LinkProperties lien = null;
        Network reseau = null;
        LinkAddress mienne = null;
        for (Network n : cm.getAllNetworks()) {
            NetworkCapabilities c = cm.getNetworkCapabilities(n);
            if (c == null || c.hasTransport(NetworkCapabilities.TRANSPORT_VPN) || !(c.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) || c.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET))) continue;
            LinkProperties p = cm.getLinkProperties(n);
            if (p == null) continue;
            for (LinkAddress a : p.getLinkAddresses()) if (a.getAddress() instanceof Inet4Address && a.getAddress().isSiteLocalAddress()) { lien = p; reseau = n; mienne = a; }
            if (mienne != null) break;
        }
        if (mienne == null) { retour.suivi(-1, "Aucun réseau local : connectez-vous au Wi-Fi de votre réseau, puis recommencez."); return; }
        final Network voie = reseau;
        String passerelle = "";
        for (RouteInfo r : lien.getRoutes()) if (r.isDefaultRoute() && r.getGateway() instanceof Inet4Address) passerelle = r.getGateway().getHostAddress();
        JSONArray dns = new JSONArray();
        for (InetAddress d : lien.getDnsServers()) if (d instanceof Inet4Address) dns.put(d.getHostAddress());
        String ip = mienne.getAddress().getHostAddress();
        /* 1 024 adresses au plus, autour de cet appareil */
        long moi = nombre(mienne.getAddress()), taille = 1L << (32 - Math.max(22, Math.min(30, mienne.getPrefixLength()))), debut = moi / taille * taille;
        List<Long> adresses = new ArrayList<>();
        for (long n = debut + 1; n < debut + taille - 1; n++) adresses.add(n);
        Map<Long, JSONObject> vus = new ConcurrentSkipListMap<>();
        AtomicInteger faits = new AtomicInteger();
        equipe = Executors.newFixedThreadPool(48);
        for (long n : adresses) equipe.execute(() -> {
            if (stop) return;
            try {
                InetAddress a = adresse(n);
                if (n == moi || a.isReachable(700) || present(voie, a)) vus.put(n, new JSONObject());
            } catch (IOException e) { /* adresse muette */ }
            int f = faits.incrementAndGet();
            if (f % 8 == 0) retour.suivi(f * 70 / adresses.size(), null);
        });
        finir(180);
        if (stop) return;
        final Map<String, String> dit = annonces(voie, mienne.getAddress());
        faits.set(0);
        final int total = Math.max(1, vus.size());
        equipe = Executors.newFixedThreadPool(24);
        for (Map.Entry<Long, JSONObject> v : vus.entrySet()) equipe.execute(() -> {
            if (stop) return;
            try {
                InetAddress a = adresse(v.getKey());
                String texte = a.getHostAddress(), nom = a.getCanonicalHostName();
                JSONArray ouverts = new JSONArray();
                for (int p : PORTS) { if (stop) return; if (essai(voie, a, p, 350) == 1) ouverts.put(p); }
                v.getValue().put("ip", texte).put("nom", nom.equals(texte) ? "" : nom).put("mac", "").put("ann", dit.containsKey(texte) ? dit.get(texte) : "").put("ports", ouverts).put("moi", v.getKey() == moi);
            } catch (IOException | JSONException e) { /* appareil parti entre-temps */ }
            retour.suivi(70 + faits.incrementAndGet() * 29 / total, null);
        });
        finir(240);
        if (stop) return;
        JSONArray appareils = new JSONArray();
        for (JSONObject o : vus.values()) if (o.has("ip")) appareils.put(o);
        retour.suivi(100, new JSONObject().put("architor", "decouverte").put("v", 1).put("source", "android")
                .put("reseau", new JSONObject().put("ip", ip).put("prefixe", mienne.getPrefixLength()).put("passerelle", passerelle).put("dns", dns))
                .put("appareils", appareils).toString());
    }

    private static final String[] SERVICES = {"_googlecast._tcp", "_airplay._tcp", "_raop._tcp", "_sonos._tcp", "_ipp._tcp", "_printer._tcp", "_hap._tcp", "_hue._tcp", "_home-assistant._tcp", "_esphomelib._tcp", "_shelly._tcp", "_smb._tcp", "_rtsp._tcp", "_androidtvremote2._tcp", "_companion-link._tcp", "_meshcop._udp", "_plexmediasvr._tcp"};

    /** Une question à tous (SSDP et mDNS) : chaque appareil dit ce qu'il est, s'il le veut. Trois secondes au plus. */
    private Map<String, String> annonces(Network voie, InetAddress moi) {
        Map<String, String> dit = new HashMap<>();
        try (DatagramSocket s = new DatagramSocket(new InetSocketAddress(moi, 0))) {
            voie.bindSocket(s);
            s.setSoTimeout(300);
            byte[] q = "M-SEARCH * HTTP/1.1\r\nHOST: 239.255.255.250:1900\r\nMAN: \"ssdp:discover\"\r\nMX: 2\r\nST: ssdp:all\r\n\r\n".getBytes(StandardCharsets.US_ASCII);
            s.send(new DatagramPacket(q, q.length, InetAddress.getByName("239.255.255.250"), 1900));
            for (String service : SERVICES) {
                ByteArrayOutputStream o = new ByteArrayOutputStream();
                o.write(new byte[]{0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0});
                for (String mot : (service + ".local").split("\\.")) { o.write(mot.length()); o.write(mot.getBytes(StandardCharsets.US_ASCII)); }
                o.write(new byte[]{0, 0, 12, (byte) 0x80, 1});
                s.send(new DatagramPacket(o.toByteArray(), o.size(), InetAddress.getByName("224.0.0.251"), 5353));
            }
            byte[] tampon = new byte[9000];
            long fin = System.currentTimeMillis() + 3000;
            while (!stop && System.currentTimeMillis() < fin) {
                DatagramPacket r = new DatagramPacket(tampon, tampon.length);
                try { s.receive(r); } catch (SocketTimeoutException e) { continue; }
                String a = r.getAddress().getHostAddress(), avant = dit.containsKey(a) ? dit.get(a) : "";
                if (avant.length() > 600 || dit.size() > 1000) continue;
                String x = new String(r.getData(), 0, r.getLength(), StandardCharsets.ISO_8859_1).replaceAll("(?im)^(HTTP/1.1 200 OK|CACHE-CONTROL|DATE|LOCATION|EXT).*$", "").replaceAll("[^\\x20-\\x7e]+", " ");
                x = (avant + " " + x).trim();
                dit.put(a, x.substring(0, Math.min(600, x.length())));
            }
        } catch (IOException e) { /* le réseau refuse ces questions : les autres indices suffisent */ }
        return dit;
    }

    private void finir(int secondes) throws InterruptedException {
        equipe.shutdown();
        if (!equipe.awaitTermination(secondes, TimeUnit.SECONDS)) equipe.shutdownNow();
    }

    private static boolean present(Network voie, InetAddress a) {
        for (int p : PRESENCE) if (essai(voie, a, p, 250) >= 0) return true;
        return false;
    }

    /** 1 : port ouvert, 0 : l'appareil refuse, donc il existe, -1 : pas de réponse */
    private static int essai(Network voie, InetAddress a, int port, int delai) {
        try (Socket s = new Socket()) {
            voie.bindSocket(s);
            s.connect(new InetSocketAddress(a, port), delai);
            return 1;
        } catch (ConnectException e) {
            return String.valueOf(e.getMessage()).contains("ECONNREFUSED") ? 0 : -1;
        } catch (IOException e) {
            return -1;
        }
    }

    private static long nombre(InetAddress a) {
        long n = 0;
        for (byte b : a.getAddress()) n = n << 8 | b & 255;
        return n;
    }

    private static InetAddress adresse(long n) throws IOException {
        return InetAddress.getByAddress(new byte[]{(byte) (n >> 24), (byte) (n >> 16), (byte) (n >> 8), (byte) n});
    }
}
