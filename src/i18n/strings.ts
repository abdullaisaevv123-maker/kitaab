import { AppLanguage, ReaderLineSpacing, ReaderThemeMode, ThemeMode } from '../types/app';

export interface StringsBundle {
  appName: string;
  appSubtitle: string;
  tabHome: string;
  tabBook: string;
  tabVideo: string;
  tabTraining: string;
  tabProfile: string;
  tabAdmin: string;

  // Common
  close: string;
  back: string;
  save: string;
  cancel: string;
  delete: string;
  start: string;
  pause: string;
  reset: string;
  add: string;
  open: string;
  edit: string;
  all: string;
  minShort: string;
  cmShort: string;
  pageShort: string;
  currency: string;
  freeBadge: string;
  paidBadge: string;
  adultBadge: string;
  safeBadge: string;
  unlockedBadge: string;

  // Auth
  authWelcomeTitle: string;
  authWelcomeBody: string;
  authGoogleButton: string;
  authLoading: string;
  authNote: string;
  authError: string;

  // Onboarding
  onboardStep: (s: number, t: number) => string;
  onboardLangTitle: string;
  onboardLangSub: string;
  onboardIdentityTitle: string;
  onboardIdentitySub: string;
  onboardNameLabel: string;
  onboardAgeLabel: string;
  onboardNameErr: string;
  onboardAgeErr: string;
  onboardMinorNotice: string;
  onboardAdultNotice: string;
  onboardLocationTitle: string;
  onboardLocationSub: string;
  onboardCountryLabel: string;
  onboardRegionLabel: string;
  onboardCityLabel: string;
  onboardAddressLabel: string;
  onboardOptional: string;
  onboardNext: string;
  onboardFinish: string;
  onboardSkip: string;

  // Home
  homeGreeting: (name: string) => string;
  homeDefaultName: string;
  homeEyebrow: string;
  homeHeroTitle: string;
  homeHeroBody: string;
  homeBooksCount: (n: number) => string;
  homeVideosCount: (n: number) => string;
  homeCoursesCount: (n: number) => string;
  homeProgressTitle: string;
  homeLatestBooks: string;
  homeLatestVideos: string;
  homeLatestCourses: string;
  homeDailyTipLabel: string;
  homeDailyTipText: string;
  homeMinorBanner: string;
  homeAdminBannerTitle: string;
  homeAdminBannerSub: string;
  homeAdminBannerBtn: string;
  disclaimerTitle: string;
  disclaimerBody: string;
  disclaimerAccept: string;

  // Book Library (Admin-only PDFs + built-in book)
  libraryHeading: string;
  librarySub: string;
  libraryHeroTag: string;
  libraryHeroTitle: string;
  libraryHeroDesc: string;
  libraryCloudTitle: string;
  libraryCloudSub: string;
  libraryCloudEmpty: string;
  libraryAdminOnlyNote: string;
  builtInBookTitle: string;
  builtInBannerMeta: string;
  builtInBannerTitle: string;
  searchPlaceholder: string;
  filterAll: (n: number) => string;
  filterBookmarks: (n: number) => string;
  readMinutes: (m: number) => string;
  noBookmarksTitle: string;
  noBookmarksSub: string;
  openPdfBtn: string;
  downloadPdfBtn: string;
  readerThemeLabel: (t: ReaderThemeMode) => string;
  readerSpacingLabel: (s: ReaderLineSpacing) => string;
  readerSerif: string;
  readerSans: string;
  readerComfort: string;

  // Video Shorts
  videoTitle: string;
  videoEmptyTitle: string;
  videoEmptySub: string;
  videoMinorHint: string;
  videoMuted: string;
  videoSoundOn: string;
  videoUnlockBtn: (price: number) => string;
  videoDeleteConfirm: (title: string) => string;

  // Training
  trainingTitle: string;
  trainingSub: string;
  segExercises: string;
  segCourses: string;
  segSchedule: string;
  segJournal: string;
  fullSessionTitle: string;
  fullSessionSub: string;
  breathingTitle: string;
  breathingBadge: string;
  breathingSub: string;
  openTimerBtn: (m: number) => string;
  timerTitle: string;
  timerAutoChain: string;
  timerLogDone: string;
  timerDoneTip: string;
  coursesEmptyTitle: string;
  coursesEmptySub: string;
  courseInstructions: string;
  workoutsMarked: (done: number, total: number) => string;
  newMeasurement: string;
  lengthLabel: string;
  girthLabel: string;
  noteLabel: string;
  noMeasurementsTitle: string;
  noMeasurementsSub: string;
  invalidNumber: string;

  // Wallet & Receipt Anti-Spam
  walletTitle: string;
  walletBalanceLabel: string;
  walletTopUpBtn: string;
  topUpTitle: string;
  topUpSubtitle: string;
  topUpSelectBank: string;
  topUpRequisitesTitle: string;
  topUpRequisitesEmpty: string;
  topUpCopyBtn: string;
  topUpCopied: string;
  topUpAmountLabel: string;
  topUpSenderPhoneLabel: string;
  topUpNoteLabel: string;
  topUpAttachReceiptBtn: string;
  topUpReceiptAttached: string;
  topUpSubmitBtn: string;
  topUpInvalidAmount: string;
  topUpReceiptSentTitle: string;
  topUpReceiptSentMessage: string;
  topUpPendingLockTitle: string;
  topUpPendingLockBody: string;
  topUpGoSupportBtn: string;
  topUpHistoryTitle: string;
  topUpStatusPending: string;
  topUpStatusApproved: string;
  topUpStatusRejected: string;

  // Paywall
  paywallTitle: string;
  paywallBody: (p: number) => string;
  paywallBalance: (b: number) => string;
  paywallBuyBtn: (p: number) => string;
  paywallInsufficient: string;
  paywallPurchased: (t: string) => string;
  paywallPurchaseErr: string;

  // Notifications
  notifSupportSentTitle: string;
  notifSupportSentBody: string;
  notifApprovedTitle: string;
  notifApprovedBody: (amount: number) => string;
  notifRejectedTitle: string;
  notifRejectedBody: string;
  notifAdminReplyTitle: string;
  notifNewReceiptAdmin: (name: string, amount: number) => string;

  // Profile & Tech Support
  profileTitle: string;
  profileAdminBadge: string;
  profileMemberBadge: string;
  profileEditBtn: string;
  profileSaveBtn: string;
  profileSaved: string;
  profileStatsWorkouts: string;
  profileStatsMeasurements: string;
  profileStatsBookmarks: string;
  profileLocationEmpty: string;
  profileSettingsSection: string;
  languageSection: string;
  themeSection: string;
  themeLabel: (t: ThemeMode) => string;
  soundTitle: string;
  soundSub: string;
  vibrationTitle: string;
  vibrationSub: string;
  signOutBtn: string;
  supportTabTitle: string;
  supportHeading: string;
  supportSub: string;
  supportEmptyTitle: string;
  supportEmptySub: string;
  supportWaitLockedTitle: string;
  supportWaitLockedBody: string;
  supportInputPlaceholder: string;
  supportInputLockedPlaceholder: string;
  supportSendBtn: string;
  supportStatusWaiting: string;
  supportStatusActive: string;
  supportStatusResolved: string;
  supportOperatorLabel: string;

  // Admin Studio (6th tab)
  adminTitle: string;
  adminSub: string;
  adminTabUpload: string;
  adminTabReceipts: string;
  adminTabSupport: string;
  adminTabManage: string;
  adminTypeVideo: string;
  adminTypePdf: string;
  adminTypeCourse: string;
  adminTargetLang: string;
  adminAdultSwitch: string;
  adminTitleLabel: string;
  adminDescLabel: string;
  adminInstructionsLabel: string;
  adminCategoryLabel: string;
  adminDurationLabel: string;
  adminPriceLabel: string;
  adminPreviewLabel: string;
  adminPickVideo: string;
  adminPickPdf: string;
  adminPickImage: string;
  adminPublishBtn: string;
  adminPublishing: (p: number) => string;
  adminPublished: string;
  adminUploadError: string;
  adminFileRequired: string;
  adminPaymentConfigTitle: string;
  adminMbankNumber: string;
  adminMbankName: string;
  adminObankNumber: string;
  adminObankName: string;
  adminPaymentNote: string;
  adminSaveRequisites: string;
  adminRequisitesSaved: string;
  adminPendingReceiptsTitle: string;
  adminNoReceipts: string;
  adminApproveBtn: string;
  adminRejectBtn: string;
  adminApprovedToast: (amount: number) => string;
  adminRejectedToast: string;
  adminSupportEmpty: string;
  adminSupportSelectHint: string;
  adminSupportReplyPlaceholder: string;
  adminSupportUnlockHint: string;
  adminManageEmpty: string;
  adminDeleteConfirm: (t: string) => string;
}

const KY: StringsBundle = {
  appName: 'Машыгуу',
  appSubtitle: 'Тынч, коопсуз жана системалуу программа',
  tabHome: 'Башкы',
  tabBook: 'Китеп',
  tabVideo: 'Видео',
  tabTraining: 'Тренинг',
  tabProfile: 'Профиль',
  tabAdmin: 'Админ студия',

  close: 'Жабуу',
  back: 'Артка',
  save: 'Сактоо',
  cancel: 'Жокко чыгаруу',
  delete: 'Өчүрүү',
  start: 'Баштоо',
  pause: 'Пауза',
  reset: 'Баштапкыга кайтаруу',
  add: 'Кошуу',
  open: 'Ачуу',
  edit: 'Түзөтүү',
  all: 'Баары',
  minShort: 'мүн',
  cmShort: 'см',
  pageShort: 'бет',
  currency: 'сом',
  freeBadge: 'Бекер',
  paidBadge: 'Акылуу',
  adultBadge: '18+',
  safeBadge: 'Жалпы',
  unlockedBadge: 'Ачык',

  authWelcomeTitle: 'Кош келиңиз',
  authWelcomeBody: 'Графигиңиз, өлчөө күндөлүгүңүз, капчыгыңыз жана тех колдоо чаты аккаунтуңузда коопсуз сакталат.',
  authGoogleButton: 'Google аккаунт менен кирүү',
  authLoading: 'Кирүүдө…',
  authNote: 'Коопсуз кирүү Google аккаунт аркылуу ырасталат.',
  authError: 'Кирүү мүмкүн болгон жок. Кайра аракет кылыңыз.',

  onboardStep: (s, t) => `${s} / ${t} кадам`,
  onboardLangTitle: 'Тилди тандаңыз',
  onboardLangSub: 'Бардык китептер, PDF, видеолор жана курстар тандаган тилиңизде көрсөтүлөт.',
  onboardIdentityTitle: 'Өзүңүздү тааныштырыңыз',
  onboardIdentitySub: 'Атыңыз жана жашыңыз 18+ материалдарды коопсуз иргеп турат.',
  onboardNameLabel: 'Атыңыз *',
  onboardAgeLabel: 'Жашыңыз *',
  onboardNameErr: 'Атыңызды жазыңыз',
  onboardAgeErr: 'Туура жашты жазыңыз (10–120)',
  onboardMinorNotice: '18 жашка чейин: 18+ белгиси бар материалдар жашырылат.',
  onboardAdultNotice: '18+ ырасталды: бардык материалдар ачык болот.',
  onboardLocationTitle: 'Дарегиңиз',
  onboardLocationSub: 'Бул бөлүм милдеттүү эмес — өткөрүп жиберсеңиз да болот.',
  onboardCountryLabel: 'Мамлекет',
  onboardRegionLabel: 'Облус / Аймак',
  onboardCityLabel: 'Шаар / Айыл',
  onboardAddressLabel: 'Дарек',
  onboardOptional: 'Милдеттүү эмес',
  onboardNext: 'Улантуу',
  onboardFinish: 'Сактап баштоо',
  onboardSkip: 'Өткөрүп баштоо',

  homeGreeting: (n) => `Салам, ${n}`,
  homeDefaultName: 'Конок',
  homeEyebrow: 'БИЛИМ · ПРАКТИКА · ДИСЦИПЛИНА',
  homeHeroTitle: 'Сиздин жеке өнүгүү борборуңуз',
  homeHeroBody: 'Китептер, кыска видео сабактар, курстар жана машыгуу графиги — баары бир жерде.',
  homeBooksCount: (n) => `${n} китеп`,
  homeVideosCount: (n) => `${n} видео`,
  homeCoursesCount: (n) => `${n} курс`,
  homeProgressTitle: '5 жумалык прогресс',
  homeLatestBooks: 'Жаңы китептер жана PDF',
  homeLatestVideos: 'Кыска видео сабактар',
  homeLatestCourses: 'Кошумча курстар',
  homeDailyTipLabel: 'Күндөлүк эреже',
  homeDailyTipText: 'Шашпай, системалуу жана оорусуз аткарыңыз. Туура дем алуу, сапаттуу уйку жана эс алуу күнү — натыйжанын жарымы.',
  homeMinorBanner: 'Жаш курак чыпкасы иштеп жатат: 18+ материалдар жашырылган.',
  homeAdminBannerTitle: 'Админ студия',
  homeAdminBannerSub: 'Видео, PDF китеп, курс жүктөңүз, чектерди текшериңиз жана тех колдоого жооп бериңиз.',
  homeAdminBannerBtn: 'Ачуу',
  disclaimerTitle: '18+ маалыматтык эскертүү',
  disclaimerBody: 'Бул тиркемедеги көнүгүүлөр врачтын кеңешин алмаштырбайт. Оору же ыңгайсыздык болсо дароо токтотуңуз.',
  disclaimerAccept: 'Түшүндүм',

  libraryHeading: 'Китепкана',
  librarySub: 'Расмий PDF китептер жана ички 174 беттик колдонмо',
  libraryHeroTag: 'ИЧКИ КИТЕП',
  libraryHeroTitle: 'Потенция жана Оргазм сырлары',
  libraryHeroDesc: '9 бөлүм, издөө, кыстырма жана ыңгайлуу окуу режимдери (Жарык / Сепия / Түнкү).',
  libraryCloudTitle: 'Админ жүктөгөн PDF китептер',
  libraryCloudSub: 'Түз тиркеменин ичинде ачылат — башкалар да эркин окуй алат',
  libraryCloudEmpty: 'Бул тилде азырынча PDF китеп жүктөлө элек.',
  libraryAdminOnlyNote: 'PDF китептерди башкы аккаунт гана «Админ студия» аркылуу жүктөйт.',
  builtInBookTitle: 'Ички китеп бөлүмдөрү',
  builtInBannerMeta: '174 бет · 9 бөлүм · 18+',
  builtInBannerTitle: 'Потенция жана Оргазм сырлары',
  searchPlaceholder: 'Китептен издөө (мис: Кегель, уйку, бал)...',
  filterAll: (n) => `Баары (${n})`,
  filterBookmarks: (n) => `Кыстырма (${n})`,
  readMinutes: (m) => `~${m} мүн окуу`,
  noBookmarksTitle: 'Азырынча кыстырма жок',
  noBookmarksSub: 'Каалаган бөлүмдүн белги сүрөтчөсүн басып сактаңыз.',
  openPdfBtn: 'Китепти ачуу',
  downloadPdfBtn: 'Жүктөп алуу',
  readerThemeLabel: (t) =>
    t === ReaderThemeMode.LIGHT ? 'Жарык' : t === ReaderThemeMode.SEPIA ? 'Сепия' : 'Түнкү',
  readerSpacingLabel: (s) =>
    s === ReaderLineSpacing.COMPACT ? 'Тыгыз' : s === ReaderLineSpacing.COMFORT ? 'Ыңгайлуу' : 'Кенен',
  readerSerif: 'Serif',
  readerSans: 'Sans',
  readerComfort: 'Окуу ыңгайлуулугу',

  videoTitle: 'Видео Shorts',
  videoEmptyTitle: 'Видео азырынча жок',
  videoEmptySub: 'Админ студиядан видео жүктөлгөндө бул жерде баарына көрүнөт.',
  videoMinorHint: '18+ видеолор сиздин жаш курагыңызга ылайык жашырылган.',
  videoMuted: 'Үнсүз',
  videoSoundOn: 'Үн күйүк',
  videoUnlockBtn: (p) => `Ачуу · ${p} сом`,
  videoDeleteConfirm: (t) => `«${t}» видеосун өчүрөсүзбү?`,

  trainingTitle: 'Тренинг',
  trainingSub: 'Көнүгүүлөр, курстар, 5 жумалык график жана өлчөө күндөлүгү',
  segExercises: 'Көнүгүү',
  segCourses: 'Курстар',
  segSchedule: 'График',
  segJournal: 'Журнал',
  fullSessionTitle: 'Толук сессия таймери',
  fullSessionSub: '10 → 5 → 10 → 3 мүн (авто-алмашуу)',
  breathingTitle: '4-7-8 дем алуу',
  breathingBadge: 'Стресске каршы',
  breathingSub: '4 сек дем алуу · 7 сек кармоо · 8 сек чыгаруу',
  openTimerBtn: (m) => `Таймерди ачуу (${m} мүн)`,
  timerTitle: 'Машыгуу таймери',
  timerAutoChain: 'Авто-алмашуу',
  timerLogDone: 'Графикке «Аткарылды» деп белгилөө',
  timerDoneTip: 'Сессия аяктады! Графикке белгилеп коюуну унутпаңыз.',
  coursesEmptyTitle: 'Кошумча курстар жок',
  coursesEmptySub: 'Админ студиядан жаңы курс кошулганда бул жерде пайда болот.',
  courseInstructions: 'Аткаруу тартиби',
  workoutsMarked: (d, t) => `${d} / ${t} машыгуу белгиленди`,
  newMeasurement: 'Жаңы өлчөө',
  lengthLabel: 'Узундук (см)',
  girthLabel: 'Жоондук (см)',
  noteLabel: 'Эскертме (милдеттүү эмес)',
  noMeasurementsTitle: 'Азырынча жазуу жок',
  noMeasurementsSub: 'Биринчи өлчөөнү кошуңуз — баары аккаунтуңузда купуя сакталат.',
  invalidNumber: 'Туура сан киргизиңиз (мисалы, 15.0)',

  walletTitle: 'Капчык',
  walletBalanceLabel: 'Учурдагы баланс',
  walletTopUpBtn: 'Толуктоо',
  topUpTitle: 'Капчыкты толуктоо',
  topUpSubtitle: 'MBank же O!Bank аркылуу которуп, чекти жөнөтүңүз',
  topUpSelectBank: 'Банкты тандаңыз',
  topUpRequisitesTitle: 'Которуу реквизиттери',
  topUpRequisitesEmpty: 'Админ MBank / O!Bank номерин али киргизе элек.',
  topUpCopyBtn: 'Көчүрүү',
  topUpCopied: 'Номер көчүрүлдү',
  topUpAmountLabel: 'Сумма (сом) *',
  topUpSenderPhoneLabel: 'Которгон телефон / атыңыз',
  topUpNoteLabel: 'Комментарий (милдеттүү эмес)',
  topUpAttachReceiptBtn: 'Чектин сүрөтүн тиркөө *',
  topUpReceiptAttached: 'Чек тиркелди',
  topUpSubmitBtn: 'Чекти жөнөтүү',
  topUpInvalidAmount: 'Туура сумма жазыңыз (эң аз 10 сом).',
  topUpReceiptSentTitle: 'Колдоого сурам жөнөтүлдү',
  topUpReceiptSentMessage: 'Сиздин чегиңиз жөнөтүлдү, оператор 15 мүнөт ичинде жооп берет',
  topUpPendingLockTitle: 'Күтүүдөгү чек бар',
  topUpPendingLockBody: 'Сиздин чегиңиз жөнөтүлдү, оператор 15 мүнөт ичинде жооп берет. Жооп келгенче кайра-кайра чек жөнөтүүгө болбойт.',
  topUpGoSupportBtn: 'Тех колдоого өтүү',
  topUpHistoryTitle: 'Сурамдар тарыхы',
  topUpStatusPending: 'Күтүлүүдө',
  topUpStatusApproved: 'Кабыл кылынды',
  topUpStatusRejected: 'Четке кагылды',

  paywallTitle: 'Толук версиясын ачыңыз',
  paywallBody: (p) => `Бул материалды ачуу үчүн капчыгыңыздан ${p} сом төлөнөт.`,
  paywallBalance: (b) => `Сиздин баланс: ${b} сом`,
  paywallBuyBtn: (p) => `Сатып алуу · ${p} сом`,
  paywallInsufficient: 'Баланс жетишсиз. MBank же O!Bank аркылуу капчыгыңызды толуктаңыз.',
  paywallPurchased: (t) => `«${t}» сатып алынды!`,
  paywallPurchaseErr: 'Сатып алууда ката кетти.',

  notifSupportSentTitle: 'Колдоого сурам жөнөтүлдү',
  notifSupportSentBody: 'Сиздин чегиңиз жөнөтүлдү, оператор 15 мүнөт ичинде жооп берет.',
  notifApprovedTitle: 'Кабыл кылынды',
  notifApprovedBody: (a) => `Төлөмүңүз кабыл кылынды! Балансыңызга +${a} сом кошулду.`,
  notifRejectedTitle: 'Чек четке кагылды',
  notifRejectedBody: 'Сураныч, «Тех колдоо» чатына кирип оператордон тактап алыңыз.',
  notifAdminReplyTitle: 'Тех колдоодон жооп келди',
  notifNewReceiptAdmin: (name, amount) => `${name} жаңы чек жөнөттү: ${amount} сом`,

  profileTitle: 'Профиль',
  profileAdminBadge: 'Башкы аккаунт',
  profileMemberBadge: 'Колдонуучу',
  profileEditBtn: 'Түзөтүү',
  profileSaveBtn: 'Сактоо',
  profileSaved: 'Профиль жаңыртылды',
  profileStatsWorkouts: 'Машыгуу',
  profileStatsMeasurements: 'Өлчөө',
  profileStatsBookmarks: 'Кыстырма',
  profileLocationEmpty: 'Дарек көрсөтүлгөн эмес',
  profileSettingsSection: 'Тууралоолор',
  languageSection: 'Тил / Язык / Til',
  themeSection: 'Көрүнүш темасы',
  themeLabel: (t) =>
    t === ThemeMode.SYSTEM ? 'Система' : t === ThemeMode.LIGHT ? 'Күндүзгү' : 'Түнкү',
  soundTitle: 'Үн сигналы (катуу эскертүү)',
  soundSub: 'Сурам жөнөтүлгөндө, кабыл кылынганда жана таймерде',
  vibrationTitle: 'Титирөө (вибрация)',
  vibrationSub: 'Маанилүү билдирүүлөрдө',
  signOutBtn: 'Чыгуу',
  supportTabTitle: 'Тех колдоо',
  supportHeading: 'Тех колдоо (Поддержка)',
  supportSub: 'Чектер жана бардык суроолор боюнча түз байланыш',
  supportEmptyTitle: 'Сурамыңыз азырынча жок',
  supportEmptySub: 'Чек жөнөткөндө бул жерде оператор менен сүйлөшүү ачылат.',
  supportWaitLockedTitle: 'Азыр күтө туруңуз',
  supportWaitLockedBody: 'Сиздин чегиңиз жөнөтүлдү, оператор 15 мүнөт ичинде жооп берет. Колдоо жооп бергенде жаза аласыз.',
  supportInputPlaceholder: 'Сурооңузду жазыңыз…',
  supportInputLockedPlaceholder: 'Азыр күтө туруңуз…',
  supportSendBtn: 'Жөнөтүү',
  supportStatusWaiting: 'Күтүүдө',
  supportStatusActive: 'Ачык чат',
  supportStatusResolved: 'Жабылган',
  supportOperatorLabel: 'Тех колдоо (Оператор)',

  adminTitle: 'Админ студия',
  adminSub: 'Видео, китеп, курс жүктөө · чектер · тех колдоо',
  adminTabUpload: 'Жүктөө',
  adminTabReceipts: 'Чектер',
  adminTabSupport: 'Колдоо',
  adminTabManage: 'Башкаруу',
  adminTypeVideo: 'Видео',
  adminTypePdf: 'Китеп (PDF)',
  adminTypeCourse: 'Курс',
  adminTargetLang: 'Тили',
  adminAdultSwitch: '18+ чоңдор үчүн',
  adminTitleLabel: 'Аталышы *',
  adminDescLabel: 'Кыскача сүрөттөмө',
  adminInstructionsLabel: 'Кадам-кадам нускама',
  adminCategoryLabel: 'Категория',
  adminDurationLabel: 'Узактыгы (мүн)',
  adminPriceLabel: 'Баасы (сом, 0 = бекер)',
  adminPreviewLabel: 'Кызыктыруучу превью',
  adminPickVideo: 'Видео тандоо (MP4 / WebM / MOV)',
  adminPickPdf: 'PDF файл тандоо',
  adminPickImage: 'Мукаба / сүрөт тандоо',
  adminPublishBtn: 'Жарыялоо',
  adminPublishing: (p) => `Жүктөлүүдө: ${p}%`,
  adminPublished: 'Ийгиликтүү жарыяланды',
  adminUploadError: 'Жүктөөдө ката кетти. Файлды текшерип кайра аракет кылыңыз.',
  adminFileRequired: 'Аталышын жазып, файлды тандаңыз.',
  adminPaymentConfigTitle: 'MBank / O!Bank реквизиттери',
  adminMbankNumber: 'MBank номер',
  adminMbankName: 'MBank аты',
  adminObankNumber: 'O!Bank номер',
  adminObankName: 'O!Bank аты',
  adminPaymentNote: 'Которуу эскертмеси',
  adminSaveRequisites: 'Реквизиттерди сактоо',
  adminRequisitesSaved: 'Реквизиттер сакталды',
  adminPendingReceiptsTitle: 'Чектер жана толуктоо сурамдары',
  adminNoReceipts: 'Азырынча чектер жок.',
  adminApproveBtn: 'Кабыл кылуу',
  adminRejectBtn: 'Четке кагуу',
  adminApprovedToast: (a) => `Кабыл кылынды (+${a} сом)`,
  adminRejectedToast: 'Сурам четке кагылды',
  adminSupportEmpty: 'Азырынча колдоо чаттары жок.',
  adminSupportSelectHint: 'Жооп берүү үчүн сол жактан колдонуучуну тандаңыз.',
  adminSupportReplyPlaceholder: 'Колдонуучуга жооп жазыңыз…',
  adminSupportUnlockHint: 'Биринчи жообуңузду жөнөткөндөн кийин колдонуучунун чаты ачылып, суроо-жооп уланат.',
  adminManageEmpty: 'Азырынча жарыяланган материалдар жок.',
  adminDeleteConfirm: (t) => `«${t}» материалын өчүрөсүзбү?`,
};

const RU: StringsBundle = {
  ...KY,
  tabHome: 'Главная',
  tabBook: 'Книги',
  tabVideo: 'Видео',
  tabTraining: 'Тренинг',
  tabProfile: 'Профиль',
  tabAdmin: 'Админ студия',
  close: 'Закрыть',
  back: 'Назад',
  save: 'Сохранить',
  cancel: 'Отмена',
  delete: 'Удалить',
  start: 'Начать',
  pause: 'Пауза',
  reset: 'Сбросить',
  add: 'Добавить',
  open: 'Открыть',
  edit: 'Изменить',
  all: 'Все',
  minShort: 'мин',
  cmShort: 'см',
  pageShort: 'стр.',
  freeBadge: 'Бесплатно',
  paidBadge: 'Платно',
  safeBadge: 'Общее',
  unlockedBadge: 'Открыто',
  authWelcomeTitle: 'Добро пожаловать',
  authWelcomeBody: 'Ваш график, дневник замеров, кошелёк и чат техподдержки надёжно сохраняются в аккаунте.',
  authGoogleButton: 'Войти через Google',
  authLoading: 'Вход…',
  authNote: 'Безопасный вход подтверждается через Google.',
  authError: 'Не удалось войти. Попробуйте снова.',
  onboardStep: (s, t) => `Шаг ${s} из ${t}`,
  onboardLangTitle: 'Выберите язык',
  onboardLangSub: 'Все книги, PDF, видео и курсы будут показаны на выбранном языке.',
  onboardIdentityTitle: 'Представьтесь',
  onboardIdentitySub: 'Имя и возраст нужны для фильтрации материалов 18+.',
  onboardNameLabel: 'Ваше имя *',
  onboardAgeLabel: 'Ваш возраст *',
  onboardNameErr: 'Введите имя',
  onboardAgeErr: 'Введите возраст (10–120)',
  onboardMinorNotice: 'До 18 лет: материалы 18+ скрыты.',
  onboardAdultNotice: '18+ подтверждено: открыты все материалы.',
  onboardLocationTitle: 'Ваш адрес',
  onboardLocationSub: 'Необязательный шаг — можно пропустить.',
  onboardCountryLabel: 'Страна',
  onboardRegionLabel: 'Область / Регион',
  onboardCityLabel: 'Город',
  onboardAddressLabel: 'Адрес',
  onboardOptional: 'Необязательно',
  onboardNext: 'Далее',
  onboardFinish: 'Сохранить и начать',
  onboardSkip: 'Пропустить',
  homeGreeting: (n) => `Привет, ${n}`,
  homeDefaultName: 'Гость',
  homeEyebrow: 'ЗНАНИЯ · ПРАКТИКА · ДИСЦИПЛИНА',
  homeHeroTitle: 'Ваш личный центр развития',
  homeHeroBody: 'Книги, короткие видеоуроки, курсы и график тренировок — в одном месте.',
  homeBooksCount: (n) => `${n} книг`,
  homeVideosCount: (n) => `${n} видео`,
  homeCoursesCount: (n) => `${n} курсов`,
  homeProgressTitle: 'Прогресс за 5 недель',
  homeLatestBooks: 'Новые книги и PDF',
  homeLatestVideos: 'Короткие видеоуроки',
  homeLatestCourses: 'Новые курсы',
  homeDailyTipLabel: 'Правило дня',
  homeDailyTipText: 'Занимайтесь спокойно и без боли. Дыхание, сон и отдых — половина результата.',
  homeMinorBanner: 'Включён возрастной фильтр: материалы 18+ скрыты.',
  homeAdminBannerTitle: 'Админ студия',
  homeAdminBannerSub: 'Загружайте видео, книги, курсы, проверяйте чеки и отвечайте в поддержке.',
  homeAdminBannerBtn: 'Открыть',
  disclaimerTitle: 'Предупреждение 18+',
  disclaimerBody: 'Упражнения не заменяют консультацию врача. При боли немедленно остановитесь.',
  disclaimerAccept: 'Понятно',
  libraryHeading: 'Библиотека',
  librarySub: 'Официальные PDF-книги и встроенное руководство',
  libraryHeroTag: 'ВСТРОЕННАЯ КНИГА',
  libraryHeroTitle: 'Секреты потенции и оргазма',
  libraryHeroDesc: '9 глав, поиск, закладки и комфортные темы чтения.',
  libraryCloudTitle: 'PDF-книги от администратора',
  libraryCloudSub: 'Открываются прямо в приложении для всех пользователей',
  libraryCloudEmpty: 'На русском языке PDF-книги пока не загружены.',
  libraryAdminOnlyNote: 'Загружать PDF может только главный аккаунт через «Админ студия».',
  builtInBookTitle: 'Главы встроенной книги',
  builtInBannerMeta: '174 стр. · 9 глав · 18+',
  builtInBannerTitle: 'Секреты потенции и оргазма',
  searchPlaceholder: 'Поиск по книге…',
  filterAll: (n) => `Все (${n})`,
  filterBookmarks: (n) => `Закладки (${n})`,
  readMinutes: (m) => `~${m} мин чтения`,
  noBookmarksTitle: 'Пока нет закладок',
  noBookmarksSub: 'Нажмите значок закладки у нужной главы.',
  openPdfBtn: 'Открыть книгу',
  downloadPdfBtn: 'Скачать',
  readerThemeLabel: (t) =>
    t === ReaderThemeMode.LIGHT ? 'Светлый' : t === ReaderThemeMode.SEPIA ? 'Сепия' : 'Ночной',
  readerSpacingLabel: (s) =>
    s === ReaderLineSpacing.COMPACT ? 'Плотный' : s === ReaderLineSpacing.COMFORT ? 'Удобный' : 'Крупный',
  readerComfort: 'Удобство чтения',
  videoTitle: 'Видео Shorts',
  videoEmptyTitle: 'Видео пока нет',
  videoEmptySub: 'Когда админ загрузит видео, оно появится здесь для всех.',
  videoMinorHint: 'Видео 18+ скрыты согласно вашему возрасту.',
  videoMuted: 'Без звука',
  videoSoundOn: 'Звук вкл.',
  videoUnlockBtn: (p) => `Открыть · ${p} сом`,
  videoDeleteConfirm: (t) => `Удалить видео «${t}»?`,
  trainingTitle: 'Тренинг',
  trainingSub: 'Упражнения, курсы, график и дневник замеров',
  segExercises: 'База',
  segCourses: 'Курсы',
  segSchedule: 'График',
  segJournal: 'Журнал',
  fullSessionTitle: 'Таймер полной сессии',
  fullSessionSub: '10 → 5 → 10 → 3 мин',
  breathingTitle: 'Дыхание 4-7-8',
  breathingBadge: 'Антистресс',
  breathingSub: '4 сек вдох · 7 сек пауза · 8 сек выдох',
  openTimerBtn: (m) => `Открыть таймер (${m} мин)`,
  timerTitle: 'Таймер тренировки',
  timerAutoChain: 'Автопереход',
  timerLogDone: 'Отметить «Выполнено»',
  timerDoneTip: 'Сессия завершена! Отметьте её в графике.',
  coursesEmptyTitle: 'Курсов пока нет',
  coursesEmptySub: 'Новые курсы появятся после загрузки админом.',
  courseInstructions: 'Инструкция',
  workoutsMarked: (d, t) => `${d} / ${t} тренировок отмечено`,
  newMeasurement: 'Новый замер',
  lengthLabel: 'Длина (см)',
  girthLabel: 'Обхват (см)',
  noteLabel: 'Заметка (необязательно)',
  noMeasurementsTitle: 'Записей пока нет',
  noMeasurementsSub: 'Добавьте первый замер — всё приватно в аккаунте.',
  invalidNumber: 'Введите корректное число (напр. 15.0)',
  walletTitle: 'Кошелёк',
  walletBalanceLabel: 'Текущий баланс',
  walletTopUpBtn: 'Пополнить',
  topUpTitle: 'Пополнение кошелька',
  topUpSubtitle: 'Переведите через MBank или O!Bank и отправьте чек',
  topUpSelectBank: 'Выберите банк',
  topUpRequisitesTitle: 'Реквизиты',
  topUpRequisitesEmpty: 'Администратор ещё не добавил реквизиты.',
  topUpCopyBtn: 'Копировать',
  topUpCopied: 'Скопировано',
  topUpAmountLabel: 'Сумма (сом) *',
  topUpSenderPhoneLabel: 'Телефон / имя отправителя',
  topUpNoteLabel: 'Комментарий',
  topUpAttachReceiptBtn: 'Прикрепить фото чека *',
  topUpReceiptAttached: 'Чек прикреплён',
  topUpSubmitBtn: 'Отправить чек',
  topUpInvalidAmount: 'Введите сумму от 10 сом.',
  topUpReceiptSentTitle: 'Запрос отправлен в поддержку',
  topUpReceiptSentMessage: 'Ваш чек отправлен, оператор ответит в течение 15 минут',
  topUpPendingLockTitle: 'Чек уже на проверке',
  topUpPendingLockBody: 'Ваш чек отправлен, оператор ответит в течение 15 минут. Повторная отправка недоступна.',
  topUpGoSupportBtn: 'Перейти в поддержку',
  topUpHistoryTitle: 'История заявок',
  topUpStatusPending: 'Ожидает',
  topUpStatusApproved: 'Принято',
  topUpStatusRejected: 'Отклонено',
  paywallTitle: 'Откройте полную версию',
  paywallBody: (p) => `С вашего кошелька будет списано ${p} сом.`,
  paywallBalance: (b) => `Ваш баланс: ${b} сом`,
  paywallBuyBtn: (p) => `Купить · ${p} сом`,
  paywallInsufficient: 'Недостаточно средств. Пополните кошелёк.',
  paywallPurchased: (t) => `«${t}» куплено!`,
  paywallPurchaseErr: 'Ошибка покупки.',
  notifSupportSentTitle: 'Колдоого сурам жөнөтүлдү',
  notifSupportSentBody: 'Ваш чек отправлен, оператор ответит в течение 15 минут.',
  notifApprovedTitle: 'Кабыл кылынды',
  notifApprovedBody: (a) => `Оплата принята! На баланс зачислено +${a} сом.`,
  notifRejectedTitle: 'Чек отклонён',
  notifRejectedBody: 'Уточните детали в чате «Техподдержка».',
  notifAdminReplyTitle: 'Ответ из техподдержки',
  notifNewReceiptAdmin: (name, amount) => `${name} отправил чек: ${amount} сом`,
  profileTitle: 'Профиль',
  profileAdminBadge: 'Главный аккаунт',
  profileMemberBadge: 'Пользователь',
  profileEditBtn: 'Изменить',
  profileSaveBtn: 'Сохранить',
  profileSaved: 'Профиль обновлён',
  profileStatsWorkouts: 'Тренировок',
  profileStatsMeasurements: 'Замеров',
  profileStatsBookmarks: 'Закладок',
  profileLocationEmpty: 'Адрес не указан',
  profileSettingsSection: 'Настройки',
  themeSection: 'Тема оформления',
  themeLabel: (t) =>
    t === ThemeMode.SYSTEM ? 'Система' : t === ThemeMode.LIGHT ? 'Дневная' : 'Ночная',
  soundTitle: 'Громкие звуковые уведомления',
  soundSub: 'При отправке чека, подтверждении и таймере',
  vibrationTitle: 'Вибрация',
  vibrationSub: 'Для важных уведомлений',
  signOutBtn: 'Выйти',
  supportTabTitle: 'Техподдержка',
  supportHeading: 'Техподдержка',
  supportSub: 'Прямая связь по чекам и вопросам',
  supportEmptyTitle: 'Обращений пока нет',
  supportEmptySub: 'После отправки чека здесь откроется чат с оператором.',
  supportWaitLockedTitle: 'Пожалуйста, подождите',
  supportWaitLockedBody: 'Ваш чек отправлен, оператор ответит в течение 15 минут. Чат откроется после ответа оператора.',
  supportInputPlaceholder: 'Напишите сообщение…',
  supportInputLockedPlaceholder: 'Азыр күтө туруңуз…',
  supportSendBtn: 'Отправить',
  supportStatusWaiting: 'Ожидает ответа',
  supportStatusActive: 'Чат открыт',
  supportStatusResolved: 'Закрыто',
  supportOperatorLabel: 'Поддержка (Оператор)',
  adminTitle: 'Админ студия',
  adminSub: 'Видео, книги, курсы · чеки · техподдержка',
  adminTabUpload: 'Загрузка',
  adminTabReceipts: 'Чеки',
  adminTabSupport: 'Поддержка',
  adminTabManage: 'Управление',
  adminTypeVideo: 'Видео',
  adminTypePdf: 'Книга (PDF)',
  adminTypeCourse: 'Курс',
  adminTargetLang: 'Язык',
  adminAdultSwitch: 'Контент 18+',
  adminTitleLabel: 'Название *',
  adminDescLabel: 'Описание',
  adminInstructionsLabel: 'Инструкция',
  adminCategoryLabel: 'Категория',
  adminDurationLabel: 'Длительность (мин)',
  adminPriceLabel: 'Цена (сом, 0 = бесплатно)',
  adminPreviewLabel: 'Превью',
  adminPickVideo: 'Выбрать видео (MP4 / WebM / MOV)',
  adminPickPdf: 'Выбрать PDF',
  adminPickImage: 'Выбрать обложку / фото',
  adminPublishBtn: 'Опубликовать',
  adminPublishing: (p) => `Загрузка: ${p}%`,
  adminPublished: 'Опубликовано',
  adminUploadError: 'Ошибка загрузки. Попробуйте снова.',
  adminFileRequired: 'Укажите название и выберите файл.',
  adminPaymentConfigTitle: 'Реквизиты MBank / O!Bank',
  adminMbankNumber: 'Номер MBank',
  adminMbankName: 'Получатель MBank',
  adminObankNumber: 'Номер O!Bank',
  adminObankName: 'Получатель O!Bank',
  adminPaymentNote: 'Примечание к переводу',
  adminSaveRequisites: 'Сохранить реквизиты',
  adminRequisitesSaved: 'Реквизиты сохранены',
  adminPendingReceiptsTitle: 'Чеки и заявки',
  adminNoReceipts: 'Заявок пока нет.',
  adminApproveBtn: 'Принять',
  adminRejectBtn: 'Отклонить',
  adminApprovedToast: (a) => `Принято (+${a} сом)`,
  adminRejectedToast: 'Заявка отклонена',
  adminSupportEmpty: 'Обращений пока нет.',
  adminSupportSelectHint: 'Выберите диалог слева.',
  adminSupportReplyPlaceholder: 'Ответить пользователю…',
  adminSupportUnlockHint: 'После первого ответа чат пользователя разблокируется.',
  adminManageEmpty: 'Пока нет материалов.',
  adminDeleteConfirm: (t) => `Удалить «${t}»?`,
};

const UZ: StringsBundle = {
  ...KY,
  tabHome: 'Bosh',
  tabBook: 'Kitob',
  tabVideo: 'Video',
  tabTraining: 'Trening',
  tabProfile: 'Profil',
  tabAdmin: 'Admin studiya',
  close: 'Yopish',
  back: 'Orqaga',
  save: 'Saqlash',
  cancel: 'Bekor qilish',
  delete: "O'chirish",
  start: 'Boshlash',
  pause: 'Pauza',
  reset: 'Qayta boshlash',
  add: "Qo'shish",
  open: 'Ochish',
  edit: 'Tahrirlash',
  all: 'Barchasi',
  minShort: 'daq',
  freeBadge: 'Bepul',
  paidBadge: 'Pullik',
  safeBadge: 'Umumiy',
  unlockedBadge: 'Ochiq',
  authWelcomeTitle: 'Xush kelibsiz',
  authGoogleButton: 'Google bilan kirish',
  walletTitle: 'Hamyon',
  walletTopUpBtn: "To'ldirish",
  topUpReceiptSentTitle: "Qo'llab-quvvatlashga so'rov yuborildi",
  topUpReceiptSentMessage: "Chekingiz yuborildi, operator 15 daqiqa ichida javob beradi",
  topUpPendingLockTitle: 'Kutilayotgan chek bor',
  topUpPendingLockBody: "Chekingiz yuborildi, operator 15 daqiqa ichida javob beradi. Qayta yuborish mumkin emas.",
  topUpGoSupportBtn: "Tex yordamga o'tish",
  supportTabTitle: 'Tex yordam',
  supportHeading: 'Tex yordam',
  supportWaitLockedTitle: 'Hozir kutib turing',
  supportWaitLockedBody: "Operator 15 daqiqa ichida javob beradi. Javob kelgach yozishingiz mumkin.",
  supportInputLockedPlaceholder: 'Hozir kutib turing…',
  supportInputPlaceholder: 'Xabar yozing…',
  supportSendBtn: 'Yuborish',
  notifApprovedTitle: 'Qabul qilindi',
  notifSupportSentTitle: "Qo'llab-quvvatlashga so'rov yuborildi",
  adminTitle: 'Admin studiya',
  adminTabUpload: 'Yuklash',
  adminTabReceipts: 'Cheklar',
  adminTabSupport: 'Yordam',
  adminTabManage: 'Boshqarish',
  adminApproveBtn: 'Qabul qilish',
  adminRejectBtn: 'Rad etish',
};

export function getStrings(lang: AppLanguage): StringsBundle {
  if (lang === AppLanguage.RU) return RU;
  if (lang === AppLanguage.UZ) return UZ;
  return KY;
}
