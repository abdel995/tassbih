#!/usr/bin/env python3
"""ينزّل خطوط Google إلى web/fonts ويكتب web/fonts.css بنسخة محلية، فيُحمَّل التطبيق أسرع ويعمل بلا إنترنت.
يُشغَّل أثناء البناء في GitHub Actions. إن فشل أي شيء يبقى fonts.css الاحتياطي (الخطوط من الإنترنت) دون أن يفشل البناء."""
import hashlib, os, re, sys, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.join(ROOT, 'web')
CSS_URL = ('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Amiri+Quran'
           '&family=Aref+Ruqaa:wght@400;700&family=Montserrat:wght@400;600;800'
           '&family=Tajawal:wght@400;500;700&display=swap')
UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36'

def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()

def main():
    css = get(CSS_URL).decode('utf-8')
    urls = sorted(set(re.findall(r'url\((https://fonts\.gstatic\.com/[^)]+)\)', css)))
    if not urls:
        sys.exit('لم يوجد أي ملف خط في رد Google')
    os.makedirs(os.path.join(WEB, 'fonts'), exist_ok=True)
    for u in urls:
        name = hashlib.sha1(u.encode()).hexdigest()[:12] + '.woff2'
        with open(os.path.join(WEB, 'fonts', name), 'wb') as f:
            f.write(get(u))
        css = css.replace(u, 'fonts/' + name)
    with open(os.path.join(WEB, 'fonts.css'), 'w', encoding='utf-8') as f:
        f.write(css)
    print(f'تم تنزيل {len(urls)} ملف خط')

if __name__ == '__main__':
    try:
        main()
    except Exception as e:  # الاحتياطي يكفي
        print('تعذّر تنزيل الخطوط، سيُستعمل الاحتياطي:', e)
