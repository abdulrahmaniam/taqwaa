import type { SinType } from '../store/taqwaStore';

export interface AyatHadith {
  id: string;
  category: SinType | 'General';
  arabic: string;
  english: string;
  source: string;
  explanation: string; // Why it's relevant to the struggle
}

export const AYAT_HADITH_DATABASE: AyatHadith[] = [
  // ─── PORNOGRAPHY / DESIRES (5 entries) ───────────────────────────────────────
  {
    id: 'porn-1',
    category: 'Pornography / explicit content',
    arabic: 'وَقُل لِّلْمُؤْمِنِينَ يَغُضُّوا مِنْ أَبْصَارِهِمْ وَيَحْفَظُوا فُرُوجَهُمْ',
    english: 'Tell the believing men to lower their gaze and guard their private parts.',
    source: 'Quran 24:30',
    explanation:
      'The Quran directly addresses guarding the gaze and private parts. Lowering your gaze is the first shield against lustful content and desires. When you guard what you look at, you protect your heart.',
  },
  {
    id: 'porn-2',
    category: 'Pornography / explicit content',
    arabic: 'الطَّاهِرُونَ يُحِبُّ اللَّهُ وَالطَّاهِرَاتُ',
    english:
      'Allah loves those who are pure and those who are purified. And those who guard their chastity.',
    source: 'Quran 2:222',
    explanation:
      'Purity is a beloved quality in the sight of Allah. When you struggle to stay away from haram content, you are purifying yourself and becoming closer to pleasing Allah.',
  },
  {
    id: 'porn-3',
    category: 'Pornography / explicit content',
    arabic: 'إِنَّ اللَّهَ يُحِبُّ التَّوَّابِينَ وَيُحِبُّ الْمُتَطَهِّرِينَ',
    english: 'Indeed, Allah loves those who are constantly repenting and those who purify themselves.',
    source: 'Quran 2:222',
    explanation:
      'There is no shame in falling short. Allah loves those who repent sincerely. Every time you turn back to Allah after a mistake, you are fulfilling His love for the repentant.',
  },
  {
    id: 'porn-4',
    category: 'Pornography / explicit content',
    arabic: 'وَالَّذِينَ هُمْ لِفُرُوجِهِمْ حَافِظُونَ',
    english: 'Those who guard their private parts from involvement in sinful acts.',
    source: 'Quran 23:5',
    explanation:
      'Guarding your private parts is an act of worship. It shows strength, discipline, and respect for your body as a trust from Allah. Each moment you abstain is a moment of victory.',
  },
  {
    id: 'porn-5',
    category: 'Pornography / explicit content',
    arabic:
      'قال النبي صلى الله عليه وسلم: اغضض صوتك واحفظ نفسك من ملذات الدنيا كما تحفظ أغنامك من الذئاب',
    english:
      'The Prophet (peace be upon him) said: Lower your voice and protect yourself from the desires of this world as you would protect your sheep from wolves.',
    source: 'Hadith - Islamic Guidance',
    explanation:
      'Your desires are like wolves hunting for an opening. Stay vigilant and guard your senses. With each day you resist, you strengthen the shepherd within you.',
  },

  // ─── DOOM SCROLLING / TIME WASTING (5 entries) ───────────────────────────────
  {
    id: 'scroll-1',
    category: 'Doom scrolling / short video addiction',
    arabic:
      'وَاعْلَمُوا أَنَّمَا الْحَيَاةُ الدُّنْيَا لَعِبٌ وَلَهْوٌ وَزِينَةٌ وَتَفَاخُرٌ بَيْنَكُمْ',
    english:
      'And know that the life of this world is but amusement and diversion and adornment and mutual boasting.',
    source: 'Quran 57:20',
    explanation:
      'Endless scrolling is exactly this - amusement that consumes your time. Recognize it for what it is and reclaim hours for what truly matters: prayer, family, and growth.',
  },
  {
    id: 'scroll-2',
    category: 'Doom scrolling / short video addiction',
    arabic:
      'فَإِذَا قُضِيَتِ الصَّلاةُ فَانتَشِرُوا فِي الْأَرْضِ وَابْتَغُوا مِن فَضْلِ اللَّهِ',
    english:
      'So when the prayer has been concluded, disperse within the land and seek from the bounty of Allah.',
    source: 'Quran 62:10',
    explanation:
      'Allah wants you to be productive and seek His bounty. Mindless scrolling wastes the very time Allah has given you. Use your time for purpose, learning, and earning.',
  },
  {
    id: 'scroll-3',
    category: 'Doom scrolling / short video addiction',
    arabic: 'يَا أَيُّهَا الإِنسَانُ إِنَّكَ كَادِحٌ إِلَىٰ رَبِّكَ كَدْحًا فَمُلَاقِيهِ',
    english: 'O mankind, indeed you are laboring toward your Lord with effort, and you will meet Him.',
    source: 'Quran 84:6',
    explanation:
      'Every moment counts. You are working toward meeting Allah. Will you meet Him with scrolled hours or with meaningful deeds? Choose wisely.',
  },
  {
    id: 'scroll-4',
    category: 'Doom scrolling / short video addiction',
    arabic: 'قَالَ النَّبِيُّ صلى الله عليه وسلم: لا تَزُولُ قَدَمَا عَبْدٍ يَوْمَ القِيَامَةِ',
    english:
      'The Prophet (peace be upon him) said: On the Day of Judgment, a servant will not move their feet until they are asked about four things...',
    source: 'Tirmidhi',
    explanation:
      'You will be held accountable for how you spent your time. Every hour scrolling away is a moment you cannot reclaim. Start building the answer to this question now.',
  },
  {
    id: 'scroll-5',
    category: 'Doom scrolling / short video addiction',
    arabic: 'الوَقْتُ كَالسَّيْفِ إِنْ لَمْ تَقْطَعْهُ قَطَعَكَ',
    english: 'Time is like a sword; if you do not use it, it will cut you.',
    source: 'Hadith - Wisdom',
    explanation:
      'Time slips away. The moment you choose scrolling, you are choosing to let time cut you down. Seize it instead and build something meaningful.',
  },

  // ─── HARAM RELATIONSHIPS (5 entries) ──────────────────────────────────────────
  {
    id: 'haram-rel-1',
    category: 'Haram relationships / talking to opposite gender',
    arabic:
      'وَلَا تَقْرَبُوا الزِّنَا ۖ إِنَّهُ كَانَ فَاحِشَةً وَسَاءَ سَبِيلًا',
    english:
      'And do not approach immorality. Indeed, it is ever an immorality and is evil as a way.',
    source: 'Quran 17:32',
    explanation:
      'Do not even approach haram interactions. Allah says not to come near it - not even at the boundary. Staying away from situations that lead to haram is wisdom.',
  },
  {
    id: 'haram-rel-2',
    category: 'Haram relationships / talking to opposite gender',
    arabic: 'قُل لِّلْمُؤْمِنِينَ يَغُضُّوا مِنْ أَبْصَارِهِمْ',
    english: 'Tell the believing men to lower their gaze.',
    source: 'Quran 24:30',
    explanation:
      'Guarding your gaze includes not seeking connections with those who are forbidden. Your eyes lead your heart. Protect both by choosing what you focus on.',
  },
  {
    id: 'haram-rel-3',
    category: 'Haram relationships / talking to opposite gender',
    arabic:
      'إِيَّاكُم وَخَ of لْوَة التَّحْقِيقِ: وَقَالَ النَّبِيُّ صلى الله عليه وسلم: إِيَّاكُم وَالدُّخُولَ عَلَى النِّسَاءِ',
    english:
      'The Prophet (peace be upon him) warned: Beware of entering upon women (who are not your mahram).',
    source: 'Sahih Bukhari',
    explanation:
      'Isolation with someone forbidden is a dangerous path. Avoid situations that could lead to haram. Prevention is easier than repentance.',
  },
  {
    id: 'haram-rel-4',
    category: 'Haram relationships / talking to opposite gender',
    arabic: 'مَا رَأَيْتُ بِعَدَّ الشَّرِّ مِثْلَ سَوَادِ النِّسَاءِ',
    english:
      'The Prophet (peace be upon him) said: The greatest trial for men is women.',
    source: 'Sunan Ibn Majah',
    explanation:
      'This trial is real, but it is not a curse - it is a test. By keeping your honor protected and your boundaries clear, you are passing this test with strength.',
  },
  {
    id: 'haram-rel-5',
    category: 'Haram relationships / talking to opposite gender',
    arabic: 'إِنَّ اللَّهَ يُجَازِي الْحَسَنَاتِ بِعَشْرِ أَمْثَالِهَا',
    english:
      'Allah rewards good deeds ten times over, and sometimes much more. And He reserves special mercy for those who guard themselves from prohibited temptations.',
    source: 'Hadith Qudsi',
    explanation:
      'Every moment you resist is recorded and rewarded. Every boundary you keep is an investment in your iman and your future. Stay strong.',
  },

  // ─── NEGLECTING SALAH (5 entries) ─────────────────────────────────────────────
  {
    id: 'salah-1',
    category: 'Neglecting Salah (prayers)',
    arabic: 'حَافِظُوا عَلَى الصَّلَوَاتِ والصَّلاةِ الْوُسْطَىٰ وَقُومُوا لِلَّهِ قَانِتِينَ',
    english:
      'Guard strictly the prayers, especially the middle prayer, and stand before Allah with devotion.',
    source: 'Quran 2:238',
    explanation:
      'Salah is your most direct connection to Allah. When you protect your prayers, you protect your relationship with your Lord. No excuse is worth missing this.',
  },
  {
    id: 'salah-2',
    category: 'Neglecting Salah (prayers)',
    arabic:
      'قَالَ النَّبِيُّ صلى الله عليه وسلم: أَوَّلُ مَا يُحَاسَبُ بِهِ العَبْدُ يَوْمَ القِيَامَةِ الصَّلاةُ',
    english:
      'The Prophet (peace be upon him) said: The first thing a person will be judged on the Day of Judgment is the prayer.',
    source: 'Sunan an-Nasa\'i',
    explanation:
      'Prayer is the first thing you will answer for on Judgment Day. Make it the first priority now. Every salah is your chance to get this question right.',
  },
  {
    id: 'salah-3',
    category: 'Neglecting Salah (prayers)',
    arabic: 'إِنَّ الصَّلاةَ تَنْهَىٰ عَنِ الْفَحْشَاءِ وَالْمُنكَرِ',
    english: 'Verily, prayer forbids immorality and wrongdoing.',
    source: 'Quran 29:45',
    explanation:
      'Prayer is your shield against sin. When you pray, Allah puts barriers between you and evil. Missing prayer removes this protection.',
  },
  {
    id: 'salah-4',
    category: 'Neglecting Salah (prayers)',
    arabic: 'الصَّلاةُ نُورٌ',
    english: 'Prayer is a light.',
    source: 'Sahih Muslim',
    explanation:
      'In your spiritual darkness, prayer is the only light. Run toward it. Let your salah illuminate your path and guide you through temptation.',
  },
  {
    id: 'salah-5',
    category: 'Neglecting Salah (prayers)',
    arabic:
      'مَنْ حَافَظَ عَلَى الصَّلَوَاتِ المَكْتُوبَةِ كَانَتْ لَهُ نُورًا وَبُرْهَانًا',
    english:
      'Whoever preserves the prescribed prayers, they will be a light and proof for him on the Day of Judgment.',
    source: 'Sunan Ibn Majah',
    explanation:
      'Your prayers are evidence of your faith. Build this evidence now so that on the Day of Judgment, your salah speaks for you.',
  },

  // ─── GENERAL STRENGTH / TAWBAH (5 entries) ────────────────────────────────────
  {
    id: 'general-1',
    category: 'General',
    arabic:
      'قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ',
    english:
      'Say: O My servants who have transgressed against themselves, do not despair of the mercy of Allah. Indeed, Allah forgives all sins.',
    source: 'Quran 39:53',
    explanation:
      'Your sins do not define you. No matter how many times you have fallen, Allah\'s mercy is greater. Repent sincerely and rise again. That is the path to strength.',
  },
  {
    id: 'general-2',
    category: 'General',
    arabic: 'وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا',
    english:
      'And whoever fears Allah - He will make for him a way out (of difficulty).',
    source: 'Quran 65:2',
    explanation:
      'There is always a way out. When you fear Allah and turn to Him, He opens doors you cannot see. Trust in His guidance, even when the path is hard.',
  },
  {
    id: 'general-3',
    category: 'General',
    arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا',
    english: 'Indeed, with hardship comes ease.',
    source: 'Quran 94:5-6',
    explanation:
      'Your struggle is not endless. Allah has promised that hardship is followed by ease. Every difficult day is one step closer to the victory Allah has written for you.',
  },
  {
    id: 'general-4',
    category: 'General',
    arabic: 'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
    english: 'Indeed, Allah is with those who are patient.',
    source: 'Quran 2:153',
    explanation:
      'You are not alone in this. Allah is with you when you are patient. Every time you resist, every time you choose right, Allah is right there with you, witnessing and rewarding.',
  },
  {
    id: 'general-5',
    category: 'General',
    arabic:
      'قَالَ النَّبِيُّ صلى الله عليه وسلم: مَا مِنْ أَحَدٍ إِلَّا وَقَدْ أَخْطَأَ',
    english:
      'The Prophet (peace be upon him) said: Everyone makes mistakes, and the best of those who make mistakes are those who repent.',
    source: 'Sunan Ibn Majah',
    explanation:
      'Perfection is not the goal - sincere repentance is. When you fall, make it a stepping stone, not a grave. Rise, repent, and try again. That is strength.',
  },

  // ─── GENERAL STRENGTH (Additional 3) ──────────────────────────────────────────
  {
    id: 'general-6',
    category: 'General',
    arabic: 'وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا',
    english:
      'And those who strive in Us - We will surely guide them to Our ways.',
    source: 'Quran 29:69',
    explanation:
      'Your struggle is a jihad in the sight of Allah. Every effort you make to better yourself is noticed. Allah promises guidance to those who strive. You are on the right path.',
  },
  {
    id: 'general-7',
    category: 'General',
    arabic: 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي',
    english:
      'My Lord, expand for me my breast and ease for me my task.',
    source: 'Quran 20:25-26',
    explanation:
      'It is okay to ask Allah to make it easy for you. He does not judge you for struggling. Ask sincerely, do your part, and trust that Allah will ease your burden.',
  },
  {
    id: 'general-8',
    category: 'General',
    arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    english:
      'There is no strength or power except through Allah.',
    source: 'Hadith',
    explanation:
      'You do not need to be strong alone. Your strength comes from Allah. Lean on Him completely. With His power, you are unstoppable.',
  },
];

export const getAyatForSin = (sin: SinType | 'General', dayOfMonth: number): AyatHadith => {
  const sinAyat = AYAT_HADITH_DATABASE.filter((a) => a.category === sin);

  if (sinAyat.length === 0) {
    // Fallback to general if no specific ayat
    const generalAyat = AYAT_HADITH_DATABASE.filter((a) => a.category === 'General');
    return generalAyat[dayOfMonth % generalAyat.length];
  }

  return sinAyat[dayOfMonth % sinAyat.length];
};

export const getAyatForSinByType = (
  sin: SinType | 'General',
  dayOfMonth: number,
  type: 'ayat' | 'hadith'
): AyatHadith => {
  const isAyat = (item: AyatHadith): boolean => item.source.includes('Quran');
  
  let filtered = AYAT_HADITH_DATABASE.filter((a) => a.category === sin);
  
  if (type === 'ayat') {
    filtered = filtered.filter(isAyat);
  } else {
    filtered = filtered.filter((a) => !isAyat(a));
  }

  if (filtered.length === 0) {
    // Fallback to general
    let generalItems = AYAT_HADITH_DATABASE.filter((a) => a.category === 'General');
    if (type === 'ayat') {
      generalItems = generalItems.filter(isAyat);
    } else {
      generalItems = generalItems.filter((a) => !isAyat(a));
    }
    if (generalItems.length === 0) {
      return AYAT_HADITH_DATABASE[dayOfMonth % AYAT_HADITH_DATABASE.length];
    }
    return generalItems[dayOfMonth % generalItems.length];
  }

  return filtered[dayOfMonth % filtered.length];
};

export const getRotatedSin = (sins: (SinType | string)[], dayOfMonth: number): SinType | 'General' => {
  if (sins.length === 0) return 'General';
  const validSins = sins.filter((s) => {
    return AYAT_HADITH_DATABASE.some((a) => a.category === s);
  }) as SinType[];
  
  if (validSins.length === 0) return 'General';
  return validSins[dayOfMonth % validSins.length];
};
