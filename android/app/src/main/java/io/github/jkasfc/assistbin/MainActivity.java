package io.github.jkasfc.assistbin;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.util.Log;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.WebBackForwardList;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.core.content.FileProvider;
import androidx.webkit.WebViewAssetLoader;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

/** ArchiTor complet dans une application : le site est embarqué, rien n'est chargé depuis Internet. */
public class MainActivity extends Activity {
    private static final String TAG = "ArchiTor", HOTE = "appassets.androidplatform.net", ACCUEIL = "https://" + HOTE + "/site/index.html";
    private static final int FICHIER = 1, DROITS = 2, MAX_RECU = 60_000_000;

    private FrameLayout racine;
    private WebView web;
    private Telemetre telemetre;
    private ValueCallback<Uri[]> choix;
    private Uri photo;
    private Runnable apresDroits, refusDroits;
    private boolean pret;
    private String enAttente;

    @Override
    protected void onCreate(Bundle etat) {
        super.onCreate(etat);
        racine = new FrameLayout(this);
        racine.setBackgroundColor(Color.WHITE);
        setContentView(racine);
        margesSysteme();
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        telemetre = new Telemetre(this, this::js);
        creerPage(ACCUEIL + ancre(getIntent()));
        recevoir(getIntent());
    }

    /** Garde le contenu hors des barres du système et du clavier. */
    private void margesSysteme() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            racine.setOnApplyWindowInsetsListener((v, i) -> {
                Insets b = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(b.left, b.top, b.right, b.bottom);
                return WindowInsets.CONSUMED;
            });
        } else {
            getWindow().setStatusBarColor(getColor(R.color.marine));
            getWindow().setNavigationBarColor(getColor(R.color.marine));
            return;
        }
        int clair = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        getWindow().getDecorView().setSystemUiVisibility(clair);
    }

    @SuppressLint({"SetJavaScriptEnabled", "JavascriptInterface"})
    private void creerPage(String adresse) {
        pret = false;
        web = new WebView(this);
        racine.addView(web, new FrameLayout.LayoutParams(-1, -1));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Natif(), "AssistbinNatif");
        WebViewAssetLoader local = new WebViewAssetLoader.Builder().setDomain(HOTE)
                .addPathHandler("/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                WebResourceResponse x = local.shouldInterceptRequest(r.getUrl());
                /* tout est dans l'application : ce qui n'en vient pas est refusé, jamais demandé à Internet */
                String p = r.getUrl().getScheme();
                return x != null || !("http".equals(p) || "https".equals(p)) ? x : new WebResourceResponse("text/plain", "utf-8", 403, "Refuse", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (cheznous(u)) return false;
                if (estLeSite(u)) { ouvrirAncre(u.getEncodedFragment()); return true; }
                dehors(u);
                return true;
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                racine.removeView(v);
                v.destroy();
                creerPage(ACCUEIL);
                return true;
            }
        });
        web.setWebChromeClient(new Fenetre());
        web.loadUrl(adresse);
    }

    /** L'hôte ne suffit pas : en http, un réseau piégé pourrait répondre à sa place et recevoir les fonctions natives. */
    private static boolean cheznous(Uri u) {
        return "https".equals(u.getScheme()) && HOTE.equals(u.getHost()) && (u.getPort() == -1 || u.getPort() == 443);
    }

    private static boolean estLeSite(Uri u) {
        return "https".equals(u.getScheme()) && "jk-asfc.github.io".equals(u.getHost()) && u.getPath() != null && (u.getPath().equals("/Assistbin") || u.getPath().startsWith("/Assistbin/"));
    }

    private String ancre(Intent i) {
        Uri u = i == null ? null : i.getData();
        return u != null && estLeSite(u) && u.getEncodedFragment() != null ? "#" + u.getEncodedFragment() : "";
    }

    private void ouvrirAncre(String a) {
        if (a != null) js("location.hash=" + JSONObject.quote("#" + a));
    }

    private void dehors(Uri u) {
        String s = u.getScheme();
        if (s == null || !(s.equals("https") || s.equals("http") || s.equals("mailto") || s.equals("tel"))) return;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE));
        } catch (ActivityNotFoundException e) {
            dire("Aucune application ne peut ouvrir ce lien.");
        }
    }

    private void js(String code) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); });
    }

    private void dire(String t) {
        runOnUiThread(() -> Toast.makeText(this, t, Toast.LENGTH_LONG).show());
    }

    /* ---------- projets reçus d'une autre application ---------- */

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        String a = ancre(i);
        if (!a.isEmpty()) ouvrirAncre(a.substring(1));
        recevoir(i);
    }

    @SuppressWarnings("deprecation")
    private void recevoir(Intent i) {
        if (i == null) return;
        Uri u = Intent.ACTION_SEND.equals(i.getAction()) ? (Uri) i.getParcelableExtra(Intent.EXTRA_STREAM) : i.getData();
        if (u == null || !"content".equals(u.getScheme())) return;
        new Thread(() -> {
            try (InputStream in = getContentResolver().openInputStream(u)) {
                ByteArrayOutputStream o = new ByteArrayOutputStream();
                byte[] b = new byte[65536];
                int n;
                while ((n = in.read(b)) > 0) {
                    o.write(b, 0, n);
                    if (o.size() > MAX_RECU) { dire("Ce fichier est trop lourd."); return; }
                }
                String code = "window.assistbinOuvre&&assistbinOuvre(" + JSONObject.quote(Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP)) + ")";
                runOnUiThread(() -> { if (pret) js(code); else enAttente = code; });
            } catch (Exception e) {
                Log.w(TAG, "fichier illisible", e);
                dire("Ce fichier n’a pas pu être lu.");
            }
        }).start();
    }

    /* ---------- fonctions offertes à la page ---------- */

    private Decouverte decouverte;
    private Veille veille;

    private class Natif {
        private File fichier;
        private OutputStream flux;
        private String nom, type;

        @JavascriptInterface
        public String version() { return BuildConfig.VERSION_NAME; }

        @JavascriptInterface
        public void pret() {
            runOnUiThread(() -> {
                pret = true;
                if (enAttente != null) { js(enAttente); enAttente = null; }
            });
        }

        /** Un fichier créé par la page arrive en morceaux : debut, morceau, fin. */
        @JavascriptInterface
        public synchronized boolean debut(String n, String t) {
            try {
                fermer();
                File d = new File(getCacheDir(), "partage");
                d.mkdirs();
                File[] vieux = d.listFiles();
                if (vieux != null) for (File f : vieux) if (System.currentTimeMillis() - f.lastModified() > 86_400_000L) f.delete();
                nom = n.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", "-").replaceAll("^\\.+", "");
                if (nom.isEmpty()) nom = "fichier";
                if (nom.length() > 120) nom = nom.substring(nom.length() - 120);
                type = t == null || t.isEmpty() ? "application/octet-stream" : t.split(";")[0];
                fichier = new File(d, nom);
                flux = new FileOutputStream(fichier);
                return true;
            } catch (IOException e) {
                Log.w(TAG, "écriture", e);
                return false;
            }
        }

        @JavascriptInterface
        public synchronized boolean morceau(String b64) {
            try {
                flux.write(Base64.decode(b64, Base64.DEFAULT));
                return true;
            } catch (Exception e) {
                Log.w(TAG, "écriture", e);
                return false;
            }
        }

        @JavascriptInterface
        public synchronized void fin(boolean partager) {
            fermer();
            File f = fichier;
            String n = nom, t = type;
            if (f == null) return;
            runOnUiThread(() -> { if (partager) partager(f, t); else ranger(f, n, t); });
        }

        private void fermer() {
            try { if (flux != null) flux.close(); } catch (IOException ignore) { }
            flux = null;
        }

        /** Télémètre laser : la page reçoit assistbinBleEtat puis assistbinBle à chaque mesure. */
        /* la page demande ses deux confirmations avant chaque appel */
        @JavascriptInterface
        public synchronized void decouvrir() {
            arreterDecouverte();
            decouverte = new Decouverte(getApplicationContext(), (p, t) -> js("window.architorDecouverte&&architorDecouverte(" + p + "," + (t == null ? "null" : JSONObject.quote(t)) + ")"));
            decouverte.lancer();
        }

        /* état en direct, temps de réponse et débit : réseau local seulement, arrêté quand la fenêtre se ferme */
        private Veille neuve() {
            arreterVeille();
            return veille = new Veille(getApplicationContext(), (g, j) -> js("window.architorVeille&&architorVeille(" + JSONObject.quote(g) + "," + JSONObject.quote(j) + ")"));
        }

        @JavascriptInterface
        public synchronized void veiller(String adresses) { neuve().suivre(adresses); }

        @JavascriptInterface
        public synchronized void mesurer(String ip) { neuve().mesurer(ip); }

        @JavascriptInterface
        public synchronized void debit(String ip, int port, String chemin) { neuve().debit(ip, port, chemin); }

        @JavascriptInterface
        public synchronized void arreterVeille() { if (veille != null) veille.arreter(); veille = null; }

        @JavascriptInterface
        public synchronized void arreterDecouverte() { if (decouverte != null) decouverte.arreter(); decouverte = null; }

        @JavascriptInterface
        public void ble() { runOnUiThread(() -> droits(Telemetre.droits(), telemetre::chercher, () -> telemetre.echec("Autorisez le Bluetooth pour connecter un télémètre."))); }
    }

    /** Copie dans Téléchargements, puis propose d'ouvrir ou de partager. */
    private void ranger(File f, String nom, String type) {
        if (Build.VERSION.SDK_INT < 29) {
            droits(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, () -> copier(f, nom, type), () -> partager(f, type));
        } else copier(f, nom, type);
    }

    private void copier(File f, String nom, String type) {
        new Thread(() -> {
            try {
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Downloads.DISPLAY_NAME, nom);
                    v.put(MediaStore.Downloads.MIME_TYPE, type);
                    v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/ArchiTor");
                    Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    if (u == null) throw new IOException("refusé");
                    try (InputStream in = new FileInputStream(f); OutputStream o = getContentResolver().openOutputStream(u)) { verser(in, o); }
                } else {
                    @SuppressWarnings("deprecation") File d = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "ArchiTor");
                    d.mkdirs();
                    try (InputStream in = new FileInputStream(f); OutputStream o = new FileOutputStream(new File(d, nom))) { verser(in, o); }
                }
                Log.i(TAG, "enregistré : " + nom + ", " + f.length() + " octets");
                runOnUiThread(() -> {
                    if (isFinishing()) return;
                    new AlertDialog.Builder(this).setTitle("Fichier enregistré").setMessage(nom + "\n\nDans Téléchargements, dossier ArchiTor.")
                            .setPositiveButton("Ouvrir", (a, b) -> ouvrir(f, type)).setNeutralButton("Partager", (a, b) -> partager(f, type)).setNegativeButton("Fermer", null).show();
                });
            } catch (Exception e) {
                Log.w(TAG, "copie", e);
                runOnUiThread(() -> partager(f, type));
            }
        }).start();
    }

    private static void verser(InputStream in, OutputStream o) throws IOException {
        byte[] b = new byte[65536];
        int n;
        while ((n = in.read(b)) > 0) o.write(b, 0, n);
    }

    private Uri adresse(File f) { return FileProvider.getUriForFile(this, getPackageName() + ".fichiers", f); }

    private void ouvrir(File f, String type) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(adresse(f), type).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
        } catch (ActivityNotFoundException e) {
            dire("Aucune application n’ouvre ce type de fichier. Partagez-le plutôt.");
        }
    }

    private void partager(File f, String type) {
        Uri u = adresse(f);
        Intent i = new Intent(Intent.ACTION_SEND).setType(type).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        i.setClipData(ClipData.newRawUri(f.getName(), u));
        startActivity(Intent.createChooser(i, "Partager " + f.getName()));
    }

    /* ---------- autorisations, demandées seulement au moment utile ---------- */

    void droits(String[] voulus, Runnable oui, Runnable non) {
        List<String> manque = new ArrayList<>();
        for (String d : voulus) if (checkSelfPermission(d) != PackageManager.PERMISSION_GRANTED) manque.add(d);
        if (manque.isEmpty()) { oui.run(); return; }
        apresDroits = oui;
        refusDroits = non;
        requestPermissions(manque.toArray(new String[0]), DROITS);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] d, int[] r) {
        super.onRequestPermissionsResult(code, d, r);
        if (code != DROITS) return;
        boolean ok = r.length > 0;
        for (int x : r) ok &= x == PackageManager.PERMISSION_GRANTED;
        Runnable f = ok ? apresDroits : refusDroits;
        apresDroits = refusDroits = null;
        if (f != null) f.run();
    }

    private class Fenetre extends WebChromeClient {
        /** Caméra et micro : codes QR, réalité augmentée, photos de mur, mesures de son. */
        @Override
        public void onPermissionRequest(PermissionRequest p) {
            List<String> d = new ArrayList<>(), r = new ArrayList<>();
            if (!cheznous(p.getOrigin())) { p.deny(); return; }
            for (String x : p.getResources()) {
                if (x.equals(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) { d.add(Manifest.permission.CAMERA); r.add(x); }
                if (x.equals(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) { d.add(Manifest.permission.RECORD_AUDIO); r.add(x); }
            }
            if (r.isEmpty()) { p.deny(); return; }
            runOnUiThread(() -> droits(d.toArray(new String[0]), () -> p.grant(r.toArray(new String[0])), p::deny));
        }

        @Override
        public boolean onConsoleMessage(ConsoleMessage m) {
            if (m.messageLevel() == ConsoleMessage.MessageLevel.ERROR) Log.e(TAG, "page : " + m.message() + " (" + m.sourceId() + ":" + m.lineNumber() + ")");
            return true;
        }

        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> rappel, FileChooserParams p) {
            if (choix != null) choix.onReceiveValue(null);
            choix = rappel;
            boolean image = false, autre = false;
            for (String t : p.getAcceptTypes()) { if (t.startsWith("image/")) image = true; else if (!t.isEmpty()) autre = true; }
            final boolean photoSeule = image && p.isCaptureEnabled(), avecPhoto = image;
            Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(image && !autre ? "image/*" : "*/*")
                    .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
            if (!avecPhoto) return lancer(Intent.createChooser(i, "Choisir un fichier"));
            droits(new String[]{Manifest.permission.CAMERA}, () -> {
                Intent c = prendrePhoto();
                if (c == null) lancer(Intent.createChooser(i, "Choisir une image"));
                else if (photoSeule) lancer(c);
                else lancer(Intent.createChooser(i, "Choisir ou prendre une photo").putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{c}));
            }, () -> lancer(Intent.createChooser(i, "Choisir une image")));
            return true;
        }
    }

    private Intent prendrePhoto() {
        Intent c = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
        if (c.resolveActivity(getPackageManager()) == null) return null;
        File d = new File(getCacheDir(), "partage");
        d.mkdirs();
        photo = adresse(new File(d, "photo-" + System.currentTimeMillis() + ".jpg"));
        c.putExtra(MediaStore.EXTRA_OUTPUT, photo).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
        c.setClipData(ClipData.newRawUri("", photo));
        return c;
    }

    private boolean lancer(Intent i) {
        try {
            startActivityForResult(i, FICHIER);
            return true;
        } catch (ActivityNotFoundException e) {
            rendre(null);
            dire("Aucune application ne permet de choisir un fichier.");
            return true;
        }
    }

    private void rendre(Uri[] u) {
        if (choix != null) choix.onReceiveValue(u);
        choix = null;
        photo = null;
    }

    @Override
    protected void onActivityResult(int code, int r, Intent i) {
        super.onActivityResult(code, r, i);
        if (code != FICHIER) return;
        if (r != RESULT_OK) { rendre(null); return; }
        List<Uri> L = new ArrayList<>();
        if (i != null && i.getClipData() != null && i.getData() == null) for (int k = 0; k < i.getClipData().getItemCount(); k++) L.add(i.getClipData().getItemAt(k).getUri());
        else if (i != null && i.getData() != null) L.add(i.getData());
        if (L.isEmpty() && photo != null && taille(photo) > 0) L.add(photo);
        rendre(L.isEmpty() ? null : L.toArray(new Uri[0]));
    }

    private long taille(Uri u) {
        try (Cursor c = getContentResolver().query(u, new String[]{OpenableColumns.SIZE}, null, null, null)) {
            return c != null && c.moveToFirst() ? c.getLong(0) : 0;
        } catch (Exception e) {
            return 0;
        }
    }

    /* ---------- retour, pause, fin ---------- */

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        /* d'abord fermer la fenêtre ouverte dans la page, puis revenir en arrière, puis quitter */
        Log.i(TAG, "retour demandé");
        web.evaluateJavascript("(()=>{const d=[...document.querySelectorAll('dialog[open]')].pop();if(d){d.close();return 1}return 0})()", v -> {
            if ("1".equals(v)) return;
            WebBackForwardList h = web.copyBackForwardList();
            Log.i(TAG, "retour : page " + (h.getCurrentIndex() + 1) + " sur " + h.getSize() + ", possible " + web.canGoBack());
            if (web.canGoBack()) web.goBack(); else finish();
        });
    }

    @Override
    protected void onPause() { super.onPause(); if (veille != null) veille.arreter(); if (web != null) web.onPause(); }

    @Override
    protected void onResume() { super.onResume(); if (web != null) web.onResume(); }

    @Override
    protected void onDestroy() {
        telemetre.fermer();
        if (decouverte != null) decouverte.arreter();
        if (veille != null) veille.arreter();
        if (web != null) { racine.removeView(web); web.destroy(); web = null; }
        super.onDestroy();
    }
}
