/* العدّ بالصوت: مطابقة النطق العربي مع الذكر الحالي + محرّكات التعرّف (Chrome وتطبيق أندرويد).
   الجزء الأول (Matcher) لا يعتمد على المتصفح فيُختبر وحده في Node. */
(function (root) {
  'use strict';

  /* ---------- تطبيع النص العربي ---------- */
  const DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF]/g;
  function norm(s) {
    return String(s || '')
      .replace(DIAC, '').replace(/\u0640/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/[ىیي]/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ک/g, 'ك')
      .replace(/[^\u0621-\u063A\u0641-\u064A\s]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  const canon = w => (w === 'لله' ? 'الله' : w); // التعرّف كثيراً يحذف ألف «الله» بعد «الحمد»
  const tokens = s => { const n = norm(s); return n ? n.split(' ').map(canon) : []; };

  // مقدّمات تُهمَل في المطابقة: الاستعاذة والبسملة (قد ينطقها المستخدم أو لا)
  const PREFIXES = ['اعوذ بالله من الشيطان الرجيم', 'بسم الله الرحمن الرحيم'].map(p => p.split(' '));
  function stripPrefixes(t) {
    let again = true;
    while (again) {
      again = false;
      for (const p of PREFIXES) if (t.length > p.length + 3 && p.every((w, i) => t[i] === w)) { t = t.slice(p.length); again = true; }
    }
    return t;
  }

  /* ---------- تشابه الكلمات ---------- */
  function lev(a, b, lim) {
    if (Math.abs(a.length - b.length) > lim) return lim + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let min = i;
      for (let j = 1; j <= b.length; j++) {
        const v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        cur[j] = v; if (v < min) min = v;
      }
      if (min > lim) return lim + 1;
      prev = cur;
    }
    return prev[b.length];
  }
  const stripWaw = w => (w.length > 3 && w[0] === 'و' ? w.slice(1) : w);
  function eq(a, b, strict) {
    if (a === b) return true;
    if (strict) return false;
    const x = stripWaw(a), y = stripWaw(b);
    if (x === y) return true;
    const L = Math.max(x.length, y.length), lim = L >= 8 ? 2 : L >= 4 ? 1 : 0;
    return lim > 0 && lev(x, y, lim) <= lim;
  }

  /* ---------- عبارة واحدة: مطابقة متسلسلة متسامحة ---------- */
  // القصيرة (حتى 4 كلمات): تسلسل متصل تماماً. الطويلة: تتخطّى كلمات أخطأ فيها التعرّف أو أسقطها،
  // وتبدأ بكلمتين متتاليتين كي لا تنطلق من كلمة شائعة مثل «الله».
  class Phrase {
    constructor(text) {
      this.t = stripPrefixes(tokens(text));
      this.n = this.t.length;
      this.long = this.n > 4;
      this.tail = this.n > 16 ? 2 : this.n > 8 ? 1 : 0; // كلمات أخيرة يُتسامح بفواتها
      this.reset();
    }
    reset() { this.p = 0; this.m = 0; this.fed = 0; this.prev = ''; }
    clone() { const c = Object.create(Phrase.prototype); Object.assign(c, this); return c; }
    done() { return this.long ? (this.p >= this.n - this.tail && this.m >= Math.ceil(this.n * .6)) : this.p >= this.n; }
    find(w, strict) { // لا يغيّر الحالة. يعيد [موضع الكلمة، عدد كلمات العبارة التي غطّتها] أو null
      const t = this.t, n = this.n, p = this.p, prev = this.prev;
      if (!this.long) {
        if (eq(w, t[p], strict)) return [p, 1];
        if (p + 1 < n && eq(w, t[p] + t[p + 1], strict)) return [p, 2]; // «الحمدلله» كلمة واحدة
        if (p > 0 && eq(w, t[0], strict)) return [0, 1, true]; // انقطع التسلسل وهذه بداية جديدة
        return null;
      }
      if (p > 0) {
        for (let k = 0; k <= 3 && p + k < n; k++) {
          const i = p + k;
          if (eq(w, t[i], strict)) return [i, 1];
          if (i + 1 < n && eq(w, t[i] + t[i + 1], strict)) return [i, 2];       // دمج كلمتين في كلمة («الحمدلله»)
          if (i + 2 < n && eq(w, t[i] + t[i + 1] + t[i + 2], strict)) return [i, 3];
        }
      }
      if (prev) {
        const from = p === 0 ? 0 : p, to = p === 0 ? 3 : p + 12;
        for (let i = from; i <= to && i + 1 < n; i++) if (eq(prev, t[i], strict) && eq(w, t[i + 1], strict)) return [i + 1, 1, false, p === 0 ? 2 : 1];
      }
      return null;
    }
    step(w, strict) {
      // الطويلة يجب أن تُنطق متقاربة: إن تباعدت كلماتها كثيراً (كلام آخر طويل) نبدأ من جديد
      if (this.long && this.p > 0 && this.fed > this.n * 1.6 + 6) { this.p = 0; this.m = 0; this.fed = 0; }
      const r = this.find(w, strict);
      const fresh = this.p === 0;
      this.prev = w;
      if (!r) { if (!this.long) { this.p = 0; this.m = 0; } else if (!fresh) this.fed++; return false; }
      if (r[2]) this.m = 0;
      this.p = r[0] + r[1]; this.m += r[3] || r[1];
      this.fed = fresh ? 1 : this.fed + 1;
      return this.done();
    }
  }

  /* ---------- مستمع: يستقبل نصاً تراكمياً ويعدّ التكرارات ---------- */
  // cfg.phrases() -> {key, texts[]} | null     cfg.mode() -> 'ok' | 'hold' | 'drop'     cfg.onRep()
  // hold: ننتظر (انتقال بين الأذكار) فتبقى الكلمات للذكر التالي. drop: نتجاهل ما قيل (نافذة مفتوحة)
  class Counter {
    constructor(cfg) { this.cfg = cfg; this.consumed = 0; this.last = ''; this.key = ''; this.ph = []; }
    newSession() { this.consumed = 0; this.last = ''; }
    sync() {
      const c = this.cfg.phrases();
      if (!c) { this.ph = []; this.key = ''; return false; }
      if (c.key !== this.key) { this.key = c.key; this.ph = c.texts.map(x => new Phrase(x)); }
      return this.ph.length > 0;
    }
    run(w, strict) {
      const m = this.cfg.mode();
      if (m !== 'ok') return m;
      if (!this.sync()) return 'drop';
      let hit = false;
      for (const p of this.ph) if (p.step(w, strict)) hit = true;
      if (hit) { this.ph.forEach(p => p.reset()); this.cfg.onRep(); return 'rep'; }
      return 'ok';
    }
    // text: كل ما سُمع في هذه الجلسة حتى الآن. final: آخر كلمة لن تتغير
    feed(text, final) {
      this.last = text;
      const toks = tokens(text);
      const settled = final ? toks.length : toks.length - 1;
      let reps = 0;
      while (this.consumed < settled) {
        const r = this.run(toks[this.consumed], false);
        if (r === 'hold') return reps;
        if (r === 'rep') reps++;
        this.consumed++;
      }
      if (!final && toks.length > 0 && this.consumed === toks.length - 1) {
        // آخر كلمة قد يصحّحها المتعرّف: نقبلها فوراً فقط إن طابقت تماماً وأتمّت عبارة
        const m = this.cfg.mode(), w = toks[this.consumed];
        if (m === 'drop') this.consumed++;
        else if (m === 'ok' && this.sync() && this.ph.some(p => p.clone().step(w, true))) {
          if (this.run(w, true) === 'rep') reps++;
          this.consumed++;
        }
      }
      return reps;
    }
    flush() { if (this.last) this.feed(this.last, true); }
  }

  /* ---------- محرّكات التعرّف ---------- */
  // h: {session(), text(str, final), end(), state(name, info)}
  function webEngine(h) {
    const SR = root.SpeechRecognition || root.webkitSpeechRecognition;
    if (!SR) return null;
    const android = /Android/i.test((root.navigator && navigator.userAgent) || '');
    let rec = null, active = false, timer = 0, started = 0, quick = 0;
    function make() {
      rec = new SR();
      rec.lang = 'ar-SA'; rec.interimResults = true; rec.maxAlternatives = 1;
      rec.continuous = !android; // كروم أندرويد يكرّر النتائج في الوضع المستمر
      rec.onstart = () => { started = Date.now(); h.session(); h.state('listening'); };
      rec.onresult = e => {
        let text = '';
        for (let i = 0; i < e.results.length; i++) text += ' ' + e.results[i][0].transcript;
        h.text(text, !!e.results[e.results.length - 1].isFinal);
      };
      rec.onerror = e => {
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { active = false; h.state('denied'); }
        else if (e.error === 'network') h.state('network');
        else if (e.error === 'audio-capture') { active = false; h.state('nomic'); }
      };
      rec.onend = () => {
        h.end();
        if (!active) return;
        quick = Date.now() - started < 1200 ? Math.min(quick + 1, 6) : 0; // جلسات قصيرة متتالية: نتمهّل كي لا نُرهق الجهاز
        timer = setTimeout(go, 120 + quick * 250);
      };
    }
    function go() {
      if (!active) return;
      try { make(); rec.start(); } catch (e) { timer = setTimeout(go, 800); }
    }
    return {
      name: 'web',
      async start() { active = true; quick = 0; go(); },
      stop() { active = false; clearTimeout(timer); try { rec && rec.abort(); } catch (e) {} h.state('stopped'); }
    };
  }

  function nativeEngine(h) {
    const cap = root.Capacitor;
    if (!(cap && cap.isNativePlatform && cap.isNativePlatform())) return null;
    const SP = (cap.Plugins && cap.Plugins.SpeechRecognition) || (cap.registerPlugin && cap.registerPlugin('SpeechRecognition'));
    if (!SP) return null;
    let active = false, busy = false, lastStart = 0, wd = 0, handles = [], fails = 0, endT = 0;
    async function begin() {
      if (!active || busy || Date.now() - lastStart < 900) return;
      busy = true;
      try {
        h.session(); lastStart = Date.now();
        await SP.start({ language: 'ar-SA', maxResults: 1, partialResults: true, popup: false });
        fails = 0; h.state('listening');
      } catch (e) {
        const msg = String((e && e.message) || e);
        if (/permission|insufficient/i.test(msg)) { active = false; h.state('denied'); }
        else if (++fails > 4) h.state('network');
      } finally { busy = false; }
    }
    function afterStop() {
      clearTimeout(endT);
      endT = setTimeout(() => { h.end(); if (active) begin(); }, 450); // نترك مهلة لوصول النتيجة النهائية قبل إعادة التشغيل
    }
    return {
      name: 'native',
      async start() {
        const av = await SP.available().catch(() => ({ available: false }));
        if (!av.available) { h.state('unsupported'); return false; }
        let p = await SP.checkPermissions();
        if (p.speechRecognition !== 'granted') p = await SP.requestPermissions();
        if (p.speechRecognition !== 'granted') { h.state('denied'); return false; }
        active = true; fails = 0;
        handles.push(await SP.addListener('partialResults', d => { const m = d && d.matches && d.matches[0]; if (m) h.text(m, false); }));
        handles.push(await SP.addListener('listeningState', d => { if (d && d.status === 'stopped') afterStop(); }));
        // أحياناً ينتهي التعرّف بخطأ دون إشعار: نراقب الحالة دورياً
        wd = setInterval(async () => {
          if (!active || busy) return;
          try { const r = await SP.isListening(); if (!r.listening && Date.now() - lastStart > 1500) { h.end(); begin(); } } catch (e) {}
        }, 1500);
        begin();
        return true;
      },
      stop() {
        active = false; clearInterval(wd); clearTimeout(endT);
        handles.forEach(x => { try { x.remove(); } catch (e) {} }); handles = [];
        try { SP.stop(); } catch (e) {}
        h.state('stopped');
      }
    };
  }

  function createEngine(h) { return nativeEngine(h) || webEngine(h); }

  root.NoorVoice = { norm, tokens, Phrase, Counter, createEngine };
  if (typeof module !== 'undefined') module.exports = root.NoorVoice;
})(typeof window !== 'undefined' ? window : globalThis);
