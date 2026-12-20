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
const isCol = (m = S.mode) => m in COLS;

/* ---------- الحالة ---------- */
const KEY = 'noor-tasbih-v1';
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
let saved = null;
try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
const S = {
  mode: 'tasbih', counts: { tasbih: 0, istighfar: 0, salawat: 0 },
  rounds: { tasbih: 0, istighfar: 0, salawat: 0, sabah: 0, masa: 0, sunnah: 0 },
  col: { sabah: { i: 0, c: {} }, masa: { i: 0, c: {} }, sunnah: { i: 0, c: {} } }, colDay: dayKey(),
  istForm: 'short', salForm: 'short', salTarget: 100,
  sound: true, soundType: 'wood', vibe: true, wake: true, voice: false,
  lang: saved ? 'ar' : (/^ar/i.test(navigator.language || '') ? 'ar' : 'en'), // من لم يخزّن لغة (نسخة قديمة) يبقى عربياً
  remMorn: true, tMorn: '09:30', remEve: true, tEve: '18:00', remHour: true, hFrom: 7, hTo: 22, nlang: 'same', asked: false,
  day: dayKey(), today: 0, all: 0
};
if (saved) Object.assign(S, saved, { counts: { ...S.counts, ...saved.counts }, rounds: { ...S.rounds, ...saved.rounds }, col: { ...S.col, ...saved.col }, colDay: saved.colDay || saved.day });
// الحفظ مؤجَّل قليلاً كي لا تتأخر اللمسة بكتابة التخزين، ويُفرَّغ عند مغادرة التطبيق
let saveT = 0;
const saveNow = () => { clearTimeout(saveT); saveT = 0; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const save = () => { if (!saveT) saveT = setTimeout(saveNow, 400); };
addEventListener('pagehide', saveNow);
const rollDay = () => {
  if (S.day !== dayKey()) { S.day = dayKey(); S.today = 0; }
  if (S.colDay !== dayKey()) { S.colDay = dayKey(); S.col.sabah = { i: 0, c: {} }; S.col.masa = { i: 0, c: {} }; }
};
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

const pos = (m = S.mode) => Math.max(0, Math.min(COL[m].length - 1, S.col[m].i));
const item = () => COL[S.mode][pos()];
const done1 = (m, it) => it.n > 0 && (S.col[m].c[it.id] || 0) >= it.n;
const doneCount = m => COL[m].filter(it => done1(m, it)).length;
const allDone = m => doneCount(m) === COL[m].length;
const get = () => isCol() ? S.col[S.mode].c[item().id] || 0 : S.counts[S.mode];
const put = v => { if (isCol()) S.col[S.mode].c[item().id] = v; else S.counts[S.mode] = v; };

const target = () => isCol() ? item().n : S.mode === 'tasbih' ? 99 : S.mode === 'istighfar' ? 100 : S.salTarget; // 0 = مفتوح
let hold = null; // وقفة قصيرة عند اكتمال 33
const markOf = n => n >= 33 ? 33 : n > 1 ? n : 0; // مكان الحبّة البرتقالية
function view() {
  const c = get();
  if (isCol()) {
    const it = item(), n = it.n ? Math.min(c, it.n) : (c ? (c - 1) % 33 + 1 : 0);
    return { key: S.mode + it.id, text: it.text, latin: '', en: '', n, size: it.n || 33, shown: c, pos: c, mark: it.n ? markOf(it.n) : 33, of: it.n ? `/${it.n}` : '∞' };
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
const buzz = p => { if (S.vibe && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} };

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
let tintMode = 'tasbih', nebMode = '', nebA = null, nebB = null, nebT = 1;
const nebCache = new Map(), planetCache = new Map();
let sunSpr = null, glowSpr = null, starGlow = null, beadSpr = null, beadGlowSpr = null, orbGlowSpr = null;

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
    makeStars(); nebCache.clear(); planetCache.clear(); nebMode = ''; sunSpr = null; beadsDirty = true;
  }
  const g = $('sunGap').getBoundingClientRect();
  sunY = g.height > 10 ? g.top + g.height / 2 : document.querySelector('footer').getBoundingClientRect().top - 34;
  sunY = Math.max(H * .62, Math.min(sunY, H - 70));
  cenDirty = true;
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
  const g = c.getContext('2d'), [cool, warm] = TINT[mode], rnd = mulberry(7);
  g.scale(k, k);
  g.fillStyle = '#04060b'; g.fillRect(0, 0, W, H);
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
  beadGlowSpr = radialSprite(64, [[.2, 'rgba(150,225,240,1)'], [1, 'rgba(150,225,240,0)']]);
  orbGlowSpr = radialSprite(64, [[.15, 'rgba(255,125,50,1)'], [1, 'rgba(255,125,50,0)']]);
  const R = 40;
  const mk = st => {
    const c = sprite(R * 2, R * 2), g = c.getContext('2d');
    const gr = g.createRadialGradient(R - R * .36, R - R * .42, R * .06, R, R, R);
    gr.addColorStop(0, st[0]); gr.addColorStop(.28, st[1]); gr.addColorStop(.7, st[2]); gr.addColorStop(1, st[3]);
    g.fillStyle = gr; g.beginPath(); g.arc(R, R, R, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(R - R * .34, R - R * .4, R * .2, R * .12, -.6, 0, TAU); g.fill();
    return c;
  };
  beadSpr = { t: mk(['#f4ffff', '#b9e4ec', '#6ba5b2', '#2a5560']), o: mk(['#fff1de', '#ffa762', '#e4571d', '#74280c']) };
}
buildSprites();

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
  const sxp = W / 2, syp = sunY, k = Math.min(1.25, Math.max(.85, W / 390));
  if (!sunSpr || sunSpr.k !== k) sunSprites(k);
  const f = 1 + (calm ? 0 : .03 * Math.sin(t * .002)) + energy * .14;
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
}
function drawSky(t, dt) {
  if (!W) return;
  if (nebMode !== tintMode) {
    nebB = nebA; nebA = nebulaFor(tintMode); nebMode = tintMode;
    nebT = nebB && !calm ? 0 : 1;
  }
  const ks = dt / 16.7;
  const dx = calm ? 0 : Math.sin(t * .00012) * 7, dy = calm ? 0 : Math.cos(t * .0001) * 5;
  if (nebT < 1) {
    nebT = Math.min(1, nebT + dt / 450);
    sx.globalAlpha = 1; sx.drawImage(nebB, -12 + dx, -12 + dy, W + 24, H + 24);
    sx.globalAlpha = nebT * nebT * (3 - 2 * nebT);
    sx.drawImage(nebA, -12 + dx, -12 + dy, W + 24, H + 24);
    sx.globalAlpha = 1;
  } else sx.drawImage(nebA, -12 + dx, -12 + dy, W + 24, H + 24);
  sx.fillStyle = '#fff';
  const sp = 1 + energy * 6, move = !calm && energy > 0;
  for (const p of stars) {
    if (move) { p.y -= p.z * (.05 + energy * 1.4) * ks; if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; } }
    const a = (.3 + .5 * Math.abs(Math.sin(t * .001 + p.p))) * p.z;
    if (p.big) { const s = 8 + p.z * 10; sx.globalAlpha = .3 * a; sx.drawImage(starGlow, p.x - s, p.y - s, s * 2, s * 2); }
    sx.globalAlpha = a; sx.fillRect(p.x, p.y, p.z * 1.8, p.z * 1.8 * sp);
  }
  sx.globalAlpha = 1;
  drawSolar(t);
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
  bx.strokeStyle = 'rgba(200,225,235,.38)'; bx.lineWidth = 1.2; bx.beginPath();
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
  bx.globalAlpha = 1;
  for (const b of bs) bx.drawImage(b.o ? beadSpr.o : beadSpr.t, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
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
  if (!waves.length && !parts.length) { if (fxDirty) { fxx.clearRect(0, 0, W, H); fxDirty = false; } return; }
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
  fxx.globalCompositeOperation = 'source-over';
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
  if (skyAcc >= 30) { drawSky(t, Math.min(skyAcc, 100)); skyAcc = 0; }
  drawBeads(k); drawFx(k);
}

/* ---------- الواجهة ---------- */
const E = {};
['app', 'dhikr', 'latin', 'en', 'meta', 'words', 'prog', 'progTitle', 'progCount', 'num', 'of', 'today', 'all', 'rounds', 'undoBtn', 'hint', 'sub', 'ringBox', 'arc', 'hand', 'sabahSmall', 'masaSmall', 'stage'].forEach(id => { E[id] = $(id); });
const modeBtns = [...document.querySelectorAll('#modes button')];
const txt = (el, v) => { v = String(v); if (el._v !== v) { el._v = v; el.textContent = v; } };
const fade = () => { const w = E.words; w.classList.toggle('more', isCol() && w.scrollHeight - w.scrollTop - w.clientHeight > 6); };
// حركات بواجهة الويب الحركية: لا تُجبر المتصفح على إعادة حساب التخطيط عند كل لمسة
const anim = (el, kf, o) => (calm || !el.animate) ? null : el.animate(kf, o);
let enterAnim = null;
const A = {
  enter: el => { enterAnim = anim(el, [{ opacity: 0, transform: 'scale(1.12)', filter: 'blur(10px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' }); },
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
  const v = view(), c = get(), reader = isCol();
  cur = v; beadsDirty = true;
  E.app.classList.toggle('reader', reader);
  tintMode = S.mode;
  if (S.mode !== lastMode) {
    lastMode = S.mode; cenDirty = true;
    let on = null;
    modeBtns.forEach(b => { const p = b.dataset.mode === S.mode; b.setAttribute('aria-pressed', p); if (p) on = b; });
    if (on && on.scrollIntoView) on.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  }
  const key = lang + (v.key || '') + v.text;
  if (key !== lastKey) {
    lastKey = key; cenDirty = true;
    const d = E.dhikr;
    d.textContent = v.text;
    d.className = sizeClass(v.text.length, reader);
    if (reader && item().quran) d.classList.add('quran');
    A.enter(d);
    txt(E.latin, v.latin || ''); E.latin.classList.toggle('sm', (v.latin || '').length > 34);
    txt(E.en, v.en || '');
    const m = E.meta;
    m.hidden = !reader;
    if (reader) {
      const it = item();
      m.innerHTML = (it.virtue ? `<div class="virtue">${it.virtue}</div>` : '') + (it.note ? `<div class="note">${it.note}</div>` : '') + `<div>${it.src}</div>`;
    }
    E.words.scrollTop = 0;
    bpos = v.pos; bvel = 0; // الخيط يقفز إلى موضعه الجديد عند تغيّر الذكر
    requestAnimationFrame(fade);
  }
  E.prog.hidden = !reader;
  if (reader) {
    const daily = COLS[S.mode].daily, len = COL[S.mode].length;
    txt(E.progTitle, item().title);
    txt(E.progCount, `${pos() + 1} / ${len}`);
    E.prog.style.setProperty('--p', daily ? doneCount(S.mode) / len : (pos() + 1) / len);
  }
  ['sabah', 'masa'].forEach(m => { const n = doneCount(m); txt(E[m + 'Small'], n ? `${n}/${COL[m].length}` : ''); });
  txt(E.num, v.shown); txt(E.of, v.of);
  setRing(v.size ? v.n / v.size : 0);
  txt(E.today, S.today); txt($('all'), S.all); txt(E.rounds, S.rounds[S.mode]);
  E.undoBtn.disabled = c === 0;
  E.hint.style.visibility = c > 2 ? 'hidden' : 'visible';
  renderSub(v, c);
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
  const daily = isCol() && COLS[S.mode].daily;
  const t = target();
  if (t && get() >= t) {
    if (daily && !allDone(S.mode)) goTo(nextOpen(S.mode, pos())); else showDone();
    return;
  }
  const c = get() + 1; put(c);
  S.today++; S.all++;
  const phaseEnd = S.mode === 'tasbih' && c % 33 === 0;
  if (phaseEnd) hold = c / 33 - 1;
  const itemEnd = t && c === t;
  const finished = itemEnd && (!daily || allDone(S.mode));
  const lap = !t && c % 33 === 0;
  if (finished || lap) S.rounds[S.mode]++;
  save(); render();

  const [cx, cy] = centre();
  flash = 1; energy = Math.min(1, energy + .2);
  A.pop(E.num); A.beat(E.dhikr);
  burst(cx, cy, 12, 4, TEAL);
  if (x != null) burst(x, y, 5, 3, TEAL);
  wave(cx, cy, 70, TEAL);
  sfx.tap(); buzz(18);

  if (finished) {
    sfx.done(); buzz([80, 60, 80, 60, 220]);
    energy = 1.6; celebrate();
    later(1700, () => { hold = null; render(); checkDone(true); });
  } else if (itemEnd) { // اكتمل ذكر من الورد: انتقل إلى التالي
    sfx.item(); buzz([40, 50, 70]);
    energy = 1; wave(cx, cy, RR(), ORG); burst(cx, cy, 50, 7, ORG);
    const next = nextOpen(S.mode, pos());
    later(1100, () => goTo(next), true);
  } else if (phaseEnd || lap) {
    sfx.phase(); buzz([50, 60, 90]);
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
function showDone() {
  if (!$('done').hidden) return;
  const t = target();
  $('closeDone').hidden = !isCol();
  $('againBtn').textContent = isCol() ? T('startOver') : T('again');
  $('doneInfo').textContent = isCol() ? (COLS[S.mode].daily ? T('doneCol', colName(S.mode)) : T('doneItem', item().title, t))
    : S.mode === 'tasbih' ? T('doneTasbih') : S.mode === 'istighfar' ? T('doneIst') : T('doneSal', t);
  $('doneExtra').innerHTML = S.mode === 'tasbih'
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
stage.addEventListener('pointerdown', e => { if (e.isPrimary && e.button === 0 && !(isCol() && e.target.closest('#words'))) count(e.clientX, e.clientY); });
// في صفحات القراءة يُحسب النقر على النص، أما السحب للتمرير فلا
E.words.addEventListener('click', e => { if (isCol()) count(e.clientX, e.clientY); });
E.words.addEventListener('scroll', fade, { passive: true });
stage.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); count(); } });
// متصفحات الهاتف تسمح بالصوت بعد رفع الإصبع
['pointerup', 'keydown'].forEach(n => addEventListener(n, () => { audio(); wakeLock(); }, { passive: true }));
addEventListener('contextmenu', e => e.preventDefault());

$('modes').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.dataset.mode === S.mode) return;
  cancel();
  S.mode = b.dataset.mode; save(); render();
  sfx.whoosh(true); energy = .8;
  const [x, y] = centre(); wave(x, y, RR() * .8, TEAL);
  checkDone();
  if (S.mode === 'sunnah') openList();
});
E.sub.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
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
  const daily = isCol() && COLS[S.mode].daily;
  if (daily ? (c === t && allDone(S.mode)) : (t ? c === t : c % 33 === 0)) S.rounds[S.mode] = Math.max(0, S.rounds[S.mode] - 1);
  put(c - 1); S.today = Math.max(0, S.today - 1); S.all = Math.max(0, S.all - 1);
  save(); render(); sfx.whoosh(false); buzz(10);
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
$('againBtn').addEventListener('click', () => { if (isCol() && COLS[S.mode].daily) restartAll(S.mode); else restart(); });
$('closeDone').addEventListener('click', () => { $('done').hidden = true; sfx.whoosh(false); });
// عند فتح صفحة مكتملة. أوراد الصباح والمساء لا تعرض الشاشة إلا لحظة إتمامها
function checkDone(justNow) {
  if (isCol() && COLS[S.mode].daily) { if (justNow && allDone(S.mode)) showDone(); return; }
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
  $('restartList').hidden = !COLS[m].daily;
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
}
$('soundBtn').addEventListener('click', () => { S.sound = !S.sound; save(); syncSettings(); sfx.tap(); });
$('settingsBtn').addEventListener('click', () => { $('sheet').hidden = false; sfx.whoosh(true); refreshExact(); });
$('closeSheet').addEventListener('click', () => { $('sheet').hidden = true; sfx.whoosh(false); });
$('sheet').addEventListener('click', e => { if (e.target === $('sheet')) $('sheet').hidden = true; });
addEventListener('keydown', e => { if (e.key === 'Escape') { $('sheet').hidden = true; $('list').hidden = true; } });
$('soundTypes').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  S.soundType = b.dataset.s; S.sound = true; save(); syncSettings(); sfx.tap();
});
$('langChips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setLang(b.dataset.lang); });
$('nlChips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.nlang = b.dataset.nl; save(); syncSettings(); rescheduleSoon(); sfx.click(); });
$('soundChk').addEventListener('change', e => { S.sound = e.target.checked; save(); syncSettings(); sfx.tap(); });
$('vibeChk').addEventListener('change', e => { S.vibe = e.target.checked; save(); buzz(40); });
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
  if (document.visibilityState === 'visible') { wakeLock(); render(); refreshExact(); } else saveNow();
});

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
  if (document.visibilityState !== 'visible' || !$('done').hidden || !$('list').hidden || !$('sheet').hidden) return 'drop'; // نافذة مفتوحة: لا نعدّ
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
    if (!(S.remMorn || S.remEve || S.remHour)) { st.textContent = T('remNone'); $('exactBtn').hidden = true; return; }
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

addEventListener('resize', () => { resize(); resizeBeads(); fade(); });
if (document.fonts) document.fonts.ready.then(() => { fade(); resize(); resizeBeads(); });
if (window.ResizeObserver) new ResizeObserver(() => { resizeBeads(); resize(); }).observe($('beadZone'));
applyLang(); syncSettings(); render(); resize(); resizeBeads();
bpos = cur.pos;
requestAnimationFrame(frame);
})();
