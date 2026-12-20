#!/usr/bin/env python3
"""يُشغَّل بعد `cap add android`: أيقونة التطبيق، أيقونة الإشعارات، شاشة البداية الداكنة،
وصلاحيات التذكيرات (إشعارات، تنبيه دقيق، إعادة الجدولة بعد إعادة تشغيل الهاتف، اهتزاز)."""
import glob, json, os, re, shutil, sys
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, 'android', 'app', 'src', 'main', 'res')
MANIFEST = os.path.join(ROOT, 'android', 'app', 'src', 'main', 'AndroidManifest.xml')
SRC = os.path.join(ROOT, 'web', 'icons', 'icon-512.png')
NIGHT = '#04060b'
LAUNCHER = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
STATUS = {'mdpi': 24, 'hdpi': 36, 'xhdpi': 48, 'xxhdpi': 72, 'xxxhdpi': 96}

if not os.path.isdir(RES):
    sys.exit('لم يوجد مجلد android — شغّل cap add android أولاً')

src = Image.open(SRC).convert('RGBA')

# 1) أيقونة التطبيق (مربعة ودائرية)
for d, px in LAUNCHER.items():
    folder = os.path.join(RES, 'mipmap-' + d)
    os.makedirs(folder, exist_ok=True)
    sq = src.resize((px, px), Image.LANCZOS)
    sq.save(os.path.join(folder, 'ic_launcher.png'))
    big = Image.new('L', (px * 4, px * 4), 0)
    ImageDraw.Draw(big).ellipse((0, 0, px * 4 - 1, px * 4 - 1), fill=255)
    rd = sq.copy(); rd.putalpha(big.resize((px, px), Image.LANCZOS))
    rd.save(os.path.join(folder, 'ic_launcher_round.png'))
    fg = os.path.join(folder, 'ic_launcher_foreground.png')
    if os.path.exists(fg): os.remove(fg)
shutil.rmtree(os.path.join(RES, 'mipmap-anydpi-v26'), ignore_errors=True)  # نستعمل PNG أعلاه بدل الأيقونة التكيّفية

# 2) أيقونة الإشعارات: صورة بيضاء أحادية اللون (خيط حبّات) كما يشترط أندرويد
for d, px in STATUS.items():
    big = px * 8
    im = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    dr = ImageDraw.Draw(im)
    c = big / 2
    # خيط معلَّق: الأطراف أعلى والوسط أخفض
    yy = lambda t: big * .46 - big * .9 * (t - .5) ** 2
    pts = [(c + (t - .5) * big * .9, yy(t)) for t in [i / 40 for i in range(41)]]
    dr.line(pts, fill=(255, 255, 255, 255), width=max(2, int(big * .035)))
    for t, r in [(.08, .07), (.24, .085), (.5, .13), (.76, .085), (.92, .07)]:
        x = c + (t - .5) * big * .9
        dr.ellipse((x - big * r, yy(t) - big * r, x + big * r, yy(t) + big * r), fill=(255, 255, 255, 255))
    # حلقة العدّاد
    dr.ellipse((c - big * .18, big * .62, c + big * .18, big * .96), outline=(255, 255, 255, 255), width=max(2, int(big * .06)))
    folder = os.path.join(RES, 'drawable-' + d)
    os.makedirs(folder, exist_ok=True)
    im.resize((px, px), Image.LANCZOS).save(os.path.join(folder, 'ic_stat_noor.png'))

# 3) شاشة البداية داكنة بدل الأبيض
for f in glob.glob(os.path.join(RES, '**', 'splash*.png'), recursive=True):
    try:
        w, h = Image.open(f).size
        bg = Image.new('RGBA', (w, h), NIGHT)
        s = int(min(w, h) * .26)
        logo = src.resize((s, s), Image.LANCZOS)
        bg.paste(logo, ((w - s) // 2, (h - s) // 2), logo)
        bg.convert('RGB').save(f)
    except Exception as e:
        print('تعذّر تعديل', f, e)

# 4) ألوان شريط الحالة
colors = os.path.join(RES, 'values', 'colors.xml')
if os.path.exists(colors):
    s = open(colors, encoding='utf-8').read()
    for name, val in (('colorPrimary', NIGHT), ('colorPrimaryDark', NIGHT), ('colorAccent', '#ff8a4c')):
        s = re.sub(r'(<color name="%s">)[^<]*(</color>)' % name, r'\g<1>%s\g<2>' % val, s)
    open(colors, 'w', encoding='utf-8').write(s)

# 5) الصلاحيات وتثبيت الاتجاه العمودي
if os.path.exists(MANIFEST):
    m = open(MANIFEST, encoding='utf-8').read()
    perms = ['POST_NOTIFICATIONS', 'SCHEDULE_EXACT_ALARM', 'RECEIVE_BOOT_COMPLETED', 'VIBRATE']
    add = ''.join('\n    <uses-permission android:name="android.permission.%s" />' % p for p in perms
                  if 'android.permission.%s"' % p not in m)
    if add:
        m = m.replace('</manifest>', add + '\n</manifest>')
    if 'screenOrientation' not in m:
        m = re.sub(r'<activity\b', '<activity android:screenOrientation="portrait"', m, count=1)
    open(MANIFEST, 'w', encoding='utf-8').write(m)
# 6) الكود الأصلي: أزرار الصوت + الودجت (مجلد android-native)
NATIVE = os.path.join(ROOT, 'android-native')
cfg = json.load(open(os.path.join(ROOT, 'capacitor.config.json'), encoding='utf-8'))
pkg = cfg['appId']
JAVA_DIR = os.path.join(ROOT, 'android', 'app', 'src', 'main', 'java', *pkg.split('.'))
os.makedirs(JAVA_DIR, exist_ok=True)
for f in glob.glob(os.path.join(NATIVE, 'java', '*.java')):
    code = open(f, encoding='utf-8').read()
    code = re.sub(r'^package\s+[\w.]+;', 'package %s;' % pkg, code, count=1, flags=re.M)
    open(os.path.join(JAVA_DIR, os.path.basename(f)), 'w', encoding='utf-8').write(code)  # يستبدل MainActivity الفارغ
for sub in ('layout', 'xml', 'drawable'):
    dst = os.path.join(RES, sub)
    os.makedirs(dst, exist_ok=True)
    for f in glob.glob(os.path.join(NATIVE, 'res', sub, '*')):
        shutil.copy(f, dst)
if os.path.exists(MANIFEST):
    m = open(MANIFEST, encoding='utf-8').read()
    if 'NoorWidgetProvider' not in m:
        receiver = (
            '\n        <receiver android:name=".NoorWidgetProvider" android:exported="false" android:label="@string/app_name">'
            '\n            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>'
            '\n            <meta-data android:name="android.appwidget.provider" android:resource="@xml/noor_widget_info" />'
            '\n        </receiver>\n    ')
        assert '</application>' in m, 'AndroidManifest.xml بلا application'
        m = m.replace('</application>', receiver + '</application>', 1)
        open(MANIFEST, 'w', encoding='utf-8').write(m)

print('تم تجهيز مشروع أندرويد')
