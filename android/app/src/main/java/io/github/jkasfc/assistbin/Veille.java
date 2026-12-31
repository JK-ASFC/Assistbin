package io.github.jkasfc.assistbin;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.io.IOException;
import java.io.InputStream;
import java.net.ConnectException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

/** État en direct et mesures, sur le réseau local seulement, tant que la page reste ouverte. Les adresses viennent du schéma de la personne.
 *  Aucun compte, aucune donnée envoyée : une simple ouverture de connexion, refermée aussitôt. */
final class Veille {
    interface Retour { void dire(String genre, String json); }

    private static final int[] PORTS = {443, 80, 22, 445, 53, 8080, 554, 9100, 5060, 62078};
    private final Context contexte;
    private final Retour retour;
    private volatile boolean stop;
    private Thread fil;

    Veille(Context contexte, Retour retour) { this.contexte = contexte; this.retour = retour; }

    void arreter() { stop = true; Thread t = fil; if (t != null) t.interrupt(); }

    private void lancer(Runnable r) { fil = new Thread(r, "veille"); fil.setDaemon(true); fil.start(); }

    /** Adresses privées écrites en chiffres seulement : ni nom, ni adresse d'Internet. */
    private static InetAddress locale(String s) {
        if (s == null || !s.matches("\\d{1,3}(\\.\\d{1,3}){3}")) return null;
        try { InetAddress a = InetAddress.getByName(s); return a.isSiteLocalAddress() || a.isLinkLocalAddress() ? a : null; } catch (IOException e) { return null; }
    }

    private Network voie() {
        ConnectivityManager cm = (ConnectivityManager) contexte.getSystemService(Context.CONNECTIVITY_SERVICE);
        for (Network n : cm.getAllNetworks()) {
            NetworkCapabilities c = cm.getNetworkCapabilities(n);
            if (c != null && !c.hasTransport(NetworkCapabilities.TRANSPORT_VPN) && (c.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) || c.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET))) return n;
        }
        return null;
    }

    /** temps d'ouverture en millisecondes, ou -1 ; un refus prouve aussi que l'appareil est là */
    private static double touche(Network v, InetAddress a, int port, int delai) {
        long t = System.nanoTime();
        try (Socket s = new Socket()) {
            if (v != null) v.bindSocket(s);
            s.connect(new InetSocketAddress(a, port), delai);
        } catch (ConnectException e) {
            if (!String.valueOf(e.getMessage()).contains("ECONNREFUSED")) return -1;
        } catch (IOException e) { return -1; }
        return (System.nanoTime() - t) / 1e6;
    }

    private static double present(Network v, InetAddress a) {
        try { long t = System.nanoTime(); if (a.isReachable(800)) return (System.nanoTime() - t) / 1e6; } catch (IOException e) { /* on essaie les ports */ }
        for (int p : PORTS) { double d = touche(v, a, p, 300); if (d >= 0) return d; }
        return -1;
    }

    void suivre(String liste) {
        final Map<String, InetAddress> L = new LinkedHashMap<>();
        try {
            JSONArray j = new JSONArray(liste);
            for (int i = 0; i < j.length() && L.size() < 256; i++) { InetAddress a = locale(j.optString(i)); if (a != null) L.put(j.optString(i), a); }
        } catch (JSONException e) { return; }
        if (L.isEmpty()) { retour.dire("etat", "{}"); return; }
        lancer(() -> {
            while (!stop) {
                final Network v = voie();
                final Map<String, Double> r = new ConcurrentHashMap<>();
                ExecutorService equipe = Executors.newFixedThreadPool(16);
                for (Map.Entry<String, InetAddress> e : L.entrySet()) equipe.execute(() -> { if (!stop) r.put(e.getKey(), present(v, e.getValue())); });
                equipe.shutdown();
                try {
                    if (!equipe.awaitTermination(60, TimeUnit.SECONDS)) equipe.shutdownNow();
                    if (stop) return;
                    JSONObject o = new JSONObject();
                    for (Map.Entry<String, Double> e : r.entrySet()) o.put(e.getKey(), Math.round(e.getValue() * 10) / 10.0);
                    retour.dire("etat", o.toString());
                    Thread.sleep(10000);
                } catch (InterruptedException e) { equipe.shutdownNow(); return; } catch (JSONException e) { return; }
            }
        });
    }

    void mesurer(String ip) {
        final InetAddress a = locale(ip);
        if (a == null) { retour.dire("mesure", "{\"erreur\":1}"); return; }
        lancer(() -> {
            try {
                Network v = voie();
                int port = 0;
                for (int p : PORTS) if (touche(v, a, p, 500) >= 0) { port = p; break; }
                JSONArray t = new JSONArray();
                for (int i = 0; i < 20 && !stop; i++) {
                    double d = -1;
                    if (port > 0) d = touche(v, a, port, 1000);
                    else try { long x = System.nanoTime(); if (a.isReachable(1000)) d = (System.nanoTime() - x) / 1e6; } catch (IOException e) { /* perdu */ }
                    t.put(Math.round(d * 10) / 10.0);
                    Thread.sleep(150);
                }
                if (!stop) retour.dire("mesure", new JSONObject().put("ip", ip).put("t", t).toString());
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); } catch (JSONException e) { /* rien à dire */ }
        });
    }

    /** Lit pendant huit secondes au plus un fichier d'un appareil du réseau local, en HTTP simple. Rien n'est gardé. */
    void debit(String ip, int port, String chemin) {
        final InetAddress a = locale(ip);
        if (a == null || port < 1 || port > 65535 || chemin == null || !chemin.matches("/[\\x21-\\x7e]{0,500}")) { retour.dire("debit", "{\"erreur\":1}"); return; }
        lancer(() -> {
            long total = 0, debut = 0;
            try (Socket s = new Socket()) {
                Network v = voie();
                if (v != null) v.bindSocket(s);
                s.connect(new InetSocketAddress(a, port), 3000);
                s.setSoTimeout(4000);
                s.getOutputStream().write(("GET " + chemin + " HTTP/1.0\r\nHost: " + ip + "\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.US_ASCII));
                InputStream in = s.getInputStream();
                byte[] t = new byte[65536];
                int n;
                debut = System.nanoTime();
                while (!stop && (n = in.read(t)) > 0 && System.nanoTime() - debut < 8_000_000_000L) total += n;
            } catch (IOException e) { if (total == 0) { retour.dire("debit", "{\"erreur\":2}"); return; } }
            double sec = (System.nanoTime() - debut) / 1e9;
            if (!stop) try { retour.dire("debit", new JSONObject().put("octets", total).put("s", Math.round(sec * 100) / 100.0).toString()); } catch (JSONException e) { /* rien à dire */ }
        });
    }
}
