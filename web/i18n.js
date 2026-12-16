/* واجهة التطبيق بلغتين. العربية: عربي فقط. English: English only (no Arabic script). */
window.I18N = {
  ar: {
    dir: 'rtl', title: 'مسبحة النور', brand: 'مسبحة النور',
    soundAria: 'الصوت', settingsAria: 'الإعدادات', modesAria: 'اختر الذكر',
    m_tasbih: 'التسبيح', m_istighfar: 'الاستغفار', m_salawat: 'الصلاة على النبي <span class="saw">ﷺ</span>',
    m_sabah: 'أذكار الصباح', m_masa: 'أذكار المساء', m_sunnah: 'أذكار من السنة',
    hint: 'المس الشاشة للتسبيح', stageAria: 'اضغط للتسبيح',
    undo: 'تراجع', today: 'اليوم', total: 'المجموع', rounds: 'الدورات', reset: 'تصفير', confirm: 'تأكيد؟',
    prev: 'السابق', all: 'كل الأذكار', next: 'التالي',
    doneTitle: 'تَقَبَّلَ اللَّهُ مِنْكَ', again: 'ابدأ دورة جديدة', startOver: 'ابدأ من جديد', close: 'إغلاق',
    doneTasbih: 'أتممت 33 تسبيحة و33 تحميدة و33 تكبيرة', doneIst: 'أتممت الاستغفار 100 مرة',
    doneSal: n => `أتممت الصلاة على النبي ﷺ ${n} مرة`, doneCol: name => `أتممت ${name}`,
    doneItem: (title, n) => `أتممت «${title}»${n === 1 ? '' : n <= 10 ? ` ${n} مرات` : ` ${n} مرة`}`,
    tahlilLbl: 'تمام المئة',
    restartList: 'ابدأ الأذكار من جديد', tapAgain: 'اضغط مرة أخرى للتأكيد',
    ist_short: 'أستغفر الله', ist_tawba: 'وأتوب إليه', sal_short: 'الصيغة المختصرة', sal_ibrahim: 'الإبراهيمية', open: 'مفتوح',
    settings: 'الإعدادات', lang: 'اللغة', soundHeading: 'صوت الحبّة', wood: 'خشب', water: 'قطرة ماء', digital: 'نبضة رقمية',
    soundFx: 'المؤثرات الصوتية', vibe: 'الاهتزاز', wake: 'إبقاء الشاشة مضاءة',
    installBtn: 'ثبّت التطبيق على هاتفك',
    installHelp: 'للتثبيت: افتح قائمة Chrome <b>⋮</b> ثم اختر «إضافة إلى الشاشة الرئيسية» ثم «تثبيت».',
    credit: 'نص الآيات بالرسم الإملائي من مشروع تنزيل Tanzil.net',
    remTitle: 'التذكيرات', remMorning: 'أذكار الصباح', remEvening: 'أذكار المساء', remHourly: 'الصلاة على النبي كل ساعة',
    remFrom: 'من', remTo: 'إلى', remLang: 'لغة الإشعارات', remSame: 'مثل التطبيق',
    remWeb: 'التذكيرات تعمل في تطبيق الأندرويد (APK) فقط.',
    remDenied: 'الإشعارات محجوبة. فعّلها من إعدادات الأندرويد ثم أعد فتح التطبيق.',
    remExact: 'اسمح بالتنبيهات في وقتها الدقيق', remOk: 'التذكيرات مفعّلة', remNone: 'لا توجد تذكيرات مفعّلة',
    notif: {
      morningT: 'أذكار الصباح', morningB: 'حان وقت أذكار الصباح. اضغط للبدء.',
      eveningT: 'أذكار المساء', eveningB: 'حان وقت أذكار المساء. اضغط للبدء.',
      salT: 'الصلاة على النبي ﷺ',
      salB: [
        'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
        'قال ﷺ: «مَنْ صَلَّى عَلَيَّ صَلَاةً صَلَّى اللَّهُ عَلَيْهِ بِهَا عَشْرًا» رواه مسلم',
        'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
        'صَلُّوا عَلَى النَّبِيِّ ﷺ، حان وقت الصلاة عليه'
      ],
      chAdhkar: 'تذكير الأذكار', chSal: 'الصلاة على النبي'
    }
  },
  en: {
    dir: 'ltr', title: 'Noor Tasbih', brand: 'Noor Tasbih',
    soundAria: 'Sound', settingsAria: 'Settings', modesAria: 'Choose a dhikr',
    m_tasbih: 'Tasbih', m_istighfar: 'Istighfar', m_salawat: 'Salawat',
    m_sabah: 'Morning Adhkar', m_masa: 'Evening Adhkar', m_sunnah: 'Sunnah Adhkar',
    hint: 'Tap anywhere to count', stageAria: 'Tap to count',
    undo: 'Undo', today: 'Today', total: 'Total', rounds: 'Rounds', reset: 'Reset', confirm: 'Confirm?',
    prev: 'Previous', all: 'All adhkar', next: 'Next',
    doneTitle: 'May Allah accept it from you', again: 'Start a new round', startOver: 'Start over', close: 'Close',
    doneTasbih: 'You completed 33 Subhanallah, 33 Alhamdulillah and 33 Allahu Akbar', doneIst: 'You completed Istighfar 100 times',
    doneSal: n => `You sent prayers upon the Prophet ${n} times`, doneCol: name => `You completed ${name}`,
    doneItem: (title, n) => `You completed “${title}”${n === 1 ? '' : ` ${n} times`}`,
    tahlilLbl: 'To complete one hundred',
    restartList: 'Restart all adhkar', tapAgain: 'Tap again to confirm',
    ist_short: 'Short', ist_tawba: 'With repentance', sal_short: 'Short form', sal_ibrahim: 'Ibrahimic form', open: 'Open',
    settings: 'Settings', lang: 'Language', soundHeading: 'Bead sound', wood: 'Wood', water: 'Water drop', digital: 'Digital pulse',
    soundFx: 'Sound effects', vibe: 'Vibration', wake: 'Keep screen on',
    installBtn: 'Install the app on your phone',
    installHelp: 'To install: open the Chrome menu <b>⋮</b>, then choose “Add to Home screen” and “Install”.',
    credit: 'Qur’an text: Tanzil.net. Translation: Sahih International.',
    remTitle: 'Reminders', remMorning: 'Morning adhkar', remEvening: 'Evening adhkar', remHourly: 'Hourly prayers on the Prophet',
    remFrom: 'From', remTo: 'To', remLang: 'Notification language', remSame: 'Same as app',
    remWeb: 'Reminders work in the Android app (APK) only.',
    remDenied: 'Notifications are blocked. Turn them on in Android settings, then reopen the app.',
    remExact: 'Allow notifications at the exact time', remOk: 'Reminders are on', remNone: 'No reminders are turned on',
    notif: {
      morningT: 'Morning Adhkar', morningB: 'It is time for your morning adhkar. Tap to begin.',
      eveningT: 'Evening Adhkar', eveningB: 'It is time for your evening adhkar. Tap to begin.',
      salT: 'Prayers upon the Prophet',
      salB: [
        'O Allah, send prayers and peace upon our Prophet Muhammad.',
        'The Prophet (peace be upon him) said: “Whoever sends one blessing upon me, Allah will send ten blessings upon him.” (Muslim)',
        'O Allah, send prayers upon Muhammad and the family of Muhammad, as You sent prayers upon Ibrahim and the family of Ibrahim. You are Praiseworthy and Glorious.',
        'A gentle reminder to send blessings upon the Prophet, peace be upon him.'
      ],
      chAdhkar: 'Adhkar reminders', chSal: 'Prayers upon the Prophet'
    }
  }
};
