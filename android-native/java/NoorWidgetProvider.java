package com.noor.tasbih;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.widget.RemoteViews;

import org.json.JSONException;
import org.json.JSONObject;

/**
 * ودجت الشاشة الرئيسية: اسم الذكر الحالي، العدّ/الهدف، وزر +1.
 * الضغط على الزر يزيد العدّ هنا ويُسجَّل في "pending"، ثم يُضاف إلى بيانات التطبيق عند فتحه.
 * الضغط على باقي الودجت يفتح التطبيق.
 */
public class NoorWidgetProvider extends AppWidgetProvider {
    static final String PREFS = "noor_widget";
    static final String ACTION_PLUS = "com.noor.tasbih.WIDGET_PLUS";
    static final Object LOCK = new Object();

    private static int flags() {
        return PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
    }

    static RemoteViews build(Context ctx) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.noor_widget);
        String name = sp.getString("name", "");
        int shown = sp.getInt("shown", 0), size = sp.getInt("size", 0);
        v.setTextViewText(R.id.w_name, name.isEmpty() ? ctx.getString(R.string.app_name) : name);
        v.setTextViewText(R.id.w_count, String.valueOf(shown));
        v.setTextViewText(R.id.w_of, size > 0 ? "/" + size : "\u221E");
        Intent launch = ctx.getPackageManager().getLaunchIntentForPackage(ctx.getPackageName());
        if (launch != null) {
            v.setOnClickPendingIntent(R.id.w_root, PendingIntent.getActivity(ctx, 0, launch, flags()));
        }
        Intent plus = new Intent(ctx, NoorWidgetProvider.class).setAction(ACTION_PLUS);
        v.setOnClickPendingIntent(R.id.w_plus, PendingIntent.getBroadcast(ctx, 1, plus, flags()));
        return v;
    }

    static void updateAll(Context ctx) {
        AppWidgetManager m = AppWidgetManager.getInstance(ctx);
        int[] ids = m.getAppWidgetIds(new ComponentName(ctx, NoorWidgetProvider.class));
        if (ids == null || ids.length == 0) return;
        RemoteViews v = build(ctx);
        for (int id : ids) m.updateAppWidget(id, v);
    }

    /** +1 من الودجت: لا يتجاوز عدد الذكر الحالي (إن كان له عدد). */
    static void plus(Context ctx) {
        boolean counted = false;
        synchronized (LOCK) {
            SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            String mode = sp.getString("mode", ""), item = sp.getString("item", "");
            int shown = sp.getInt("shown", 0), size = sp.getInt("size", 0);
            if (!mode.isEmpty() && !(size > 0 && shown >= size)) {
                String key = mode + "|" + item;
                try {
                    JSONObject p = new JSONObject(sp.getString("pending", "{}"));
                    p.put(key, p.optInt(key, 0) + 1);
                    sp.edit().putString("pending", p.toString()).putInt("shown", shown + 1).apply();
                    counted = true;
                } catch (JSONException ignored) {
                    // حالة تالفة: نتجاهل الضغطة بدل أن نُفسد البيانات
                }
            }
        }
        if (counted) buzz(ctx);
    }

    private static void buzz(Context ctx) {
        try {
            Vibrator vib = (Vibrator) ctx.getSystemService(Context.VIBRATOR_SERVICE);
            if (vib == null || !vib.hasVibrator()) return;
            if (Build.VERSION.SDK_INT >= 26) vib.vibrate(VibrationEffect.createOneShot(15, VibrationEffect.DEFAULT_AMPLITUDE));
            else vib.vibrate(15);
        } catch (Exception ignored) {
        }
    }

    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (intent != null && ACTION_PLUS.equals(intent.getAction())) {
            plus(ctx);
            updateAll(ctx);
            return;
        }
        super.onReceive(ctx, intent);
    }

    @Override
    public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
        RemoteViews v = build(ctx);
        for (int id : ids) m.updateAppWidget(id, v);
    }
}
