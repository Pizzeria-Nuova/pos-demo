package app.consegne;

import android.annotation.SuppressLint;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.bluetooth.BluetoothDevice;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

/** 2.1: il Bluetooth dell'auto scelta accende la modalità auto. App aperta = subito; chiusa = un avviso, un tocco (Android non lascia aprire le app da sole). */
public class CarBt extends BroadcastReceiver {
  static final int ID = 31;
  static SharedPreferences sp(Context c) { return c.getSharedPreferences("carbt", 0); }
  static boolean on(Context c) { return sp(c).getBoolean("in", false); }
  @SuppressLint("MissingPermission")
  @Override public void onReceive(Context c, Intent i) {
    String a = i.getAction(), want = sp(c).getString("addr", ""); BluetoothDevice d = i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE);
    if (want.isEmpty() || d == null || !want.equalsIgnoreCase(d.getAddress())) return; boolean in = BluetoothDevice.ACTION_ACL_CONNECTED.equals(a); if (!in && !BluetoothDevice.ACTION_ACL_DISCONNECTED.equals(a)) return;
    sp(c).edit().putBoolean("in", in).putLong("at", System.currentTimeMillis()).apply(); NotificationManager m = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
    MainActivity.car(in ? "bt1" : "bt0"); if (!in || MainActivity.front) { m.cancel(ID); return; }
    boolean it = "it".equals(sp(c).getString("lang", "ar")); m.createNotificationChannel(new NotificationChannel("auto_1", it ? "Auto collegata" : "العربية اتوصلت", NotificationManager.IMPORTANCE_HIGH));
    PendingIntent p = PendingIntent.getActivity(c, ID, new Intent(c, MainActivity.class).putExtra("go", "car").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    m.notify(ID, new Notification.Builder(c, "auto_1").setSmallIcon(R.drawable.ic_stat).setContentTitle(it ? "🚗 Sei in auto" : "🚗 إنت في العربية").setContentText(it ? "Tocca: consegne, mappa e chiamate" : "دوس: التوصيلات والخريطة والمكالمات").setContentIntent(p).setAutoCancel(true).setTimeoutAfter(20 * 60_000L).setCategory(Notification.CATEGORY_NAVIGATION).build());
  }
}
