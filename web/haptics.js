/* الاهتزاز: مسار أصلي في تطبيق الأندرويد، و navigator.vibrate في المتصفح.
   Haptics: native Android path inside the APK, navigator.vibrate() in the browser (fails quietly where unsupported, e.g. iOS Safari). */
(function () {
'use strict';
// أطوال لا تقل عن ~25ms كي تُحَسّ على محرّكات الهواتف الضعيفة
const PAT = {
  tick: [26],                         // لمسة خفيفة
  double: [32, 70, 32],               // حبّة مفصلية (كل 33 أو الهدف)
  long: [160],                        // إتمام مرحلة: نبضة أطول وألطف
  done: [110, 70, 110, 70, 230],      // إتمام الذكر كله
  test: [26, 300, 32, 70, 32, 300, 160]
};

window.NoorHaptics = function (opts) {
  // opts.enabled(): هل الاهتزاز مفعّل في الإعدادات؟  opts.native(): الإضافة الأصلية أو null
  let deferred = null;

  function web(kind) {
    if (!navigator.vibrate) return 'unsupported';
    const ua = navigator.userActivation;
    // كروم يمنع الاهتزاز حتى يحدث تفاعل فعلي. على اللمس لا يُحتسب pointerdown، فنؤجّل أول نبضة إلى pointerup
    if (ua && !ua.hasBeenActive) { deferred = kind; return 'waiting'; }
    try { return navigator.vibrate(PAT[kind]) ? 'web' : 'blocked'; } catch (e) { return 'error'; }
  }
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(n => addEventListener(n, () => {
    if (!deferred) return;
    const k = deferred; deferred = null;
    try { navigator.vibrate(PAT[k]); } catch (e) {}
  }, { capture: true, passive: true }));

  function fire(kind) {
    if (!opts.enabled()) return 'off';
    const nn = opts.native();
    if (nn) {
      try {
        const p = nn.haptic({ kind });
        if (p && p.catch) p.catch(() => web(kind)); // الإضافة غير موجودة في هذا التطبيق: نرجع إلى المتصفح
        return 'native';
      } catch (e) { return web(kind); }
    }
    return web(kind);
  }

  // زر "جرّب الاهتزاز": يعيد وصفاً لما حدث كي تُعرض رسالة مفيدة
  async function test() {
    if (!opts.enabled()) return { via: 'off' };
    const nn = opts.native();
    if (nn) {
      try {
        const r = await nn.haptic({ kind: 'test' });
        return { via: 'native', ok: !!(r && r.ok), has: !(r && r.has === false), amp: !!(r && r.amp) };
      } catch (e) { /* نكمل بمسار المتصفح */ }
    }
    if (!navigator.vibrate) return { via: 'unsupported' };
    try { return { via: 'web', ok: !!navigator.vibrate(PAT.test) }; } catch (e) { return { via: 'web', ok: false }; }
  }
  return { fire, test, PAT };
};
})();
