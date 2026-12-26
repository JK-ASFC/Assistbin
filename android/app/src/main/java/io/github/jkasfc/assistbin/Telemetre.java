package io.github.jkasfc.assistbin;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothGatt;
import android.bluetooth.BluetoothGattCallback;
import android.bluetooth.BluetoothGattCharacteristic;
import android.bluetooth.BluetoothGattDescriptor;
import android.bluetooth.BluetoothGattService;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothProfile;
import android.bluetooth.le.BluetoothLeScanner;
import android.bluetooth.le.ScanCallback;
import android.bluetooth.le.ScanResult;
import android.content.Context;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelUuid;
import android.widget.ArrayAdapter;

import org.json.JSONObject;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.function.Consumer;

/** Télémètres laser Bluetooth, mêmes protocoles que js/laser.js : le web ne peut pas parler au Bluetooth dans une application. */
@SuppressLint("MissingPermission")
class Telemetre {
    private static final UUID LEICA = UUID.fromString("3ab10100-f831-4395-b29d-570977d5bf94"), LDIST = UUID.fromString("3ab10101-f831-4395-b29d-570977d5bf94"),
            BOSCH = UUID.fromString("02a6c0d0-0451-4000-b000-fb3210111989"), BCHAR = UUID.fromString("02a6c0d1-0451-4000-b000-fb3210111989"),
            CCCD = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb");
    private static final byte[] DEMARRE = {(byte) 0xC0, 0x55, 0x02, 0x01, 0x00, 0x1A};

    private final Activity a;
    private final Consumer<String> js;
    private final Handler h = new Handler(Looper.getMainLooper());
    private final ArrayDeque<Runnable> suite = new ArrayDeque<>();
    private BluetoothGatt gatt;
    private BluetoothLeScanner scan;
    private ScanCallback ecoute;
    private boolean relie;

    Telemetre(Activity a, Consumer<String> js) { this.a = a; this.js = js; }

    static String[] droits() {
        return Build.VERSION.SDK_INT >= 31 ? new String[]{Manifest.permission.BLUETOOTH_SCAN, Manifest.permission.BLUETOOTH_CONNECT} : new String[]{Manifest.permission.ACCESS_FINE_LOCATION};
    }

    void echec(String t) { js.accept("window.assistbinBleEtat&&assistbinBleEtat(false," + JSONObject.quote(t) + ")"); }

    void chercher() {
        fermer();
        BluetoothManager m = (BluetoothManager) a.getSystemService(Context.BLUETOOTH_SERVICE);
        BluetoothAdapter ad = m == null ? null : m.getAdapter();
        if (ad == null) { echec("Cet appareil n’a pas de Bluetooth."); return; }
        if (!ad.isEnabled() || (scan = ad.getBluetoothLeScanner()) == null) { echec("Activez le Bluetooth, puis recommencez."); return; }
        List<BluetoothDevice> vus = new ArrayList<>();
        ArrayAdapter<String> noms = new ArrayAdapter<>(a, android.R.layout.simple_list_item_1);
        boolean[] choisi = {false};
        AlertDialog d = new AlertDialog.Builder(a).setTitle("Télémètres à proximité").setAdapter(noms, (x, k) -> { choisi[0] = true; arreter(); relier(vus.get(k)); })
                .setNegativeButton("Annuler", null).setOnDismissListener(x -> { arreter(); if (!choisi[0]) echec("Aucun télémètre choisi. Allumez-le et activez son Bluetooth."); }).create();
        ecoute = new ScanCallback() {
            @Override
            public void onScanResult(int t, ScanResult r) {
                BluetoothDevice p = r.getDevice();
                String n = r.getScanRecord() != null && r.getScanRecord().getDeviceName() != null ? r.getScanRecord().getDeviceName() : p.getName();
                List<ParcelUuid> s = r.getScanRecord() == null ? null : r.getScanRecord().getServiceUuids();
                boolean connu = s != null && (s.contains(new ParcelUuid(LEICA)) || s.contains(new ParcelUuid(BOSCH)));
                if (!connu && (n == null || !n.toUpperCase(Locale.ROOT).matches("(DISTO|BOSCH GLM|GLM|PLR|BOSCH PLR).*"))) return;
                a.runOnUiThread(() -> { if (!vus.contains(p)) { vus.add(p); noms.add(n == null ? "Télémètre" : n); } });
            }

            @Override
            public void onScanFailed(int e) { a.runOnUiThread(() -> { choisi[0] = true; d.dismiss(); echec("La recherche Bluetooth a échoué (" + e + ")."); }); }
        };
        scan.startScan(ecoute);
        d.show();
        h.postDelayed(() -> { if (d.isShowing() && vus.isEmpty()) d.setTitle("Aucun télémètre trouvé pour l’instant"); }, 10000);
    }

    private void arreter() {
        if (scan != null && ecoute != null) try { scan.stopScan(ecoute); } catch (Exception ignore) { }
        ecoute = null;
    }

    private void relier(BluetoothDevice p) {
        relie = false;
        String nom = p.getName() == null ? "Télémètre" : p.getName();
        h.postDelayed(() -> { if (!relie && gatt != null) { fermer(); echec("Le télémètre ne répond pas."); } }, 20000);
        gatt = p.connectGatt(a, false, new BluetoothGattCallback() {
            @Override
            public void onConnectionStateChange(BluetoothGatt g, int s, int e) {
                if (e == BluetoothProfile.STATE_CONNECTED) g.discoverServices();
                else if (e == BluetoothProfile.STATE_DISCONNECTED) { boolean avant = relie; fermer(); if (!avant) echec("Connexion perdue."); }
            }

            @Override
            public void onServicesDiscovered(BluetoothGatt g, int s) {
                boolean l = abonner(g, LEICA, LDIST), b = abonner(g, BOSCH, BCHAR);
                if (!l && !b) { fermer(); echec("Ce télémètre n’utilise pas un protocole connu."); return; }
                if (b) suite.add(() -> ecrire(g, g.getService(BOSCH).getCharacteristic(BCHAR), DEMARRE));
                relie = true;
                suivant();
                js.accept("window.assistbinBleEtat&&assistbinBleEtat(true," + JSONObject.quote(nom) + ")");
            }

            @Override
            public void onDescriptorWrite(BluetoothGatt g, BluetoothGattDescriptor d, int s) { suivant(); }

            @Override
            public void onCharacteristicWrite(BluetoothGatt g, BluetoothGattCharacteristic c, int s) { suivant(); }

            @Override
            @SuppressWarnings("deprecation")
            public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic c) { if (Build.VERSION.SDK_INT < 33) recu(c.getUuid(), c.getValue()); }

            @Override
            public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic c, byte[] v) { recu(c.getUuid(), v); }
        }, BluetoothDevice.TRANSPORT_LE);
    }

    /** Une seule écriture Bluetooth à la fois : les suivantes attendent leur tour. */
    private void suivant() { Runnable r = suite.poll(); if (r != null) h.post(r); }

    private boolean abonner(BluetoothGatt g, UUID service, UUID mesure) {
        BluetoothGattService s = g.getService(service);
        BluetoothGattCharacteristic c = s == null ? null : s.getCharacteristic(mesure);
        if (c == null || !g.setCharacteristicNotification(c, true)) return false;
        BluetoothGattDescriptor d = c.getDescriptor(CCCD);
        if (d == null) return true;
        byte[] v = (c.getProperties() & BluetoothGattCharacteristic.PROPERTY_INDICATE) != 0 && (c.getProperties() & BluetoothGattCharacteristic.PROPERTY_NOTIFY) == 0
                ? BluetoothGattDescriptor.ENABLE_INDICATION_VALUE : BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE;
        suite.add(() -> noter(g, d, v));
        return true;
    }

    @SuppressWarnings("deprecation")
    private void noter(BluetoothGatt g, BluetoothGattDescriptor d, byte[] v) {
        if (Build.VERSION.SDK_INT >= 33) g.writeDescriptor(d, v); else { d.setValue(v); g.writeDescriptor(d); }
    }

    @SuppressWarnings("deprecation")
    private void ecrire(BluetoothGatt g, BluetoothGattCharacteristic c, byte[] v) {
        if (Build.VERSION.SDK_INT >= 33) g.writeCharacteristic(c, v, BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT); else { c.setValue(v); g.writeCharacteristic(c); }
    }

    private void recu(UUID u, byte[] v) {
        if (v == null || v.length == 0) return;
        StringBuilder s = new StringBuilder();
        for (byte b : v) s.append(String.format("%02x", b));
        js.accept("window.assistbinBle&&assistbinBle('" + u + "','" + s + "')");
    }

    void fermer() {
        arreter();
        suite.clear();
        relie = false;
        BluetoothGatt g = gatt;
        gatt = null;
        if (g != null) { g.disconnect(); g.close(); }
    }
}
