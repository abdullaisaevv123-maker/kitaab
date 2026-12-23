import {
  AppLanguage,
  BreathingPhase,
  ExerciseId,
  ExerciseInfo,
  GuideItem,
  GuideTopicId,
  WeekSchedule,
} from '../types/app';

export function dayShortNames(lang: AppLanguage): string[] {
  if (lang === AppLanguage.RU) return ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  if (lang === AppLanguage.UZ) return ['Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan', 'Yak'];
  return ['Дүй', 'Шей', 'Шар', 'Бей', 'Жум', 'Ишм', 'Жек'];
}

export function breathingLabel(phase: BreathingPhase, lang: AppLanguage): { label: string; hint: string; durationSec: number } {
  const durations: Record<BreathingPhase, number> = {
    [BreathingPhase.INHALE]: 4,
    [BreathingPhase.HOLD]: 7,
    [BreathingPhase.EXHALE]: 8,
  };
  if (lang === AppLanguage.RU) {
    if (phase === BreathingPhase.INHALE) return { label: 'Вдох', hint: 'Медленно через нос', durationSec: durations[phase] };
    if (phase === BreathingPhase.HOLD) return { label: 'Задержка', hint: 'Спокойно расслабьтесь', durationSec: durations[phase] };
    return { label: 'Выдох', hint: 'Плавно через рот', durationSec: durations[phase] };
  }
  if (lang === AppLanguage.UZ) {
    if (phase === BreathingPhase.INHALE) return { label: 'Nafas oling', hint: 'Burun orqali sekin', durationSec: durations[phase] };
    if (phase === BreathingPhase.HOLD) return { label: 'Ushlab turing', hint: "Tinch bo'shashib", durationSec: durations[phase] };
    return { label: 'Chiqaring', hint: "Og'iz orqali ohista", durationSec: durations[phase] };
  }
  if (phase === BreathingPhase.INHALE) return { label: 'Дем алыңыз', hint: 'Мурдуңуз менен жай', durationSec: durations[phase] };
  if (phase === BreathingPhase.HOLD) return { label: 'Кармап туруңуз', hint: 'Тынч бошоңдоп', durationSec: durations[phase] };
  return { label: 'Чыгарыңыз', hint: 'Оозуңуз менен акырын', durationSec: durations[phase] };
}

export function getExercises(lang: AppLanguage): ExerciseInfo[] {
  if (lang === AppLanguage.RU) {
    return [
      {
        id: ExerciseId.WARMUP,
        title: 'Разогрев',
        shortTitle: 'Разогрев',
        durationMinutes: 10,
        levelRange: 'Расслаблено',
        summary: 'Обязательная подготовка кровообращения перед каждым занятием.',
        steps: [
          'Используйте полотенце с тёплой (не горячей!) водой или тёплую ванну.',
          'Всегда проверяйте температуру, чтобы не обжечь кожу.',
          'Когда полотенце остывает, снова намочите и продолжайте всего 10 минут.',
        ],
        tip: 'Вода должна быть приятно тёплой, а не горячей — это главное правило безопасности.',
      },
      {
        id: ExerciseId.STRETCH,
        title: 'Растяжка',
        shortTitle: 'Растяжка',
        durationMinutes: 5,
        levelRange: '0–40%',
        summary: 'Плавная направленная растяжка при низком уровне эрекции.',
        steps: [
          'Уровень должен быть в пределах 0–40%.',
          'Мягко удерживайте и без боли тяните вперёд по 30 секунд.',
          'Повторите по 2 раза прямо, влево, вправо и вниз.',
          'Затем выполните 5–10 мягких сокращений Кегеля.',
        ],
        tip: 'При малейшей боли сразу отпускайте. Важнее ровная техника, а не сила.',
      },
      {
        id: ExerciseId.JELQ,
        title: 'Джелк',
        shortTitle: 'Джелк',
        durationMinutes: 10,
        levelRange: '50–75%',
        summary: 'Медленное движение кольцом «ОК» с лубрикантом.',
        steps: [
          'Сначала выполните разогрев и нанесите лубрикант на водной основе.',
          'Уровень должен оставаться в диапазоне 50–75% (выше 75% опасно).',
          'Сложите большой и указательный палец в кольцо «ОК».',
          'Плавно с лёгким нажимом ведите 2–3 секунды от основания к головке, чередуя руки.',
        ],
        tip: 'Автор ориентируется примерно на 250 движений за 10 минут, но качество важнее количества.',
      },
      {
        id: ExerciseId.KEGEL,
        title: 'Кегель (по желанию)',
        shortTitle: 'Кегель',
        durationMinutes: 3,
        levelRange: 'Мышцы',
        summary: 'Простое упражнение для укрепления мышц тазового дна.',
        steps: [
          'Мягко сократите мышцу, как при удержании потока мочи.',
          'Плавно сокращайте и расслабляйте в течение 3 минут.',
          'Не напрягайте живот, ягодицы или бёдра.',
        ],
        tip: 'Дышите спокойно, не задерживая дыхание — так эффект выше.',
        isOptional: true,
      },
    ];
  }
  if (lang === AppLanguage.UZ) {
    return [
      {
        id: ExerciseId.WARMUP,
        title: 'Isitish',
        shortTitle: 'Isitish',
        durationMinutes: 10,
        levelRange: 'Yumshoq holat',
        summary: 'Har bir mashqdan oldin qon aylanishini tayyorlash uchun majburiy.',
        steps: [
          'Iliq (issiq emas!) suvga botirilgan sochiq yoki iliq vannadan foydalaning.',
          'Teri kuymasligi uchun haroratni doimo tekshirib turing.',
          'Sochiq soviganda qayta iliq suvga botirib, jami 10 daqiqa davom eting.',
        ],
        tip: 'Issiq emas, yoqimli iliq bo‘lishi kerak — bu xavfsizlikning birinchi sharti.',
      },
      {
        id: ExerciseId.STRETCH,
        title: "Cho'zish",
        shortTitle: "Cho'zish",
        durationMinutes: 5,
        levelRange: '0–40%',
        summary: "Ereksiya darajasi past holatda sekin yo'naltirilgan cho'zish.",
        steps: [
          "Daraja 0–40% oralig'ida bo'lishi kerak.",
          "Yengil ushlab, og'riqsiz oldinga cho'zing va 30 soniya ushlab turing.",
          "To'g'riga, chapga, o'ngga va pastga 2 martadan takrorlang.",
          "So'ngra 5–10 marta Kegel qisqarishini bajaring.",
        ],
        tip: "Og'riq sezilsa darhol qo'yib yuboring. Kuchdan ko'ra to'g'ri texnika muhim.",
      },
      {
        id: ExerciseId.JELQ,
        title: 'Jelking',
        shortTitle: 'Jelking',
        durationMinutes: 10,
        levelRange: '50–75%',
        summary: 'Lubrikant bilan «OK» halqachasi orqali sekin harakat.',
        steps: [
          'Avval isitish qiling va suv asosidagi lubrikantdan foydalaning.',
          "Daraja 50–75% oralig'ida bo'lsin (75% dan yuqorisi xavfli).",
          "Bosh barmoq va ko'rsatkich barmoq bilan «OK» halqachasini tuzing.",
          "Tubidan boshiga qarab yengil bosim bilan 2–3 soniyada siljitib, qo'llarni almashtiring.",
        ],
        tip: 'Muallif 10 daqiqada taxminan 250 harakatni aytadi, ammo sifat sondan muhimroq.',
      },
      {
        id: ExerciseId.KEGEL,
        title: 'Kegel (ixtiyoriy)',
        shortTitle: 'Kegel',
        durationMinutes: 3,
        levelRange: 'Mushak',
        summary: 'Chanoq tubi mushaklarini mustahkamlovchi oddiy mashq.',
        steps: [
          "Siydikni ushlab to'xtatgandek mushakni yengil qisqartiring.",
          "Qisqartirib, bo'shatib 3 daqiqa muntazam takrorlang.",
          'Qorin, dumba yoki son mushaklarini ortiqcha qismang.',
        ],
        tip: "Nafasni to'xtatmasdan, tinch ritmda bajarish yaxshiroq natija beradi.",
        isOptional: true,
      },
    ];
  }
  return [
    {
      id: ExerciseId.WARMUP,
      title: 'Жылытуу',
      shortTitle: 'Жылытуу',
      durationMinutes: 10,
      levelRange: 'Жумшак абал',
      summary: 'Ар бир көнүгүүдөн мурун кан айланууну даярдоо үчүн милдеттүү.',
      steps: [
        'Жылуу (ысык эмес!) сууга малынган сүлгү же жылуу ванна колдонуңуз.',
        'Тери күйүп калбашы үчүн температураны дайыма текшериңиз.',
        'Сүлгү муздаганда кайра жылуу сууга малып, жалпы 10 мүнөт улантыңыз.',
      ],
      tip: 'Ысык эмес, жагымдуу жылуу гана болушу керек — бул коопсуздуктун биринчи шарты.',
    },
    {
      id: ExerciseId.STRETCH,
      title: 'Чоюу (растяжка)',
      shortTitle: 'Чоюу',
      durationMinutes: 5,
      levelRange: '0–40%',
      summary: 'Эрекция деңгээли төмөн учурда акырын багытталган созуу.',
      steps: [
        'Деңгээл 0–40% аралыгында болушу керек.',
        'Жеңил кармап, оорусуз акырын алдыга созуп 30 секунд кармаңыз.',
        'Түз, солго, оңго жана ылдый багыттарга 2 жолудан кайталаңыз.',
        'Андан соң 5–10 жолу Кегель кыскартуусун жасаңыз.',
      ],
      tip: 'Оору сезилсе дароо бошотуңуз. Күч салуунун ордуна туруктуу техника маанилүү.',
    },
    {
      id: ExerciseId.JELQ,
      title: 'Желкинг',
      shortTitle: 'Желкинг',
      durationMinutes: 10,
      levelRange: '50–75%',
      summary: 'Лубрикант менен «ОК» шакекчеси аркылуу жай кыймыл.',
      steps: [
        'Алгач жылытуу жасап, суу негизиндеги лубрикант колдонуңуз.',
        'Деңгээл 50–75% аралыгында болсун (75% дан жогору кооптуу).',
        'Баш бармак жана сөөмөй менен «ОК» шакекчесин түзүңүз.',
        'Түбүнөн башына карай жеңил басым менен 2–3 секундда жылдырып, экинчи кол менен улантыңыз.',
      ],
      tip: 'Автор 10 мүнөттү болжол менен 250 кыймыл деп белгилейт, бирок сапаты сандан маанилүү.',
    },
    {
      id: ExerciseId.KEGEL,
      title: 'Кегель (кошумча)',
      shortTitle: 'Кегель',
      durationMinutes: 3,
      levelRange: 'Булчуң',
      summary: 'Жамбаш түбүндөгү булчуңду чыңдоочу жөнөкөй көнүгүү.',
      steps: [
        'Заараны кармап токтоткондой булчуңду жеңил кыскартыңыз.',
        'Кыскартып, бошотуп 3 мүнөт ырааттуу кайталаңыз.',
        'Ичти, жамбашты же сандагы булчуңдарды ашыкча кыспаңыз.',
      ],
      tip: 'Дем алууну токтотпостон, тынч ритмде жасоо жакшыраак натыйжа берет.',
      isOptional: true,
    },
  ];
}

export function getGuideItems(lang: AppLanguage): GuideItem[] {
  if (lang === AppLanguage.RU) {
    return [
      {
        id: GuideTopicId.IDEA,
        title: 'Главная идея',
        subtitle: 'Терпение и правильная техника',
        badge: 'Раздел 1',
        warningText: 'Материал только для взрослых (18+) и не заменяет консультацию врача.',
        bullets: [
          'Принцип: плавная постепенная нагрузка без спешки.',
          'Замеры: делайте раз в 1–2 недели в одинаковых условиях.',
          'Базовая программа: разогрев (10 мин), растяжка (5 мин), джелк (10 мин) + Кегель (3 мин).',
          'Отдых — часть программы: достаточно 3 тренировок в неделю.',
        ],
      },
      {
        id: GuideTopicId.LEVEL,
        title: 'Уровень эрекции',
        subtitle: '0% — 100% безопасные зоны',
        badge: 'Шкала',
        bullets: [
          '0–40%: безопасный диапазон для растяжки.',
          '50–75%: оптимальная зона для джелка.',
          'Выше 75%: джелк опасен — возрастает риск травмы.',
        ],
      },
      {
        id: GuideTopicId.SAFETY,
        title: 'Правила безопасности',
        subtitle: 'Когда нужно остановиться',
        badge: 'Важно',
        warningText: 'При боли, отёке, синяках или изменении цвета — немедленно прекратите и обратитесь к врачу.',
        bullets: [
          'Не сжимайте слишком сильно ради быстрого результата.',
          'При сухости или раздражении смените лубрикант.',
          'Не увеличивайте резко нагрузку — следите за техникой.',
        ],
      },
    ];
  }
  if (lang === AppLanguage.UZ) {
    return [
      {
        id: GuideTopicId.IDEA,
        title: "Asosiy g'oya",
        subtitle: "Sabr va to'g'ri texnika",
        badge: "1-bo'lim",
        warningText: "Faqat 18+ o'quvchilar uchun va shifokor maslahatini almashtirmaydi.",
        bullets: [
          'Tamoyil: shoshilmasdan, asta-sekin yuklama berish.',
          "O'lchash: 1–2 haftada 1 marta bir xil sharoitda yozing.",
          "Asosiy dastur: isitish (10 daq), cho'zish (5 daq), jelking (10 daq) + Kegel (3 daq).",
          'Dam olish ham dasturning bir qismi — haftasiga 3 kun yetarli.',
        ],
      },
      {
        id: GuideTopicId.LEVEL,
        title: 'Ereksiya darajasi',
        subtitle: '0% — 100% xavfsiz chegaralar',
        badge: 'Shkala',
        bullets: [
          "0–40%: cho'zish mashqi uchun xavfsiz holat.",
          '50–75%: jelking uchun optimal oraliq.',
          '75% dan yuqori: jelking xavfli — jarohat ehtimoli oshadi.',
        ],
      },
      {
        id: GuideTopicId.SAFETY,
        title: 'Xavfsizlik qoidalari',
        subtitle: "To'xtash belgilari",
        badge: 'Ogohlantirish',
        warningText: "Og'riq, shish yoki ko'karish sezilsa — darhol to'xtatib shifokorga murojaat qiling.",
        bullets: [
          'Tez natija uchun qattiq qismang — bu jarohatga olib keladi.',
          "Teri quruqlashsa darhol boshqa lubrikantga o'ting.",
          'Kuch yoki vaqtni keskin oshirmang.',
        ],
      },
    ];
  }
  return [
    {
      id: GuideTopicId.IDEA,
      title: 'Негизги ой',
      subtitle: 'Сабыр жана туура техника',
      badge: '1-бөлүм',
      warningText: '18+ окурмандар үчүн гана жана врачтын кеңешин алмаштырбайт.',
      bullets: [
        'Принцип: булчуңга акырындык менен жүк берүү сыяктуу, шашпай машыгуу.',
        'Өлчөө: жумасына же 2 жумада 1 жолу, дайыма бир эле шартта өлчөп жазыңыз.',
        'Негизги программа: жылытуу (10 мүн), чоюу (5 мүн), желкинг (10 мүн) + Кегель (3 мүн).',
        'Эс алуу да машыгуунун бөлүгү — жумасына 3 күн жетиштүү.',
      ],
    },
    {
      id: GuideTopicId.LEVEL,
      title: 'Эрекция деңгээли',
      subtitle: '0% — 100% коопсуз чектер',
      badge: 'Шкала',
      bullets: [
        '0–40%: чоюу (растяжка) көнүгүүсү үчүн коопсуз абал.',
        '50–75%: желкинг үчүн оптималдуу диапазон.',
        '75% дан жогору: желкинг кооптуу — жаракат ыктымалдыгы өсөт.',
      ],
    },
    {
      id: GuideTopicId.SAFETY,
      title: 'Коопсуздук эрежелери',
      subtitle: 'Токтотуу белгилери',
      badge: 'Эскертүү',
      warningText: 'Оору, кан кетүү, көгөрүү, шишик же түстүн өзгөрүшү байкалса — дароо токтоп врачка кайрылыңыз.',
      bullets: [
        'Эң көп ката: тез жыйынтык үчүн катуу кысуу.',
        'Тери кургаса же кызарса лубрикантты алмаштырыңыз.',
        'Жыйынтык болбосо күч же убакытты кескин көбөйтпөңүз.',
      ],
    },
  ];
}

export function getWeeks(lang: AppLanguage): WeekSchedule[] {
  if (lang === AppLanguage.RU) {
    return [
      { weekNumber: 1, title: 'Неделя 1', jelqRange: '10–15 мин', guidance: 'Разогрев 10 мин + Растяжка 5 мин + Джелк 10–15 мин. Следите за самочувствием.', workoutDayIndices: [0, 2, 4] },
      { weekNumber: 2, title: 'Неделя 2', jelqRange: '12–15 мин', guidance: 'Плавно поддерживайте длительность. Не пропускайте дни отдыха.', workoutDayIndices: [0, 2, 4] },
      { weekNumber: 3, title: 'Неделя 3', jelqRange: '15 мин', guidance: 'Ровный режим: Пн, Ср, Пт. Без боли и дискомфорта.', workoutDayIndices: [0, 2, 4] },
      { weekNumber: 4, title: 'Неделя 4', jelqRange: '15–20 мин', guidance: 'При хорошем качестве эрекции можно довести джелк до 20 минут.', workoutDayIndices: [0, 2, 4] },
      { weekNumber: 5, title: 'Неделя 5', jelqRange: 'до 20 мин', guidance: 'Завершите стартовый цикл и сделайте замер.', workoutDayIndices: [0, 2, 4] },
    ];
  }
  if (lang === AppLanguage.UZ) {
    return [
      { weekNumber: 1, title: '1-hafta', jelqRange: '10–15 daq', guidance: "Isitish 10 daq + Cho'zish 5 daq + Jelking 10–15 daq.", workoutDayIndices: [0, 2, 4] },
      { weekNumber: 2, title: '2-hafta', jelqRange: '12–15 daq', guidance: 'Dam olish kunlarini o‘tkazib yubormang.', workoutDayIndices: [0, 2, 4] },
      { weekNumber: 3, title: '3-hafta', jelqRange: '15 daq', guidance: "Barqaror rejim: Dush, Chor, Jum. Og'riqsiz.", workoutDayIndices: [0, 2, 4] },
      { weekNumber: 4, title: '4-hafta', jelqRange: '15–20 daq', guidance: 'Jelkingni ehtiyotkorlik bilan 20 daqiqagacha oshirish mumkin.', workoutDayIndices: [0, 2, 4] },
      { weekNumber: 5, title: '5-hafta', jelqRange: '20 daq gacha', guidance: "Boshlang'ich siklni yakunlang va o'lchov qiling.", workoutDayIndices: [0, 2, 4] },
    ];
  }
  return [
    { weekNumber: 1, title: '1-жума', jelqRange: '10–15 мүн', guidance: 'Жылытуу 10 мүн + Чоюу 5 мүн + Желкинг 10–15 мүн. Денеңиздин реакциясына кылдат көңүл буруңуз.', workoutDayIndices: [0, 2, 4] },
    { weekNumber: 2, title: '2-жума', jelqRange: '12–15 мүн', guidance: 'Өзүңүздү жакшы сезсеңиз гана убакытты акырындык менен сактаңыз. Ортодогу эс алуу күндөрүн калтырбаңыз.', workoutDayIndices: [0, 2, 4] },
    { weekNumber: 3, title: '3-жума', jelqRange: '15 мүн', guidance: 'Туруктуу режим: Дүйшөмбү, Шаршемби, Жума. Оору же ыңгайсыздык болбошу шарт.', workoutDayIndices: [0, 2, 4] },
    { weekNumber: 4, title: '4-жума', jelqRange: '15–20 мүн', guidance: 'Эрекция сапаты жакшы болсо, желкингди этияттык менен 20 мүнөткө чейин жеткирсе болот.', workoutDayIndices: [0, 2, 4] },
    { weekNumber: 5, title: '5-жума', jelqRange: '20 мүн чейин', guidance: 'Баштапкы циклди жыйынтыктаңыз. Кийин гана өлчөп, жумасына 4 күнгө өтүүгө болор-болбосун баалаңыз.', workoutDayIndices: [0, 2, 4] },
  ];
}

export const TOTAL_SCHEDULED_DAYS = 15;
export const FULL_SESSION_MINUTES = 28;
