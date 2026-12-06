package eu.rahtis.nextstop;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Следующая точка рейса в шторке и на экране блокировки (06.12.2026, этап 7).
 *
 * Android: постоянное тихое уведомление в своём канале. Отсчёт до
 * планового времени (или оценки прибытия) ведёт сама система —
 * хронометр уведомления, приложению работать в фоне не нужно. Нажатие
 * открывает приложение.
 */
@CapacitorPlugin(name = "NextStop")
public class NextStopPlugin extends Plugin {

    private static final String CHANNEL = "next_stop";
    private static final int NOTIFICATION_ID = 4711;

    @PluginMethod
    public void isAvailable(PluginCall call) {
        JSObject result = new JSObject();
        result.put("available", canNotify());
        call.resolve(result);
    }

    @PluginMethod
    public void show(PluginCall call) {
        Context context = getContext();
        if (!canNotify()) {
            JSObject result = new JSObject();
            result.put("started", false);
            result.put("disabled", true);
            call.resolve(result);
            return;
        }
        ensureChannel(context, call.getString("channelName", "RAHTIS"));

        String title = call.getString("title", "");
        String place = call.getString("place", "");
        String address = call.getString("address", "");
        String step = call.getString("step", "");
        String ref = call.getString("ref", "");
        boolean arrived = Boolean.TRUE.equals(call.getBoolean("arrived", false));
        Long eta = millis(call.getDouble("etaAtMs"));
        Long planned = millis(call.getDouble("plannedAtMs"));
        Long target = eta != null ? eta : planned;

        String line = place.isEmpty() ? address : (address.isEmpty() ? place : place + " · " + address);
        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL)
            .setSmallIcon(context.getApplicationInfo().icon)
            .setContentTitle(step.isEmpty() ? title : step + " · " + title)
            .setContentText(line)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(line))
            .setSubText(arrived ? call.getString("arrivedLabel", "") : ref)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setSilent(true)
            .setCategory(NotificationCompat.CATEGORY_NAVIGATION)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setPriority(NotificationCompat.PRIORITY_LOW);

        if (!arrived && target != null && target > System.currentTimeMillis()) {
            builder.setWhen(target).setShowWhen(true).setUsesChronometer(true).setChronometerCountDown(true);
        } else if (target != null) {
            builder.setWhen(target).setShowWhen(true);
        } else {
            builder.setShowWhen(false);
        }

        Intent launch = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        if (launch != null) {
            launch.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            builder.setContentIntent(PendingIntent.getActivity(context, 0, launch, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        }

        try {
            NotificationManagerCompat.from(context).notify(NOTIFICATION_ID, builder.build());
        } catch (SecurityException e) {
            call.reject("notification permission missing");
            return;
        }
        JSObject result = new JSObject();
        result.put("started", true);
        call.resolve(result);
    }

    @PluginMethod
    public void end(PluginCall call) {
        NotificationManagerCompat.from(getContext()).cancel(NOTIFICATION_ID);
        call.resolve();
    }

    private boolean canNotify() {
        Context context = getContext();
        if (Build.VERSION.SDK_INT >= 33
            && ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            return false;
        }
        return NotificationManagerCompat.from(context).areNotificationsEnabled();
    }

    private static void ensureChannel(Context context, String name) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (manager == null || manager.getNotificationChannel(CHANNEL) != null) return;
        NotificationChannel channel = new NotificationChannel(CHANNEL, name, NotificationManager.IMPORTANCE_LOW);
        channel.setShowBadge(false);
        manager.createNotificationChannel(channel);
    }

    /* Время приходит числом миллисекунд: java.time на Android 7 (minSdk 24) нет. */
    private static Long millis(Double value) {
        if (value == null || value <= 0) return null;
        return value.longValue();
    }
}
