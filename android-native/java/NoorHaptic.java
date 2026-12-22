package com.noor.tasbih;

import android.content.Context;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;

/**
 * الاهتزاز الأصلي لأندرويد. لا نعتمد على navigator.vibrate داخل WebView لأنه غير موثوق.
 * Native Android haptics. navigator.vibrate() inside a WebView is unreliable, so every tap goes through here.
 *
 *  - Android 12+ (API 31): VibratorManager.getDefaultVibrator()
 *  - Android 8+  (API 26): VibrationEffect (one-shot / waveform, with amplitude when the motor supports it)
 *  - Older: the legacy Vibrator.vibrate(long[]) call
 */
final class NoorHaptic {
    private NoorHaptic() {}

    private static Vibrator cached;

    static synchronized Vibrator get(Context ctx) {
        if (cached != null) return cached;
        Context app = ctx.getApplicationContext() != null ? ctx.getApplicationContext() : ctx;
        try {
            if (Build.VERSION.SDK_INT >= 31) {
                VibratorManager vm = (VibratorManager) app.getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
                if (vm != null) cached = vm.getDefaultVibrator();
            }
        } catch (Exception ignored) {
            cached = null;
        }
        if (cached == null) cached = (Vibrator) app.getSystemService(Context.VIBRATOR_SERVICE);
        return cached;
    }

    static boolean has(Vibrator v) {
        try {
            return v != null && v.hasVibrator();
        } catch (Exception e) {
            return false;
        }
    }

    static boolean hasAmplitude(Vibrator v) {
        try {
            return Build.VERSION.SDK_INT >= 26 && v != null && v.hasAmplitudeControl();
        } catch (Exception e) {
            return false;
        }
    }

    // ---- الأنماط: tick = لمسة خفيفة، double = حبّة مفصلية (33 أو الهدف)، long = إتمام مرحلة، done = إتمام الذكر كله ----
    // المدد بالميلي ثانية. الأطوال لا تقل عن 25 ملّي ثانية كي تُحَسّ على المحرّكات الضعيفة.
    private static final long[] TICK_T = {28}, TICK_L = {0, 28};
    private static final int[] TICK_A = {110};
    private static final long[] DOUBLE_T = {35, 70, 35}, DOUBLE_L = {0, 35, 70, 35};
    private static final int[] DOUBLE_A = {200, 0, 200};
    private static final long[] LONG_T = {40, 50, 60, 60}, LONG_L = {0, 210};
    private static final int[] LONG_A = {70, 120, 180, 110};
    private static final long[] DONE_T = {110, 70, 110, 70, 230}, DONE_L = {0, 110, 70, 110, 70, 230};
    private static final int[] DONE_A = {160, 0, 160, 0, 255};
    private static final long[] TEST_T = {28, 300, 35, 70, 35, 300, 40, 50, 60, 60}, TEST_L = {0, 28, 300, 35, 70, 35, 300, 210};
    private static final int[] TEST_A = {110, 0, 200, 0, 200, 0, 70, 120, 180, 110};

    /** @return true إذا أُرسل الأمر إلى المحرّك */
    static boolean play(Context ctx, String kind) {
        Vibrator v = get(ctx);
        if (!has(v)) return false;
        boolean amp = hasAmplitude(v);
        switch (kind == null ? "tick" : kind) {
            case "double": return wave(v, amp, DOUBLE_T, DOUBLE_A, DOUBLE_L);
            case "long": return wave(v, amp, LONG_T, LONG_A, LONG_L);
            case "done": return wave(v, amp, DONE_T, DONE_A, DONE_L);
            case "test": return wave(v, amp, TEST_T, TEST_A, TEST_L);
            default: return wave(v, amp, TICK_T, TICK_A, TICK_L);
        }
    }

    /** نمط حرّ بسيط: [اهتزاز، توقف، اهتزاز، ...] بالميلي ثانية (تُقصّ القيم وعددها) */
    static boolean pattern(Context ctx, long[] onOff) {
        Vibrator v = get(ctx);
        if (!has(v) || onOff == null || onOff.length == 0) return false;
        int n = Math.min(onOff.length, 12);
        long[] t = new long[n + 1]; // العنصر الأول: انتظار قبل أول اهتزاز
        for (int i = 0; i < n; i++) t[i + 1] = Math.max(0, Math.min(500, onOff[i]));
        return wave(v, false, null, null, t);
    }

    private static boolean wave(Vibrator v, boolean amp, long[] t, int[] a, long[] legacy) {
        try {
            if (Build.VERSION.SDK_INT >= 26) {
                if (amp && t != null && a != null) {
                    if (t.length == 1) v.vibrate(VibrationEffect.createOneShot(t[0], a[0]));
                    else v.vibrate(VibrationEffect.createWaveform(t, a, -1));
                } else {
                    v.vibrate(VibrationEffect.createWaveform(legacy, -1));
                }
            } else {
                v.vibrate(legacy, -1);
            }
            return true;
        } catch (Exception e) {
            // الاهتزاز تحسين فقط: لا نُفشل العدّ بسببه
            return false;
        }
    }
}
