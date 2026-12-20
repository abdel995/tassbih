package com.noor.tasbih;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * جسر بين الواجهة (JavaScript) والأندرويد: أزرار الصوت، الاهتزاز، وحالة الودجت.
 * Bridge between the web UI and Android: volume keys, vibration and the home-screen widget state.
 */
@CapacitorPlugin(name = "NoorNative")
public class NoorNativePlugin extends Plugin {
    /** عندما تكون true تُستهلك أزرار الصوت ويُرسل حدث "volume" إلى الواجهة. */
    static volatile boolean volumeEnabled = false;
    private static NoorNativePlugin instance;

    @Override
    public void load() {
        instance = this;
    }

    @Override
    protected void handleOnDestroy() {
        if (instance == this) instance = null;
    }

    /** يُستدعى من MainActivity. يعيد true إذا وصل الحدث إلى الواجهة. */
    static boolean fireVolume(boolean up) {
        NoorNativePlugin p = instance;
        if (p == null) return false;
        JSObject o = new JSObject();
        o.put("up", up);
        p.notifyListeners("volume", o);
        return true;
    }

    @PluginMethod
    public void setVolumeCounting(PluginCall call) {
        volumeEnabled = Boolean.TRUE.equals(call.getBoolean("enabled", false));
        call.resolve();
    }

    @PluginMethod
    public void vibrate(PluginCall call) {
        try {
            JSArray arr = call.getArray("pattern");
            Vibrator v = (Vibrator) getContext().getSystemService(Context.VIBRATOR_SERVICE);
            if (arr != null && arr.length() > 0 && v != null && v.hasVibrator()) {
                int n = Math.min(arr.length(), 12);
                long[] t = new long[n + 1]; // العنصر الأول: انتظار قبل أول اهتزاز
                t[0] = 0;
                for (int i = 0; i < n; i++) t[i + 1] = Math.max(0, Math.min(500, arr.optLong(i, 0)));
                if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createWaveform(t, -1));
                else v.vibrate(t, -1);
            }
        } catch (Exception ignored) {
            // الاهتزاز تحسين فقط: لا نُفشل العدّ بسببه
        }
        call.resolve();
    }

    /** يحفظ الذكر الحالي وعدّه ليعرضه الودجت. */
    @PluginMethod
    public void syncWidget(PluginCall call) {
        Context ctx = getContext();
        synchronized (NoorWidgetProvider.LOCK) {
            Integer shown = call.getInt("shown", 0);
            Integer size = call.getInt("size", 0);
            ctx.getSharedPreferences(NoorWidgetProvider.PREFS, Context.MODE_PRIVATE).edit()
                .putString("mode", call.getString("mode", ""))
                .putString("item", call.getString("item", ""))
                .putString("name", call.getString("name", ""))
                .putInt("shown", shown == null ? 0 : shown)
                .putInt("size", size == null ? 0 : size)
                .apply();
        }
        NoorWidgetProvider.updateAll(ctx);
        call.resolve();
    }

    /** ضغطات "+1" التي جرت على الودجت والتطبيق مغلق. تُسلَّم مرة واحدة ثم تُصفَّر. */
    @PluginMethod
    public void takePendingDelta(PluginCall call) {
        String pend;
        synchronized (NoorWidgetProvider.LOCK) {
            SharedPreferences sp = getContext().getSharedPreferences(NoorWidgetProvider.PREFS, Context.MODE_PRIVATE);
            pend = sp.getString("pending", "{}");
            sp.edit().putString("pending", "{}").apply();
        }
        JSObject o = new JSObject();
        o.put("pending", pend);
        call.resolve(o);
    }
}
