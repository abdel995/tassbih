/* حسابات فلكية بسيطة تعمل دون إنترنت: أوقات الفجر والشروق والعصر والمغرب، والتاريخ الهجري، وطور اليوم للسماء.
   Small offline astronomy: Fajr / Sunrise / Asr / Maghrib, the Hijri date, and the time-of-day phase for the sky.
   الدقة تقريبية (دقيقة إلى بضع دقائق) ولا تغني عن تقويم مسجدك. Approximate: not a substitute for your local mosque timetable. */
(function () {
'use strict';
const R = Math.PI / 180;
const sin = d => Math.sin(d * R), cos = d => Math.cos(d * R), tan = d => Math.tan(d * R);
const asin = x => Math.asin(x) / R, acos = x => Math.acos(x) / R, atan2 = (y, x) => Math.atan2(y, x) / R;
const fix = (a, b) => { a -= b * Math.floor(a / b); return a < 0 ? a + b : a; };

// [المعرّف، العرض، الطول، الاسم بالعربية، الاسم بالإنجليزية]
const CITIES = [
  ['makkah', 21.4225, 39.8262, 'مكة المكرمة', 'Makkah'],
  ['madinah', 24.4672, 39.6111, 'المدينة المنورة', 'Madinah'],
  ['riyadh', 24.7136, 46.6753, 'الرياض', 'Riyadh'],
  ['jeddah', 21.5433, 39.1728, 'جدة', 'Jeddah'],
  ['cairo', 30.0444, 31.2357, 'القاهرة', 'Cairo'],
  ['jerusalem', 31.7683, 35.2137, 'القدس', 'Jerusalem'],
  ['amman', 31.9454, 35.9284, 'عمّان', 'Amman'],
  ['damascus', 33.5138, 36.2765, 'دمشق', 'Damascus'],
  ['beirut', 33.8938, 35.5018, 'بيروت', 'Beirut'],
  ['baghdad', 33.3152, 44.3661, 'بغداد', 'Baghdad'],
  ['kuwait', 29.3759, 47.9774, 'مدينة الكويت', 'Kuwait City'],
  ['doha', 25.2854, 51.5310, 'الدوحة', 'Doha'],
  ['manama', 26.2285, 50.5860, 'المنامة', 'Manama'],
  ['dubai', 25.2048, 55.2708, 'دبي', 'Dubai'],
  ['abudhabi', 24.4539, 54.3773, 'أبوظبي', 'Abu Dhabi'],
  ['muscat', 23.5880, 58.3829, 'مسقط', 'Muscat'],
  ['sanaa', 15.3694, 44.1910, 'صنعاء', 'Sanaa'],
  ['khartoum', 15.5007, 32.5599, 'الخرطوم', 'Khartoum'],
  ['tripoli', 32.8872, 13.1913, 'طرابلس', 'Tripoli'],
  ['tunis', 36.8065, 10.1815, 'تونس', 'Tunis'],
  ['algiers', 36.7538, 3.0588, 'الجزائر', 'Algiers'],
  ['rabat', 34.0209, -6.8416, 'الرباط', 'Rabat'],
  ['casablanca', 33.5731, -7.5898, 'الدار البيضاء', 'Casablanca'],
  ['istanbul', 41.0082, 28.9784, 'إسطنبول', 'Istanbul'],
  ['karachi', 24.8607, 67.0011, 'كراتشي', 'Karachi'],
  ['dhaka', 23.8103, 90.4125, 'دكا', 'Dhaka'],
  ['jakarta', -6.2088, 106.8456, 'جاكرتا', 'Jakarta'],
  ['kualalumpur', 3.1390, 101.6869, 'كوالالمبور', 'Kuala Lumpur'],
  ['london', 51.5074, -0.1278, 'لندن', 'London'],
  ['paris', 48.8566, 2.3522, 'باريس', 'Paris'],
  ['marseille', 43.2965, 5.3698, 'مرسيليا', 'Marseille'],
  ['brussels', 50.8503, 4.3517, 'بروكسل', 'Brussels'],
  ['berlin', 52.5200, 13.4050, 'برلين', 'Berlin'],
  ['newyork', 40.7128, -74.0060, 'نيويورك', 'New York'],
  ['toronto', 43.6532, -79.3832, 'تورنتو', 'Toronto'],
  ['montreal', 45.5017, -73.5673, 'مونتريال', 'Montreal'],
  ['sydney', -33.8688, 151.2093, 'سيدني', 'Sydney']
].map(([id, lat, lon, ar, en]) => ({ id, lat, lon, ar, en }));

// زاوية الفجر بالدرجات
const METHODS = { mwl: 18, makkah: 18.5, egypt: 19.5, isna: 15 };

function jd(y, m, d) { // رقم اليوم اليولياني عند منتصف الليل بالتوقيت العالمي
  if (m <= 2) { y -= 1; m += 12; }
  const a = Math.floor(y / 100), b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5;
}
function sunPos(j) {
  const D = j - 2451545.0;
  const g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360);
  const L = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360), e = 23.439 - 0.00000036 * D;
  const ra = fix(atan2(cos(e) * sin(L), cos(L)) / 15, 24);
  let eqt = q / 15 - ra; if (eqt > 12) eqt -= 24; if (eqt < -12) eqt += 24;
  return { decl: asin(sin(e) * sin(L)), eqt };
}

/** أوقات يوم ميلادي (y, m=1..12, d) لموقع معيّن. تُعاد التواريخ بالتوقيت العالمي المطلق، أو null حيث لا يوجد وقت (خطوط عرض عالية). */
function times(y, m, d, lat, lon, opt) {
  opt = opt || {};
  const angle = METHODS[opt.method] || +opt.angle || 18, shadow = opt.hanafi ? 2 : 1;
  const { decl, eqt } = sunPos(jd(y, m, d) + 0.5 - lon / 360);
  const noon = 12 - lon / 15 - eqt;
  const dn = cos(decl) * cos(lat);
  const T = a => { const v = (-sin(a) - sin(decl) * sin(lat)) / dn; return v >= -1 && v <= 1 ? acos(v) / 15 : NaN; };
  const asrT = () => { const z = Math.atan(1 / (shadow + tan(Math.abs(lat - decl)))) / R, v = (sin(z) - sin(decl) * sin(lat)) / dn; return v >= -1 && v <= 1 ? acos(v) / 15 : NaN; };
  const base = Date.UTC(y, m - 1, d);
  const at = h => Number.isFinite(h) ? new Date(base + Math.round(h * 36e5)) : null;
  const rise = T(0.833), asr = asrT();
  let fajr = T(angle);
  if (!Number.isFinite(fajr) && Number.isFinite(rise)) fajr = rise + (24 - 2 * rise) / 7; // خطوط العرض العالية: سُبع الليل
  return { fajr: at(noon - fajr), sunrise: at(noon - rise), dhuhr: at(noon), asr: at(noon + asr), maghrib: at(noon + rise) };
}

/** التاريخ الهجري الحسابي (جدولي). قد يختلف يوماً أو يومين عن الرؤية؛ لذلك يوجد ضبط ±. */
function hijri(date, adj) {
  const t = new Date(date.getFullYear(), date.getMonth(), date.getDate() + (adj | 0));
  const a = Math.floor((14 - (t.getMonth() + 1)) / 12), yy = t.getFullYear() + 4800 - a, mm = t.getMonth() + 1 + 12 * a - 3;
  const jdn = t.getDate() + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  let l = jdn - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) + Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  const m = Math.floor((24 * l) / 709), d = l - Math.floor((709 * m) / 24), y = 30 * n + j - 30;
  return { y, m, d };
}
/** رمضان، أو الأيام البيض (13–15 من كل شهر هجري) */
const moonDays = h => h.m === 9 || (h.d >= 13 && h.d <= 15);

/** تقدير الموقع حين لا يختار المستخدم شيئاً: الطول من فرق التوقيت، والعرض 30°. تقريبي جداً. */
const approxLoc = () => ({ lat: 30, lon: -new Date().getTimezoneOffset() / 4, approx: true });

/** طور اليوم: dawn | day | dusk | night — بالأوقات الفلكية إن عُرف الموقع، وإلا بساعات تقريبية */
function phase(date, loc) {
  const h = date.getHours() + date.getMinutes() / 60;
  if (loc) {
    const t = times(date.getFullYear(), date.getMonth() + 1, date.getDate(), loc.lat, loc.lon, { method: 'mwl' });
    if (t.fajr && t.sunrise && t.maghrib) {
      const n = +date, M = 6e4;
      if (n >= +t.fajr - 25 * M && n < +t.sunrise + 75 * M) return 'dawn';
      if (n >= +t.sunrise + 75 * M && n < +t.maghrib - 75 * M) return 'day';
      if (n >= +t.maghrib - 75 * M && n < +t.maghrib + 75 * M) return 'dusk';
      return 'night';
    }
  }
  return h >= 4.5 && h < 7.5 ? 'dawn' : h >= 7.5 && h < 17 ? 'day' : h >= 17 && h < 19.5 ? 'dusk' : 'night';
}

window.NoorTime = { CITIES, METHODS, times, hijri, moonDays, approxLoc, phase };
})();
