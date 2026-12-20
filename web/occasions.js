/* حقائب الأذكار حسب المناسبة أو الحال. Occasion packs.
   كل عنصر إمّا مرجع إلى ذكر موجود في data.js (فيُنسخ نصه بالعربية والإنجليزية) أو نص جديد بلغتين.
   تُسجَّل الحقائب كأنها أوراد عادية: ADHKAR['o_<id>'] و ADHKAR_EN['o_<id>'].
   ملاحظة: الأعداد المقترحة في بعض الأذكار اختيار للتيسير، وليست كلها واردة في النص.
   TAHLIL / TASBIH نصوصها مأخوذة من الأذكار المعروفة. يُرجى مراجعة النصوص الجديدة قبل النشر. */
(function () {
  const A = window.ADHKAR, E = window.ADHKAR_EN;
  const TAHLIL_AR = 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ';
  const TAHLIL_EN = 'There is no god but Allah alone, with no partner. His is the dominion and His is the praise, and He is able to do all things.';
  const MUAW = { ar: 'أمر النبي ﷺ بقراءة المعوذات دبر كل صلاة', en: 'The Prophet (peace be upon him) commanded reciting the Mu\u2019awwidhat after every prayer.' };

  const PACKS = [
    { id: 'after', tint: [[34, 100, 112], [196, 142, 70]], items: [
      { id: 'a_ist', n: 3,
        ar: { title: 'الاستغفار ثلاثاً', text: 'أَسْتَغْفِرُ اللَّهَ', src: 'مسلم ٥٩١', virtue: 'كان النبي ﷺ إذا انصرف من صلاته استغفر ثلاثاً' },
        en: { title: 'Seeking forgiveness three times', text: 'I seek forgiveness from Allah.', src: 'Muslim 591', virtue: 'When the Prophet (peace be upon him) finished his prayer, he would seek forgiveness three times.' } },
      { id: 'a_salam', n: 1,
        ar: { title: 'اللهم أنت السلام', text: 'اللَّهُمَّ أَنْتَ السَّلَامُ، وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ', src: 'مسلم ٥٩١' },
        en: { title: 'O Allah, You are Peace', text: 'O Allah, You are Peace and from You comes peace. Blessed are You, O Possessor of Majesty and Honour.', src: 'Muslim 591' } },
      { ref: ['sunnah', 's12'], n: 1, keep: true },
      { id: 'a_sub', n: 33,
        ar: { title: 'التسبيح ثلاثاً وثلاثين', text: 'سُبْحَانَ اللَّهِ', src: 'مسلم ٥٩٧' },
        en: { title: 'Glorifying Allah, 33 times', text: 'Glory be to Allah.', src: 'Muslim 597' } },
      { id: 'a_hamd', n: 33,
        ar: { title: 'التحميد ثلاثاً وثلاثين', text: 'الْحَمْدُ لِلَّهِ', src: 'مسلم ٥٩٧' },
        en: { title: 'Praising Allah, 33 times', text: 'All praise is due to Allah.', src: 'Muslim 597' } },
      { id: 'a_kab', n: 33,
        ar: { title: 'التكبير ثلاثاً وثلاثين', text: 'اللَّهُ أَكْبَرُ', src: 'مسلم ٥٩٧' },
        en: { title: 'Magnifying Allah, 33 times', text: 'Allah is the Greatest.', src: 'Muslim 597' } },
      { id: 'a_tah', n: 1,
        ar: { title: 'تمام المئة', text: TAHLIL_AR, src: 'مسلم ٥٩٧', virtue: 'من قالها بعد التسبيح والتحميد والتكبير غُفرت خطاياه وإن كانت مثل زبد البحر' },
        en: { title: 'To complete one hundred', text: TAHLIL_EN, src: 'Muslim 597', virtue: 'Whoever says it after the tasbih, tahmid and takbir, his sins are forgiven even if they are like the foam of the sea.' } },
      { ref: ['masa', 'kursi'], n: 1,
        ar: { virtue: 'من قرأها دبر كل صلاة مكتوبة لم يمنعه من دخول الجنة إلا أن يموت', src: 'البقرة ٢٥٥. السنن الكبرى للنسائي، وصححه الألباني' },
        en: { virtue: 'Whoever recites it after every obligatory prayer, nothing stands between him and Paradise except death.', src: 'Al-Baqarah 2:255. An-Nasa\u2019i, As-Sunan al-Kubra, graded sahih by al-Albani' } },
      { ref: ['sabah', 'ikhlas'], n: 1, ar: { virtue: MUAW.ar, src: 'أبو داود ١٥٢٣، والترمذي ٢٩٠٣' }, en: { virtue: MUAW.en, src: 'Abu Dawud 1523, At-Tirmidhi 2903' } },
      { ref: ['sabah', 'falaq'], n: 1, ar: { virtue: MUAW.ar, src: 'أبو داود ١٥٢٣، والترمذي ٢٩٠٣' }, en: { virtue: MUAW.en, src: 'Abu Dawud 1523, At-Tirmidhi 2903' } },
      { ref: ['sabah', 'nas'], n: 1, ar: { virtue: MUAW.ar, src: 'أبو داود ١٥٢٣، والترمذي ٢٩٠٣' }, en: { virtue: MUAW.en, src: 'Abu Dawud 1523, At-Tirmidhi 2903' } }
    ] },

    { id: 'sleep', tint: [[30, 44, 118], [96, 64, 146]], items: [
      { ref: ['masa', 'kursi'], n: 1,
        ar: { virtue: 'من قرأها إذا أوى إلى فراشه لم يزل عليه من الله حافظ، ولا يقربه شيطان حتى يصبح', src: 'البقرة ٢٥٥. البخاري ٢٣١١' },
        en: { virtue: 'Whoever recites it when going to bed will have a guardian from Allah over him, and no devil will come near him until morning.', src: 'Al-Baqarah 2:255. Al-Bukhari 2311' } },
      { ref: ['masa', 'baqara'], n: 1, keep: true },
      { ref: ['sabah', 'ikhlas'], n: 3,
        ar: { virtue: 'كان النبي ﷺ إذا أوى إلى فراشه نفث في كفيه وقرأ هذه السور ثم مسح بهما جسده', src: 'البخاري ٥٠١٧' },
        en: { virtue: 'When he went to bed, the Prophet (peace be upon him) would blow into his palms, recite these surahs, then wipe his body with them.', src: 'Al-Bukhari 5017' } },
      { ref: ['sabah', 'falaq'], n: 3,
        ar: { virtue: 'كان النبي ﷺ إذا أوى إلى فراشه نفث في كفيه وقرأ هذه السور ثم مسح بهما جسده', src: 'البخاري ٥٠١٧' },
        en: { virtue: 'When he went to bed, the Prophet (peace be upon him) would blow into his palms, recite these surahs, then wipe his body with them.', src: 'Al-Bukhari 5017' } },
      { ref: ['sabah', 'nas'], n: 3,
        ar: { virtue: 'كان النبي ﷺ إذا أوى إلى فراشه نفث في كفيه وقرأ هذه السور ثم مسح بهما جسده', src: 'البخاري ٥٠١٧' },
        en: { virtue: 'When he went to bed, the Prophet (peace be upon him) would blow into his palms, recite these surahs, then wipe his body with them.', src: 'Al-Bukhari 5017' } },
      { id: 'z_sub', n: 33,
        ar: { title: 'التسبيح ثلاثاً وثلاثين', text: 'سُبْحَانَ اللَّهِ', src: 'البخاري ٣١١٣، ومسلم ٢٧٢٧', virtue: 'علّمه النبي ﷺ لفاطمة رضي الله عنها عند النوم وقال إنه خير لها من خادم' },
        en: { title: 'Glorifying Allah, 33 times', text: 'Glory be to Allah.', src: 'Al-Bukhari 3113, Muslim 2727', virtue: 'The Prophet (peace be upon him) taught it to Fatimah (may Allah be pleased with her) for bedtime and said it was better for her than a servant.' } },
      { id: 'z_hamd', n: 33,
        ar: { title: 'التحميد ثلاثاً وثلاثين', text: 'الْحَمْدُ لِلَّهِ', src: 'البخاري ٣١١٣، ومسلم ٢٧٢٧' },
        en: { title: 'Praising Allah, 33 times', text: 'All praise is due to Allah.', src: 'Al-Bukhari 3113, Muslim 2727' } },
      { id: 'z_kab', n: 34,
        ar: { title: 'التكبير أربعاً وثلاثين', text: 'اللَّهُ أَكْبَرُ', src: 'البخاري ٣١١٣، ومسلم ٢٧٢٧' },
        en: { title: 'Magnifying Allah, 34 times', text: 'Allah is the Greatest.', src: 'Al-Bukhari 3113, Muslim 2727' } },
      { id: 'z_qini', n: 3,
        ar: { title: 'اللهم قني عذابك', text: 'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ', src: 'أبو داود ٥٠٤٥، والترمذي ٣٣٩٨، وصححه الألباني', virtue: 'كان النبي ﷺ إذا أراد أن ينام وضع يده اليمنى تحت خده ثم قال ذلك' },
        en: { title: 'O Allah, protect me from Your punishment', text: 'O Allah, protect me from Your punishment on the Day You resurrect Your servants.', src: 'Abu Dawud 5045, At-Tirmidhi 3398, graded sahih by al-Albani', virtue: 'When the Prophet (peace be upon him) wanted to sleep, he would place his right hand under his cheek and say this.' } },
      { id: 'z_bism', n: 1,
        ar: { title: 'باسمك اللهم أموت وأحيا', text: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', src: 'البخاري ٦٣٢٤' },
        en: { title: 'In Your name, O Allah', text: 'In Your name, O Allah, I die and I live.', src: 'Al-Bukhari 6324' } }
    ] },

    { id: 'ease', tint: [[34, 112, 106], [112, 100, 164]], items: [
      { id: 'e_hamm', n: 1,
        ar: { title: 'دعاء الهم والحزن', text: 'اللَّهُمَّ إِنِّي عَبْدُكَ، ابْنُ عَبْدِكَ، ابْنُ أَمَتِكَ، نَاصِيَتِي بِيَدِكَ، مَاضٍ فِيَّ حُكْمُكَ، عَدْلٌ فِيَّ قَضَاؤُكَ، أَسْأَلُكَ بِكُلِّ اسْمٍ هُوَ لَكَ، سَمَّيْتَ بِهِ نَفْسَكَ، أَوْ أَنْزَلْتَهُ فِي كِتَابِكَ، أَوْ عَلَّمْتَهُ أَحَدًا مِنْ خَلْقِكَ، أَوِ اسْتَأْثَرْتَ بِهِ فِي عِلْمِ الْغَيْبِ عِنْدَكَ، أَنْ تَجْعَلَ الْقُرْآنَ رَبِيعَ قَلْبِي، وَنُورَ صَدْرِي، وَجَلَاءَ حُزْنِي، وَذَهَابَ هَمِّي', src: 'أحمد ٣٧١٢، وصححه الألباني', virtue: 'ما أصاب أحداً همٌّ ولا حزن فقال ذلك إلا أذهب الله همّه وحزنه وأبدله مكانه فرجاً' },
        en: { title: 'Supplication for worry and sorrow', text: 'O Allah, I am Your servant, the son of Your servant, the son of Your maidservant. My forelock is in Your hand, Your command over me is forever executed and Your decree over me is just. I ask You by every name belonging to You, by which You named Yourself, or revealed in Your Book, or taught to any of Your creation, or kept to Yourself in the knowledge of the unseen, that You make the Qur\u2019an the spring of my heart, the light of my chest, the banisher of my sorrow and the reliever of my distress.', src: 'Ahmad 3712, graded sahih by al-Albani', virtue: 'No one is afflicted with worry or grief and says this, except that Allah removes his worry and grief and replaces it with relief.' } },
      { id: 'e_rahma', n: 3,
        ar: { title: 'اللهم رحمتك أرجو', text: 'اللَّهُمَّ رَحْمَتَكَ أَرْجُو، فَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ، وَأَصْلِحْ لِي شَأْنِي كُلَّهُ، لَا إِلَهَ إِلَّا أَنْتَ', src: 'أبو داود ٥٠٩٠، وحسنه الألباني' },
        en: { title: 'O Allah, Your mercy I hope for', text: 'O Allah, it is Your mercy that I hope for, so do not leave me to myself even for the blink of an eye, and set right all my affairs. There is no god but You.', src: 'Abu Dawud 5090, graded hasan by al-Albani' } },
      { ref: ['sunnah', 's11'], n: 3, keep: true },
      { id: 'e_ham2', n: 1,
        ar: { title: 'الاستعاذة من الهم والحزن', text: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ', src: 'البخاري ٦٣٦٩', virtue: 'كان النبي ﷺ يدعو به كثيراً' },
        en: { title: 'Seeking refuge from worry and grief', text: 'O Allah, I seek refuge in You from worry and grief, from weakness and laziness, from miserliness and cowardice, and from the burden of debt and being overpowered by men.', src: 'Al-Bukhari 6369', virtue: 'The Prophet (peace be upon him) used to make this supplication often.' } },
      { ref: ['sabah', 'hayy'], n: 3 },
      { ref: ['sunnah', 's15'], n: 7, keep: true },
      { ref: ['sunnah', 's4'], n: 10, keep: true }
    ] },

    { id: 'grat', tint: [[56, 112, 98], [224, 164, 62]], items: [
      { ref: ['sunnah', 's12'], n: 1, keep: true },
      { id: 'g_nima', n: 1,
        ar: { title: 'عند رؤية ما يحب', text: 'الْحَمْدُ لِلَّهِ الَّذِي بِنِعْمَتِهِ تَتِمُّ الصَّالِحَاتُ', src: 'ابن ماجه ٣٨٠٣، وصححه الألباني', virtue: 'كان النبي ﷺ إذا رأى ما يحب قال ذلك' },
        en: { title: 'When you see what you love', text: 'All praise is for Allah, by whose favour good deeds are completed.', src: 'Ibn Majah 3803, graded sahih by al-Albani', virtue: 'When the Prophet (peace be upon him) saw something he loved, he would say this.' } },
      { id: 'g_hal', n: 1,
        ar: { title: 'الحمد لله على كل حال', text: 'الْحَمْدُ لِلَّهِ عَلَى كُلِّ حَالٍ', src: 'ابن ماجه ٣٨٠٣، وصححه الألباني', virtue: 'وكان إذا رأى ما يكره قال ذلك' },
        en: { title: 'Praise be to Allah in every state', text: 'All praise is for Allah in every circumstance.', src: 'Ibn Majah 3803, graded sahih by al-Albani', virtue: 'And when he saw something he disliked, he would say this.' } },
      { id: 'g_hamd', n: 33,
        ar: { title: 'الحمد لله تملأ الميزان', text: 'الْحَمْدُ لِلَّهِ', src: 'مسلم ٢٢٣', virtue: 'قال النبي ﷺ: الحمد لله تملأ الميزان' },
        en: { title: 'Alhamdulillah fills the scale', text: 'All praise is due to Allah.', src: 'Muslim 223', virtue: 'The Prophet (peace be upon him) said: \u201CAlhamdulillah fills the scale.\u201D' } },
      { id: 'g_rab', n: 1,
        ar: { title: 'ربنا ولك الحمد', text: 'رَبَّنَا وَلَكَ الْحَمْدُ حَمْدًا كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ', src: 'البخاري ٧٩٩', virtue: 'رأى النبي ﷺ بضعة وثلاثين ملكاً يبتدرونها أيهم يكتبها أولاً' },
        en: { title: 'Our Lord, to You is all praise', text: 'Our Lord, to You belongs all praise: abundant, good and blessed praise.', src: 'Al-Bukhari 799', virtue: 'The Prophet (peace be upon him) said that over thirty angels were racing to see which of them would record it first.' } },
      { id: 'g_naml', n: 1, quran: true,
        ar: { title: 'دعاء سليمان عليه السلام', text: 'رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَىٰ وَالِدَيَّ وَأَنْ أَعْمَلَ صَالِحًا تَرْضَاهُ وَأَدْخِلْنِي بِرَحْمَتِكَ فِي عِبَادِكَ الصَّالِحِينَ ﴿١٩﴾', src: 'النمل ٢٧:١٩' },
        en: { title: 'The supplication of Sulaiman (Solomon)', text: 'My Lord, enable me to be grateful for Your favor which You have bestowed upon me and upon my parents and to do righteousness of which You approve. And admit me by Your mercy into [the ranks of] Your righteous servants. (19)', src: 'An-Naml 27:19' } }
    ] },

    { id: 'ramadan', tint: [[22, 104, 80], [212, 164, 56]], items: [
      { id: 'r_hilal', n: 1,
        ar: { title: 'عند رؤية الهلال', text: 'اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالْأَمْنِ وَالْإِيمَانِ، وَالسَّلَامَةِ وَالْإِسْلَامِ، رَبِّي وَرَبُّكَ اللَّهُ', src: 'الترمذي ٣٤٥١، وحسنه الألباني' },
        en: { title: 'When sighting the new moon', text: 'O Allah, bring it over us with security and faith, with safety and Islam. My Lord and your Lord is Allah.', src: 'At-Tirmidhi 3451, graded hasan by al-Albani' } },
      { id: 'r_ftr', n: 1,
        ar: { title: 'عند الإفطار', text: 'ذَهَبَ الظَّمَأُ، وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ', src: 'أبو داود ٢٣٥٧، وحسنه الألباني' },
        en: { title: 'When breaking the fast', text: 'The thirst has gone, the veins are moistened, and the reward is confirmed, if Allah wills.', src: 'Abu Dawud 2357, graded hasan by al-Albani' } },
      { id: 'r_hasana', n: 1, quran: true,
        ar: { title: 'ربنا آتنا في الدنيا حسنة', text: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ ﴿٢٠١﴾', src: 'البقرة ٢٠١. البخاري ٦٣٨٩', virtue: 'كان أكثر دعاء النبي ﷺ' },
        en: { title: 'Our Lord, give us good in this world', text: 'Our Lord, give us in this world [that which is] good and in the Hereafter [that which is] good and protect us from the punishment of the Fire. (201)', src: 'Al-Baqarah 2:201. Al-Bukhari 6389', virtue: 'It was the Prophet\u2019s (peace be upon him) most frequent supplication.' } },
      { ref: ['sabah', 'istighfar'], n: 100 },
      { ref: ['sunnah', 's7'], n: 10, keep: true },
      { ref: ['sunnah', 's14'], n: 3, keep: true }
    ] }
  ];

  PACKS.forEach(p => {
    const m = 'o_' + p.id;
    A[m] = []; E[m] = {};
    p.items.forEach(d => {
      let id = d.id, ar = d.ar, en = d.en, quran = d.quran;
      if (d.ref) {
        const [rm, rid] = d.ref, a = A[rm].find(x => x.id === rid), e = E[rm][rid];
        id = rm + '_' + rid; quran = a.quran;
        ar = Object.assign({ title: a.title, text: a.text, src: a.src, virtue: d.keep ? a.virtue : undefined }, d.ar);
        en = Object.assign({ title: e.title, text: e.text, src: e.src, virtue: d.keep ? e.virtue : undefined }, d.en);
      }
      A[m].push({ id, title: ar.title, n: d.n, quran, text: ar.text, src: ar.src, virtue: ar.virtue });
      E[m][id] = { title: en.title, text: en.text, src: en.src, virtue: en.virtue };
    });
  });
  window.OCC = PACKS.map(p => ({ id: p.id, mode: 'o_' + p.id, tint: p.tint }));
})();
