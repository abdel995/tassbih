(() => {
'use strict';
const $ = id => document.getElementById(id);
const TAU = Math.PI * 2;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const I = window.I18N;

/* ---------- الأذكار ---------- */
const TASBIH = [
  { text: 'سُبْحَانَ اللَّهِ', short: 'سبحان الله', latin: 'Subhanallah', en: 'Glory be to Allah' },
  { text: 'الْحَمْدُ لِلَّهِ', short: 'الحمد لله', latin: 'Alhamdulillah', en: 'All praise is due to Allah' },
  { text: 'اللَّهُ أَكْبَرُ', short: 'الله أكبر', latin: 'Allahu Akbar', en: 'Allah is the Greatest' }
];
const ISTIGHFAR = {
  short: { text: 'أَسْتَغْفِرُ اللَّهَ', latin: 'Astaghfirullah', en: 'I seek forgiveness from Allah' },
  tawba: { text: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', latin: 'Astaghfirullah wa atubu ilayh', en: 'I seek forgiveness from Allah and turn to Him in repentance' }
};
const SALAWAT = {
  short: { text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', latin: 'Allahumma salli wa sallim ala nabiyyina Muhammad', en: 'O Allah, send prayers and peace upon our Prophet Muhammad' },
  ibrahim: { text: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ', latin: 'Allahumma salli ala Muhammad wa ala ali Muhammad, kama sallayta ala Ibrahim wa ala ali Ibrahim, innaka Hamidun Majid. Allahumma barik ala Muhammad wa ala ali Muhammad, kama barakta ala Ibrahim wa ala ali Ibrahim, innaka Hamidun Majid', en: 'O Allah, send prayers upon Muhammad and the family of Muhammad, as You sent prayers upon Ibrahim and the family of Ibrahim; You are Praiseworthy and Glorious. O Allah, bless Muhammad and the family of Muhammad, as You blessed Ibrahim and the family of Ibrahim; You are Praiseworthy and Glorious.' }
};
const TAHLIL = {
  ar: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
  latin: 'La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamd, wa huwa ala kulli shay’in qadir',
  en: 'There is no god but Allah alone, with no partner. His is the dominion and His is the praise, and He is able to do all things.'
};
const COLS = { sabah: { daily: true }, masa: { daily: true }, sunnah: { daily: false } };
(window.OCC || []).forEach(p => { COLS[p.mode] = { daily: false, pack: true }; }); // حقائب المناسبات تُعامَل كأوراد متسلسلة
const isCol = (m = S.mode) => m in COLS;
const seqOf = m => !!(COLS[m] && (COLS[m].daily || COLS[m].pack)); // وِرد يُتمّ عنصراً بعد عنصر ثم تظهر شاشة الإتمام
const BUILTIN = ['tasbih', 'istighfar', 'salawat'];
const isCustom = (m = S.mode) => typeof m === 'string' && m.startsWith('c_');
const isOcc = (m = S.mode) => !!(COLS[m] && COLS[m].pack);

/* ---------- الحالة ---------- */
const KEY = 'noor-tasbih-v1';
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
let saved = null;
try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
const defaults = () => ({
  mode: 'tasbih', counts: { tasbih: 0, istighfar: 0, salawat: 0 },
  rounds: { tasbih: 0, istighfar: 0, salawat: 0, sabah: 0, masa: 0, sunnah: 0 },
  col: { sabah: { i: 0, c: {} }, masa: { i: 0, c: {} }, sunnah: { i: 0, c: {} } }, colDay: dayKey(),
  istForm: 'short', salForm: 'short', salTarget: 100,
  sound: true, soundType: 'wood', vibe: true, wake: true, voice: false,
  lang: saved ? 'ar' : (/^ar/i.test(navigator.language || '') ? 'ar' : 'en'), // من لم يخزّن لغة (نسخة قديمة) يبقى عربياً
  remMorn: true, tMorn: '09:30', remEve: true, tEve: '18:00', remHour: true, hFrom: 7, hTo: 22, nlang: 'same', asked: false,
  day: dayKey(), today: 0, all: 0,
  hist: {}, longest: 0, goal: { type: 'taps', taps: 100 }, custom: [], fs: 1, hc: false, vol: false,
  sky: 'nebula', bead: 'glass', con: true, geo: true, tilt: true, moon: true, pace: false, hAdj: 0,
  chains: presetChains(), run: null,
  pray: false, ploc: { k: '', lat: 0, lon: 0 }, pmeth: 'mwl', hanafi: false, pref: 'fajr', poff: 10
});
function presetChains() { // قائمتان جاهزتان: الصباح والمساء
  const tail = () => [{ m: 'istighfar' }, { m: 'salawat', n: 100 }];
  return [{ id: 'morning', pre: 'morning', name: '', steps: [{ m: 'sabah' }, ...tail()] }, { id: 'evening', pre: 'evening', name: '', steps: [{ m: 'masa' }, ...tail()] }];
}
const S = defaults();
if (saved) Object.assign(S, saved, {
  counts: { ...S.counts, ...saved.counts }, rounds: { ...S.rounds, ...saved.rounds }, col: { ...S.col, ...saved.col }, colDay: saved.colDay || saved.day,
  goal: { ...S.goal, ...(saved.goal && typeof saved.goal === 'object' ? saved.goal : {}) },
  hist: saved.hist && typeof saved.hist === 'object' ? saved.hist : {}, custom: Array.isArray(saved.custom) ? saved.custom : []
});
const cu = (m = S.mode) => S.custom.find(c => 'c_' + c.id === m);
const modeOk = m => m in COLS || BUILTIN.includes(m) || (isCustom(m) && !!cu(m));
const chainModeOk = m => typeof m === 'string' && (m in COLS ? m !== 'sunnah' : BUILTIN.includes(m) || (isCustom(m) && !!cu(m) && cu(m).n > 0));
function ensure() { // عدّادات الأوراد الجديدة والأذكار الخاصة تُنشأ عند الحاجة
  for (const m in COLS) { if (!S.col[m]) S.col[m] = { i: 0, c: {} }; if (typeof S.rounds[m] !== 'number') S.rounds[m] = 0; }
  S.custom.forEach(c => { const m = 'c_' + c.id; if (typeof S.counts[m] !== 'number') S.counts[m] = 0; if (typeof S.rounds[m] !== 'number') S.rounds[m] = 0; });
  if (!modeOk(S.mode)) S.mode = 'tasbih';
  if (!Array.isArray(S.chains)) S.chains = presetChains();
  S.chains = S.chains.filter(c => c && typeof c.id === 'string' && Array.isArray(c.steps)).slice(0, 12);
  S.chains.forEach(c => { c.steps = c.steps.filter(st => st && chainModeOk(st.m)).slice(0, 8); });
  S.chains = S.chains.filter(c => c.steps.length);
  const rc = S.run && S.chains.find(c => c.id === S.run.id);
  if (!rc || !(S.run.i >= 0 && S.run.i < rc.steps.length)) S.run = null;
  if (!S.ploc || typeof S.ploc !== 'object') S.ploc = { k: '', lat: 0, lon: 0 };
}
ensure();
let locked = false; // قفل العدّ: لا يُحفظ بين الجلسات
// الحفظ مؤجَّل قليلاً كي لا تتأخر اللمسة بكتابة التخزين، ويُفرَّغ عند مغادرة التطبيق
let saveT = 0;
const saveNow = () => { clearTimeout(saveT); saveT = 0; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const save = () => { if (!saveT) saveT = setTimeout(saveNow, 400); };
addEventListener('pagehide', saveNow);
addEventListener('freeze', saveNow); // الصفحة تُجمَّد عند مكالمة أو تبديل التطبيق: نحفظ العدّ فوراً
const rollDay = () => {
  if (S.day !== dayKey()) { S.day = dayKey(); S.today = 0; }
  if (S.colDay !== dayKey()) { S.colDay = dayKey(); S.col.sabah = { i: 0, c: {} }; S.col.masa = { i: 0, c: {} }; }
};

/* ---------- الهدف اليومي والسلسلة ---------- */
const keyOf = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const dayNo = k => { const [y, m, d] = String(k).split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const rec = (k = dayKey()) => S.hist[k] || (S.hist[k] = { c: 0, m: false, e: false, g: false });
function streakNow() { // إن لم يتحقق هدف اليوم بعد تُحسب السلسلة من أمس فلا تنقطع قبل انتهاء اليوم
  const d = new Date(), t = S.hist[keyOf(d)], today = !!(t && t.g);
  if (!today) d.setDate(d.getDate() - 1);
  let n = 0;
  for (let r = S.hist[keyOf(d)]; r && r.g; r = S.hist[keyOf(d)]) { n++; d.setDate(d.getDate() - 1); }
  return { n, today };
}
function bestStreak() {
  const days = Object.keys(S.hist).filter(k => S.hist[k] && S.hist[k].g).map(dayNo).filter(Number.isFinite).sort((a, b) => a - b);
  let best = 0, run = 0, prev = -9;
  for (const d of days) { run = d === prev + 1 ? run + 1 : 1; prev = d; if (run > best) best = run; }
  return Math.max(best, S.longest | 0);
}
function evalGoal(silent) {
  rollDay();
  const r = rec();
  if (COL.sabah && allDone('sabah')) r.m = true;
  if (COL.masa && allDone('masa')) r.e = true;
  const was = r.g;
  r.g = S.goal.type === 'adhkar' ? !!(r.m && r.e) : r.c >= Math.max(1, S.goal.taps | 0);
  if (r.g) S.longest = Math.max(S.longest | 0, streakNow().n);
  if (r.g && !was && !silent) goalCelebrate();
}
const bump = d => { const r = rec(); r.c = Math.max(0, r.c + d); evalGoal(d < 0); };
function goalCelebrate() {
  caption(T('goalMet'), 'msg', 3800);
  if (!calm && W) { const [x, y] = centre(); wave(x, y, RR() * 1.1, ORG, 6); burst(x, y, 28, 6, ORG); }
}
const asked = new URLSearchParams(location.search).get('m');
if (asked && (asked in COLS || asked in S.counts)) S.mode = asked;

/* ---------- اللغة ---------- */
let lang = I[S.lang] ? S.lang : 'ar';
const T = (k, ...a) => { const v = I[lang][k] !== undefined ? I[lang][k] : I.ar[k]; return typeof v === 'function' ? v(...a) : v; };
let COL = window.ADHKAR;
function localize() {
  const en = window.ADHKAR_EN;
  if (lang !== 'en' || !en) { COL = window.ADHKAR; return; }
  COL = {};
  for (const m in window.ADHKAR) COL[m] = window.ADHKAR[m].map(it => {
    const e = en[m] && en[m][it.id];
    return e ? { id: it.id, n: it.n, quran: it.quran, title: e.title, text: e.text, src: e.src, virtue: e.virtue, note: e.note } : it;
  });
}
localize();
const shownOf = o => lang === 'en' ? { text: o.latin, latin: '', en: o.en } : { text: o.text, latin: '', en: '' };
const colName = m => T('m_' + m);
const cText = c => lang === 'en' ? (c.en || c.ar || '') : (c.ar || c.en || ''); // نص الذكر الخاص حسب لغة التطبيق
const longCustom = () => isCustom() && !!cu() && cText(cu()).length > (lang === 'en' ? 80 : 70); // النص الطويل يُعرض بشكل صفحة قراءة
const rdr = () => isCol() || longCustom();
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pillName = c => { const t = cText(c).replace(/\s+/g, ' ').trim(); return t.length > 20 ? t.slice(0, 19) + '…' : t; };
const modeLabel = m => isCustom(m) ? esc(cu(m) ? pillName(cu(m)) : '') : T('m_' + m); // قد يحوي وسماً (الصلاة على النبي)

const pos = (m = S.mode) => Math.max(0, Math.min(COL[m].length - 1, S.col[m].i));
const item = () => COL[S.mode][pos()];
const done1 = (m, it) => it.n > 0 && (S.col[m].c[it.id] || 0) >= it.n;
const doneCount = m => COL[m].filter(it => done1(m, it)).length;
const allDone = m => doneCount(m) === COL[m].length;
const get = () => isCol() ? S.col[S.mode].c[item().id] || 0 : S.counts[S.mode] || 0;
const put = v => { if (isCol()) S.col[S.mode].c[item().id] = v; else S.counts[S.mode] = v; };

const target = () => isCol() ? item().n : isCustom() ? (cu() ? cu().n : 0) : S.mode === 'tasbih' ? 99 : S.mode === 'istighfar' ? 100 : S.salTarget; // 0 = مفتوح
let hold = null; // وقفة قصيرة عند اكتمال 33
const markOf = n => n >= 33 ? 33 : n > 1 ? n : 0; // مكان الحبّة البرتقالية
function view() {
  const c = get();
  if (isCol()) {
    const it = item(), n = it.n ? Math.min(c, it.n) : (c ? (c - 1) % 33 + 1 : 0);
    return { key: S.mode + it.id, text: it.text, latin: '', en: '', n, size: it.n || 33, shown: c, pos: c, mark: it.n ? markOf(it.n) : 33, of: it.n ? `/${it.n}` : '∞' };
  }
  if (isCustom()) {
    const q = cu(), t = q.n, n = t ? Math.min(c, t) : (c === 0 ? 0 : (c - 1) % 33 + 1);
    return { key: S.mode, text: cText(q).trim(), latin: lang === 'en' ? q.tr || '' : '', en: lang === 'en' ? q.mean || '' : '', n, size: t || 33, shown: c, pos: c, mark: t ? markOf(t) : 33, of: t ? `/${t}` : '∞' };
  }
  if (S.mode === 'tasbih') {
    let p = Math.min(2, Math.floor(c / 33));
    if (hold !== null) p = hold;
    return { ...shownOf(TASBIH[p]), n: c - p * 33, size: 33, shown: c - p * 33, pos: c, mark: 33, of: '/33', phase: p };
  }
  if (S.mode === 'istighfar') return { ...shownOf(ISTIGHFAR[S.istForm]), n: c, size: 100, shown: c, pos: c, mark: 33, of: '/100' };
  const t = S.salTarget, n = t ? c : (c === 0 ? 0 : (c - 1) % 33 + 1);
  return { ...shownOf(SALAWAT[S.salForm]), n, size: t || 33, shown: c, pos: c, mark: t ? markOf(t) : 33, of: t ? `/${t}` : '∞' };
}

/* ---------- الصوت: مؤثرات مولّدة، بلا ألحان ---------- */
let ac, out, noiseBuf;
function audio() {
  if (!S.sound) return null;
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return null;
  if (!ac) {
    ac = new C();
    const comp = ac.createDynamicsCompressor();
    comp.connect(ac.destination);
    out = ac.createGain(); out.gain.value = .9; out.connect(comp);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function env(gain, t, peak, attack, decay) {
  gain.gain.setValueAtTime(.0001, t);
  gain.gain.exponentialRampToValueAtTime(peak, t + attack);
  gain.gain.exponentialRampToValueAtTime(.0001, t + attack + decay);
}
function noise({ at = 0, type = 'bandpass', from = 1000, to = from, q = 1, peak = .3, attack = .002, decay = .05 }) {
  const t = ac.currentTime + at, end = t + attack + decay;
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = noiseBuf; f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, end);
  env(g, t, peak, attack, decay);
  src.connect(f).connect(g).connect(out);
  src.start(t, Math.random()); src.stop(end + .03);
}
function sweep({ at = 0, from, to, peak = .2, attack = .003, decay = .1 }) {
  const t = ac.currentTime + at, end = t + attack + decay;
  const o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, end);
  env(g, t, peak, attack, decay);
  o.connect(g).connect(out); o.start(t); o.stop(end + .03);
}
const sfx = {
  tap() {
    if (!audio()) return;
    const v = .92 + Math.random() * .16;
    if (S.soundType === 'wood') {
      noise({ from: 2300 * v, q: 7, peak: .9, decay: .028 });
      noise({ from: 760 * v, q: 9, peak: .8, decay: .06 });
      noise({ at: .022, from: 1700 * v, q: 8, peak: .25, decay: .02 });
    } else if (S.soundType === 'water') {
      sweep({ from: 420 * v, to: 1500 * v, peak: .28, decay: .085 });
      noise({ from: 3200, q: 3, peak: .12, decay: .018 });
    } else {
      sweep({ from: 2600 * v, to: 180, peak: .2, decay: .07 });
      noise({ type: 'highpass', from: 6500, peak: .22, decay: .022 });
    }
  },
  phase() {
    if (!audio()) return;
    noise({ from: 220, to: 4800, q: 2.2, peak: .5, attack: .4, decay: .35 });
    sweep({ at: .4, from: 150, to: 45, peak: .45, decay: .35 });
    sparkle(.45, 14);
  },
  done() {
    if (!audio()) return;
    noise({ from: 150, to: 6000, q: 1.6, peak: .6, attack: .75, decay: .5 });
    sweep({ at: .75, from: 130, to: 32, peak: .7, decay: .9 });
    noise({ at: .75, type: 'lowpass', from: 3500, to: 120, peak: .4, decay: 1.4 });
    sparkle(.8, 45);
  },
  item() { if (!audio()) return; noise({ from: 400, to: 3600, q: 2.4, peak: .34, attack: .14, decay: .2 }); sparkle(.16, 9); },
  whoosh(up) { if (audio()) noise({ from: up ? 350 : 2600, to: up ? 2600 : 250, q: 2.5, peak: .28, attack: .09, decay: .2 }); },
  click() { if (audio()) noise({ from: 1400, q: 5, peak: .35, decay: .03 }); }
};
function sparkle(start, k) {
  for (let i = 0; i < k; i++) noise({ at: start + Math.random() * k * .028, from: 3500 + Math.random() * 6000, q: 18, peak: .12 + Math.random() * .2, decay: .035 });
}
// الاهتزاز: مسار أصلي في الأندرويد (VibratorManager / VibrationEffect) وnavigator.vibrate في المتصفح. S.vibe يُفحص قبل كل نبضة
const HP = window.NoorHaptics ? window.NoorHaptics({ enabled: () => !!S.vibe, native: () => NN }) : { fire() {}, test: async () => ({ via: 'unsupported' }) };
const buzz = k => HP.fire(k);

/* ---------- الرسوم ---------- */
// تُرسم الطبقات الثقيلة (السديم، الكواكب، الشمس، الحبّات) مرة واحدة في صور صغيرة ثم تُنسخ كل إطار،
// وتهدأ الرسوم حين لا تتحرك الحبّات ولا الجسيمات، فيبقى التطبيق سلساً حتى على الهواتف المتواضعة.
const sky = $('sky'), beads = $('beads'), fx = $('fx');
const sx = sky.getContext('2d', { alpha: false }), bx = beads.getContext('2d'), fxx = fx.getContext('2d');
const PAD = 36; // هامش إضافي فوق وتحت لوحة الحبّات كي لا تُقَصّ الهالات
let W = 0, H = 0, SD = 1, BW = 0, BH = 0, BT = 0, stars = [], parts = [], waves = [];
let energy = 0, flash = 0, cur = null;
let bpos = 0, bvel = 0, beadSp = 30, beadSag = 0, beadYc = 0, sunY = 0, beadsDirty = true;
let cen = [0, 0], cenDirty = true;
const TEAL = [150, 215, 230], ORG = [255, 140, 70], WHITE = [255, 255, 255];
const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const col = (a, c = WHITE) => rgba(c, a);
const RR = () => Math.max(70, Math.min(W, H) * .24);
const dpr = cap => Math.min(devicePixelRatio || 1, cap);
const sprite = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

// لون السديم لكل ورد: [بارد، دافئ]
const TINT = {
  tasbih: [[26, 104, 118], [164, 90, 58]],
  istighfar: [[30, 92, 124], [150, 80, 66]],
  salawat: [[26, 112, 100], [176, 116, 52]],
  sabah: [[40, 112, 122], [222, 146, 52]],
  masa: [[38, 58, 140], [128, 62, 142]],
  sunnah: [[40, 92, 128], [176, 62, 104]]
};
TINT.custom = [[58, 80, 138], [150, 88, 158]];
(window.OCC || []).forEach(p => { TINT[p.mode] = p.tint; }); // لون السماء لكل حقيبة
let tintMode = 'tasbih', nebMode = '', nebA = null, nebB = null, nebT = 1;
const nebCache = new Map(), planetCache = new Map();
let sunSpr = null, glowSpr = null, starGlow = null, beadSpr = null, beadGlowSpr = null, orbGlowSpr = null;
let skyForce = true, shimmer = 0, shoot = null, pulses = [], nebDur = 450, skyPhase = 'night';
let conN = 0, conPulse = 0, conSpr = null, conKey = '', moonShow = false, moonSpr = null;
const par = { x: 0, y: 0 }, tgt = { x: 0, y: 0 };
let parMoving = false, tiltOn = false, beadStr = 'rgba(200,225,235,.38)', beadA = 1;
const NT = window.NoorTime;
// ألوان السماء حسب الوقت: فجر (نيلي وذهب هادئ)، نهار (أزرق سماوي عميق)، مغرب (بنفسجي وأفق كهرماني)، ليل (كحلي عميق)
const PHASES = {
  dawn: { base: '#080b24', tint: [[62, 66, 152], [236, 184, 96]], star: .8 },
  day: { base: '#061431', tint: [[26, 90, 170], [88, 148, 214]], star: .5 },
  dusk: { base: '#12081f', tint: [[92, 48, 130], [240, 144, 58]], star: .85 },
  night: { base: '#03050d', tint: [[22, 42, 104], [40, 76, 138]], star: 1.2 }
};
const skyKey = () => S.sky === 'black' ? 'black' : S.sky === 'auto' ? 'auto:' + skyPhase : tintMode;

function fit(cv, ctx, w, h, cap) {
  const d = dpr(cap);
  cv.width = Math.max(1, Math.round(w * d)); cv.height = Math.max(1, Math.round(h * d));
  ctx.setTransform(d, 0, 0, d, 0, 0);
  return d;
}
function makeStars() {
  stars = Array.from({ length: Math.min(110, W * H / 4200 | 0) }, () => ({ x: Math.random() * W, y: Math.random() * H, z: .25 + Math.random() * .75, p: Math.random() * TAU, big: Math.random() < .07 }));
}
function resize() {
  const w = sky.clientWidth, h = sky.clientHeight;
  if (w && h && (w !== W || h !== H)) {
    W = w; H = h;
    SD = fit(sky, sx, W, H, 1.5); fit(fx, fxx, W, H, 1.5);
    makeStars(); nebCache.clear(); planetCache.clear(); nebMode = ''; sunSpr = null; beadsDirty = true; conSpr = null; skyForce = true;
  }
  const g = $('sunGap').getBoundingClientRect();
  sunY = g.height > 10 ? g.top + g.height / 2 : document.querySelector('footer').getBoundingClientRect().top - 34;
  sunY = Math.max(H * .62, Math.min(sunY, H - 70));
  cenDirty = true; skyForce = true;
}
function resizeBeads() {
  const w = beads.clientWidth, t = beads.clientHeight;
  if (!w || t - 2 * PAD < 20) return;
  if (w !== BW || t !== BT) { BW = w; BT = t; BH = BT - 2 * PAD; fit(beads, bx, BW, BT, 2); beadsDirty = true; }
  beadSp = Math.max(20, Math.min(BW / 13, 36, BH / 3.3));
  const rc = beadSp * .58, er = beadSp * .36;
  beadSag = Math.max(0, Math.min(beadSp * 2.2, BH - 4 - er - 1.75 * rc));
  beadYc = (BH + beadSag + er - 1.75 * rc) / 2;
  cenDirty = true; beadsDirty = true;
}
function star8(c, x, y, r, a, inner = .7654) {
  c.beginPath();
  for (let i = 0; i < 16; i++) {
    const t = a + i * TAU / 16, q = i % 2 ? r * inner : r;
    c[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * q, y + Math.sin(t) * q);
  }
  c.closePath();
}

/* السديم: يُرسم مرة واحدة لكل ورد بنصف الدقة ثم يمتزج مع السابق */
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function nebulaFor(mode) {
  let c = nebCache.get(mode);
  if (c) return c;
  const k = .5;
  c = sprite(W * k, H * k);
  const ph = mode.startsWith('auto:') ? PHASES[mode.slice(5)] : null;
  const g = c.getContext('2d'), [cool, warm] = ph ? ph.tint : TINT[mode], rnd = mulberry(7);
  g.scale(k, k);
  g.fillStyle = ph ? ph.base : '#04060b'; g.fillRect(0, 0, W, H);
  const blob = (x, y, r, color, a, kx = 1, ky = 1, rot = 0) => {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(kx, ky);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
    gr.addColorStop(0, rgba(color, a)); gr.addColorStop(.55, rgba(color, a * .4)); gr.addColorStop(1, rgba(color, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.restore();
  };
  blob(W * .08, H * .22, H * .45, cool, .6);
  blob(W * .98, H * .08, H * .3, cool, .3);
  blob(W * .82, H * .66, H * .28, cool, .16);
  for (let i = 0; i < 10; i++) { const q = i / 9; blob(W * (1.05 - q * 1.15), H * (.24 + q * .34), H * (.19 + .04 * Math.sin(q * 4)), warm, .27 * (1 - Math.abs(q - .45) * .7), 2.3, .62, -.42); }
  blob(W * .5, H * .93, H * .4, warm, .55, 1.7, 1);
  blob(W * .5, H * .95, H * .14, [255, 150, 70], .3);
  for (let i = 0; i < 60; i++) blob(rnd() * W, rnd() * H, 14 + rnd() * 60, rnd() < .5 ? cool : warm, .03 + rnd() * .07);
  const v = g.createLinearGradient(0, 0, 0, H * .24);
  v.addColorStop(0, 'rgba(2,3,7,.96)'); v.addColorStop(1, 'rgba(2,3,7,0)');
  g.fillStyle = v; g.fillRect(0, 0, W, H * .24);
  nebCache.set(mode, c);
  return c;
}

/* صور جاهزة صغيرة: توهّج، نجمة، حبّة، شمس */
function radialSprite(r, stops) {
  const c = sprite(r * 2, r * 2), g = c.getContext('2d'), gr = g.createRadialGradient(r, r, 0, r, r, r);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr; g.fillRect(0, 0, r * 2, r * 2);
  return c;
}
function buildSprites() {
  glowSpr = radialSprite(64, [[0, 'rgba(255,255,255,1)'], [.25, 'rgba(255,255,255,.55)'], [1, 'rgba(255,255,255,0)']]);
  starGlow = glowSpr;
}
// مواد الحبّات: تدرجات خفيفة تُرسم مرة واحدة في صور صغيرة ثم تُنسخ
const BEADS = {
  glass: { t: ['#f4ffff', '#b9e4ec', '#6ba5b2', '#2a5560'], o: ['#fff1de', '#ffa762', '#e4571d', '#74280c'], glow: [150, 225, 240], og: [255, 125, 50], str: 'rgba(200,225,235,.38)', hl: .55, deco: '' },
  amber: { t: ['#fff4c9', '#f1b447', '#b36a12', '#5a2d05'], o: ['#ffe3e0', '#f06a5a', '#a82a1f', '#4a0f0a'], glow: [255, 190, 90], og: [255, 110, 80], str: 'rgba(235,205,150,.42)', hl: .45, deco: 'bands' },
  jade: { t: ['#eafff2', '#7fd6a2', '#2f8f63', '#0d3d29'], o: ['#fff4d0', '#f6c85a', '#b77d12', '#5a3a05'], glow: [120, 230, 170], og: [255, 205, 90], str: 'rgba(190,230,210,.4)', hl: .4, deco: 'veins' },
  oud: { t: ['#e9d2ae', '#a77a4a', '#5e3d22', '#2a1608'], o: ['#fff0cc', '#e8b95a', '#9a6a1a', '#4a2c06'], glow: [230, 180, 110], og: [255, 210, 120], str: 'rgba(214,190,150,.44)', hl: .22, deco: 'grain' }
};
const DECO = {
  bands(g, R) { for (let i = 1; i <= 5; i++) { g.strokeStyle = i % 2 ? 'rgba(255,240,200,.16)' : 'rgba(80,30,0,.2)'; g.lineWidth = R * .07; g.beginPath(); g.ellipse(R * 1.02, R * .98, R * (.22 + i * .15), R * (.18 + i * .13), -.5, 0, TAU); g.stroke(); } },
  veins(g, R) { g.lineCap = 'round'; g.strokeStyle = 'rgba(235,255,240,.28)'; g.lineWidth = R * .05; g.beginPath(); g.moveTo(R * .1, R * 1.1); g.bezierCurveTo(R * .6, R * .5, R * 1.1, R * 1.5, R * 1.9, R * .7); g.stroke(); g.strokeStyle = 'rgba(0,50,30,.28)'; g.lineWidth = R * .04; g.beginPath(); g.moveTo(R * .2, R * 1.5); g.bezierCurveTo(R * .7, R * 1, R * 1.2, R * 1.8, R * 1.8, R * 1.25); g.stroke(); },
  grain(g, R) { for (let i = 0; i < 9; i++) { const y = R * (.2 + i * .2); g.strokeStyle = i % 2 ? 'rgba(30,14,4,.3)' : 'rgba(240,210,160,.13)'; g.lineWidth = R * .045; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(R * .6, y - R * .12, R * 1.3, y + R * .14, R * 2, y - R * .04); g.stroke(); } }
};
let beadBuilt = '';
function buildBeadSprites() {
  const M = BEADS[S.bead] || BEADS.glass, rg = c => `${c[0]},${c[1]},${c[2]}`;
  beadBuilt = S.bead;
  beadGlowSpr = radialSprite(64, [[.2, `rgba(${rg(M.glow)},1)`], [1, `rgba(${rg(M.glow)},0)`]]);
  orbGlowSpr = radialSprite(64, [[.15, `rgba(${rg(M.og)},1)`], [1, `rgba(${rg(M.og)},0)`]]);
  const R = 40;
  const mk = (st, deco) => {
    const c = sprite(R * 2, R * 2), g = c.getContext('2d');
    const gr = g.createRadialGradient(R - R * .36, R - R * .42, R * .06, R, R, R);
    gr.addColorStop(0, st[0]); gr.addColorStop(.28, st[1]); gr.addColorStop(.7, st[2]); gr.addColorStop(1, st[3]);
    g.fillStyle = gr; g.beginPath(); g.arc(R, R, R, 0, TAU); g.fill();
    if (deco) { g.save(); g.beginPath(); g.arc(R, R, R, 0, TAU); g.clip(); deco(g, R); g.restore(); }
    g.fillStyle = `rgba(255,255,255,${M.hl})`; g.beginPath(); g.ellipse(R - R * .34, R - R * .4, R * .2, R * .12, -.6, 0, TAU); g.fill();
    return c;
  };
  beadSpr = { t: mk(M.t, DECO[M.deco]), o: mk(M.o, null) };
  beadStr = M.str; beadsDirty = true;
}
buildSprites(); buildBeadSprites();

/* المجموعة الشمسية في أسفل الشاشة */
const PLANETS = [
  { o: 0, r: 3, c: ['#e6e6e6', '#8f949b', '#3a3d44'], w: .00022, a: 2.2 },
  { o: 1, r: 5, c: ['#ffd7c8', '#d98a7a', '#6a3a35'], w: .00016, a: 3.5 },
  { o: 2, r: 7, c: ['#c9efff', '#3f8fb5', '#12394f'], w: .00012, a: 3.95 },
  { o: 1, r: 5, c: ['#ffa383', '#c8442a', '#4a1410'], w: .00018, a: .9 },
  { o: 4, r: 15, c: ['#f4d9b8', '#c9946a', '#6b4430'], w: .00006, a: 5.75, bands: true },
  { o: 5, r: 12, c: ['#f8e8c8', '#d9b883', '#7a5f3c'], w: .00004, a: 5.0, ring: true }
];
const orbitX = o => W * (.12 + .105 * o);
const DIRS = 12;
function planetSprite(pi, r, dir) {
  const key = pi * 100000 + r * 100 + dir;
  let c = planetCache.get(key);
  if (c) return c;
  const p = PLANETS[pi], ext = p.ring ? r * 1.95 + 2 : r + 1, n = Math.ceil(ext * 2 * SD);
  c = sprite(n, n);
  const g = c.getContext('2d'); g.scale(SD, SD);
  const x = ext, y = ext, a = dir * TAU / DIRS, lx = Math.cos(a), ly = Math.sin(a);
  if (p.ring) { g.strokeStyle = 'rgba(240,215,170,.55)'; g.lineWidth = Math.max(1, r * .16); g.beginPath(); g.ellipse(x, y, r * 1.95, r * .52, -.35, Math.PI, TAU); g.stroke(); }
  const gr = g.createRadialGradient(x + lx * r * .45, y + ly * r * .45, r * .08, x, y, r * 1.02);
  gr.addColorStop(0, p.c[0]); gr.addColorStop(.55, p.c[1]); gr.addColorStop(1, p.c[2]);
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  if (p.bands) {
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    g.fillStyle = 'rgba(110,60,34,.34)';
    [-.5, -.1, .32, .65].forEach(b => g.fillRect(x - r, y + b * r - r * .08, r * 2, r * .16));
    g.restore();
  }
  if (p.ring) { g.strokeStyle = 'rgba(250,230,190,.8)'; g.lineWidth = Math.max(1, r * .16); g.beginPath(); g.ellipse(x, y, r * 1.95, r * .52, -.35, 0, Math.PI); g.stroke(); }
  c.ext = ext;
  planetCache.set(key, c);
  return c;
}
function drawPlanet(q, sxp, syp, k) {
  const p = q.p, r = Math.max(1, Math.round(p.r * k * (1 + .22 * Math.sin(q.a)) * 2) / 2);
  const dx = sxp - q.x, dy = syp - q.y;
  const dir = ((Math.round(Math.atan2(dy, dx) / (TAU / DIRS)) % DIRS) + DIRS) % DIRS;
  const s = planetSprite(q.i, r, dir);
  sx.drawImage(s, q.x - s.ext, q.y - s.ext, s.ext * 2, s.ext * 2);
}
function sunSprites(k) {
  const sr = 24 * k, R = sr * 6;
  sunSpr = { k, sr, R, glow: sprite(R * 2 * SD, R * 2 * SD), body: sprite((sr + 2) * 2 * SD, (sr + 2) * 2 * SD) };
  let g = sunSpr.glow.getContext('2d'); g.scale(SD, SD);
  let gr = g.createRadialGradient(R, R, sr * .5, R, R, R);
  gr.addColorStop(0, 'rgba(255,140,60,.55)'); gr.addColorStop(.35, 'rgba(255,110,40,.16)'); gr.addColorStop(1, 'rgba(255,90,30,0)');
  g.fillStyle = gr; g.fillRect(0, 0, R * 2, R * 2);
  gr = g.createRadialGradient(R, R, sr * .8, R, R, sr * 2.4);
  gr.addColorStop(0, 'rgba(255,190,110,.55)'); gr.addColorStop(1, 'rgba(255,150,70,0)');
  g.fillStyle = gr; g.fillRect(0, 0, R * 2, R * 2);
  g = sunSpr.body.getContext('2d'); g.scale(SD, SD);
  const c0 = sr + 2;
  gr = g.createRadialGradient(c0 - sr * .2, c0 - sr * .25, sr * .1, c0, c0, sr);
  gr.addColorStop(0, '#fffaf0'); gr.addColorStop(.45, '#ffc07a'); gr.addColorStop(.8, '#ff7a30'); gr.addColorStop(1, '#e8501a');
  g.fillStyle = gr; g.beginPath(); g.arc(c0, c0, sr, 0, TAU); g.fill();
}
const ORBIT_STROKE = [0, 1, 2, 3, 4, 5].map(i => col(.05 + (6 - i) * .012));
function drawSolar(t) {
  const sxp = W / 2 + par.x * .5, syp = sunY + par.y * .35, k = Math.min(1.25, Math.max(.85, W / 390));
  sx.globalAlpha = S.sky === 'black' ? .42 : 1;
  if (!sunSpr || sunSpr.k !== k) sunSprites(k);
  const f = 1 + (calm ? 0 : .03 * Math.sin(t * .002)) + energy * .14 + shimmer * (.07 + .05 * Math.sin(t * .02));
  sx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    sx.strokeStyle = ORBIT_STROKE[i];
    sx.beginPath(); sx.ellipse(sxp, syp, orbitX(i), orbitX(i) * .16, 0, 0, TAU); sx.stroke();
  }
  const pl = PLANETS.map((p, i) => { const a = p.a + (calm ? 0 : t * p.w), rx = orbitX(p.o); return { p, i, a, x: sxp + Math.cos(a) * rx, y: syp + Math.sin(a) * rx * .16 }; });
  for (const q of pl) if (Math.sin(q.a) <= 0) drawPlanet(q, sxp, syp, k);
  const { sr, R } = sunSpr, Rg = R * f, Rb = (sr + 2) * f;
  sx.globalCompositeOperation = 'lighter';
  sx.drawImage(sunSpr.glow, sxp - Rg, syp - Rg, Rg * 2, Rg * 2);
  sx.globalCompositeOperation = 'source-over';
  sx.drawImage(sunSpr.body, sxp - Rb, syp - Rb, Rb * 2, Rb * 2);
  for (const q of pl) if (Math.sin(q.a) > 0) drawPlanet(q, sxp, syp, k);
  sx.globalAlpha = 1;
}
function drawSky(t, dt) {
  if (!W) return;
  const key = skyKey(), black = key === 'black';
  par.x += (tgt.x - par.x) * .1; par.y += (tgt.y - par.y) * .1;
  if (black) {
    if (nebMode !== 'black') { nebMode = 'black'; nebA = nebB = null; nebT = 1; }
    sx.fillStyle = '#000'; sx.fillRect(0, 0, W, H);
  } else {
    if (nebMode !== key) { nebB = nebA; nebA = nebulaFor(key); nebMode = key; nebT = nebB && !calm ? 0 : 1; }
    const dx = (calm ? 0 : Math.sin(t * .00012) * 7) + par.x * .35, dy = (calm ? 0 : Math.cos(t * .0001) * 5) + par.y * .35;
    if (nebT < 1) {
      nebT = Math.min(1, nebT + dt / nebDur);
      sx.globalAlpha = 1; sx.drawImage(nebB, -12 + dx, -12 + dy, W + 24, H + 24);
      sx.globalAlpha = nebT * nebT * (3 - 2 * nebT);
      sx.drawImage(nebA, -12 + dx, -12 + dy, W + 24, H + 24);
      sx.globalAlpha = 1;
      if (nebT >= 1) nebDur = 450;
    } else sx.drawImage(nebA, -12 + dx, -12 + dy, W + 24, H + 24);
  }
  const ks = dt / 16.7, sk = black ? .5 : key.startsWith('auto:') ? PHASES[skyPhase].star : 1;
  sx.fillStyle = '#fff';
  const sp = 1 + energy * 6, move = !calm && energy > 0, crisp = sk > 1 ? 1.25 : 1;
  for (const p of stars) {
    if (move) { p.y -= p.z * (.05 + energy * 1.4) * ks; if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; } }
    const a = Math.min(1, (.3 + .5 * Math.abs(Math.sin(t * .001 + p.p))) * p.z * sk), x = p.x + par.x * p.z, y = p.y + par.y * p.z * .8;
    if (p.big) { const s2 = 8 + p.z * 10; sx.globalAlpha = .3 * a; sx.drawImage(starGlow, x - s2, y - s2, s2 * 2, s2 * 2); }
    sx.globalAlpha = a; sx.fillRect(x, y, p.z * 1.8 * crisp, p.z * 1.8 * sp * crisp);
  }
  sx.globalAlpha = 1;
  if (S.con) drawConSky(dt);
  if (moonShow) drawMoon();
  drawSolar(t);
}

/* الكوكبة اليومية: نجمة لكل 33 تسبيحة، تتصل بخطوط رفيعة فتكتمل نجمة ثمانية (خاتم سليمان) */
const CON = (() => {
  const nd = [], ed = [], A = i => (-90 + i * 45) * Math.PI / 180, B = i => (-67.5 + i * 45) * Math.PI / 180;
  for (let i = 0; i < 8; i++) nd.push([A(i), 1]);
  for (let i = 0; i < 8; i++) nd.push([B(i), .56]);
  for (let i = 0; i < 8; i++) nd.push([B(i), .34]);
  for (let i = 0; i < 8; i++) nd.push([A(i), .17]);
  nd.push([0, 0]);
  for (let i = 0; i < 8; i++) ed.push([i, (i + 1) % 8], [i, 8 + i], [8 + i, (i + 1) % 8], [8 + i, 16 + i], [16 + i, 16 + (i + 1) % 8], [24 + i, 16 + i], [24 + i, 16 + (i + 7) % 8], [32, 24 + i]);
  return { n: nd, e: ed };
})();
const conStars = () => { const r = S.hist[dayKey()]; return Math.min(CON.n.length, Math.floor((r ? r.c : 0) / 33)); };
function conCheck() {
  const n = conStars();
  if (n === conN) return;
  if (n > conN && !calm) conPulse = 1;
  conN = n; skyForce = true;
}
function drawCon(g, cx, cy, R, n, al) {
  const P = i => [cx + Math.cos(CON.n[i][0]) * CON.n[i][1] * R, cy + Math.sin(CON.n[i][0]) * CON.n[i][1] * R];
  const full = n >= CON.n.length, rgb = full ? '255,226,170' : '200,226,244';
  g.lineWidth = .8; g.strokeStyle = `rgba(${rgb},${.36 * al})`; g.beginPath();
  for (const [a, b] of CON.e) if (a < n && b < n) { const p = P(a), q = P(b); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); }
  g.stroke();
  for (let i = 0; i < CON.n.length; i++) {
    const [x, y] = P(i);
    if (i < n) {
      g.globalAlpha = .5 * al; g.drawImage(starGlow, x - 7, y - 7, 14, 14);
      g.globalAlpha = al; g.fillStyle = full ? '#ffe2aa' : '#f2f8ff'; star8(g, x, y, i < 8 ? 3.4 : 2.5, 0, .45); g.fill();
    } else { g.globalAlpha = .09 * al; g.fillStyle = '#fff'; g.fillRect(x - .8, y - .8, 1.6, 1.6); }
  }
  g.globalAlpha = 1;
}
function conSprite() {
  const R = Math.round(Math.min(W * .17, 64)), key = [R, conN, SD].join();
  if (conSpr && conKey === key) return conSpr;
  conKey = key; const n = Math.ceil((R + 12) * 2 * SD);
  conSpr = sprite(n, n); const g = conSpr.getContext('2d'); g.scale(SD, SD);
  drawCon(g, R + 12, R + 12, R, conN, 1); conSpr.R = R;
  return conSpr;
}
function drawConSky(dt) {
  const c = conSprite(), R = c.R, cx = W - R - 20 + par.x * .6, cy = H * .27 + par.y * .5, w = (R + 12) * 2;
  sx.globalAlpha = .55; sx.drawImage(c, cx - R - 12, cy - R - 12, w, w); sx.globalAlpha = 1;
  if (conPulse > 0 && conN > 0) {
    const [a, r] = CON.n[conN - 1];
    sx.globalAlpha = conPulse * .8; sx.drawImage(starGlow, cx + Math.cos(a) * r * R - 15, cy + Math.sin(a) * r * R - 15, 30, 30); sx.globalAlpha = 1;
    conPulse = Math.max(0, conPulse - dt / 2600);
  }
}

/* هلال رمضان والأيام البيض */
function moonSprite() {
  if (moonSpr) return moonSpr;
  const s = 44, c = sprite(s * 2, s * 2), g = c.getContext('2d');
  const gr = g.createRadialGradient(s, s, 4, s, s, s); gr.addColorStop(0, 'rgba(255,236,190,.34)'); gr.addColorStop(1, 'rgba(255,236,190,0)');
  g.fillStyle = gr; g.fillRect(0, 0, s * 2, s * 2);
  const m = sprite(s * 2, s * 2), q = m.getContext('2d');
  q.fillStyle = '#ffeec6'; q.beginPath(); q.arc(s, s, 15, 0, TAU); q.fill();
  q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.arc(s + 8, s - 4, 13, 0, TAU); q.fill();
  g.drawImage(m, 0, 0);
  g.fillStyle = 'rgba(255,246,220,.92)'; star8(g, s + 18, s - 13, 3.2, 0, .45); g.fill();
  moonSpr = c; c.s = s;
  return c;
}
function drawMoon() {
  const c = moonSprite(), s = c.s, x = W * .17 + par.x * .7, y = H * .2 + par.y * .6;
  sx.globalAlpha = .92; sx.drawImage(c, x - s, y - s, s * 2, s * 2); sx.globalAlpha = 1;
}
const hijriToday = () => NT ? NT.hijri(new Date(), S.hAdj) : null;
function refreshMoon() {
  const h = hijriToday(), on = !!(S.moon && h && NT.moonDays(h));
  if (on !== moonShow) { moonShow = on; skyForce = true; }
  return h;
}

/* ميلان الجهاز: حركة خفيفة جداً لطبقات النجوم والمجموعة الشمسية */
function onTilt(e) {
  if (e.gamma == null || e.beta == null) return;
  tgt.x = Math.max(-1, Math.min(1, e.gamma / 35)) * 10; tgt.y = Math.max(-1, Math.min(1, (e.beta - 50) / 35)) * 8;
}
function syncTilt() {
  const want = !!S.tilt && !calm && 'DeviceOrientationEvent' in window;
  if (want && !tiltOn) { addEventListener('deviceorientation', onTilt, { passive: true }); tiltOn = true; }
  else if (!want && tiltOn) { removeEventListener('deviceorientation', onTilt); tiltOn = false; tgt.x = tgt.y = 0; skyForce = true; }
}

/* خيط الحبّات: الحبّة الحالية في الوسط، والخيط ينزلق عند كل تسبيحة */
function drawBeads(k) {
  if (!BW || !cur) return;
  let active = beadsDirty || flash > .01;
  if (calm) { if (bpos !== cur.pos) { bpos = cur.pos; active = true; } bvel = 0; }
  else {
    const d = cur.pos - bpos;
    if (Math.abs(d) > .002 || Math.abs(bvel) > .002) { bvel += d * .17 * k; bvel *= Math.pow(.7, k); bpos += bvel * k; active = true; }
    else if (d !== 0) { bpos = cur.pos; bvel = 0; active = true; }
  }
  if (!active) return;
  beadsDirty = false;
  const bd = dpr(2); bx.setTransform(bd, 0, 0, bd, 0, PAD * bd); bx.clearRect(0, -PAD, BW, BT);
  const sp = beadSp, half = BW / 2, rc = sp * .58, yc = beadYc, sag = beadSag;
  const yy = dx => yc - sag * Math.pow(Math.min(Math.abs(dx) / half, 1.6), 1.7);
  bx.strokeStyle = beadStr; bx.lineWidth = 1.2; bx.beginPath();
  for (let x = -8; x <= BW + 8; x += 8) { const y = yy(x - half); x === -8 ? bx.moveTo(x, y) : bx.lineTo(x, y); }
  bx.stroke();
  const hr = rc * 2.6;
  bx.globalAlpha = Math.min(1, .22 + flash * .25); bx.drawImage(beadGlowSpr, half - hr, yc - hr, hr * 2, hr * 2);
  bx.globalAlpha = 1;
  bx.strokeStyle = `rgba(255,255,255,${.3 + flash * .4})`; bx.lineWidth = 1.2;
  bx.beginPath(); bx.arc(half, yc, rc * 1.62 * (1 + flash * .3), 0, TAU); bx.stroke();
  const n = Math.ceil(half / sp) + 2, i0 = Math.floor(bpos), list = [];
  for (let i = i0 - n; i <= i0 + n + 1; i++) list.push(i);
  list.sort((a, b) => Math.abs(b - bpos) - Math.abs(a - bpos));
  const mark = cur.mark, bs = [];
  for (const i of list) {
    const dx = (i - bpos) * sp, x = half + dx;
    if (x < -sp || x > BW + sp) continue;
    const g = Math.exp(-Math.pow(dx / (2.3 * sp), 2));
    bs.push({ x, y: yy(dx), g, r: sp * (.36 + .22 * g) * (1 + flash * .16 * g), o: mark > 0 ? (i >= 0 && i % mark === 0) : i === 0 });
  }
  for (const b of bs) { // الهالات أولاً حتى لا تغطي الحبّات المجاورة
    if (b.o) { const s = b.r * 3.4; bx.globalAlpha = .5; bx.drawImage(orbGlowSpr, b.x - s, b.y - s, s * 2, s * 2); }
    else if (b.g > .05) { const s = b.r * 2.4; bx.globalAlpha = .28 * b.g; bx.drawImage(beadGlowSpr, b.x - s, b.y - s, s * 2, s * 2); }
  }
  bx.globalAlpha = beadA;
  for (const b of bs) bx.drawImage(b.o ? beadSpr.o : beadSpr.t, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
  bx.globalAlpha = 1;
}

function burst(x, y, count, speed, color) {
  if (calm) return;
  for (let i = 0; i < count; i++) {
    const a = Math.random() * TAU, s = speed * (.25 + Math.random());
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, fade: .012 + Math.random() * .022, r: 1.2 + Math.random() * 3, c: Math.random() < .3 ? WHITE : color, star: Math.random() < .3, a });
  }
  if (parts.length > 400) parts.splice(0, parts.length - 400);
}
const wave = (x, y, max, color, delay = 0) => { if (!calm) waves.push({ x, y, r: 10, max, life: 1, c: color, delay }); };
let fxDirty = false;
function drawFx(k) {
  if (!waves.length && !parts.length && !shoot && !pulses.length) { if (fxDirty) { fxx.clearRect(0, 0, W, H); fxDirty = false; } return; }
  fxDirty = true;
  fxx.clearRect(0, 0, W, H);
  fxx.globalCompositeOperation = 'lighter';
  waves = waves.filter(w => w.life > .02);
  for (const w of waves) {
    if (w.delay > 0) { w.delay--; continue; }
    w.r += (w.max - w.r) * (1 - Math.pow(.93, k)); w.life *= Math.pow(.93, k);
    fxx.strokeStyle = col(w.life * .7, w.c); fxx.lineWidth = 1 + w.life * 2.5;
    fxx.beginPath(); fxx.arc(w.x, w.y, w.r, 0, TAU); fxx.stroke();
  }
  parts = parts.filter(p => p.life > 0);
  const d1 = Math.pow(.955, k);
  for (const p of parts) {
    p.x += p.vx * k; p.y += p.vy * k; p.vx *= d1; p.vy = p.vy * d1 + .04 * k; p.life = Math.max(0, p.life - p.fade * k); p.a += .08 * k;
    fxx.fillStyle = col(p.life, p.c);
    if (p.star) star8(fxx, p.x, p.y, p.r * 2.3 * p.life + .5, p.a, .45);
    else { fxx.beginPath(); fxx.arc(p.x, p.y, p.r * p.life, 0, TAU); }
    fxx.fill();
  }
  drawShoot(); drawPulses();
  fxx.globalCompositeOperation = 'source-over';
}
// نبضة ضوء تنزلق من موضع اللمس إلى الحبّة التالية ثم إلى مركز الخيط (دون أي تمويه)
function lightPulse(x, y, cx, cy) {
  if (calm || !W) return;
  const sp = beadSp, half = BW / 2;
  const nx = cx + sp, ny = cy - beadSag * Math.pow(Math.min(sp / half, 1.6), 1.7);
  if (x == null) { x = cx; y = cy + sp * 2.4; }
  pulses.push({ x0: x, y0: y, x1: nx, y1: ny, x2: cx, y2: cy, t0: lastT || performance.now() });
  if (pulses.length > 8) pulses.shift();
}
function drawPulses() {
  pulses = pulses.filter(p => lastT - p.t0 < 520);
  for (const p of pulses) {
    const u = Math.max(0, (lastT - p.t0) / 520);
    let px, py;
    if (u < .55) { const e = 1 - Math.pow(1 - u / .55, 2); px = p.x0 + (p.x1 - p.x0) * e; py = p.y0 + (p.y1 - p.y0) * e; }
    else { const e = (u - .55) / .45; px = p.x1 + (p.x2 - p.x1) * e; py = p.y1 + (p.y2 - p.y1) * e; }
    const s = 15 * (1 - u * .35);
    fxx.globalAlpha = Math.min(1, u * 8) * (1 - u * u) * .9;
    fxx.drawImage(beadGlowSpr, px - s, py - s, s * 2, s * 2);
    fxx.drawImage(glowSpr, px - 4, py - 4, 8, 8);
  }
  fxx.globalAlpha = 1;
}
// نجمة عابرة هادئة عند الإنجازات الكبرى، مع لمعان خفيف في المجموعة الشمسية
function shootingStar() {
  if (calm || !W) return;
  const x0 = W * (.5 + Math.random() * .45), y0 = H * (.05 + Math.random() * .1), L = W * .8;
  shoot = { x0, y0, x1: x0 - L, y1: y0 + L * .38, t0: lastT || performance.now(), dur: 1600 };
  shimmer = 1; skyForce = true;
}
function drawShoot() {
  if (!shoot) return;
  const u = (lastT - shoot.t0) / shoot.dur;
  if (u >= 1) { shoot = null; return; }
  const e = 1 - Math.pow(1 - Math.max(0, u), 1.8), dx = shoot.x1 - shoot.x0, dy = shoot.y1 - shoot.y0, d = Math.hypot(dx, dy);
  const hx = shoot.x0 + dx * e, hy = shoot.y0 + dy * e, tail = 110 * Math.sin(Math.PI * Math.min(1, u)) + 12;
  const tx = hx - dx / d * tail, ty = hy - dy / d * tail, gr = fxx.createLinearGradient(tx, ty, hx, hy);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,245,225,.95)');
  fxx.globalAlpha = Math.sin(Math.PI * Math.min(1, u)); fxx.strokeStyle = gr; fxx.lineWidth = 1.6; fxx.lineCap = 'round';
  fxx.beginPath(); fxx.moveTo(tx, ty); fxx.lineTo(hx, hy); fxx.stroke();
  fxx.drawImage(glowSpr, hx - 8, hy - 8, 16, 16);
  fxx.globalAlpha = 1;
}
let geoT0 = 0;
function geoGlow() { // وهج هادئ للزخرفة الهندسية عند الإنجاز
  const el = $('geo');
  if (!S.geo || calm || !el.animate) return;
  anim(el, [{ opacity: .2 }, { opacity: 1, offset: .25 }, { opacity: .2 }], { duration: 1700, easing: 'ease-out' });
  el.classList.add('glow'); clearTimeout(geoT0); geoT0 = setTimeout(() => el.classList.remove('glow'), 1700);
}
let lastT = 0, skyAcc = 99;
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(100, t - lastT || 16.7); lastT = t;
  const k = Math.min(3, Math.max(.3, dt / 16.7));
  energy *= Math.pow(.94, k); if (energy < .004) energy = 0;
  flash *= Math.pow(.88, k); if (flash < .004) flash = 0;
  skyAcc += dt;
  // السماء خلفية ناعمة: 30 إطاراً في الثانية تكفي، فيبقى الأداء كله للحبّات والتأثيرات
  shimmer *= Math.pow(.985, k); if (shimmer < .01) shimmer = 0;
  parMoving = tiltOn && Math.abs(tgt.x - par.x) + Math.abs(tgt.y - par.y) > .05;
  // سماء ساكنة (أسود نقي أو تقليل الحركة): لا نعيد الرسم إلا عند حدوث شيء
  const still = calm || S.sky === 'black';
  if (skyAcc >= 30 && (!still || skyForce || energy > 0 || shimmer > 0 || parMoving || nebT < 1 || conPulse > 0)) { drawSky(t, Math.min(skyAcc, 100)); skyAcc = 0; skyForce = false; }
  else if (still && skyAcc > 33) skyAcc = 33;
  drawBeads(k); drawFx(k);
}

/* ---------- الواجهة ---------- */
const E = {};
['app', 'dhikr', 'latin', 'en', 'meta', 'words', 'prog', 'progTitle', 'progCount', 'num', 'of', 'today', 'all', 'rounds', 'undoBtn', 'hint', 'sub', 'ringBox', 'arc', 'hand', 'sabahSmall', 'masaSmall', 'stage'].forEach(id => { E[id] = $(id); });
const modesEl = $('modes');
const txt = (el, v) => { v = String(v); if (el._v !== v) { el._v = v; el.textContent = v; } };
// نصّ طويل أو خط كبير في الصفحة الرئيسية: نصغّر الخط بقدر ما يلزم كي تبقى الحبّات والحلقة ظاهرة
function fitWords() {
  const d = E.dhikr;
  d.style.removeProperty('--fs');
  if (rdr() || !E.stage.clientHeight) return;
  const bz = $('beadZone'), min = parseFloat(getComputedStyle(bz).minHeight) || 90;
  const avail = E.stage.clientHeight - E.ringBox.offsetHeight - min - (E.hint.offsetHeight ? E.hint.offsetHeight + 6 : 0) - 4;
  let k = FSZ[S.fs] || 1, n = 0;
  while (E.words.offsetHeight > avail && k > .45 && n++ < 14) { k *= .92; d.style.setProperty('--fs', k.toFixed(3)); }
}
const layoutText = () => { fitWords(); fade(); };
const fade = () => { const w = E.words; w.classList.toggle('more', rdr() && w.scrollHeight - w.scrollTop - w.clientHeight > 6); };
// حركات بواجهة الويب الحركية: لا تُجبر المتصفح على إعادة حساب التخطيط عند كل لمسة
const anim = (el, kf, o) => (calm || !el.animate) ? null : el.animate(kf, o);
let enterAnim = null;
const A = {
  enter: el => { enterAnim = anim(el, [{ opacity: 0, transform: 'scale(1.12)' }, { opacity: 1, transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' }); },
  beat: el => { if (enterAnim && enterAnim.playState === 'running') return; anim(el, [{ transform: 'scale(1)' }, { transform: 'scale(1.035)', offset: .3 }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' }); },
  pop: el => anim(el, [{ transform: 'scale(.78)' }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,1.6,.4,1)' })
};
let lastKey = '', lastMode = '', lastFrac = 0;
const ARC = 2 * Math.PI * 42;
function setRing(frac) {
  const box = E.ringBox;
  if (frac < lastFrac - .5) box.classList.add('snap'); // عند البدء من جديد لا يدور القوس إلى الخلف
  lastFrac = frac;
  E.arc.style.strokeDashoffset = ARC * (1 - frac);
  E.arc.style.opacity = frac > 0 ? 1 : 0;
  E.hand.style.transform = `rotate(${frac * 360}deg)`;
  E.hand.style.opacity = frac > 0 ? 1 : 0;
  if (box.classList.contains('snap')) requestAnimationFrame(() => requestAnimationFrame(() => box.classList.remove('snap')));
}
function sizeClass(L, reader) {
  if (lang === 'en') return reader ? (L > 700 ? 'xlong' : L > 300 ? 'long' : L > 110 ? 'mid' : '') : (L > 32 ? 'long' : L > 13 ? 'mid' : '');
  return reader ? (L > 330 ? 'xlong' : L > 130 ? 'long' : L > 50 ? 'mid' : '') : (L > 120 ? 'long' : L > 30 ? 'mid' : '');
}
function render() {
  rollDay();
  if (!modeOk(S.mode)) S.mode = 'tasbih';
  const v = view(), c = get(), reader = rdr();
  cur = v; beadsDirty = true;
  E.app.classList.toggle('reader', reader);
  tintMode = TINT[S.mode] ? S.mode : 'custom';
  if (skyKey() !== nebMode) skyForce = true;
  if (S.mode !== lastMode) { lastMode = S.mode; cenDirty = true; syncModes(true); } else syncModes();
  const key = lang + (v.key || '') + v.text + (v.latin || '') + (v.en || '');
  if (key !== lastKey) {
    lastKey = key; cenDirty = true;
    const d = E.dhikr;
    d.textContent = v.text;
    d.className = sizeClass(v.text.length, reader);
    if (isCol() && item().quran) d.classList.add('quran');
    A.enter(d);
    txt(E.latin, v.latin || ''); E.latin.classList.toggle('sm', (v.latin || '').length > 34);
    txt(E.en, v.en || '');
    const m = E.meta;
    m.classList.toggle('plain', !isCol());
    if (isCol()) {
      const it = item(); m.hidden = false;
      m.innerHTML = (it.virtue ? `<div class="virtue">${it.virtue}</div>` : '') + (it.note ? `<div class="note">${it.note}</div>` : '') + `<div>${it.src}</div>`;
    } else if (reader && (v.latin || v.en)) { m.hidden = false; m.textContent = [v.latin, v.en].filter(Boolean).join('\n'); }
    else m.hidden = true;
    E.words.scrollTop = 0;
    bpos = v.pos; bvel = 0; // الخيط يقفز إلى موضعه الجديد عند تغيّر الذكر
    requestAnimationFrame(layoutText);
  }
  E.prog.hidden = !isCol();
  if (isCol()) {
    const daily = seqOf(S.mode), len = COL[S.mode].length;
    txt(E.progTitle, item().title);
    txt(E.progCount, `${pos() + 1} / ${len}`);
    E.prog.style.setProperty('--p', daily ? doneCount(S.mode) / len : (pos() + 1) / len);
  }
  ['sabah', 'masa'].forEach(m => { const n = doneCount(m); txt(E[m + 'Small'], n ? `${n}/${COL[m].length}` : ''); });
  txt(E.num, v.shown); txt(E.of, v.of);
  setRing(v.size ? v.n / v.size : 0);
  txt(E.today, S.today); txt($('all'), S.all); txt(E.rounds, S.rounds[S.mode] || 0); txt($('streakN'), streakNow().n);
  E.undoBtn.disabled = c === 0;
  E.hint.style.visibility = c > 2 ? 'hidden' : 'visible';
  renderSub(v, c);
  renderVeil(); renderChain(); conCheck(); syncWidget();
}

let subSig = '';
function chips(items, current, attr) {
  return `<div class="chips">${items.map(([k, label]) => `<button type="button" data-${attr}="${k}" aria-pressed="${String(k) === String(current)}">${label}</button>`).join('')}</div>`;
}
function renderSub(v, c) {
  const el = E.sub;
  if (isCol()) {
    const sig = lang + S.mode;
    if (subSig !== sig) {
      subSig = sig; cenDirty = true;
      el.innerHTML = `<div class="nav"><button type="button" data-go="-1">${T('prev')}</button><button type="button" data-go="list">${T('all')}</button><button type="button" data-go="1">${T('next')}</button></div>`;
    }
    el.querySelector('[data-go="-1"]').disabled = pos() === 0;
    el.querySelector('[data-go="1"]').disabled = pos() === COL[S.mode].length - 1;
    return;
  }
  if (isCustom()) {
    const sig = lang + S.mode + 'edit';
    if (subSig !== sig) { subSig = sig; cenDirty = true; el.innerHTML = `<div class="chips"><button type="button" data-edit="1">${T('editCustom')}</button></div>`; }
    return;
  }
  if (S.mode === 'tasbih') {
    const sig = lang + 'tasbih';
    if (subSig !== sig) {
      subSig = sig; cenDirty = true;
      el.innerHTML = `<div class="phases">${TASBIH.map(p => `<div class="phase">${lang === 'en' ? p.latin : p.short}<i></i></div>`).join('')}</div>`;
    }
    el.querySelectorAll('.phase').forEach((n, i) => {
      const p = Math.max(0, Math.min(1, (c - i * 33) / 33));
      if (n._p !== p) { n._p = p; n.style.setProperty('--p', p); }
      n.classList.toggle('now', i === v.phase);
      n.classList.toggle('full', p === 1 && i !== v.phase);
    });
    return;
  }
  const sig = [lang, S.mode, S.istForm, S.salForm, S.salTarget].join();
  if (sig === subSig) return;
  subSig = sig; cenDirty = true;
  el.innerHTML = S.mode === 'istighfar'
    ? chips(Object.keys(ISTIGHFAR).map(k => [k, T('ist_' + k)]), S.istForm, 'ist')
    : chips(Object.keys(SALAWAT).map(k => [k, T('sal_' + k)]), S.salForm, 'sal') +
      chips([[10, '10'], [33, '33'], [100, '100'], [0, T('open')]], S.salTarget, 'target');
}

const centre = () => {
  if (cenDirty) { const b = beads.getBoundingClientRect(); cen = [b.left + BW / 2, b.top + PAD + beadYc]; cenDirty = false; }
  return cen;
};

// إجراء مؤجَّل (انتقال أو شاشة إتمام). block: تُهمَل اللمسات حتى يتم
let pending = null;
function cancel() { if (pending) clearTimeout(pending.t); pending = null; hold = null; }
function flush() { if (!pending) return; clearTimeout(pending.t); const f = pending.fn; pending = null; f(); }
function later(ms, fn, block = false) { if (pending) clearTimeout(pending.t); pending = { fn, block, t: setTimeout(flush, ms) }; }

function nextOpen(m, from) {
  const len = COL[m].length;
  for (let k = 1; k <= len; k++) { const i = (from + k) % len; if (!done1(m, COL[m][i])) return i; }
  return from;
}
function goTo(i) {
  cancel();
  S.col[S.mode].i = Math.max(0, Math.min(COL[S.mode].length - 1, i));
  save(); render(); sfx.whoosh(true);
  energy = .6;
  const [x, y] = centre(); wave(x, y, RR() * .8, TEAL);
}

function count(x, y) {
  if (pending && pending.block) return;
  flush();
  rollDay();
  const daily = isCol() && seqOf(S.mode);
  const t = target();
  if (t && get() >= t) {
    if (daily && !allDone(S.mode)) goTo(nextOpen(S.mode, pos())); else showDone();
    return;
  }
  const c = get() + 1; put(c);
  S.today++; S.all++; bump(1);
  const phaseEnd = S.mode === 'tasbih' && c % 33 === 0;
  if (phaseEnd) hold = c / 33 - 1;
  const itemEnd = t && c === t;
  const finished = itemEnd && (!daily || allDone(S.mode));
  const lap = !t && c % 33 === 0;
  if (finished || lap) S.rounds[S.mode] = (S.rounds[S.mode] || 0) + 1;
  save(); render();

  const [cx, cy] = centre();
  flash = 1; energy = Math.min(1, energy + .2);
  A.pop(E.num); A.beat(E.dhikr);
  burst(cx, cy, 12, 4, TEAL);
  if (x != null) burst(x, y, 5, 3, TEAL);
  wave(cx, cy, 70, TEAL);
  lightPulse(x, y, cx, cy);
  sfx.tap();
  // نبضة واحدة لكل عدّة: خفيفة، أو مزدوجة عند حبّة 33، أو أطول عند إتمام مرحلة أو ذكر
  const mile = c % 33 === 0 && !itemEnd && !phaseEnd;
  buzz(finished ? 'done' : (itemEnd || phaseEnd) ? 'long' : (lap || mile) ? 'double' : 'tick');
  if (finished || itemEnd || phaseEnd || lap || mile) geoGlow();
  if ((c % 100 === 0 && (!t || t >= 100)) || (finished && (S.mode === 'sabah' || S.mode === 'masa'))) shootingStar();

  if (finished) {
    sfx.done();
    energy = 1.6; celebrate();
    later(1700, () => { hold = null; render(); if (chainStep()) chainNext(); else checkDone(true); });
  } else if (itemEnd) { // اكتمل ذكر من الورد: انتقل إلى التالي
    sfx.item();
    energy = 1; wave(cx, cy, RR(), ORG); burst(cx, cy, 50, 7, ORG);
    const next = nextOpen(S.mode, pos());
    later(1100, () => goTo(next), true);
  } else if (phaseEnd || lap) {
    sfx.phase();
    energy = 1;
    wave(cx, cy, RR() * 1.3, ORG); wave(cx, cy, RR(), TEAL, 8);
    burst(cx, cy, 70, 8, ORG);
    if (phaseEnd) later(950, () => { hold = null; render(); });
  }
}
function celebrate() {
  const [cx, cy] = centre();
  for (let i = 0; i < 6; i++) wave(cx, cy, Math.max(W, H) * (.35 + i * .13), i % 2 ? ORG : TEAL, i * 9);
  burst(cx, cy, 150, 12, ORG);
  for (let i = 1; i <= 7; i++) setTimeout(() => burst(Math.random() * W, Math.random() * H * .6, 40, 6, i % 2 ? ORG : TEAL), 350 + i * 260);
}
function showDone(info) {
  if (!$('done').hidden) return;
  const t = target();
  $('closeDone').hidden = !isCol();
  $('againBtn').textContent = isCol() ? T('startOver') : T('again');
  $('doneInfo').textContent = info ? info : isCol() ? (seqOf(S.mode) ? T('doneCol', colName(S.mode)) : T('doneItem', item().title, t))
    : isCustom() ? T('doneCustom', pillName(cu()), t) : S.mode === 'tasbih' ? T('doneTasbih') : S.mode === 'istighfar' ? T('doneIst') : T('doneSal', t);
  $('doneExtra').innerHTML = !info && S.mode === 'tasbih'
    ? `<small>${T('tahlilLbl')}</small>` + (lang === 'en' ? `<p class="tl">${TAHLIL.latin}</p><small>${TAHLIL.en}</small>` : `<p>${TAHLIL.ar}</p>`) : '';
  $('done').hidden = false;
  const b = $('againBtn');
  b.disabled = true; // حتى لا يُغلق باللمسات المتتابعة
  setTimeout(() => { b.disabled = false; b.focus({ preventScroll: true }); }, 900);
}
function restart() { // العدّاد الحالي فقط
  cancel();
  put(0);
  $('done').hidden = true;
  save(); render(); sfx.whoosh(true);
}
function restartAll(m) {
  cancel();
  S.col[m] = { i: 0, c: {} };
  $('done').hidden = true; $('list').hidden = true;
  save(); render(); sfx.whoosh(true);
}

/* ---------- الأحداث ---------- */
const stage = E.stage;
stage.addEventListener('pointerdown', e => { if (!locked && e.isPrimary && e.button === 0 && !(rdr() && e.target.closest('#words'))) count(e.clientX, e.clientY); });
// في صفحات القراءة يُحسب النقر على النص، أما السحب للتمرير فلا
E.words.addEventListener('click', e => { if (!locked && rdr()) count(e.clientX, e.clientY); });
E.words.addEventListener('scroll', fade, { passive: true });
stage.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); if (!locked) count(); } });
// متصفحات الهاتف تسمح بالصوت بعد رفع الإصبع
['pointerup', 'keydown'].forEach(n => addEventListener(n, () => { audio(); wakeLock(); }, { passive: true }));
addEventListener('contextmenu', e => e.preventDefault());

function switchMode(m) {
  if (m === S.mode || !modeOk(m)) return;
  cancel();
  S.mode = m; save(); render();
  sfx.whoosh(true); energy = .8;
  const [x, y] = centre(); wave(x, y, RR() * .8, TEAL);
  checkDone();
  if (S.mode === 'sunnah') openList();
}
$('modes').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.act === 'occ') { renderOcc(); $('occ').hidden = false; sfx.click(); return; }
  if (b.dataset.act === 'chain') { openChains(); sfx.click(); return; }
  if (b.dataset.act === 'addc') { openEditor(null); sfx.click(); return; }
  switchMode(b.dataset.mode);
});
E.sub.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.edit) { openEditor(S.mode.slice(2)); sfx.click(); return; }
  if (d.go) { if (d.go === 'list') { openList(); sfx.click(); } else goTo(pos() + +d.go); return; }
  if (d.ist) S.istForm = d.ist;
  if (d.sal) S.salForm = d.sal;
  if (d.target !== undefined) { S.salTarget = +d.target; if (S.salTarget && S.counts.salawat >= S.salTarget) S.counts.salawat = 0; }
  save(); render(); sfx.click();
});
E.undoBtn.addEventListener('click', () => {
  if (pending && pending.block) cancel(); else flush();
  const c = get();
  if (!c) return;
  const t = target();
  const daily = isCol() && seqOf(S.mode);
  if (daily ? (c === t && allDone(S.mode)) : (t ? c === t : c % 33 === 0)) S.rounds[S.mode] = Math.max(0, (S.rounds[S.mode] || 0) - 1);
  put(c - 1); S.today = Math.max(0, S.today - 1); S.all = Math.max(0, S.all - 1); bump(-1);
  save(); render(); sfx.whoosh(false); buzz('tick');
});
let armT;
const disarm = () => { clearTimeout(armT); $('resetBtn').classList.remove('arm'); $('resetBtn').querySelector('span').textContent = T('reset'); };
$('resetBtn').addEventListener('click', () => {
  const b = $('resetBtn');
  if (!b.classList.contains('arm')) {
    b.classList.add('arm'); b.querySelector('span').textContent = T('confirm'); sfx.click();
    armT = setTimeout(disarm, 2500); return;
  }
  disarm(); restart(); sfx.whoosh(false);
});
$('againBtn').addEventListener('click', () => { if (isCol() && seqOf(S.mode)) restartAll(S.mode); else restart(); });
$('closeDone').addEventListener('click', () => { $('done').hidden = true; sfx.whoosh(false); });
// عند فتح صفحة مكتملة. أوراد الصباح والمساء لا تعرض الشاشة إلا لحظة إتمامها
function checkDone(justNow) {
  if (isCol() && seqOf(S.mode)) { if (justNow && allDone(S.mode)) showDone(); return; }
  if (isCol() && !justNow) return;
  const t = target(); if (t && get() >= t) showDone();
}

function openList() {
  const m = S.mode;
  $('listTitle').textContent = colName(m);
  $('items').innerHTML = COL[m].map((it, i) => {
    const c = S.col[m].c[it.id] || 0, full = done1(m, it);
    return `<button type="button" data-i="${i}" class="${full ? 'full' : ''}" aria-current="${i === pos()}"><span>${it.title}</span><small>${full ? '✓ ' : ''}${it.n ? `${Math.min(c, it.n)} / ${it.n}` : c || '∞'}</small></button>`;
  }).join('');
  $('restartList').hidden = !seqOf(m);
  disarmList();
  $('list').hidden = false;
  $('items').querySelector('[aria-current=true]').scrollIntoView({ block: 'center' });
}
let listT;
function disarmList() { clearTimeout(listT); const b = $('restartList'); b.dataset.arm = ''; b.textContent = T('restartList'); }
$('items').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $('list').hidden = true; goTo(+b.dataset.i); });
$('closeList').addEventListener('click', () => { $('list').hidden = true; sfx.whoosh(false); });
$('restartList').addEventListener('click', () => {
  const b = $('restartList');
  if (!b.dataset.arm) { b.dataset.arm = '1'; b.textContent = T('tapAgain'); listT = setTimeout(disarmList, 2500); sfx.click(); return; }
  restartAll(S.mode);
});

/* ---------- اللغة ---------- */
function applyLang() {
  const D = I[lang];
  document.documentElement.lang = lang; document.documentElement.dir = D.dir;
  E.app.lang = lang; E.app.dir = D.dir;
  document.title = D.title;
  document.querySelectorAll('[data-i]').forEach(e => { e.textContent = T(e.dataset.i); });
  document.querySelectorAll('[data-ih]').forEach(e => { e.innerHTML = T(e.dataset.ih); });
  document.querySelectorAll('[data-ia]').forEach(e => { e.setAttribute('aria-label', T(e.dataset.ia)); });
  localize();
  lastKey = ''; subSig = '';
  if (!$('list').hidden) openList();
  if (!$('stats').hidden) renderStats();
  if (!$('occ').hidden) renderOcc();
  disarm();
}
function setLang(l) {
  if (l === lang || !I[l]) return;
  cancel(); lang = S.lang = l; saveNow();
  applyLang(); syncSettings(); render();
  requestAnimationFrame(() => { resize(); resizeBeads(); fade(); });
  rescheduleSoon();
}

/* ---------- الإعدادات ---------- */
const hourOpts = Array.from({ length: 24 }, (_, h) => `<option value="${h}">${String(h).padStart(2, '0')}:00</option>`).join('');
$('hFrom').innerHTML = hourOpts; $('hTo').innerHTML = hourOpts;
function syncSettings() {
  $('soundChk').checked = S.sound; $('vibeChk').checked = S.vibe; $('wakeChk').checked = S.wake;
  $('soundBtn').classList.toggle('muted', !S.sound);
  $('soundBtn').setAttribute('aria-pressed', S.sound);
  document.querySelectorAll('#soundTypes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === S.soundType));
  document.querySelectorAll('#langChips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  document.querySelectorAll('#nlChips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.nl === S.nlang));
  $('cMorn').checked = S.remMorn; $('tMorn').value = S.tMorn;
  $('cEve').checked = S.remEve; $('tEve').value = S.tEve;
  $('cHour').checked = S.remHour; $('hFrom').value = S.hFrom; $('hTo').value = S.hTo;
  $('winRow').hidden = !S.remHour;
  document.querySelectorAll('#fsChips button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.fs === S.fs));
  $('hcChk').checked = !!S.hc; $('volChk').checked = !!S.vol;
  document.querySelectorAll('#skyChips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.sky === S.sky));
  document.querySelectorAll('#beadChips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.bead === S.bead));
  $('fxCon').checked = !!S.con; $('fxGeo').checked = !!S.geo; $('fxTilt').checked = !!S.tilt; $('fxMoon').checked = !!S.moon; $('fxPace').checked = !!S.pace;
  $('tiltRow').hidden = calm || !('DeviceOrientationEvent' in window);
  $('paceRow').hidden = $('paceNote').hidden = calm;
  $('hijriBox').hidden = !S.moon;
  const hb = $('hAdjChips');
  if (!hb._b) { hb._b = 1; hb.innerHTML = [-2, -1, 0, 1, 2].map(n => `<button type="button" data-adj="${n}">${n > 0 ? '+' + n : n}</button>`).join(''); }
  hb.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.adj === S.hAdj));
  const hj = hijriToday(); $('hijriNow').textContent = hj ? T('hijriNow', hj.d, T('hmonths')[hj.m - 1], hj.y) + '\n' + T('hijriNote') : '';
  renderPray();
}
$('soundBtn').addEventListener('click', () => { S.sound = !S.sound; save(); syncSettings(); sfx.tap(); });
$('settingsBtn').addEventListener('click', () => { $('sheet').hidden = false; sfx.whoosh(true); refreshExact(); });
$('closeSheet').addEventListener('click', () => { $('sheet').hidden = true; sfx.whoosh(false); });
$('sheet').addEventListener('click', e => { if (e.target === $('sheet')) $('sheet').hidden = true; });
addEventListener('keydown', e => { if (e.key === 'Escape' && !locked) { ['sheet', 'list', 'occ', 'stats', 'cedit', 'impc', 'chain'].forEach(id => { $(id).hidden = true; }); if (zen) setZen(false); } });
$('soundTypes').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  S.soundType = b.dataset.s; S.sound = true; save(); syncSettings(); sfx.tap();
});
$('langChips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setLang(b.dataset.lang); });
$('nlChips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.nlang = b.dataset.nl; save(); syncSettings(); rescheduleSoon(); sfx.click(); });
$('soundChk').addEventListener('change', e => { S.sound = e.target.checked; save(); syncSettings(); sfx.tap(); });
$('vibeChk').addEventListener('change', e => { S.vibe = e.target.checked; saveNow(); if (S.vibe) buzz('double'); });
$('vibTest').addEventListener('click', async () => {
  const r = await HP.test(), st = $('vibStatus');
  const k = r.via === 'off' ? 'vibOff' : r.via === 'unsupported' ? 'vibUnsupported' : r.via === 'native' ? (r.has === false ? 'vibNoMotor' : r.ok ? 'vibSentNative' : 'vibFail') : (r.ok ? 'vibSentWeb' : 'vibBlocked');
  st.textContent = T(k) + (k === 'vibSentNative' || k === 'vibSentWeb' ? ' ' + T('vibHelp') : '');
  st.classList.toggle('bad', k !== 'vibSentNative' && k !== 'vibSentWeb');
});
$('wakeChk').addEventListener('change', e => { S.wake = e.target.checked; save(); wakeLock(); });
const remInput = (id, key, kind) => $(id).addEventListener('change', e => {
  S[key] = kind === 'bool' ? e.target.checked : kind === 'num' ? +e.target.value : e.target.value || S[key];
  save(); syncSettings(); rescheduleSoon(true);
});
remInput('cMorn', 'remMorn', 'bool'); remInput('tMorn', 'tMorn'); remInput('cEve', 'remEve', 'bool'); remInput('tEve', 'tEve');
remInput('cHour', 'remHour', 'bool'); remInput('hFrom', 'hFrom', 'num'); remInput('hTo', 'hTo', 'num');

let lock = null, locking = false;
async function wakeLock() {
  if (!S.wake) { if (lock) { lock.release().catch(() => {}); lock = null; } return; }
  if (lock || locking || !navigator.wakeLock || document.visibilityState !== 'visible') return;
  locking = true;
  try { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } catch (e) {}
  locking = false;
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { wakeLock(); takeWidget(); render(); refreshExact(); } else { saveNow(); syncWidget(true); }
});

const overlayOpen = () => !!document.querySelector('.overlay:not([hidden])');

/* ---------- العدّ بالصوت ---------- */
const NV = window.NoorVoice;
let vEngine = null, vOn = false, capT = 0, capLast = '';
const brandTxt = $('brandTxt');
function caption(text, kind, ms) { // نص مؤقت في رأس الصفحة مكان اسم التطبيق
  clearTimeout(capT);
  if (text !== capLast) { capLast = text; brandTxt.textContent = text; }
  brandTxt.className = kind || '';
  capT = setTimeout(() => { capLast = ''; brandTxt.textContent = T('brand'); brandTxt.className = ''; }, ms || 2200);
}
// الأذكار بنصّها العربي دائماً (حتى لو كانت الواجهة بالإنجليزية): المستخدم ينطق بالعربية
function voicePhrases() {
  const t = target(), c = get();
  if (t && c >= t) return null;
  const ar = window.ADHKAR;
  if (isCol()) { const it = ar[S.mode][pos()]; return it ? { key: S.mode + it.id, texts: [it.text] } : null; }
  if (isCustom()) { const q = cu(); return q && q.ar ? { key: S.mode + q.ar.length, texts: [q.ar] } : null; } // بالعربية فقط
  if (S.mode === 'tasbih') { const p = Math.min(2, Math.floor(c / 33)); return { key: 't' + p, texts: [TASBIH[p].text] }; }
  if (S.mode === 'istighfar') {
    return S.istForm === 'short'
      ? { key: 'is', texts: [ISTIGHFAR.short.text, 'أستغفر الله العظيم'] }
      : { key: 'it', texts: [ISTIGHFAR.tawba.text, 'أستغفر الله العظيم وأتوب إليه'] };
  }
  return S.salForm === 'short'
    ? { key: 'ss', texts: [SALAWAT.short.text, 'اللهم صل على محمد', 'اللهم صل وسلم وبارك على نبينا محمد', 'صلى الله عليه وسلم'] }
    : { key: 'si', texts: [SALAWAT.ibrahim.text] };
}
function voiceMode() {
  if (document.visibilityState !== 'visible' || overlayOpen()) return 'drop'; // نافذة مفتوحة: لا نعدّ
  if (pending && pending.block) return 'hold'; // انتقال إلى الذكر التالي: نحتفظ بما قيل للذكر الجديد
  return 'ok';
}
const vCounter = NV ? new NV.Counter({ phrases: voicePhrases, mode: voiceMode, onRep: () => count() }) : null;
const vHandlers = {
  session: () => vCounter.newSession(),
  text: (t, fin) => {
    vCounter.feed(t, fin);
    if (voiceMode() !== 'ok') return;
    const words = NV.tokens(t);
    caption(lang === 'ar' ? words.slice(-4).join(' ') : T('vListening'), lang === 'ar' ? 'heard' : '', 1800);
  },
  end: () => vCounter.flush(),
  state: s => {
    if (s === 'denied' || s === 'unsupported' || s === 'nomic') {
      vOn = false; S.voice = false; save(); syncVoice();
      caption(T(s === 'denied' ? 'vDenied' : s === 'nomic' ? 'vNoMic' : 'vUnsupported'), 'msg', 4500);
    } else if (s === 'network') caption(T('vNetwork'), 'msg', 3500);
    else if (s === 'listening') { if (!capLast) caption(T('vListening'), '', 1500); }
    else if (s === 'stopped') syncVoice();
  }
};
// كلمات قيلت أثناء الانتقال بين الأذكار بقيت محفوظة: نعالجها فور انتهاء الانتقال دون انتظار كلام جديد
let kickT = 0;
const kick = () => { if (vOn && vCounter.last && voiceMode() === 'ok') vCounter.feed(vCounter.last, false); };
function syncVoice() {
  clearInterval(kickT); if (vOn) kickT = setInterval(kick, 350);
  $('micBtn').setAttribute('aria-pressed', vOn);
  $('voiceChk').checked = vOn;
}
async function startVoice(silent) {
  if (vOn) return;
  if (!vEngine && NV && !window.PREVIEW) vEngine = NV.createEngine(vHandlers);
  if (!vEngine) { S.voice = false; syncVoice(); if (!silent) caption(T('vUnsupported'), 'msg', 4500); return; }
  vOn = true; S.voice = true; save(); syncVoice();
  let ok = true;
  try { ok = await vEngine.start(); } catch (e) { ok = false; }
  if (ok === false && vOn) { vOn = false; S.voice = false; save(); syncVoice(); }
}
function haltVoice(keepIntent) {
  if (!vOn) return;
  vOn = false;
  try { vEngine.stop(); vCounter.flush(); } catch (e) {}
  if (!keepIntent) { S.voice = false; save(); }
  syncVoice();
}
const toggleVoice = () => { audio(); if (vOn) haltVoice(false); else startVoice(false); sfx.click(); };
$('micBtn').addEventListener('click', toggleVoice);
$('voiceChk').addEventListener('change', e => { if (e.target.checked !== vOn) toggleVoice(); });
// الميكروفون لا يعمل والتطبيق في الخلفية: نوقفه ونعيده عند العودة
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') haltVoice(true);
  else if (S.voice && !vOn) startVoice(true);
});
if (S.voice) setTimeout(() => { if (document.visibilityState === 'visible') startVoice(true); else S.voice = true; }, 800);
syncVoice();

/* ---------- التذكيرات (تطبيق الأندرويد) ---------- */
const native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const LN = native ? ((window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) || (window.Capacitor.registerPlugin && window.Capacitor.registerPlugin('LocalNotifications'))) : null;
$('remWeb').hidden = !!LN; $('remRows').hidden = !LN;
const hm = s => { const [h, m] = String(s || '').split(':').map(Number); return [h >= 0 && h < 24 ? h : 0, m >= 0 && m < 60 ? m : 0]; };
let schedT = 0, schedBusy = false, schedAgain = false;
function rescheduleSoon(ask) { if (!LN) return; clearTimeout(schedT); schedT = setTimeout(() => scheduleReminders(!!ask), 600); }
async function refreshExact() {
  if (!LN || !LN.checkExactNotificationSetting) return;
  try { const r = await LN.checkExactNotificationSetting(); $('exactBtn').hidden = r.exact_alarm === 'granted' || !(S.remMorn || S.remEve || S.remHour); } catch (e) {}
}
$('exactBtn').addEventListener('click', () => { try { LN.changeExactNotificationSetting(); } catch (e) {} });
async function scheduleReminders(askPerm) {
  if (!LN) return;
  if (schedBusy) { schedAgain = true; return; }
  schedBusy = true;
  const st = $('remStatus');
  try {
    const pend = await LN.getPending();
    if (pend.notifications && pend.notifications.length) await LN.cancel({ notifications: pend.notifications.map(n => ({ id: n.id })) });
    if (!(S.remMorn || S.remEve || S.remHour || S.pray)) { st.textContent = T('remNone'); $('exactBtn').hidden = true; return; }
    let p = await LN.checkPermissions();
    if (p.display !== 'granted' && askPerm !== false && p.display !== 'denied') p = await LN.requestPermissions();
    if (p.display !== 'granted') { st.textContent = T('remDenied'); return; }
    const N = I[S.nlang === 'same' ? lang : S.nlang].notif;
    await LN.createChannel({ id: 'adhkar', name: N.chAdhkar, importance: 4, visibility: 1, vibration: true });
    await LN.createChannel({ id: 'salawat', name: N.chSal, importance: 3, visibility: 1, vibration: false });
    const list = [];
    const daily = (id, on, t, title, body, channelId, mode) => {
      if (!on) return;
      const [hour, minute] = hm(t);
      list.push({ id, title, body, largeBody: body, channelId, extra: { mode }, schedule: { on: { hour, minute }, allowWhileIdle: true } });
    };
    daily(1, S.remMorn, S.tMorn, N.morningT, N.morningB, 'adhkar', 'sabah');
    daily(2, S.remEve, S.tEve, N.eveningT, N.eveningB, 'adhkar', 'masa');
    if (S.remHour) {
      let h = S.hFrom;
      for (let i = 0; i < 24; i++) {
        const body = N.salB[h % N.salB.length];
        list.push({ id: 100 + h, title: N.salT, body, largeBody: body, channelId: 'salawat', extra: { mode: 'salawat' }, schedule: { on: { hour: h, minute: 0 }, allowWhileIdle: true } });
        if (h === S.hTo) break;
        h = (h + 1) % 24;
      }
    }
    if (S.pray && NT) { // 30 يوماً قادمة: تُعاد الجدولة كلما فُتح التطبيق
      const now = Date.now();
      for (let d = 0; d < 30; d++) {
        const dt = new Date(); dt.setDate(dt.getDate() + d);
        const { t } = prayTimesFor(dt);
        [[S.pref === 'sunrise' ? t.sunrise : t.fajr, N.morningT, N.morningB, 'sabah', 0], [t.asr, N.eveningT, N.eveningB, 'masa', 1]].forEach(([at, title, body, mode, k]) => {
          if (!at) return;
          const when = new Date(+at + (S.poff | 0) * 60000);
          if (+when <= now + 5000) return;
          list.push({ id: 1000 + d * 10 + k, title, body, largeBody: body, channelId: 'adhkar', extra: { mode }, schedule: { at: when, allowWhileIdle: true } });
        });
      }
    }
    await LN.schedule({ notifications: list });
    st.textContent = T('remOk');
    refreshExact();
  } catch (e) { st.textContent = String(e && e.message || e); }
  finally { schedBusy = false; if (schedAgain) { schedAgain = false; scheduleReminders(false); } }
}
if (LN) {
  LN.addListener('localNotificationActionPerformed', ev => {
    const m = ev && ev.notification && ev.notification.extra && ev.notification.extra.mode;
    if (!m || !(m in COLS || m in S.counts)) return;
    cancel(); $('sheet').hidden = true; $('list').hidden = true;
    S.mode = m; saveNow(); render();
  });
  // أول تشغيل: نطلب إذن الإشعارات بعد لحظة. بعده نعيد الجدولة فقط لتحديث اللغة والأوقات
  const delay = S.asked ? 400 : 1500;
  setTimeout(() => { const first = !S.asked; S.asked = true; saveNow(); scheduleReminders(first); }, delay);
}

/* ---------- أقراص الأوراد: الأذكار الخاصة والمناسبات ---------- */
let modesSig = '';
function syncModes(force) {
  const sig = lang + '\u0001' + S.custom.map(c => c.id + '\u0002' + cText(c)).join('\u0001') + '\u0001' + (isOcc() ? S.mode : '');
  const rebuilt = sig !== modesSig;
  if (rebuilt) {
    modesSig = sig;
    modesEl.querySelectorAll('[data-x]').forEach(b => b.remove());
    const add = (cls, set, label) => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.x = '1'; b.className = cls; set(b.dataset); b.textContent = label;
      modesEl.appendChild(b);
    };
    S.custom.forEach(c => add('cp', d => { d.mode = 'c_' + c.id; }, pillName(c)));
    add('xp', d => { d.act = 'occ'; }, isOcc() ? T('m_' + S.mode) : T('occasions'));
    add('xp', d => { d.act = 'chain'; }, T('chains'));
    add('xp add', d => { d.act = 'addc'; }, T('addCustom'));
  }
  if (rebuilt || force) {
    let on = null;
    modesEl.querySelectorAll('button').forEach(b => {
      const p = b.dataset.mode ? b.dataset.mode === S.mode : (b.dataset.act === 'occ' && isOcc());
      b.setAttribute('aria-pressed', p); if (p) on = b;
    });
    if (on && force && on.scrollIntoView) on.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  }
}

/* ---------- محرّر الذكر الخاص ---------- */
let editId = null, delArm = 0;
function disarmDel() { clearTimeout(delArm); delArm = 0; const b = $('ceDel'); b.classList.remove('arm'); b.textContent = T('del'); }
function openEditor(id) {
  editId = id || null;
  const q = id ? S.custom.find(c => c.id === id) : null;
  $('ceTitle').textContent = T(q ? 'editTitle' : 'newCustom');
  $('ceAr').value = q ? q.ar : ''; $('ceEn').value = q ? q.en : '';
  $('ceAr').placeholder = $('ceEn').placeholder = T('phArText');
  $('ceTr').value = q ? q.tr : ''; $('ceMean').value = q ? q.mean : '';
  const open = !!q && q.n === 0;
  $('ceOpen').checked = open; $('ceN').value = q && q.n ? q.n : 33; $('ceN').disabled = open;
  $('ceErr').hidden = true; disarmDel(); $('ceDel').hidden = !q;
  $('cedit').hidden = false;
  if (!q) setTimeout(() => { try { $(lang === 'en' ? 'ceEn' : 'ceAr').focus({ preventScroll: true }); } catch (e) {} }, 60);
}
function saveEditor() {
  const ar = $('ceAr').value.trim(), en = $('ceEn').value.trim(), tr = $('ceTr').value.trim(), mean = $('ceMean').value.trim();
  const err = k => { const e = $('ceErr'); e.textContent = T(k); e.hidden = false; };
  if (!ar && !en) return err('errNeedText');
  let n = 0;
  if (!$('ceOpen').checked) { n = Math.floor(+$('ceN').value); if (!(n >= 1 && n <= 100000)) return err('errNum'); }
  if (!editId && S.custom.length >= 30) return err('errMax');
  if (editId) {
    const q = S.custom.find(c => c.id === editId), m = 'c_' + q.id;
    Object.assign(q, { ar, en, tr, mean, n });
    if (n && (S.counts[m] || 0) > n) S.counts[m] = n;
  } else {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    S.custom.push({ id, ar, en, tr, mean, n }); ensure();
    cancel(); S.mode = 'c_' + id;
  }
  $('cedit').hidden = true; saveNow(); lastKey = ''; subSig = ''; render(); sfx.whoosh(true);
  requestAnimationFrame(() => { resizeBeads(); fade(); });
  checkDone();
}
$('ceSave').addEventListener('click', saveEditor);
$('ceCancel').addEventListener('click', () => { $('cedit').hidden = true; sfx.whoosh(false); });
$('ceOpen').addEventListener('change', e => { $('ceN').disabled = e.target.checked; });
const stepN = d => { const v = Math.floor(+$('ceN').value) || 1; $('ceN').value = Math.max(1, Math.min(100000, v + d)); $('ceOpen').checked = false; $('ceN').disabled = false; };
$('ceMinus').addEventListener('click', () => stepN(-1));
$('cePlus').addEventListener('click', () => stepN(1));
$('ceDel').addEventListener('click', () => {
  if (!delArm) { const b = $('ceDel'); b.classList.add('arm'); b.textContent = T('tapAgain'); delArm = setTimeout(disarmDel, 2500); sfx.click(); return; }
  const m = 'c_' + editId;
  S.custom = S.custom.filter(c => c.id !== editId);
  delete S.counts[m]; delete S.rounds[m];
  if (S.mode === m) { cancel(); S.mode = 'tasbih'; }
  $('cedit').hidden = true; $('done').hidden = true; saveNow(); lastKey = ''; subSig = ''; render(); sfx.whoosh(false);
});

/* ---------- المناسبات ---------- */
function renderOcc() {
  $('occList').innerHTML = (window.OCC || []).map(p => {
    const m = p.mode, [c, w] = p.tint;
    return `<button type="button" data-pack="${m}" aria-current="${S.mode === m}"><i style="background:linear-gradient(135deg,rgb(${c}),rgb(${w}))"></i><span><b>${T('m_' + m)}</b><small>${T('d_' + m)}</small></span><em>${doneCount(m)}/${COL[m].length}</em></button>`;
  }).join('');
}
$('occList').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $('occ').hidden = true; switchMode(b.dataset.pack); });
$('closeOcc').addEventListener('click', () => { $('occ').hidden = true; sfx.whoosh(false); });

/* ---------- قوائم الأذكار المتسلسلة ---------- */
const chainOf = () => S.run && S.chains.find(c => c.id === S.run.id);
const chainName = c => c.pre ? T('chain_' + c.pre) : (c.name || T('chainDefault', S.chains.indexOf(c) + 1));
const stepLabel = st => (isCustom(st.m) ? (cu(st.m) ? pillName(cu(st.m)) : '') : T('m_' + st.m).replace(/<[^>]*>/g, '').trim()) + (st.m === 'salawat' && st.n ? ' ×' + st.n : '');
function stepDone(st) {
  const m = st.m;
  if (m in COLS) return !!COL[m] && allDone(m);
  const t = m === 'tasbih' ? 99 : m === 'istighfar' ? 100 : m === 'salawat' ? (st.n || S.salTarget) : (cu(m) ? cu(m).n : 0);
  return !!t && (S.counts[m] || 0) >= t;
}
function resetStep(st) { if (st.m in COLS) S.col[st.m] = { i: 0, c: {} }; else S.counts[st.m] = 0; }
function chainGo(i) {
  const c = chainOf(); if (!c) return;
  S.run.i = i;
  const st = c.steps[i];
  if (st.m === 'salawat' && st.n) S.salTarget = st.n;
  if (stepDone(st)) resetStep(st);
  nebDur = 1700; // انتقال لوني أبطأ بين خطوات القائمة
  if (S.mode !== st.m) switchMode(st.m);
  save(); render();
}
const chainStep = () => { const c = chainOf(), st = c && c.steps[S.run.i]; return st && st.m === S.mode ? st : null; };
function chainNext() {
  const c = chainOf(); if (!c) return;
  const n = S.run.i + 1;
  if (n >= c.steps.length) {
    const nm = chainName(c); S.run = null; save(); render();
    caption(T('chainDone', nm), 'msg', 4500); showDone(T('chainDoneInfo', nm));
    return;
  }
  chainGo(n);
}
function startChain(id) {
  if (!S.chains.some(c => c.id === id)) return;
  cancel(); $('chain').hidden = true; S.run = { id, i: 0 };
  chainGo(0); sfx.whoosh(true);
}
function renderChain() {
  const c = chainOf(), bar = $('chainBar');
  bar.hidden = !c;
  if (!c) return;
  txt($('cbName'), chainName(c)); txt($('cbStep'), T('chainStep', S.run.i + 1, c.steps.length, stepLabel(c.steps[S.run.i])));
}
$('cbGo').addEventListener('click', () => { const c = chainOf(); if (c) { switchMode(c.steps[S.run.i].m); sfx.click(); } });
$('cbStop').addEventListener('click', () => { S.run = null; saveNow(); render(); sfx.whoosh(false); });
function renderChainList() {
  const arrow = lang === 'ar' ? ' ← ' : ' → ';
  $('chainList').innerHTML = S.chains.length ? S.chains.map(c => `<div class="cl"><span><b>${esc(chainName(c))}</b><small>${c.steps.map(x => esc(stepLabel(x))).join(arrow)}</small></span><button type="button" class="ghost" data-run="${esc(c.id)}">${T('chainStart')}</button><button type="button" class="ghost" data-ed="${esc(c.id)}">${T('chainEdit')}</button></div>`).join('') : `<p class="note">${T('chainEmpty')}</p>`;
  $('chainNew').disabled = S.chains.length >= 12;
}
function openChains() { renderChainList(); $('chainMain').hidden = false; $('chainEdit').hidden = true; $('chain').hidden = false; }
let chE = null, chDelT = 0;
const chainModes = () => [...BUILTIN, ...Object.keys(COLS).filter(m => m !== 'sunnah'), ...S.custom.filter(c => c.n > 0).map(c => 'c_' + c.id)];
function renderSteps() {
  const modes = chainModes();
  $('chSteps').innerHTML = chE.steps.map((x, j) => `<div class="cs"><select data-j="${j}" data-k="m" aria-label="${j + 1}">${modes.map(m => `<option value="${m}"${m === x.m ? ' selected' : ''}>${esc(stepLabel({ m }))}</option>`).join('')}</select>${x.m === 'salawat' ? `<select data-j="${j}" data-k="n" class="n" dir="ltr">${[10, 33, 100].map(n => `<option value="${n}"${(x.n || 100) === n ? ' selected' : ''}>×${n}</option>`).join('')}</select>` : ''}<button type="button" data-up="${j}" aria-label="${T('moveUp')}"${j === 0 ? ' disabled' : ''}>↑</button><button type="button" data-rm="${j}" aria-label="${T('rmStep')}">✕</button></div>`).join('');
  $('chAdd').disabled = chE.steps.length >= 8;
}
function openChainEdit(id) {
  const c = id ? S.chains.find(x => x.id === id) : null;
  chE = { id: c ? c.id : null, steps: c ? c.steps.map(x => ({ ...x })) : [{ m: 'sabah' }] };
  $('chName').value = c ? chainName(c) : '';
  clearTimeout(chDelT); $('chDel').classList.remove('arm'); $('chDel').textContent = T('del');
  $('chDel').hidden = !c; $('chErr').hidden = true;
  renderSteps(); $('chainMain').hidden = true; $('chainEdit').hidden = false;
}
$('chainOpen').addEventListener('click', () => { $('sheet').hidden = true; openChains(); sfx.click(); });
$('closeChain').addEventListener('click', () => { $('chain').hidden = true; sfx.whoosh(false); });
$('chainNew').addEventListener('click', () => { openChainEdit(null); sfx.click(); });
$('chainList').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.run) startChain(b.dataset.run); else if (b.dataset.ed) { openChainEdit(b.dataset.ed); sfx.click(); }
});
$('chSteps').addEventListener('change', e => {
  const t = e.target, j = +t.dataset.j, x = chE && chE.steps[j]; if (!x) return;
  if (t.dataset.k === 'm' && chainModeOk(t.value)) { x.m = t.value; if (x.m === 'salawat') x.n = x.n || 100; else delete x.n; renderSteps(); }
  else if (t.dataset.k === 'n') x.n = [10, 33, 100].includes(+t.value) ? +t.value : 100;
});
$('chSteps').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !chE) return;
  if (b.dataset.rm !== undefined) chE.steps.splice(+b.dataset.rm, 1);
  else if (b.dataset.up !== undefined && +b.dataset.up > 0) { const j = +b.dataset.up; [chE.steps[j - 1], chE.steps[j]] = [chE.steps[j], chE.steps[j - 1]]; }
  else return;
  renderSteps();
});
$('chAdd').addEventListener('click', () => { if (chE && chE.steps.length < 8) { chE.steps.push({ m: 'istighfar' }); renderSteps(); } });
$('chCancel').addEventListener('click', () => openChains());
$('chSave').addEventListener('click', () => {
  if (!chE.steps.length) { $('chErr').textContent = T('chainNeed'); $('chErr').hidden = false; return; }
  const name = $('chName').value.trim().slice(0, 40);
  let c = chE.id && S.chains.find(x => x.id === chE.id);
  if (c) { c.steps = chE.steps; if (c.pre && name && name !== chainName(c)) c.pre = ''; if (!c.pre) c.name = name; }
  else { c = { id: 'u' + Date.now().toString(36), pre: '', name, steps: chE.steps }; S.chains.push(c); }
  if (S.run && S.run.id === c.id) S.run.i = Math.min(S.run.i, c.steps.length - 1);
  saveNow(); render(); openChains(); sfx.click();
});
$('chDel').addEventListener('click', () => {
  const b = $('chDel');
  if (!b.classList.contains('arm')) { b.classList.add('arm'); b.textContent = T('tapAgain'); chDelT = setTimeout(() => { b.classList.remove('arm'); b.textContent = T('del'); }, 2500); sfx.click(); return; }
  S.chains = S.chains.filter(x => x.id !== chE.id);
  if (S.run && S.run.id === chE.id) S.run = null;
  saveNow(); render(); openChains(); sfx.whoosh(false);
});

/* ---------- تذكيرات حسب أوقات الصلاة (دون إنترنت) ---------- */
const clampN = (v, lo, hi) => Math.max(lo, Math.min(hi, Number.isFinite(+v) ? +v : 0));
function prayLoc() {
  const p = S.ploc || {};
  if (NT && p.k && p.k !== '_') { const c = NT.CITIES.find(x => x.id === p.k); if (c) return { lat: c.lat, lon: c.lon, approx: false }; }
  if (p.k === '_' && Number.isFinite(+p.lat) && Number.isFinite(+p.lon) && (+p.lat || +p.lon)) return { lat: clampN(p.lat, -90, 90), lon: clampN(p.lon, -180, 180), approx: false };
  return NT ? NT.approxLoc() : { lat: 30, lon: 0, approx: true };
}
const prayTimesFor = dt => { const l = prayLoc(); return { l, t: NT.times(dt.getFullYear(), dt.getMonth() + 1, dt.getDate(), l.lat, l.lon, { method: S.pmeth, hanafi: S.hanafi }) }; };
function renderPray() {
  if (!NT) return;
  $('cPray').checked = !!S.pray; $('prayOpts').hidden = !S.pray;
  const sel = $('pCity');
  if (sel._l !== lang) {
    sel._l = lang;
    sel.innerHTML = `<option value="">${T('prayApprox')}</option>` + NT.CITIES.map(c => `<option value="${c.id}">${lang === 'en' ? c.en : c.ar}</option>`).join('') + `<option value="_">${T('prayCustom')}</option>`;
  }
  sel.value = S.ploc.k; $('pManual').hidden = S.ploc.k !== '_'; $('pLat').value = S.ploc.lat; $('pLon').value = S.ploc.lon;
  const pm = $('pMeth');
  if (pm._l !== lang) { pm._l = lang; pm.innerHTML = Object.keys(NT.METHODS).map(k => `<button type="button" data-meth="${k}">${T('pm_' + k)}</button>`).join(''); }
  pm.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.meth === S.pmeth));
  document.querySelectorAll('#pAsr button').forEach(b => b.setAttribute('aria-pressed', (+b.dataset.asr === 1) === !!S.hanafi));
  document.querySelectorAll('#pRef button').forEach(b => b.setAttribute('aria-pressed', b.dataset.ref === S.pref));
  $('pOff').value = S.poff;
  if (S.pray) {
    const { l, t } = prayTimesFor(new Date()), f = d => d ? d.toLocaleTimeString(lang === 'en' ? 'en' : 'ar', { hour: '2-digit', minute: '2-digit', hour12: false }) : '--';
    $('pTimes').textContent = t.fajr && t.asr ? T('prayTimes', f(t.fajr), f(t.sunrise), f(t.asr)) + (l.approx ? ' · ' + T('prayRough') : '') : T('prayNoTime');
  }
}
const prayChanged = () => { saveNow(); syncSettings(); rescheduleSoon(true); updatePhase(); };
$('cPray').addEventListener('change', e => { S.pray = e.target.checked; prayChanged(); });
$('pCity').addEventListener('change', e => { S.ploc.k = e.target.value; prayChanged(); });
$('pLat').addEventListener('change', e => { S.ploc.lat = clampN(e.target.value, -90, 90); prayChanged(); });
$('pLon').addEventListener('change', e => { S.ploc.lon = clampN(e.target.value, -180, 180); prayChanged(); });
$('pOff').addEventListener('change', e => { S.poff = Math.floor(clampN(e.target.value, 0, 120)); prayChanged(); });
$('pMeth').addEventListener('click', e => { const b = e.target.closest('button'); if (b && NT.METHODS[b.dataset.meth]) { S.pmeth = b.dataset.meth; prayChanged(); } });
$('pAsr').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.hanafi = b.dataset.asr === '1'; prayChanged(); } });
$('pRef').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.pref = b.dataset.ref === 'sunrise' ? 'sunrise' : 'fajr'; prayChanged(); } });

/* ---------- الإحصائيات ---------- */
function renderStats() {
  const { n, today } = streakNow(), best = bestStreak();
  const r = S.hist[dayKey()] || { c: 0, m: false, e: false, g: false }, g = S.goal, tap = g.type === 'taps';
  const frac = tap ? Math.min(1, r.c / Math.max(1, g.taps)) : ((r.m ? 1 : 0) + (r.e ? 1 : 0)) / 2;
  const days = []; let mx = 1, sum7 = 0;
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const q = S.hist[keyOf(d)] || { c: 0, g: false };
    days.push({ d, c: q.c, g: q.g, now: i === 0 }); mx = Math.max(mx, q.c); sum7 += q.c;
  }
  const loc = lang === 'en' ? 'en' : 'ar', dot = ok => `<i class="dot${ok ? ' on' : ''}"></i>`;
  const pre = [33, 100, 300, 500, 1000].map(v => `<button type="button" data-gn="${v}" aria-pressed="${g.taps === v}">${v}</button>`).join('');
  $('statsBody').innerHTML =
    `<div class="st2"><div class="big"><b>${T('daysTxt', n)}</b><span>${T('curStreak')}</span></div><div class="big"><b>${T('daysTxt', best)}</b><span>${T('bestStreak')}</span></div></div>` +
    `<p class="note">${today ? T('streakOk') : n ? T('streakAlive') : T('streakNone')}</p>` +
    `<h3>${T('goal')}</h3>` +
    `<div class="chips col"><button type="button" data-gt="adhkar" aria-pressed="${!tap}">${T('goalAdhkar')}</button><button type="button" data-gt="taps" aria-pressed="${tap}">${T('goalTaps')}</button></div>` +
    `<div class="gbar" style="--p:${frac}"><i></i></div>` +
    (tap
      ? `<div class="gl"><span>${T('ofN', r.c, g.taps)}</span></div><div class="chips">${pre}</div><label class="gn"><input id="goalN" type="number" inputmode="numeric" min="1" max="100000" value="${g.taps}" dir="ltr"><span>${T('goalPerDay')}</span></label>`
      : `<div class="gl"><span>${dot(r.m)}${T('remMorning')}</span><span>${dot(r.e)}${T('remEvening')}</span></div>`) +
    `<h3>${T('last7')}</h3><div class="wk">${days.map(x => `<div class="${x.now ? 'now ' : ''}${x.g ? 'met' : ''}"><small>${x.c || ''}</small><span class="col"><i style="--h:${x.c ? Math.max(.08, x.c / mx) : 0}"></i></span><em>${x.d.toLocaleDateString(loc, { weekday: 'short' })}</em></div>`).join('')}</div>` +
    heatHTML() +
    `<dl class="tot"><div><dt>${T('today')}</dt><dd>${S.today}</dd></div><div><dt>${T('sum7')}</dt><dd>${sum7}</dd></div><div><dt>${T('total')}</dt><dd>${S.all}</dd></div></dl>`;
  drawConStats();
}
let hmOff = 0;
function heatHTML() {
  const now = new Date(), first = new Date(now.getFullYear(), now.getMonth() + hmOff, 1), y = first.getFullYear(), mo = first.getMonth();
  const dim = new Date(y, mo + 1, 0).getDate(), start = lang === 'ar' ? 6 : 1, lead = (first.getDay() - start + 7) % 7;
  const loc = lang === 'en' ? 'en' : 'ar', g = S.goal, todayKey = dayKey(), rows = [];
  let mx = 0, sum = 0;
  for (let d = 1; d <= dim; d++) { const r = S.hist[`${y}-${mo + 1}-${d}`], c = r ? r.c : 0; rows.push([d, c, !!(r && r.g)]); mx = Math.max(mx, c); sum += c; }
  const ref = g.type === 'taps' ? Math.max(1, g.taps) : Math.max(33, mx);
  const wd = Array.from({ length: 7 }, (_, i) => `<span class="wd">${new Date(2023, 0, 1 + (start + i) % 7).toLocaleDateString(loc, { weekday: 'narrow' })}</span>`).join('');
  const cells = '<i></i>'.repeat(lead) + rows.map(([d, c, met]) => {
    const lv = !c ? 0 : c < ref * .25 ? 1 : c < ref * .5 ? 2 : c < ref ? 3 : 4;
    return `<button type="button" class="hd l${lv}${met ? ' met' : ''}${`${y}-${mo + 1}-${d}` === todayKey ? ' now' : ''}" aria-label="${new Date(y, mo, d).toLocaleDateString(loc, { day: 'numeric', month: 'long' })}: ${c}"></button>`;
  }).join('');
  const n = conStars();
  return `<h3>${T('heatTitle')}</h3><div class="hmh"><button type="button" class="mv" data-mv="-1" aria-label="${T('monthPrev')}">‹</button><b>${first.toLocaleDateString(loc, { month: 'long', year: 'numeric' })}</b><button type="button" class="mv" data-mv="1" aria-label="${T('monthNext')}"${hmOff >= 0 ? ' disabled' : ''}>›</button></div><div class="hm">${wd}${cells}</div><p class="note" id="hmInfo">${T('monthTotal', sum)}</p>` +
    (S.con ? `<h3>${T('conTitle')}</h3><canvas id="conCv" class="concv" aria-hidden="true"></canvas><p class="note">${T('conStars', n, CON.n.length)}</p>` : '');
}
function drawConStats() {
  const cv = $('conCv'); if (!cv) return;
  const R = 70, w = (R + 14) * 2, d = dpr(2);
  cv.width = w * d; cv.height = w * d; cv.style.width = w + 'px'; cv.style.height = w + 'px';
  const g = cv.getContext('2d'); g.scale(d, d); drawCon(g, w / 2, w / 2, R, conStars(), 1);
}
const openStats = () => { hmOff = 0; renderStats(); $('stats').hidden = false; sfx.whoosh(true); };
$('statsBtn').addEventListener('click', openStats);
$('statsBtn').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); openStats(); } });
$('statsOpen').addEventListener('click', openStats);
$('closeStats').addEventListener('click', () => { $('stats').hidden = true; sfx.whoosh(false); });
$('statsBody').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.mv) { hmOff = Math.min(0, Math.max(-24, hmOff + +b.dataset.mv)); renderStats(); sfx.click(); return; }
  if (b.classList.contains('hd')) { $('hmInfo').textContent = b.getAttribute('aria-label'); return; }
  if (b.dataset.gt) S.goal.type = b.dataset.gt; else if (b.dataset.gn) S.goal.taps = +b.dataset.gn; else return;
  evalGoal(true); save(); renderStats(); render(); sfx.click();
});
$('statsBody').addEventListener('change', e => {
  if (e.target.id !== 'goalN') return;
  S.goal.taps = Math.max(1, Math.min(100000, Math.floor(+e.target.value) || S.goal.taps));
  evalGoal(true); save(); renderStats(); render();
});
['occ', 'stats', 'sheet'].forEach(id => $(id).addEventListener('click', e => { if (e.target === $(id)) $(id).hidden = true; }));
// بعد منتصف الليل: يوم جديد وهدف جديد، والسجلّ السابق يبقى
setInterval(() => { if (S.day !== dayKey()) { render(); if (!$('stats').hidden) renderStats(); } }, 30000);

/* ---------- قفل العدّ ---------- */
const veil = $('veil'), unBtn = $('unlockBtn');
function renderVeil() {
  if (!locked) return;
  const v = view(), nm = modeLabel(S.mode);
  if (veil._n !== nm) { veil._n = nm; $('vname').innerHTML = nm; }
  txt($('vcount'), v.shown); txt($('vof'), v.of);
}
let holdT = 0;
function holdStop() { clearTimeout(holdT); holdT = 0; unBtn.classList.remove('hold'); }
function holdStart() {
  if (holdT) return;
  unBtn.classList.add('hold');
  holdT = setTimeout(() => { holdT = 0; unBtn.classList.remove('hold'); setLock(false); sfx.whoosh(false); buzz('long'); }, 1000);
}
function setLock(on) {
  locked = on; veil.hidden = !on; holdStop();
  const b = $('lockBtn'); b.setAttribute('aria-pressed', on); b.classList.toggle('on', on);
  if (on) { veil._n = null; renderVeil(); try { unBtn.focus({ preventScroll: true }); } catch (e) {} }
  else { try { stage.focus({ preventScroll: true }); } catch (e) {} }
}
$('lockBtn').addEventListener('click', () => { if (!locked) { setLock(true); sfx.click(); buzz('tick'); } });
unBtn.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button !== 0) return; try { unBtn.setPointerCapture(e.pointerId); } catch (x) {} holdStart(); });
['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(n => unBtn.addEventListener(n, holdStop));
unBtn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); holdStart(); } });
unBtn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') holdStop(); });
veil.addEventListener('pointerdown', e => { if (!e.target.closest('#unlockBtn')) anim(unBtn, [{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'none' }], { duration: 260 }); });

/* ---------- المظهر: حجم الخط والتباين العالي ---------- */
const FSZ = [.86, 1, 1.2, 1.42];
function applyLook() {
  const r = document.documentElement;
  r.style.setProperty('--fs', FSZ[S.fs] || 1); r.dataset.fs = S.fs; r.classList.toggle('hc', !!S.hc);
  r.classList.toggle('oled', S.sky === 'black'); r.classList.toggle('pace', !!S.pace && !calm);
  $('geo').style.display = S.geo ? '' : 'none';
  const tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = S.sky === 'black' ? '#000000' : '#04060b';
  beadA = S.sky === 'black' ? .78 : 1;
  if (beadBuilt !== S.bead) buildBeadSprites();
  syncTilt(); updatePhase(); refreshMoon(); skyForce = true; beadsDirty = true;
  cenDirty = true; requestAnimationFrame(() => { layoutText(); resizeBeads(); resize(); });
}
$('fsChips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.fs = +b.dataset.fs; save(); applyLook(); syncSettings(); sfx.click(); });
$('hcChk').addEventListener('change', e => { S.hc = e.target.checked; save(); applyLook(); });
$('skyChips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.sky = b.dataset.sky; nebDur = 900; saveNow(); applyLook(); syncSettings(); sfx.click(); });
$('beadChips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !BEADS[b.dataset.bead]) return; S.bead = b.dataset.bead; saveNow(); applyLook(); syncSettings(); sfx.tap(); });
[['fxCon', 'con'], ['fxGeo', 'geo'], ['fxTilt', 'tilt'], ['fxMoon', 'moon'], ['fxPace', 'pace']].forEach(([id, k]) => $(id).addEventListener('change', e => { S[k] = e.target.checked; saveNow(); applyLook(); syncSettings(); }));
$('hAdjChips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.hAdj = Math.max(-2, Math.min(2, +b.dataset.adj | 0)); saveNow(); refreshMoon(); syncSettings(); sfx.click(); });

/* ---------- وضع الهدوء: الحبّات والحلقة والنص فقط ---------- */
let zen = false;
function setZen(on) {
  zen = !!on; document.documentElement.classList.toggle('zen', zen);
  $('zenBtn').setAttribute('aria-pressed', zen); $('zenOut').hidden = !zen;
  cenDirty = true;
  requestAnimationFrame(() => { resize(); resizeBeads(); layoutText(); skyForce = true; });
  if (zen) { try { E.stage.focus({ preventScroll: true }); } catch (e) {} }
}
$('zenBtn').addEventListener('click', () => { setZen(true); sfx.click(); });
$('zenOut').addEventListener('click', () => { setZen(false); sfx.click(); });

/* ---------- السماء حسب الوقت ---------- */
function updatePhase() {
  const l = prayLoc(), p = NT ? NT.phase(new Date(), l.approx ? null : l) : 'night';
  if (p === skyPhase) return;
  skyPhase = p;
  if (S.sky === 'auto') { nebDur = 2600; skyForce = true; }
}
setInterval(() => { updatePhase(); refreshMoon(); }, 60000);

/* ---------- أزرار الصوت والودجت (تطبيق الأندرويد فقط) ---------- */
const plug = n => native && window.Capacitor ? ((window.Capacitor.Plugins && window.Capacitor.Plugins[n]) || (window.Capacitor.registerPlugin && window.Capacitor.registerPlugin(n))) : null;
const NN = plug('NoorNative');
$('volBox').hidden = !NN;
if (!NN) $('vtip').dataset.i = 'lockTipWeb';
function syncVol() { if (!NN) return; try { NN.setVolumeCounting({ enabled: !!S.vol && !overlayOpen() }); } catch (e) {} }
function volCount() { if (S.vol && !overlayOpen()) count(); } // الاهتزاز يمرّ عبر المسار الأصلي داخل count()
if (NN) { try { NN.addListener('volume', volCount); } catch (e) {} }
$('volChk').addEventListener('change', e => { S.vol = e.target.checked; save(); syncVol(); if (S.vol) buzz('tick'); });
{ const mo = new MutationObserver(syncVol); document.querySelectorAll('.overlay').forEach(o => mo.observe(o, { attributes: true, attributeFilter: ['hidden'] })); }

let wT = 0;
function widgetState() {
  const v = view();
  let name, size;
  if (isCol()) { const it = item(); name = it.title; size = it.n || 0; }
  else if (isCustom()) { const q = cu(); name = pillName(q); size = q.n || 0; }
  else if (S.mode === 'tasbih') { const p = TASBIH[v.phase || 0]; name = lang === 'en' ? p.latin : p.short; size = 33; }
  else { name = T('m_' + S.mode).replace(/<[^>]*>/g, '').trim(); size = S.mode === 'istighfar' ? 100 : S.salTarget; }
  return { mode: S.mode, item: isCol() ? item().id : '', name, shown: v.shown, size, lang };
}
function syncWidget(now) {
  if (!NN) return;
  clearTimeout(wT);
  const go = () => { try { NN.syncWidget(widgetState()); } catch (e) {} };
  if (now === true) go(); else wT = setTimeout(go, 400);
}
// ضغطات الودجت تُخزَّن في الجانب الأصلي وتُضاف هنا عند فتح التطبيق
function applyWidget(p) {
  rollDay();
  let any = false;
  for (const k of Object.keys(p)) {
    const d = Math.floor(+p[k]); if (!(d > 0)) continue;
    const [m, id] = k.split('|');
    let add = 0;
    if (m in COLS) {
      const it = (COL[m] || []).find(x => x.id === id);
      if (!it || !S.col[m]) continue;
      const c0 = S.col[m].c[id] || 0, c1 = it.n ? Math.min(it.n, c0 + d) : c0 + d;
      S.col[m].c[id] = c1; add = c1 - c0;
    } else if (BUILTIN.includes(m) || (isCustom(m) && cu(m))) {
      const t = m === 'tasbih' ? 99 : m === 'istighfar' ? 100 : m === 'salawat' ? S.salTarget : cu(m).n;
      const c0 = S.counts[m] || 0, c1 = t ? Math.min(t, c0 + d) : c0 + d;
      S.counts[m] = c1; add = c1 - c0;
      if (t && c0 < t && c1 === t) S.rounds[m] = (S.rounds[m] || 0) + 1;
    } else continue;
    if (add > 0) { S.today += add; S.all += add; bump(add); any = true; }
  }
  if (any) { save(); render(); }
}
async function takeWidget() {
  if (!NN) return;
  try { const r = await NN.takePendingDelta(); const p = r && r.pending ? JSON.parse(r.pending) : null; if (p && typeof p === 'object') applyWidget(p); } catch (e) {}
}
addEventListener('pagehide', () => syncWidget(true));

/* ---------- النسخ الاحتياطي ---------- */
let msgT = 0;
function dataMsg(t, bad) {
  const e = $('dataMsg'); e.textContent = t; e.classList.toggle('bad', !!bad);
  clearTimeout(msgT); msgT = setTimeout(() => { e.textContent = ''; }, 7000);
}
const pad2 = n => String(n).padStart(2, '0');
function backupObj() {
  const d = JSON.parse(JSON.stringify(S)); delete d.voice; delete d.asked;
  return { app: 'noor-tasbih', version: 1, exportedAt: new Date().toISOString(), data: d };
}
async function exportBackup() {
  const json = JSON.stringify(backupObj(), null, 1), t = new Date();
  const name = `noor-tasbih-backup-${t.getFullYear()}-${pad2(t.getMonth() + 1)}-${pad2(t.getDate())}.json`;
  try {
    const FSP = plug('Filesystem'), SH = plug('Share');
    if (native && FSP && SH) {
      const r = await FSP.writeFile({ path: name, data: json, directory: 'CACHE', encoding: 'utf8' });
      await SH.share({ title: name, url: r.uri, dialogTitle: name });
    } else {
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
    dataMsg(T('expDone'));
  } catch (e) { if (!/cancel/i.test(String(e && e.message || e))) dataMsg(T('expFail'), true); }
}
// التحقق وتنظيف كل حقل قبل الاستبدال: النوع والمدى والمفاتيح المسموحة
function sanitize(d) {
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  if (!isObj(d) || !['counts', 'hist', 'custom', 'col', 'all', 'rounds'].some(k => k in d)) return null;
  const int = (v, lo, hi, def) => { v = Math.floor(+v); return Number.isFinite(v) && v >= lo && v <= hi ? v : def; };
  const bool = (v, def) => typeof v === 'boolean' ? v : def;
  const pick = (v, list, def) => list.includes(v) ? v : def;
  const KEY = /^[A-Za-z0-9_-]{1,48}$/, DAY = /^\d{4}-\d{1,2}-\d{1,2}$/, HM = /^([01]\d|2[0-3]):[0-5]\d$/;
  const num = v => int(v, 0, 1e9, 0);
  const cnt = src => { const r = {}; if (isObj(src)) for (const k of Object.keys(src).slice(0, 200)) if (KEY.test(k)) r[k] = num(src[k]); return r; };
  const o = defaults(); o.lang = lang;
  o.custom = [];
  const seen = new Set();
  if (Array.isArray(d.custom)) for (const c of d.custom.slice(0, 30)) {
    if (!isObj(c) || !/^[a-z0-9]{3,24}$/i.test(String(c.id)) || seen.has(String(c.id))) continue;
    const q = { id: String(c.id), ar: typeof c.ar === 'string' ? c.ar.slice(0, 600).trim() : '', en: typeof c.en === 'string' ? c.en.slice(0, 600).trim() : '', tr: typeof c.tr === 'string' ? c.tr.slice(0, 200) : '', mean: typeof c.mean === 'string' ? c.mean.slice(0, 300) : '', n: int(c.n, 0, 100000, 0) };
    if (!q.ar && !q.en) continue;
    seen.add(q.id); o.custom.push(q);
  }
  const okKey = (k, extra) => BUILTIN.includes(k) || extra(k) || (k.startsWith('c_') && seen.has(k.slice(2)));
  o.counts = {}; const cc = cnt(d.counts); for (const k in cc) if (okKey(k, () => false)) o.counts[k] = cc[k];
  for (const k of BUILTIN) if (!(k in o.counts)) o.counts[k] = 0;
  o.rounds = {}; const rr = cnt(d.rounds); for (const k in rr) if (okKey(k, x => x in COLS)) o.rounds[k] = rr[k];
  o.col = {};
  for (const m of Object.keys(COLS)) {
    const src = isObj(d.col) && isObj(d.col[m]) ? d.col[m] : {}, c = {};
    if (isObj(src.c)) for (const k of Object.keys(src.c).slice(0, 80)) if (KEY.test(k)) c[k] = int(src.c[k], 0, 1e6, 0);
    o.col[m] = { i: int(src.i, 0, 200, 0), c };
  }
  o.colDay = typeof d.colDay === 'string' && DAY.test(d.colDay) ? d.colDay : dayKey();
  o.day = typeof d.day === 'string' && DAY.test(d.day) ? d.day : dayKey();
  o.today = num(d.today); o.all = num(d.all);
  o.istForm = pick(d.istForm, Object.keys(ISTIGHFAR), 'short'); o.salForm = pick(d.salForm, Object.keys(SALAWAT), 'short');
  o.salTarget = int(d.salTarget, 0, 100000, 100);
  o.sound = bool(d.sound, true); o.soundType = pick(d.soundType, ['wood', 'water', 'digital'], 'wood');
  o.vibe = bool(d.vibe, true); o.wake = bool(d.wake, true); o.voice = false;
  o.lang = pick(d.lang, ['ar', 'en'], lang);
  o.remMorn = bool(d.remMorn, true); o.remEve = bool(d.remEve, true); o.remHour = bool(d.remHour, true);
  o.tMorn = typeof d.tMorn === 'string' && HM.test(d.tMorn) ? d.tMorn : '09:30'; o.tEve = typeof d.tEve === 'string' && HM.test(d.tEve) ? d.tEve : '18:00';
  o.hFrom = int(d.hFrom, 0, 23, 7); o.hTo = int(d.hTo, 0, 23, 22); o.nlang = pick(d.nlang, ['same', 'ar', 'en'], 'same');
  o.hist = {};
  if (isObj(d.hist)) for (const k of Object.keys(d.hist).slice(0, 6000)) { const r = d.hist[k]; if (DAY.test(k) && isObj(r)) o.hist[k] = { c: num(r.c), m: r.m === true, e: r.e === true, g: r.g === true }; }
  o.longest = int(d.longest, 0, 100000, 0);
  o.goal = { type: isObj(d.goal) && d.goal.type === 'adhkar' ? 'adhkar' : 'taps', taps: int(isObj(d.goal) ? d.goal.taps : 100, 1, 100000, 100) };
  o.fs = int(d.fs, 0, 3, 1); o.hc = bool(d.hc, false); o.vol = bool(d.vol, false);
  o.sky = pick(d.sky, ['nebula', 'auto', 'black'], 'nebula'); o.bead = pick(d.bead, Object.keys(BEADS), 'glass');
  ['con', 'geo', 'tilt', 'moon'].forEach(k => { o[k] = bool(d[k], true); }); o.pace = bool(d.pace, false);
  { const a = Math.round(+d.hAdj); o.hAdj = a >= -2 && a <= 2 ? a : 0; }
  o.pray = bool(d.pray, false); o.hanafi = bool(d.hanafi, false); o.pref = pick(d.pref, ['fajr', 'sunrise'], 'fajr'); o.poff = int(d.poff, 0, 120, 10);
  o.pmeth = pick(d.pmeth, Object.keys(NT ? NT.METHODS : { mwl: 1 }), 'mwl');
  { const q = isObj(d.ploc) ? d.ploc : {}, ok = typeof q.k === 'string' && (q.k === '' || q.k === '_' || (NT && NT.CITIES.some(c => c.id === q.k)));
    const ll = (v, m) => { v = +v; return Number.isFinite(v) && Math.abs(v) <= m ? v : 0; };
    o.ploc = { k: ok ? q.k : '', lat: ll(q.lat, 90), lon: ll(q.lon, 180) }; }
  if (Array.isArray(d.chains)) {
    const okStep = x => isObj(x) && typeof x.m === 'string' && (x.m in COLS ? x.m !== 'sunnah' : BUILTIN.includes(x.m) || (x.m.startsWith('c_') && o.custom.some(c => 'c_' + c.id === x.m && c.n > 0)));
    const ids = new Set();
    o.chains = d.chains.slice(0, 12).filter(c => isObj(c) && /^[A-Za-z0-9_-]{1,24}$/.test(String(c.id)) && !ids.has(String(c.id)) && ids.add(String(c.id)) && Array.isArray(c.steps)).map(c => ({
      id: String(c.id), pre: ['morning', 'evening'].includes(c.pre) ? c.pre : '', name: typeof c.name === 'string' ? c.name.slice(0, 40) : '',
      steps: c.steps.slice(0, 8).filter(okStep).map(x => x.m === 'salawat' ? { m: 'salawat', n: [10, 33, 100].includes(+x.n) ? +x.n : 100 } : { m: x.m })
    })).filter(c => c.steps.length);
  } else o.chains = presetChains();
  o.run = isObj(d.run) && typeof d.run.id === 'string' ? { id: d.run.id, i: int(d.run.i, 0, 7, 0) } : null;
  o.asked = S.asked;
  o.mode = typeof d.mode === 'string' && (BUILTIN.includes(d.mode) || d.mode in COLS || (isCustom(d.mode) && seen.has(d.mode.slice(2)))) ? d.mode : 'tasbih';
  return o;
}
let pendingImport = null;
async function readBackup(f) {
  if (f.size > 3e6) return dataMsg(T('errBig'), true);
  let o;
  try { o = JSON.parse(await f.text()); } catch (e) { return dataMsg(T('errNotJson'), true); }
  if (!o || typeof o !== 'object' || o.app !== 'noor-tasbih') return dataMsg(T('errNotNoor'), true);
  if (!Number.isInteger(o.version) || o.version < 1) return dataMsg(T('errNotJson'), true);
  if (o.version > 1) return dataMsg(T('errNewer'), true);
  const clean = sanitize(o.data);
  if (!clean) return dataMsg(T('errEmpty'), true);
  pendingImport = clean;
  const when = typeof o.exportedAt === 'string' && !isNaN(Date.parse(o.exportedAt)) ? new Date(o.exportedAt).toLocaleDateString(lang === 'en' ? 'en' : 'ar', { year: 'numeric', month: 'long', day: 'numeric' }) : '-';
  const row = (k, v) => `<li><span>${k}</span><b>${esc(v)}</b></li>`;
  $('impSum').innerHTML = row(T('expDate'), when) + row(T('total'), clean.all) + row(T('histDays'), Object.keys(clean.hist).length) + row(T('customCount'), clean.custom.length);
  $('impc').hidden = false;
}
function applyImport(clean) {
  cancel(); setLock(false);
  const keepVoice = vOn;
  for (const k of Object.keys(S)) delete S[k];
  Object.assign(S, clean, { voice: keepVoice });
  ensure();
  lang = I[S.lang] ? S.lang : 'ar';
  saveNow();
  modesSig = ''; lastKey = ''; subSig = ''; lastMode = '';
  applyLang(); applyLook(); syncSettings(); render();
  requestAnimationFrame(() => { resize(); resizeBeads(); fade(); });
  rescheduleSoon(); syncVol();
  dataMsg(T('impDone'));
}
$('exportBtn').addEventListener('click', exportBackup);
$('importBtn').addEventListener('click', () => { $('importFile').value = ''; $('importFile').click(); });
$('importFile').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; if (f) readBackup(f); });
$('impNo').addEventListener('click', () => { pendingImport = null; $('impc').hidden = true; });
$('impYes').addEventListener('click', () => { const c = pendingImport; pendingImport = null; $('impc').hidden = true; if (c) applyImport(c); });

/* ---------- التثبيت ---------- */
if (window.PREVIEW || native) $('installBox').hidden = true; // لا حاجة لزر التثبيت داخل تطبيق الأندرويد
else {
  let prompt = null;
  if (matchMedia('(display-mode: standalone)').matches) $('installBox').hidden = true;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; $('installBtn').hidden = false; $('installHelp').hidden = true; $('settingsBtn').classList.add('ready'); });
  $('installBtn').addEventListener('click', async () => { if (!prompt) return; prompt.prompt(); await prompt.userChoice; prompt = null; $('installBtn').hidden = true; $('installHelp').hidden = false; });
  addEventListener('appinstalled', () => { $('installBox').hidden = true; });
  if ('serviceWorker' in navigator && !window.PREVIEW) navigator.serviceWorker.register('sw.js').catch(() => {});
}

addEventListener('resize', () => { resize(); resizeBeads(); layoutText(); });
if (document.fonts) document.fonts.ready.then(() => { layoutText(); resize(); resizeBeads(); });
if (window.ResizeObserver) new ResizeObserver(() => { resizeBeads(); resize(); }).observe($('beadZone'));
applyLang(); applyLook(); syncSettings(); render(); resize(); resizeBeads(); syncVol(); takeWidget();
bpos = cur.pos;
if (!asked && get() > 0) { const w = widgetState(); caption(T('resumed', w.name, `${w.shown}${w.size ? '/' + w.size : ''}`), 'msg', 3200); } // استئناف من الحبّة نفسها
requestAnimationFrame(frame);
})();
