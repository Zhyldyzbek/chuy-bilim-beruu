/**
 * Тарых мугалимдери курсу — админ көзөмөлү.
 * Сайттан келген каттоо жана тапшырма жыйынтыктарын Google таблицага жазат.
 * Сыр сөздөр, хэш, туз жана калыбына келтирүү коду бул жерге келбейт.
 *
 * «Катышуучулар» барагынын I тилкеси — «Кирүү абалы».
 * Админ ушул тилкеден тандайт:
 *   Каралууда — катталган, курс ачыла элек.
 *   Уруксат берилди — кире алат.
 *   Өчүрүлгөн — эски каттоо жабылат. Ошол эле почтага жаңы арыз берсе болот.
 *     Жаңы арыз келгенде абал «Каралууда» болуп, админ кайра уруксат берет.
 * Бул өзгөрүүдөн мурун жазылган катардын бош уячасы өчүрүлбөйт жана
 * сайтта уруксат берилген катары окулат. Жаңы катар гана «Каралууда» болуп түзүлөт.
 * Кийинки жыйынтык жазуусу админ койгон абалды алмаштырбайт.
 *
 * J тилкеси — «Сыр сөздү жаңыртуу». Админ «Уруксат» деп тандаса,
 * катышуучу ошол браузердеги сыр сөздү бир жолу жаңырта алат.
 * Бош уяча — уруксат жок. Сыр сөз, хэш, туз жана калыбына келтирүү коду
 * бул тилкеге жазылбайт. Эски катарлардын J уячасы бош бойдон калат.
 * I тилкеси «Өчүрүлгөн» болсо, J «Уруксат» болсо да эски сыр сөз жаңырбайт.
 * K тилкесинде жаңы каттоону таанытуучу кокус маанинин дайжести сакталат.
 *
 * Жаңыртуу: бул файлды мурунку Apps Script долбооруна чаптаңыз
 * (Жаңы жайгаштыруу ачпаңыз). Deploy → Manage deployments →
 * учурдагы веб-колдонмону (ушул эле /exec дареги) Edit →
 * Version: New version → Deploy.
 * Дарек ошол бойдон калат:
 * https://script.google.com/macros/s/AKfycbxgzXarqynQBy7EfSZrPXWdInpMJ6fxpLkDLaKStApuWia4M1UfE1PCVkSWBnoCZ7g5/exec
 *
 * ЖАҢЫ (v2): катышуучунун бардык аракеттери «Аракеттер» барагына, ал эми ар бир
 * катышуучунун жыйынтыгы (упай, аракет саны, жыйынтык баа) «Прогресс» барагына
 * автоматтык жазылат. Баанын эрежелери төмөндөгү CONFIG блокунда өзгөртүлөт.
 * Мурунку бардык аракеттер (каттоо, кирүү абалы, сыр сөз, «Тапшырмалар») мурдагыдай иштейт.
 *
 * ЖАҢЫ (v3): ИНФОРМАТИКА КУРСУ ушул эле система менен иштейт. Сайт `?course=informatika` деп жөнөтөт,
 * ошондо бардык жазуулар информатиканын өз таблицасына (INFORMATIKA_SHEET_ID) ушул эле барактар
 * түзүлүшү менен түшөт: «Катышуучулар» (Кирүү абалы, Сыр сөздү жаңыртуу), «Тапшырмалар», «Аракеттер»,
 * «Прогресс», «Практика баалары». Тарых таблицасына эч нерсе тийбейт.
 * Биринчи жолу редактордон `setupInformatika` функциясын бир жолу иштетиңиз.
 *
 * ЖАҢЫ (v5): БАРДЫК 20 КУРС бир скрипт менен иштейт. Скрипт «00. Бардык курстардын базалары — шилтемелер
 * тизмеси» таблицасына (INDEX_SHEET_ID) байланат жана ар бир курс өз таблицасына (COURSE_SHEETS) жазат.
 * Сайттар ?course=<slug> жөнөтөт (мисалы ?course=matematika). Текшерүү: .../exec?action=ping
 * Биринчи жолу: редактордон setupAllCourses иштетиңиз (же меню «ЧОББИ курстары → Бардык курстарды даярдоо»).
 * Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
 */
/* =====================================================================
 *  v5: 20 КУРСТУН БИРДИКТҮҮ РЕЕСТРИ («ЧОББИ — Курстардын базалары» папкасы)
 *  Ар бир курс өз таблицасына жазат. Сайт ?course=<slug> (же POST денесинде course) жөнөтөт.
 *  Таблицалардын тизмеси: «00. Бардык курстардын базалары — шилтемелер тизмеси»
 *  https://docs.google.com/spreadsheets/d/1P6a-3I0ZwQ-_YUjvSL2HT85pn_ZnNY3o3XUvdtBynRo/edit
 * ===================================================================== */
const INDEX_SHEET_ID = '1P6a-3I0ZwQ-_YUjvSL2HT85pn_ZnNY3o3XUvdtBynRo';
const DEFAULT_COURSE = 'taryh';
// Эски (v4) базалар — маалымат үчүн гана, жаңы жазуулар аларга түшпөйт.
const LEGACY_HISTORY_SHEET_ID = '1Ywe8FDHKR3jfQvFGmanNsIoZIUonkrZ-C4nuT0eIiOg';
const LEGACY_INFORMATIKA_SHEET_ID = '1vMu4QjqwCzKNAf4_FMJtOB68xXb2Ri4NOOLRgbUL19A';

const COURSE_SHEETS = {
  'kyrgyz-tili': {
    no: '01',
    title: "Кыргыз тили жана адабияты",
    sheetId: '1SJTwomqgG_6KDBrC46PNxZZBjoNb_GbwpiFBmfiV2QQ',
    modules: [
      {id: "standard", roman: 'I', title: "Кыргыз тилин окутуунун максаты жана стандарт"},
      {id: "system", roman: 'II', title: "Фонетика, лексика жана грамматиканы кепте окутуу"},
      {id: "reading", roman: 'III', title: "Окуу сабаттуулугу жана текст менен иштөө"},
      {id: "writing", roman: 'IV', title: "Жазуу иши: жат жазуу, баяндама, дил баян"},
      {id: "literature", roman: 'V', title: "Адабий чыгарманы талдоо"},
      {id: "assess", roman: 'VI', title: "Баалоо, кеп маданияты жана санариптик курал"},
    ],
  },
  'angliis-tili': {
    no: '02',
    title: "Англис тили",
    sheetId: '1RtPq4vI8ZIf-cCK1efTYcevcZeujmuS7WdalhRlVU3M',
    modules: [
      {id: "standard", roman: 'I', title: "Англис тилин окутуунун максаты, стандарт жана CEFR"},
      {id: "approach", roman: 'II', title: "Коммуникативдик жана тапшырмага негизделген мамиле"},
      {id: "receptive", roman: 'III', title: "Угуу жана окуу"},
      {id: "productive", roman: 'IV', title: "Сүйлөө жана жазуу"},
      {id: "system", roman: 'V', title: "Лексика, грамматика жана айтылыш контекстте"},
      {id: "assess", roman: 'VI', title: "Баалоо, санариптик курал жана көп деңгээлдүү класс"},
    ],
  },
  'orus-tili': {
    no: '03',
    title: "Орус тили жана адабияты",
    sheetId: '1U5kvgdZsXfEG_qzHFiWSbMsM98vHMgVDUTI2npLjUh8',
    modules: [
      {id: "standard", roman: 'I', title: "Предметтин максаты, стандарт жана программа"},
      {id: "approach", roman: 'II', title: "Коммуникативдик-ишмердүүлүк мамиле"},
      {id: "receptive", roman: 'III', title: "Окуу, угуу жана текст менен иштөө"},
      {id: "speech", roman: 'IV', title: "Сүйлөө жана жазуу, кеп маданияты"},
      {id: "literature", roman: 'V', title: "Адабиятты окутуу: көркөм текстти талдоо"},
      {id: "assess", roman: 'VI', title: "Баалоо, санариптик курал жана көп деңгээлдүү класс"},
    ],
  },
  'taryh': {
    no: '04',
    title: "Тарых",
    sheetId: '1lOrpHHkeRZPyb0_JRbIrXbDqRQJw_mcgtoRn4GjjtPA',
    modules: [
      {id: "goals", roman: 'I', title: "Тарых сабагынын максаты жана стандарты"},
      {id: "sources", roman: 'II', title: "Тарыхый булактар жана далилдер"},
      {id: "chronology", roman: 'III', title: "Хронология жана тарыхый өзгөрүү"},
      {id: "maps", roman: 'IV', title: "Тарыхый карта жана мейкиндик"},
      {id: "methods", roman: 'V', title: "Окутуунун ыкмалары жана калыптандыруучу баалоо"},
      {id: "balasagun", roman: 'VI', title: "Жыйынтык долбоор · Тарыхый изилдөө", project: true},
    ],
  },
  'adam-jana-koom': {
    no: '05',
    title: "Адам жана коом",
    sheetId: '13WveOnR4CtD7vVKx9xwCrNxBxfIhxrhBLWzHDWRC9oA',
    modules: [
      {id: "person", roman: 'I', title: "Инсан, социалдашуу жана «Кыргыз жараны»"},
      {id: "culture", roman: 'II', title: "Коом, маданият жана көп түрдүүлүк"},
      {id: "rights", roman: 'III', title: "Укук, адам укуктары жана милдет"},
      {id: "state", roman: 'IV', title: "Мамлекет, демократия жана жарандык коом"},
      {id: "economy", roman: 'V', title: "Экономика жана каржылык сабаттуулук"},
      {id: "global", roman: 'VI', title: "Туруктуу өнүгүү жана глобалдык маселелер"},
    ],
  },
  'dinderdin-onuguu-taryhy': {
    no: '06',
    title: "Диндердин өнүгүү тарыхы",
    sheetId: '1_7xNt1nj7OZFIDsbe7itxB62iP7F-j8LLjEWGtM_fF8',
    modules: [
      {id: "secular", roman: 'I', title: "Мектептеги светтик дин таануу: укуктук алкак жана академиялык бейтараптык"},
      {id: "heritage", roman: 'II', title: "Байыркы ишеним, салт жана Борбордук Азиянын руханий мурасы"},
      {id: "world", roman: 'III', title: "Дүйнөлүк диндер: буддизм жана христианчылык"},
      {id: "islam", roman: 'IV', title: "Ислам дүйнөлүк тарыхта жана Борбордук Азияда"},
      {id: "dialogue", roman: 'V', title: "Диндер аралык диалог, толеранттуулук, медиасабаттуулук жана радикализмдин алдын алуу"},
      {id: "assess", roman: 'VI', title: "Окутуунун методикасы: сезимтал талкуу, баалоо жана сабактын долбоору"},
    ],
  },
  'matematika': {
    no: '07',
    title: "Математика",
    sheetId: '1hJJMNjkaOubWNLR7X40aY1aOP0RZnHJTbD83fHo6sBA',
    modules: [
      {id: "standard", roman: 'I', title: "Предметтин максаты, стандарт жана программа"},
      {id: "literacy", roman: 'II', title: "Математикалык сабаттуулук жана маселе чыгаруу"},
      {id: "algebra", roman: 'III', title: "Сандар, алгебра жана функцияларды окутуу"},
      {id: "geometry", roman: 'IV', title: "Геометрия жана өлчөөлөр"},
      {id: "data", roman: 'V', title: "Маалыматтар, ыктымалдуулук жана турмуштагы колдонуу"},
      {id: "assess", roman: 'VI', title: "Баалоо, санариптик курал жана көп деңгээлдүү класс"},
    ],
  },
  'informatika': {
    no: '08',
    title: "Информатика",
    sheetId: '1_54Hnq-jFVJasbW_PpsRtbmhXzQK1HlAgl0q6RMFPs8',
    modules: [
      {id: "planning", roman: 'I', title: "Стандарт жана сабакты пландоо"},
      {id: "algorithms", roman: 'II', title: "Алгоритмдер жана Scratch"},
      {id: "python", roman: 'III', title: "Python менен программалоо"},
      {id: "data", roman: 'IV', title: "Таблицалар жана маалымат талдоо"},
      {id: "safety", roman: 'V', title: "Санариптик коопсуздук жана ЖИ"},
      {id: "project", roman: 'VI', title: "Веб жана жыйынтык долбоор", project: true},
    ],
  },
  'fizika': {
    no: '09',
    title: "Физика",
    sheetId: '1jzjY2Iln83W_6Jwg7SRR69PVhMExrlq-sDcRO37r56k',
    modules: [
      {id: "standard", roman: 'I', title: "Предметтин максаты, стандарт жана программа"},
      {id: "inquiry", roman: 'II', title: "Изилдөөгө негизделген окутуу жана илимий сабаттуулук"},
      {id: "mechanics", roman: 'III', title: "Механиканы окутуу"},
      {id: "heat", roman: 'IV', title: "Жылуулук, электр жана магнетизм"},
      {id: "waves", roman: 'V', title: "Термелүүлөр, толкундар, оптика жана азыркы физика"},
      {id: "lab", roman: 'VI', title: "Лаборатория, баалоо, санариптик курал жана коопсуздук"},
    ],
  },
  'himiya': {
    no: '10',
    title: "Химия",
    sheetId: '1rGr9FfdSMOP-4S9wIn-cd2YUZqfo7Ji_Pq4WyTOREFY',
    modules: [
      {id: "standard", roman: 'I', title: "Предметтин максаты, стандарт жана программа"},
      {id: "inquiry", roman: 'II', title: "Изилдөөгө негизделген окутуу жана илимий сабаттуулук"},
      {id: "structure", roman: 'III', title: "Заттын түзүлүшү, периоддук система жана химиялык байланыш"},
      {id: "reaction", roman: 'IV', title: "Химиялык реакциялар, теңдемелер жана эсептөөлөр"},
      {id: "matter", roman: 'V', title: "Аралашмалар, эритмелер, органикалык химия жана турмуштагы химия"},
      {id: "lab", roman: 'VI', title: "Лабораториялык иш, коопсуздук, баалоо жана санариптик курал (PhET ж.б.)"},
    ],
  },
  'biologiya': {
    no: '11',
    title: "Биология",
    sheetId: '132PzBHw8Y0nSiBvISoOX8b5U9x5ernEOovNh40U7fYk',
    modules: [
      {id: "standard", roman: 'I', title: "12 жылдык билим берүү («Алтын Казык») жана Биологиянын жаңы стандарты"},
      {id: "cell", roman: 'II', title: "Клетка, молекулалык биология жана генетиканы изилдөөчү метод менен окутуу"},
      {id: "stem", roman: 'III', title: "STEM, лабораториялык тажрыйба жана санарип микроскопия"},
      {id: "eco", roman: 'IV', title: "Кыргызстандын экосистемалары, биоартүрдүүлүк жана экологиялык сабаттуулук"},
      {id: "health", roman: 'V', title: "Адамдын анатомиясы, физиологиясы, ден соолук маданияты жана PISA"},
      {id: "design", roman: 'VI', title: "Формативдик баалоо, 8-класстагы предпрофилдик багыттоо жана сабактын схемасы"},
    ],
  },
  'geografiya': {
    no: '12',
    title: "География",
    sheetId: '11RBW0th1U_uHvBnHjzTKYlgksCe2xWpP-Vq-ZjGvd_U',
    modules: [
      {id: "standard", roman: 'I', title: "Предметтин максаты, стандарт жана программа"},
      {id: "inquiry", roman: 'II', title: "Географиялык ой жүгүртүү жана изилдөөгө негизделген окутуу"},
      {id: "map", roman: 'III', title: "Карта менен иштөө жана ГИС"},
      {id: "nature", roman: 'IV', title: "Физикалык география жана жаратылыш"},
      {id: "society", roman: 'V', title: "Коомдук жана экономикалык география, Кыргызстандын географиясы"},
      {id: "field", roman: 'VI', title: "Талаадагы иш, баалоо, санариптик курал жана туруктуу өнүгүү"},
    ],
  },
  'dene-tarbiya': {
    no: '13',
    title: "Дене тарбия",
    sheetId: '1SNYELzoGkI9ydDTAWhlko6cpmYf1T7WNSncHpjXgPpI',
    modules: [
      {id: "aim", roman: 'I', title: "Предметтин максаты, стандарт жана программа"},
      {id: "lesson", roman: 'II', title: "Дене тарбия сабагынын түзүлүшү жана жүктөмдү башкаруу"},
      {id: "move", roman: 'III', title: "Жеңил атлетика, гимнастика жана негизги кыймылдар"},
      {id: "games", roman: 'IV', title: "Спорттук жана улуттук оюндар"},
      {id: "health", roman: 'V', title: "Ден соолук, физикалык сапаттар жана инклюзивдик дене тарбия"},
      {id: "safe", roman: 'VI', title: "Коопсуздук, биринчи жардам, баалоо жана санариптик курал"},
    ],
  },
  'surot-iskusstvo-tehnologiya': {
    no: '14',
    title: "Сүрөт искусство жана технология",
    sheetId: '1x2e4LJGAzfeGJwKoxwqr1S64lzIPmLYdtMh8Uue-IoU',
    modules: [
      {id: "method", roman: 'I', title: "Методика, стандарт жана сабакты пландоо"},
      {id: "color", roman: 'II', title: "Сүрөт, живопись, композиция жана түс"},
      {id: "craft", roman: 'III', title: "Кыргыз кол өнөрчүлүгү жана оймо-чийме"},
      {id: "make", roman: 'IV', title: "Технология, дизайн-ойлом жана устакана коопсуздугу"},
      {id: "digital", roman: 'V', title: "Санарип сүрөт жана заманбап куралдар"},
      {id: "assess", roman: 'VI', title: "Баалоо, рубрика жана жыйынтык долбоор", project: true},
    ],
  },
  'muzyka': {
    no: '15',
    title: "Музыка",
    sheetId: '1S5D8cECp_1fhwiV1igf4s-8LL1H9Frags3u22Jo01JI',
    modules: [
      {id: "aim", roman: 'I', title: "Предметтин максаты, стандарт жана программа"},
      {id: "lesson", roman: 'II', title: "Музыка сабагынын түзүлүшү жана ыкмалары"},
      {id: "sing", roman: 'III', title: "Ырдоо, хор жана үн маданияты"},
      {id: "listen", roman: 'IV', title: "Музыканы угуу жана талдоо, музыкалык сабаттуулук"},
      {id: "folk", roman: 'V', title: "Кыргыз элдик музыкасы, комуз жана улуттук аспаптар"},
      {id: "include", roman: 'VI', title: "Инклюзия, баалоо жана санариптик куралдар"},
    ],
  },
  'askerge-cheiinki-dayardyk': {
    no: '16',
    title: "Аскерге чейинки даярдык",
    sheetId: '1ygs-ALK-VqP72JIhH-u7aNJPjNan22tB9_n0MABmiHk',
    modules: [
      {id: "achd-m1", roman: 'I', title: "АЧД предметинин укуктук негиздери жана заманбап кабинет"},
      {id: "achd-m2", roman: 'II', title: "Саптык даярдык жана уставдык тартип"},
      {id: "achd-m3", roman: 'III', title: "Ок атуу даярдыгынын негиздери, коопсуздук жана топография"},
      {id: "achd-m4", roman: 'IV', title: "Жарандык коргонуу, өзгөчө кырдаалдар жана эвакуация"},
      {id: "achd-m5", roman: 'V', title: "Медициналык билимдин негиздери жана биринчи жардам"},
      {id: "achd-m6", roman: 'VI', title: "Дене даярдыгы, аскердик-спорттук оюндар жана баалоо"},
    ],
  },
  'bashtalgych-klass': {
    no: '17',
    title: "Башталгыч класс мугалимдери",
    sheetId: '1zWOSzs-hy0JzA5q7OXuXQQ-Q1tkG4EsncSszlUw1m9Q',
    modules: [
      {id: "program", roman: 'I', title: "Заманбап башталгыч программа жана курак психологиясы"},
      {id: "literacy", roman: 'II', title: "Окуу-жазуу сабаттуулугу жана эрте түшүнүү"},
      {id: "math", roman: 'III', title: "Башталгыч математика жана логикалык ой жүгүртүү"},
      {id: "assess", roman: 'IV', title: "Калыптандыруучу баалоо жана дифференцияланган окутуу"},
      {id: "play", roman: 'V', title: "Оюн жана долбоор аркылуу окутуу"},
      {id: "family", roman: 'VI', title: "Санарип курал жана ата-эне менен өнөктөштүк"},
    ],
  },
  'bala-bakcha': {
    no: '18',
    title: "Бала бакча тарбиячылары",
    sheetId: '1MppU_E2daUs6WYcugI93Y5Yzf3K4DGP6m_HrcBBp0Xk',
    modules: [
      {id: "bbt-m1", roman: 'I', title: "Мамлекеттик стандарт, «Алтын Казык» көпүрөсү жана өнүктүрүү чөйрөсү"},
      {id: "bbt-m2", roman: 'II', title: "Оюн — мектепке чейинки курактагы негизги ишмердүүлүк"},
      {id: "bbt-m3", roman: 'III', title: "Кеп өстүрүү, көп тилдүүлүк жана эрте сабаттуулук"},
      {id: "bbt-m4", roman: 'IV', title: "Таанып-билүү, эрте математика жана STEM изилдөө"},
      {id: "bbt-m5", roman: 'V', title: "Социалдык-эмоционалдык өнүктүрүү, чыгармачылык жана коопсуздук"},
      {id: "bbt-m6", roman: 'VI', title: "Байкоо жүргүзүү, портфолио жана ата-энелер менен өнөктөштүк"},
    ],
  },
  'inklyuzivdik-bilim-beruu': {
    no: '19',
    title: "Инклюзивдик билим берүү",
    sheetId: '16-FuOHGRwIikAXvZ4pzXDm_3XYphcJNZXHIK-L69SSo',
    modules: [
      {id: "ink-m1", roman: 'I', title: "Инклюзия философиясы, укуктук негиздер жана этика"},
      {id: "ink-m2", roman: 'II', title: "Билим берүүнүн универсалдуу дизайны (UDL) жана дифференциация"},
      {id: "ink-m3", roman: 'III', title: "Жекече окуу планы (ЖОП / ИУП) жана ПМПК сунуштары"},
      {id: "ink-m4", roman: 'IV', title: "Ар кандай өзгөчөлүктөрү бар балдарды педагогикалык колдоо"},
      {id: "ink-m5", roman: 'V', title: "Позитивдүү жүрүм-турумду колдоо, буллингге каршы күрөш жана тьютордук"},
      {id: "ink-m6", roman: 'VI', title: "Инклюзивдик баалоо, портфолио жана ата-энелер, адистер менен өнөктөштүк"},
    ],
  },
  'kitepkana': {
    no: '20',
    title: "Китепкана башчылары",
    sheetId: '1KESk0aJkfWJK4C57q4LWKfmd3DmuS4Ss-uxzYrx01-s',
    modules: [
      {id: "kit-m1", roman: 'I', title: "Заманбап мектеп китепканасы — билим берүү жана маалымат борбору"},
      {id: "kit-m2", roman: 'II', title: "Китеп фондун эсепке алуу, толуктоо, сактоо жана эсептен чыгаруу"},
      {id: "kit-m3", roman: 'III', title: "Каталогдоштуруу, ББК негиздери жана санарип базалар"},
      {id: "kit-m4", roman: 'IV', title: "Маалыматтык сабаттуулук, медиа коопсуздук жана окуу маданияты"},
      {id: "kit-m5", roman: 'V', title: "Массалык иш-чаралар, долбоордук ишмердүүлүк жана мугалимдер менен өнөктөштүк"},
      {id: "kit-m6", roman: 'VI', title: "Пландаштыруу, статистикалык отчет жана коопсуз китепкана мейкиндиги"},
    ],
  },
};

// Кошумча аталыштар (сайт барактарынын аты, cabinet.html коддору, курс маалыматындагы id).
const COURSE_ALIASES = {
  'kyrgyz': 'kyrgyz-tili',
  'kyrgyz-tili-mugalimderi': 'kyrgyz-tili',
  'anglis-tili': 'angliis-tili',
  'english': 'angliis-tili',
  'angliis-tili-mugalimderi': 'angliis-tili',
  'russian': 'orus-tili',
  'orus-tili-mugalimderi': 'orus-tili',
  'history': 'taryh',
  'taryh-mugalimderi': 'taryh',
  'adam-zhana-koom': 'adam-jana-koom',
  'koom': 'adam-jana-koom',
  'adam-jana-koom-mugalimderi': 'adam-jana-koom',
  'religion': 'dinderdin-onuguu-taryhy',
  'dinderdin-onuguu-taryhy-mugalimderi': 'dinderdin-onuguu-taryhy',
  'math': 'matematika',
  'matematika-mugalimderi': 'matematika',
  'informatika-mugalimderi': 'informatika',
  'physics': 'fizika',
  'fizika-mugalimderi': 'fizika',
  'chemistry': 'himiya',
  'himiya-mugalimderi': 'himiya',
  'biology': 'biologiya',
  'biologiya-mugalimderi': 'biologiya',
  'geography': 'geografiya',
  'geografiya-mugalimderi': 'geografiya',
  'denetarbiya': 'dene-tarbiya',
  'dene-tarbiya-mugalimderi': 'dene-tarbiya',
  'surot': 'surot-iskusstvo-tehnologiya',
  'surot-iskusstvo-tehnologiya-mugalimderi': 'surot-iskusstvo-tehnologiya',
  'music': 'muzyka',
  'muzyka-mugalimderi': 'muzyka',
  'askerge-cheiinki-dayardyk-mugalimderi': 'askerge-cheiinki-dayardyk',
  'pre-military': 'askerge-cheiinki-dayardyk',
  'bashtalgyych': 'bashtalgych-klass',
  'bashtalgych-klass-mugalimderi': 'bashtalgych-klass',
  'bala-bakcha-tarbiyachylary': 'bala-bakcha',
  'preschool': 'bala-bakcha',
  'balabakcha': 'bala-bakcha',
  'inclusion': 'inklyuzivdik-bilim-beruu',
  'inklyuziya': 'inklyuzivdik-bilim-beruu',
  'kitepkana-bashchylary': 'kitepkana',
  'libraries': 'kitepkana',
};

let ACTIVE_SHEET_ID = COURSE_SHEETS[DEFAULT_COURSE].sheetId;
let ACTIVE_COURSE = DEFAULT_COURSE;

/** Суроодогу course маанисин реестрдеги негизги slug'га айландырат. Бош болсо демейки, белгисиз болсо ''. */
function resolveCourse_(value) {
  const key = String(value == null ? '' : value).trim().toLowerCase().replace(/\.html$/, '');
  if (!key) return DEFAULT_COURSE;
  if (Object.prototype.hasOwnProperty.call(COURSE_SHEETS, key)) return key;
  if (Object.prototype.hasOwnProperty.call(COURSE_ALIASES, key)) return COURSE_ALIASES[key];
  return '';
}

/** Учурдагы суроо үчүн курсту, таблицаны жана модулдарды тандайт. Белгисиз курс болсо false. */
function useCourse(params) {
  const slug = resolveCourse_(params && params.course);
  if (!slug) return false;
  ACTIVE_COURSE = slug;
  ACTIVE_SHEET_ID = COURSE_SHEETS[slug].sheetId;
  MODULES = COURSE_SHEETS[slug].modules;
  return true;
}

/** POST үчүн курс: URL'дагы ?course= биринчи, болбосо JSON денесиндеги course. */
function postCourseParams_(e) {
  const params = (e && e.parameter) || {};
  if (params.course) return params;
  try {
    const data = readPayload(e);
    if (data && typeof data === 'object' && data.course) return {course: data.course};
  } catch (err) {
    // Курс көрсөтүлбөсө демейки курс.
  }
  return params;
}

const PARTICIPANTS = 'Катышуучулар';
const TASKS = 'Тапшырмалар';
const STATUS_HEADER = 'Кирүү абалы';
const STATUS_PENDING = 'Каралууда';
const STATUS_APPROVED = 'Уруксат берилди';
const STATUS_REMOVED = 'Өчүрүлгөн';
const STATUS_VALUES = [STATUS_PENDING, STATUS_APPROVED, STATUS_REMOVED];
const STATUS_COLUMN = 9;
const RESET_HEADER = 'Сыр сөздү жаңыртуу';
const RESET_ALLOWED = 'Уруксат';
const RESET_COLUMN = 10;
const REGISTRATION_COLUMN = 11;
const REGISTRATION_HEADER = 'Каттоо нускасы';
// «Район» — K тилкесинен кийинки бош L тилкеси. A–K тилкелеринин орду өзгөрбөйт.
const DISTRICT_COLUMN = 12;
const DISTRICT_HEADER = 'Район';
// «Жынысы» — L тилкеси (район үчүн сакталган) кийинки бош M тилкеси. A–L тилкелеринин орду өзгөрбөйт.
const GENDER_COLUMN = 13;
const GENDER_HEADER = 'Жынысы';

function doPost(e) {
  // Эски информатика барагынын (localStorage версиясы) жазуулары мындан ары кабыл алынбайт:
  // ал барак жаңы системага алмашты, эски форматтагы катар жаңы барактарды бузбашы керек.
  if (e && e.parameter && e.parameter.course === 'informatics') return json({ok: false, error: 'moved'});
  if (!useCourse(postCourseParams_(e))) return json({ok: false, error: 'unknownCourse'});
  // v5: кайтарым байланыш (сурамжылоо) «Кайтарым байланыш / Отзывы» барагына.
  const feedbackData = peekFeedback_(e);
  if (feedbackData) return json(appendFeedback_(feedbackData));
  // v4: түзмөктөр аралык кирүү (сыр сөз, прогресс). Бул иштер төмөндө өз бөлүгүндө (crossDispatch_).
  const crossData = peekCross_(e);
  if (crossData) return crossDispatch_(crossData);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const data = readPayload(e);
    if (!data || !data.email) {
      return json({ok: false, error: 'missing'});
    }
    const email = String(data.email).trim().toLowerCase();
    if (data.pin && !isStrictKyrgyzPin(data.pin)) return json({ok: false, error: 'invalidPin'});
    const name = String(data.name || '').trim();
    const school = String(data.school || '').trim();
    const sheet = SpreadsheetApp.openById(ACTIVE_SHEET_ID).getSheetByName(PARTICIPANTS);
    ensureAccessColumn(sheet);
    ensureResetColumn(sheet);
    const participant = findParticipant(sheet, email);
    if ((!participant || data.action === 'reregister') && /^[0-9]+$/.test(email) && !isStrictKyrgyzPin(email)) {
      return json({ok: false, error: 'invalidPin'});
    }
    const registration = registrationDigest(data.registration);
    if (data.action === 'reregister') {
      const renewed = renewParticipant(sheet, participant, email, name, school, registration);
      if (renewed && renewed.ok) safely(function () { writeGender_(sheet, participant ? participant.row : 0, email, data); });
      if (renewed && renewed.ok && participant && participant.access === 'removed') {
        safely(function () { markReregistered(email, name); });
      }
      return json(renewed);
    }
    if (participant && (participant.access === 'removed' || !matchesRegistration(participant, registration))) {
      return json({ok: false, error: 'registrationClosed'});
    }
    if (data.action === 'clear-reset') {
      if (participant) sheet.getRange(participant.row, RESET_COLUMN).setValue('');
      return json({ok: true, cleared: true});
    }
    if (registration && !participant) return json({ok: false, error: 'registrationClosed'});
    upsertParticipant(sheet, participant, email, name, school, data);
    safely(function () { writeDistrict_(sheet, participant ? participant.row : 0, email, data, school); });
    safely(function () { writeGender_(sheet, participant ? participant.row : 0, email, data); });
    // Жаңы катталгандын дароо «Прогресс» барагына (биринчи көрүнгөн таб) да түшүшү үчүн.
    if (!participant) safely(function () { updateProgressFor(email); });
    if (Array.isArray(data.events)) {
      data.events.forEach(function (event) {
        appendTask(email, name, event);
      });
    }
    // Жаңы функция: ката кетсе да мурунку жооп өзгөрбөйт.
    safely(function () { recordActivity(email, name, data); });
    return json({ok: true});
  } catch (err) {
    return json({ok: false, error: String(err)});
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const params = e && e.parameter ? e.parameter : {};
  if (params.course === 'informatics') return json({ok: false, error: 'moved'});
  if (params.action === 'ping') return json(pingInfo_());
  if (!useCourse(params)) return json({ok: false, error: 'unknownCourse'});
  const callback = String(params.callback || '');
  if (params.action === 'reset') {
    const result = readReset(params);
    return callback ? scriptCallback(callback, result) : json(result);
  }
  if (params.action === 'ack') {
    const result = readAck(params);
    return callback ? scriptCallback(callback, result) : json(result);
  }
  if (params.action === 'access' || callback) {
    const result = readAccess(params);
    return callback ? scriptCallback(callback, result) : json(result);
  }
  try {
    const sheet = SpreadsheetApp.openById(ACTIVE_SHEET_ID).getSheetByName(PARTICIPANTS);
    if (sheet) {
      ensureAccessColumn(sheet);
      ensureResetColumn(sheet);
    }
  } catch (err) {
    // The health check still answers if the column cannot be prepared.
  }
  return json({ok: true, service: 'taryh-admin', version: 5, course: ACTIVE_COURSE, accessGate: 1, resetGate: 1, registrationGate: 1, progressGate: 1, crossLogin: 1, pinLogin: 1, pinLookup: 1});
}

function onOpen() {
  safely(addProgressMenu);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PARTICIPANTS);
    if (sheet) {
      ensureAccessColumn(sheet);
      ensureResetColumn(sheet);
    }
  } catch (err) {
    // The next site request prepares the column.
  }
}

function readReset(params) {
  try {
    const email = String(params.email || '').trim().toLowerCase();
    if (!email || email.indexOf('@') === -1) return {ok: false, error: 'missing'};
    const sheet = SpreadsheetApp.openById(ACTIVE_SHEET_ID).getSheetByName(PARTICIPANTS);
    ensureAccessColumn(sheet);
    ensureResetColumn(sheet);
    const participant = findParticipant(sheet, email);
    if (!participant) return {ok: true, reset: 'unknown'};
    if (!matchesRegistration(participant, registrationDigest(params.registration))) {
      return {ok: true, reset: 'removed'};
    }
    return {ok: true, reset: classifyReset(participant.values[STATUS_COLUMN - 1], participant.values[RESET_COLUMN - 1])};
  } catch (err) {
    return {ok: false, error: 'failed'};
  }
}

function readAccess(params) {
  try {
    const email = String(params.email || '').trim().toLowerCase();
    if (!email || email.indexOf('@') === -1) return {ok: false, error: 'missing'};
    const sheet = SpreadsheetApp.openById(ACTIVE_SHEET_ID).getSheetByName(PARTICIPANTS);
    ensureAccessColumn(sheet);
    const participant = findParticipant(sheet, email);
    if (!participant) return {ok: true, access: 'unknown', registrationGate: 1};
    const replaced = participant.access !== 'removed' && !matchesRegistration(participant, registrationDigest(params.registration));
    return {ok: true, access: replaced ? 'removed' : participant.access, registrationGate: 1, replaced};
  } catch (err) {
    return {ok: false, error: 'failed'};
  }
}

/** Сайт жөнөткөн окуялар «Аракеттер» барагына жеткенин тастыктайт (id тизмеси боюнча, башка эч нерсе кайтарылбайт). */
function readAck(params) {
  try {
    const wanted = String(params.ids || '').split(',').map(cleanId).filter(Boolean).slice(0, 60);
    if (!wanted.length) return {ok: false, error: 'missing'};
    const sheet = book().getSheetByName(ACTIVITY);
    const index = sheet ? activityIndex(sheet) : {};
    return {ok: true, ack: wanted.filter(function (id) { return !!index[id]; })};
  } catch (err) {
    return {ok: false, error: 'failed'};
  }
}

function readPayload(e) {
  if (e.postData && e.postData.contents) {
    try {
      return JSON.parse(e.postData.contents);
    } catch (err) {
      // form-encoded fallback
    }
  }
  if (e.parameter && e.parameter.payload) {
    return JSON.parse(e.parameter.payload);
  }
  return e.parameter || null;
}

/** Районду аныктайт: payload.district, болбосо «<Район> — <Мектеп>» жазуусунун башы. */
function districtFromData_(data, school) {
  const direct = String((data && data.district) || '').replace(/\s+/g, ' ').trim();
  if (direct) return direct.slice(0, 80);
  const text = String(school || '');
  const i = text.indexOf(' — ');
  return i > 0 ? text.slice(0, i).trim().slice(0, 80) : '';
}

/** «Катышуучулар» барагынын L тилкесине районду жазат (башка тилкелерге тийбейт). */
function writeDistrict_(sheet, row, email, data, school) {
  const district = districtFromData_(data, school);
  if (!district) return;
  if (!row) {
    const found = findParticipant(sheet, email);
    if (!found) return;
    row = found.row;
  }
  const columns = sheet.getMaxColumns();
  if (columns < DISTRICT_COLUMN) sheet.insertColumnsAfter(columns, DISTRICT_COLUMN - columns);
  const header = sheet.getRange(1, DISTRICT_COLUMN);
  const title = String(header.getValue() || '').trim();
  if (title && title !== DISTRICT_HEADER) return;
  if (!title) header.setValue(DISTRICT_HEADER).setFontWeight('bold');
  sheet.getRange(row, DISTRICT_COLUMN).setValue(sheetText(district));
}

/** Жынысын аныктайт: payload.gender («Аял» / «Эркек», «f» / «m»), болбосо ачык ПИНдин биринчи цифрасы. */
function genderFromData_(data) {
  const raw = String((data && data.gender) || '').replace(/\s+/g, ' ').trim().toLowerCase();
  if (/^(f|female|аял|жен)/.test(raw)) return 'Аял';
  if (/^(m|male|эркек|муж)/.test(raw)) return 'Эркек';
  const pin = String((data && data.pin) || '').replace(/[\s-]+/g, '');
  if (/^1\d{13}$/.test(pin)) return 'Аял';
  if (/^2\d{13}$/.test(pin)) return 'Эркек';
  return '';
}

/** «Катышуучулар» барагынын M тилкесине жынысын жазат (башка тилкелерге тийбейт). Жынысы жок эски кардарлар үчүн эч нерсе жазылбайт. */
function writeGender_(sheet, row, email, data) {
  const gender = genderFromData_(data);
  if (!gender) return;
  if (!row) {
    const found = findParticipant(sheet, email);
    if (!found) return;
    row = found.row;
  }
  const columns = sheet.getMaxColumns();
  if (columns < GENDER_COLUMN) sheet.insertColumnsAfter(columns, GENDER_COLUMN - columns);
  const header = sheet.getRange(1, GENDER_COLUMN);
  const title = String(header.getValue() || '').trim();
  if (title && title !== GENDER_HEADER && title !== 'Пол') return;
  if (!title) header.setValue(GENDER_HEADER).setFontWeight('bold');
  sheet.getRange(row, GENDER_COLUMN).setValue(gender);
}

function upsertParticipant(sheet, participant, email, name, school, data) {
  const now = new Date();
  const registered = participant ? participant.values[0] || now : now;
  const completed = data.completed == null ? '' : data.completed;
  const average = data.average == null ? '' : data.average;
  const practices = data.practices == null ? '' : data.practices;
  const updated = data.updated ? new Date(data.updated) : now;
  const record = [registered, name, school, email, completed, average, practices, updated];
  if (!participant) {
    sheet.appendRow(record.concat(STATUS_APPROVED));
  } else {
    if (!name) record[1] = participant.values[1];
    if (!school) record[2] = participant.values[2];
    // Columns A–H only. Column I stays whatever the admin set, including blank.
    sheet.getRange(participant.row, 1, 1, 8).setValues([record]);
  }
}

function findParticipant(sheet, email) {
  const values = sheet.getDataRange().getValues();
  const hasRegistrationColumn = values[0] && values[0][REGISTRATION_COLUMN - 1] === REGISTRATION_HEADER;
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][3] || '').trim().toLowerCase() === email) {
      return {
        row: i + 1,
        values: values[i],
        access: classifyAccess(values[i][STATUS_COLUMN - 1]),
        registration: hasRegistrationColumn ? String(values[i][REGISTRATION_COLUMN - 1] || '') : '',
      };
    }
  }
  return null;
}

function registrationDigest(value) {
  const id = String(value || '');
  if (!/^[a-f0-9]{32}$/.test(id)) return '';
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, id));
}

function matchesRegistration(participant, registration) {
  return participant.registration === registration;
}

function renewParticipant(sheet, participant, email, name, school, registration) {
  if (!participant || !registration || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
      name.length < 2 || name.length > 120 || !school || school.length > 160) {
    return {ok: false, error: 'registrationClosed'};
  }
  if (participant.access !== 'removed') {
    return matchesRegistration(participant, registration) && ['pending', 'approved'].includes(participant.access)
      ? {ok: true, access: participant.access}
      : {ok: false, error: 'registrationClosed'};
  }
  if (matchesRegistration(participant, registration)) return {ok: false, error: 'registrationClosed'};
  const columns = sheet.getMaxColumns();
  if (columns < REGISTRATION_COLUMN) sheet.insertColumnsAfter(columns, REGISTRATION_COLUMN - columns);
  const header = sheet.getRange(1, REGISTRATION_COLUMN);
  const existingHeader = header.getValue();
  if (existingHeader && existingHeader !== REGISTRATION_HEADER) return {ok: false, error: 'registrationColumnBusy'};
  if (!existingHeader) header.setValue(REGISTRATION_HEADER);
  const now = new Date();
  sheet.getRange(participant.row, 1, 1, REGISTRATION_COLUMN).setValues([
    [now, sheetText(name), sheetText(school), sheetText(email), '0/6', '', 0, now, STATUS_APPROVED, '', registration],
  ]);
  safely(function () { writeDistrict_(sheet, participant.row, email, {}, school); });
  return {ok: true, access: 'approved'};
}

function sheetText(value) {
  return value.startsWith('=') ? "'" + value : value;
}

function classifyReset(statusValue, resetValue) {
  const status = String(statusValue == null ? '' : statusValue).replace(/\s+/g, ' ').trim();
  if (status === STATUS_REMOVED) return 'removed';
  const reset = String(resetValue == null ? '' : resetValue).replace(/\s+/g, ' ').trim();
  return reset === RESET_ALLOWED ? 'allowed' : 'denied';
}

function classifyAccess(value) {
  const text = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  if (!text) return 'approved';
  if (text === STATUS_APPROVED) return 'approved';
  if (text === STATUS_REMOVED) return 'removed';
  if (text === STATUS_PENDING) return 'approved';
  return 'approved';
}

function ensureAccessColumn(sheet) {
  const header = sheet.getRange(1, STATUS_COLUMN);
  const title = String(header.getValue() || '').trim();
  const validation = sheet.getRange(2, STATUS_COLUMN).getDataValidation();
  if (title === STATUS_HEADER && validation) return;
  if (!title) {
    header.setValue(STATUS_HEADER);
    header.setFontWeight('bold');
    header.setBackground('#1f4e3d');
    header.setFontColor('#ffffff');
    header.setNote('Админ ушул тизмеден тандайт. Каралууда — кире албайт. Уруксат берилди — кире алат. Өчүрүлгөн — кирүү жана ошол эле почта менен кайра катталуу жабык. Бул тилке кошулганга чейинки бош уяча өчүрүлбөйт жана уруксат катары окулат.');
    sheet.setColumnWidth(STATUS_COLUMN, 220);
    applyStatusColors(sheet);
  }
  const height = Math.max(sheet.getMaxRows() - 1, 1);
  sheet.getRange(2, STATUS_COLUMN, height, 1).setDataValidation(
    SpreadsheetApp.newDataValidation()
      .requireValueInList(STATUS_VALUES, true)
      .setAllowInvalid(false)
      .build()
  );
}

function ensureResetColumn(sheet) {
  const header = sheet.getRange(1, RESET_COLUMN);
  const title = String(header.getValue() || '').trim();
  const validation = sheet.getRange(2, RESET_COLUMN).getDataValidation();
  if (title === RESET_HEADER && validation) return;
  if (!title) {
    header.setValue(RESET_HEADER);
    header.setFontWeight('bold');
    header.setBackground('#1f4e3d');
    header.setFontColor('#ffffff');
    header.setNote('Бош — сыр сөздү жаңыртууга болбойт. Уруксат — ошол браузерде бир жолу жаңыртса болот. Ийгиликтүү жаңыртуудан кийин уяча өзү бошойт. Сыр сөз бул жерге жазылбайт. I тилкеси Өчүрүлгөн болсо, бул уруксат иштебейт.');
    sheet.setColumnWidth(RESET_COLUMN, 200);
    applyResetFormat(sheet);
  }
  const height = Math.max(sheet.getMaxRows() - 1, 1);
  sheet.getRange(2, RESET_COLUMN, height, 1).setDataValidation(
    SpreadsheetApp.newDataValidation()
      .requireValueInList([RESET_ALLOWED], true)
      .setAllowInvalid(false)
      .build()
  );
}

function applyResetFormat(sheet) {
  const range = sheet.getRange('J2:J');
  const rules = sheet.getConditionalFormatRules().filter(function (rule) {
    return !rule.getRanges().some(function (part) { return part.getColumn() === RESET_COLUMN; });
  });
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo(RESET_ALLOWED)
    .setBackground('#E7F0FA')
    .setRanges([range])
    .build());
  sheet.setConditionalFormatRules(rules);
}

function applyStatusColors(sheet) {
  const range = sheet.getRange('I2:I');
  const rules = sheet.getConditionalFormatRules().filter(function (rule) {
    return !rule.getRanges().some(function (part) { return part.getColumn() === STATUS_COLUMN; });
  });
  function paint(text, color) {
    return SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(text)
      .setBackground(color)
      .setRanges([range])
      .build();
  }
  rules.push(paint(STATUS_PENDING, '#FFF4CC'));
  rules.push(paint(STATUS_APPROVED, '#E5F6E8'));
  rules.push(paint(STATUS_REMOVED, '#FDE2E1'));
  sheet.setConditionalFormatRules(rules);
}

function appendTask(email, name, event) {
  if (!event) return;
  const sheet = SpreadsheetApp.openById(ACTIVE_SHEET_ID).getSheetByName(TASKS);
  const eventId = String(event.id || '');
  if (eventId) {
    const values = sheet.getDataRange().getValues();
    for (let i = 1; i < values.length; i++) {
      if (String(values[i][7] || '') === eventId) return;
    }
  }
  sheet.appendRow([
    event.date ? new Date(event.date) : new Date(),
    name,
    email,
    event.module || '',
    event.kind || '',
    event.score == null ? '' : event.score,
    event.content || '',
    eventId,
  ]);
}

function scriptCallback(callback, result) {
  if (!/^history(?:Access|Reset|Ack)_[A-Za-z0-9]{8,64}$/.test(callback)) return json(result);
  return ContentService.createTextOutput(callback + '(' + JSON.stringify(result) + ')')
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* =====================================================================
 *  ЖАҢЫ БӨЛҮК (v2): аракеттер журналы жана «Прогресс» жыйынтыгы
 * ===================================================================== */

/**
 * ЭРЕЖЕЛЕР ЖАНА БАЛЛДАР — бардыгы ушул жерден өзгөртүлөт.
 * Өзгөртүүдөн кийин меню: «Тарых курсу → Прогрессти кайра эсептөө».
 */
const CONFIG = {
  // Тест «өттү» болушу үчүн эң аз пайыз (сайттагы эреже: 8/10 = 80%).
  PASS_PERCENT: 80,
  // Жалпы упай схемасы (жыйынтыгы 100).
  POINTS: {
    TESTS: 60,       // 6 модулдун тести: ар бири 10 упай (эң жакшы аракет боюнча)
    PRACTICES: 30,   // 1–5-модулдун практикалык иши: ар бири 6 упай
    PROJECT: 10,     // 6-модулдун жыйынтык долбоору (практикалык иши)
  },
  // Практика тапшырылса канча үлүшү автоматтык берилет (1 = толук, 0 = мугалим өзү коёт).
  // Мугалим «Практика баалары» барагына өз упайын жазса, ошол колдонулат.
  PRACTICE_AUTO_FRACTION: 1,
  // Жыйынтык баа: Кыргызстандын 5 баллдык шкаласы. Жалпы упайдан (100дөн) пайыз боюнча.
  GRADES: [
    {min: 85, grade: 5},
    {min: 70, grade: 4},
    {min: 50, grade: 3},
    {min: 0, grade: 2},
  ],
  // Жыйынтык баа ушул модул санын бүткөндөн кийин гана коюлат (бардыгы = 6).
  REQUIRED_MODULES: 6,
  // Окуу көнүгүүсү, лекция ачуу сыяктуу көп жазууларды бир эле модулга ушунча мүнөткө бир жолу жазабыз.
  MAX_ACTIVITY_PER_POST: 50,
};

// Модулдар: id — сайттагы идентификатор, title — сайттагы кыргызча аталыш (эски «Тапшырмалар» жазуулары үчүн).
// Модулдар ар бир курстун COURSE_SHEETS[slug].modules тизмесинде (сайттагы id жана кыргызча аталыш).
const HISTORY_MODULES = COURSE_SHEETS.taryh.modules;
const INFORMATIKA_MODULES = COURSE_SHEETS.informatika.modules;

// Учурдагы суроонун модулдары (useCourse алмаштырат).
let MODULES = HISTORY_MODULES;

const ACTIVITY = 'Аракеттер';
const PROGRESS = 'Прогресс';
const MANUAL = 'Практика баалары';

// «Аракеттер» тилкелери (1 башталат).
const ACTIVITY_HEADERS = [
  'Убакыт', 'Аты-жөнү', 'Электрондук почта', 'Иш-аракет', 'Модуль', 'Модулдун аталышы',
  'Аракет №', 'Упай', 'Максимум', '%', 'Өттүбү', 'Убакыт (сек)', 'Жооптор', 'Туура / ката',
  'Узундугу (символ)', 'Серверге келди', 'Жазуунун номери', 'Түрү (код)',
];
const A_TIME = 1, A_NAME = 2, A_EMAIL = 3, A_LABEL = 4, A_MROMAN = 5, A_MTITLE = 6, A_ATTEMPT = 7,
  A_SCORE = 8, A_TOTAL = 9, A_PERCENT = 10, A_PASS = 11, A_SECONDS = 12, A_ANSWERS = 13, A_RIGHT = 14,
  A_LENGTH = 15, A_RECEIVED = 16, A_ID = 17, A_TYPE = 18;

const ACTIVITY_TYPES = {
  login: 'Кирүү',
  visit: 'Сайтка кайра келди',
  lecture: 'Лекция ачылды',
  test: 'Тест',
  practice: 'Практикалык иш сакталды',
  module: 'Модуль бүттү',
  certificate: 'Сертификат берилди',
  reading: 'Окуу көнүгүүсү',
  python: 'Python көнүгүүсү',
  rereg: 'Кайра каттоо',
};

/** Курстун упай схемасы: долбоор модулу жок курста долбоордун 10 упайы практикаларга кошулат (жалпы 100). */
function points_() {
  const hasProject = MODULES.some(function (m) { return !!m.project; });
  return {
    TESTS: CONFIG.POINTS.TESTS,
    PRACTICES: CONFIG.POINTS.PRACTICES + (hasProject ? 0 : CONFIG.POINTS.PROJECT),
    PROJECT: hasProject ? CONFIG.POINTS.PROJECT : 0,
  };
}

function safely(fn) {
  try { return fn(); } catch (err) { console.error(String(err && err.stack || err)); return null; }
}

function book() {
  return SpreadsheetApp.openById(ACTIVE_SHEET_ID);
}

// ---------------------------------------------------------------------
//  Баракчаларды даярдоо
// ---------------------------------------------------------------------
function ensureActivitySheet() {
  const ss = book();
  let sheet = ss.getSheetByName(ACTIVITY);
  if (sheet) return sheet;
  sheet = ss.insertSheet(ACTIVITY);
  const header = sheet.getRange(1, 1, 1, ACTIVITY_HEADERS.length);
  header.setValues([ACTIVITY_HEADERS]).setFontWeight('bold').setBackground('#1D3557').setFontColor('#FFFFFF')
    .setWrap(true).setVerticalAlignment('middle');
  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(3);
  const widths = [140, 180, 200, 190, 70, 260, 80, 70, 80, 60, 80, 90, 150, 150, 100, 140, 120, 90];
  widths.forEach(function (w, i) { sheet.setColumnWidth(i + 1, w); });
  sheet.getRange('A:A').setNumberFormat('dd.MM.yyyy HH:mm:ss');
  sheet.getRange('P:P').setNumberFormat('dd.MM.yyyy HH:mm:ss');
  sheet.getRange('J:J').setNumberFormat('0"%"');
  sheet.hideColumns(A_TYPE);
  sheet.setColumnWidth(A_ID, 110);
  sheet.getRange(1, A_PASS).setNote('Ооба — тесттен өттү (эң аз пайыз CONFIG.PASS_PERCENT).');
  sheet.getRange(1, A_ANSWERS).setNote('Катышуучу тандаган жооптордун тамгалары: 1-суроо, 2-суроо ... Белгисиз болсо бош.');
  sheet.getRange(1, A_RIGHT).setNote('✓ — туура, ✗ — ката. Суроолордун тартиби жооптор менен бирдей.');
  applyActivityFormat(sheet);
  return sheet;
}

function applyActivityFormat(sheet) {
  const pass = sheet.getRange('K2:K');
  const label = sheet.getRange('D2:D');
  const rules = [
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Ооба').setBackground('#E5F6E8').setFontColor('#1B6B34').setRanges([pass]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Жок').setBackground('#FDE2E1').setFontColor('#9B1C1C').setRanges([pass]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(ACTIVITY_TYPES.test).setBackground('#E7F0FA').setRanges([label]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(ACTIVITY_TYPES.practice).setBackground('#FFF4CC').setRanges([label]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(ACTIVITY_TYPES.module).setBackground('#D6EFD9').setRanges([label]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(ACTIVITY_TYPES.certificate).setBackground('#F6E6B4').setRanges([label]).build(),
  ];
  sheet.setConditionalFormatRules(rules);
}

function ensureManualSheet() {
  const ss = book();
  let sheet = ss.getSheetByName(MANUAL);
  if (sheet) return sheet;
  sheet = ss.insertSheet(MANUAL);
  sheet.getRange(1, 1, 1, 4).setValues([['Электрондук почта', 'Модуль (I–VI)', 'Упай', 'Эскертүү']])
    .setFontWeight('bold').setBackground('#1D3557').setFontColor('#FFFFFF');
  sheet.setFrozenRows(1);
  sheet.setColumnWidth(1, 240); sheet.setColumnWidth(2, 120); sheet.setColumnWidth(3, 80); sheet.setColumnWidth(4, 320);
  sheet.getRange('B2:B').setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(MODULES.map(function (m) { return m.roman; }), true).setAllowInvalid(false).build());
  sheet.getRange('A1').setNote('Мугалим практикалык ишти өзү баалаганда ушул жерге жазат: почта, модуль, упай. ' +
    '1–5-модулдун максимуму ' + practiceMax(false) + ', 6-модулдуку ' + practiceMax(true) + ' упай. ' +
    'Бул жерде упай болсо, автоматтык упай алмашат. Жазгандан кийин меню: Тарых курсу → Прогрессти кайра эсептөө.');
  return sheet;
}

const PROGRESS_FIXED = ['Аты-жөнү', 'Мектеп же аймак', 'Электрондук почта', 'Каттоо датасы', 'Кирүү абалы',
  'Акыркы аракет', 'Кирүүлөр саны', 'Лекция ачуулар'];
const PROGRESS_TAIL = ['Практикалар', 'Бүткөн модулдар', 'Орточо % (бардык тест аракеттери)', 'Тестке кеткен убакыт (мүн)',
  'Тест упайы', 'Практика упайы', 'Долбоор упайы', 'Жалпы упай', 'Азыркы баа', 'Жыйынтык баа', 'Курстун абалы',
  'Сертификат', 'Жаңыртылды'];

function progressHeaders() {
  const head = PROGRESS_FIXED.slice();
  MODULES.forEach(function (m) {
    head.push(m.roman + ' · тест (эң жакшы)', m.roman + ' · аракет', m.roman + ' · абалы');
  });
  return head.concat(PROGRESS_TAIL);
}

// «Прогресс» тилкелеринин номери (1 башталат).
function pcol(name) {
  const base = PROGRESS_FIXED.length;
  const tail = base + MODULES.length * 3;
  if (name === 'email') return 3;
  if (name === 'status') return 5;
  const i = PROGRESS_TAIL.indexOf(name);
  return i < 0 ? -1 : tail + i + 1;
}

function ensureProgressSheet() {
  const ss = book();
  let sheet = ss.getSheetByName(PROGRESS);
  if (sheet) return sheet;
  sheet = ss.insertSheet(PROGRESS, 0);
  const heads = progressHeaders();
  sheet.getRange(1, 1, 1, heads.length).setValues([heads]).setFontWeight('bold').setBackground('#1D3557')
    .setFontColor('#FFFFFF').setWrap(true).setVerticalAlignment('middle');
  sheet.setRowHeight(1, 56);
  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(2);
  sheet.setColumnWidth(1, 200); sheet.setColumnWidth(2, 150); sheet.setColumnWidth(3, 210);
  sheet.setColumnWidth(4, 110); sheet.setColumnWidth(5, 130); sheet.setColumnWidth(6, 140);
  for (let c = 7; c <= heads.length; c++) sheet.setColumnWidth(c, 95);
  for (let m = 0; m < MODULES.length; m++) sheet.setColumnWidth(PROGRESS_FIXED.length + m * 3 + 3, 150);
  sheet.setColumnWidth(pcol('Курстун абалы'), 130);
  sheet.getRange(1, 1).setNote('Бул барак автоматтык толтурулат. Колдон өзгөртпөңүз: кийинки жаңыртууда жазылганы өчөт. ' +
    'Баанын эрежелери Apps Script ичиндеги CONFIG блогунда.');
  sheet.getRange(1, pcol('Жалпы упай')).setNote('Тест ' + points_().TESTS + ' + практика ' + points_().PRACTICES +
    ' + долбоор ' + points_().PROJECT + ' = ' + (points_().TESTS + points_().PRACTICES + points_().PROJECT) + ' упай.');
  sheet.getRange(1, pcol('Азыркы баа')).setNote('Азыркы упайдын негизинде убактылуу баа. Жыйынтык баа бардык модул бүткөндө коюлат.');
  sheet.getRange('D2:D').setNumberFormat('dd.MM.yyyy');
  sheet.getRange('F2:F').setNumberFormat('dd.MM.yyyy HH:mm');
  // «8/10», «2/6» сыяктуу жазуулар дата болуп кетпеши үчүн тилкелер текст форматында.
  const textColumns = [pcol('Практикалар'), pcol('Бүткөн модулдар')];
  MODULES.forEach(function (m, i) { textColumns.push(PROGRESS_FIXED.length + i * 3 + 1); });
  textColumns.forEach(function (col) { sheet.getRange(2, col, sheet.getMaxRows() - 1, 1).setNumberFormat('@'); });
  sheet.getRange(2, pcol('Сертификат'), sheet.getMaxRows() - 1, 1).setNumberFormat('dd.MM.yyyy');
  sheet.getRange(2, pcol('Жаңыртылды'), sheet.getMaxRows() - 1, 1).setNumberFormat('dd.MM.yyyy HH:mm');
  applyProgressFormat(sheet);
  return sheet;
}

function applyProgressFormat(sheet) {
  const last = Math.max(sheet.getMaxRows(), 2);
  const rules = [];
  function rng(col) { return sheet.getRange(2, col, last - 1, 1); }
  function text(col, value, bg, fg) {
    const rule = SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(value).setBackground(bg).setRanges([rng(col)]);
    if (fg) rule.setFontColor(fg);
    rules.push(rule.build());
  }
  function contains(col, value, bg) {
    rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextContains(value).setBackground(bg).setRanges([rng(col)]).build());
  }
  // Модулдардын абалы
  MODULES.forEach(function (m, i) {
    const col = PROGRESS_FIXED.length + i * 3 + 3;
    contains(col, 'Бүттү', '#D6EFD9');
    contains(col, 'Тест өттү', '#E7F0FA');
    contains(col, 'Практика бар', '#FFF4CC');
    contains(col, 'Жүрүүдө', '#FDE9D2');
  });
  // Баалар
  [pcol('Азыркы баа'), pcol('Жыйынтык баа')].forEach(function (col) {
    text(col, '5', '#CFEBD3', '#14532D');
    text(col, '4', '#E6F4D7', '#365314');
    text(col, '3', '#FFF1C2', '#713F12');
    text(col, '2', '#FAD4D2', '#7F1D1D');
  });
  // Курстун абалы
  text(pcol('Курстун абалы'), 'Бүттү', '#D6EFD9');
  text(pcol('Курстун абалы'), 'Жүрүүдө', '#FDE9D2');
  text(pcol('Курстун абалы'), 'Башталган жок', '#EEEEEE');
  // Кирүү абалы (Катышуучулар барагынан)
  text(5, 'Каралууда', '#FFF4CC');
  text(5, 'Уруксат берилди', '#E5F6E8');
  text(5, 'Өчүрүлгөн', '#FDE2E1');
  // Жалпы упай боюнча түс шкаласы
  rules.push(SpreadsheetApp.newConditionalFormatRule().setGradientMinpointWithValue('#FDE2E1', SpreadsheetApp.InterpolationType.NUMBER, '0')
    .setGradientMidpointWithValue('#FFF4CC', SpreadsheetApp.InterpolationType.NUMBER, '60')
    .setGradientMaxpointWithValue('#CFEBD3', SpreadsheetApp.InterpolationType.NUMBER, '100')
    .setRanges([rng(pcol('Жалпы упай'))]).build());
  sheet.setConditionalFormatRules(rules);
}

function addProgressMenu() {
  SpreadsheetApp.getUi().createMenu('ЧОББИ курстары')
    .addItem('Бардык курстарды даярдоо (биринчи жолу)', 'setupAllCourses')
    .addItem('Бардык курстардын прогрессин кайра эсептөө', 'rebuildAllProgress')
    .addItem('Таблицалардын байланышын текшерүү', 'checkAllCourses')
    .addToUi();
}

/** Биринчи жолу: баракчаларды түзөт, эски жазууларды көчүрөт, прогрессти эсептейт. Редактордон бир жолу иштетиңиз. */
function setupProgress() {
  ensureActivitySheet();
  ensureProgressSheet();
  ensureManualSheet();
  importLegacyTasks();
  rebuildProgress();
}

// ---------------------------------------------------------------------
//  Сайттан келген аракеттерди кабыл алуу
// ---------------------------------------------------------------------
function recordActivity(email, name, data) {
  const incoming = Array.isArray(data.activity) ? data.activity.slice(0, CONFIG.MAX_ACTIVITY_PER_POST) : [];
  const legacy = Array.isArray(data.events) ? data.events : [];
  if (!incoming.length && !legacy.length) return;
  const sheet = ensureActivitySheet();
  ensureProgressSheet();
  const index = activityIndex(sheet);
  legacy.forEach(function (event) {
    const row = legacyToRow(email, name, event);
    if (row) upsertActivityRow(sheet, index, row, false);
  });
  incoming.forEach(function (event) {
    const row = activityToRow(email, name, event);
    if (row) upsertActivityRow(sheet, index, row, true);
  });
  updateProgressFor(email);
}

function markReregistered(email, name) {
  const sheet = ensureActivitySheet();
  const index = activityIndex(sheet);
  const now = new Date();
  const row = blankRow();
  row[A_TIME - 1] = now; row[A_NAME - 1] = safeCell(name); row[A_EMAIL - 1] = email;
  row[A_LABEL - 1] = ACTIVITY_TYPES.rereg; row[A_RECEIVED - 1] = now;
  row[A_ID - 1] = 'rereg:' + email + ':' + now.getTime(); row[A_TYPE - 1] = 'rereg';
  upsertActivityRow(sheet, index, row, false);
  updateProgressFor(email);
}

function blankRow() {
  const row = [];
  for (let i = 0; i < ACTIVITY_HEADERS.length; i++) row.push('');
  return row;
}

function activityIndex(sheet) {
  const map = {};
  const last = sheet.getLastRow();
  if (last < 2) return map;
  const ids = sheet.getRange(2, A_ID, last - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    const id = String(ids[i][0] || '');
    if (id) map[id] = i + 2;
  }
  return map;
}

function upsertActivityRow(sheet, index, row, richer) {
  const id = String(row[A_ID - 1] || '');
  if (!id) return;
  if (index[id]) {
    if (richer) sheet.getRange(index[id], 1, 1, row.length).setValues([row]);
    return;
  }
  sheet.appendRow(row);
  index[id] = sheet.getLastRow();
}

function moduleByKey(value) {
  const text = String(value == null ? '' : value).trim();
  if (!text) return null;
  const lower = text.toLowerCase();
  for (let i = 0; i < MODULES.length; i++) {
    if (MODULES[i].id === text || MODULES[i].roman === text || MODULES[i].title.toLowerCase() === lower) return MODULES[i];
  }
  return null;
}

function moduleIndex(module) {
  return module ? MODULES.indexOf(module) : -1;
}

function parseDate(value) {
  const now = new Date();
  if (!value) return now;
  const date = value instanceof Date ? value : new Date(value);
  if (isNaN(date.getTime())) return now;
  // Жаңылыш сааттан келген келечектеги күндү кабыл албайбыз.
  return date.getTime() > now.getTime() + 86400000 ? now : date;
}

/** Жазуунун номери формула болуп кетпеши үчүн: белгилүү символдор гана калат. */
function cleanId(value) {
  const id = String(value == null ? '' : value).replace(/[^\w:.@\-]/g, '_').slice(0, 80);
  return /^[=+\-@]/.test(id) ? 'x' + id : id;
}

function safeCell(value) {
  const text = String(value == null ? '' : value);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function number(value) {
  if (value === '' || value == null) return '';
  const n = Number(value);
  return isFinite(n) ? n : '';
}

function activityToRow(email, name, event) {
  if (!event || typeof event !== 'object') return null;
  const type = String(event.type || '');
  if (!ACTIVITY_TYPES[type] || type === 'rereg') return null;
  const id = cleanId(event.id);
  if (!id) return null;
  const module = moduleByKey(event.moduleId) || moduleByKey(event.module);
  const row = blankRow();
  const received = new Date();
  row[A_TIME - 1] = parseDate(event.date);
  row[A_NAME - 1] = safeCell(name);
  row[A_EMAIL - 1] = email;
  row[A_LABEL - 1] = ACTIVITY_TYPES[type];
  row[A_MROMAN - 1] = module ? module.roman : '';
  row[A_MTITLE - 1] = module ? module.title : safeCell(String(event.module || '').slice(0, 160));
  row[A_RECEIVED - 1] = received;
  row[A_ID - 1] = id;
  row[A_TYPE - 1] = type;
  if (type === 'test' || type === 'reading') {
    const score = number(event.score), total = number(event.total);
    row[A_ATTEMPT - 1] = number(event.attempt);
    row[A_SCORE - 1] = score;
    row[A_TOTAL - 1] = total;
    row[A_PERCENT - 1] = total ? Math.round(score / total * 100) : '';
    if (type === 'test' && total) row[A_PASS - 1] = passed(score, total) ? 'Ооба' : 'Жок';
    row[A_SECONDS - 1] = number(event.seconds);
    row[A_ANSWERS - 1] = safeCell(String(event.answers || '').slice(0, 40));
    row[A_RIGHT - 1] = String(event.right || '').slice(0, 40).replace(/1/g, '✓').replace(/0/g, '✗');
  } else if (type === 'practice') {
    row[A_LENGTH - 1] = number(event.length);
    row[A_ATTEMPT - 1] = number(event.attempt);
  } else if (type === 'python') {
    row[A_MTITLE - 1] = safeCell(String(event.title || (module ? module.title : '')).slice(0, 160));
    row[A_SCORE - 1] = 1; row[A_TOTAL - 1] = 1; row[A_PERCENT - 1] = 100;
  } else if (type === 'certificate') {
    row[A_MTITLE - 1] = safeCell(String(event.certId || '').slice(0, 60));
    row[A_PERCENT - 1] = number(event.percent);
  }
  return row;
}

/** Мурунку сайт жөнөткөн «events» жазуусун (тест, практика, окуу көнүгүүсү) «Аракеттер» форматына айландырат. */
function legacyToRow(email, name, event) {
  if (!event || !event.id) return null;
  const kind = String(event.kind || '');
  const type = kind === 'Модулдун тести' ? 'test' : kind === 'Практикалык иш' ? 'practice' : kind === 'Окуу көнүгүүсү' ? 'reading' : '';
  if (!type) return null;
  const module = moduleByKey(event.module);
  const row = blankRow();
  row[A_TIME - 1] = parseDate(event.date);
  row[A_NAME - 1] = safeCell(name);
  row[A_EMAIL - 1] = email;
  row[A_LABEL - 1] = ACTIVITY_TYPES[type];
  row[A_MROMAN - 1] = module ? module.roman : '';
  row[A_MTITLE - 1] = module ? module.title : safeCell(String(event.module || '').slice(0, 160));
  row[A_RECEIVED - 1] = new Date();
  row[A_ID - 1] = cleanId(event.id);
  row[A_TYPE - 1] = type;
  if (type === 'practice') {
    row[A_LENGTH - 1] = String(event.content || '').length;
  } else {
    const match = /(\d+)\s*\/\s*(\d+)/.exec(String(event.score == null ? '' : event.score));
    if (match) {
      const score = Number(match[1]), total = Number(match[2]);
      row[A_SCORE - 1] = score; row[A_TOTAL - 1] = total;
      row[A_PERCENT - 1] = total ? Math.round(score / total * 100) : '';
      if (type === 'test' && total) row[A_PASS - 1] = passed(score, total) ? 'Ооба' : 'Жок';
    }
  }
  return row;
}

/** Эски «Тапшырмалар» барагындагы жазууларды «Аракеттерге» бир жолу көчүрөт (кайра иштетсе болот, кайталабайт). */
function importLegacyTasks() {
  const tasks = book().getSheetByName(TASKS);
  if (!tasks || tasks.getLastRow() < 2) return;
  const sheet = ensureActivitySheet();
  const index = activityIndex(sheet);
  const values = tasks.getRange(2, 1, tasks.getLastRow() - 1, 8).getValues();
  const rows = [];
  values.forEach(function (v) {
    const email = String(v[2] || '').trim().toLowerCase();
    if (!email) return;
    const row = legacyToRow(email, String(v[1] || ''), {
      id: v[7], date: v[0], module: v[3], kind: v[4], score: v[5], content: v[6],
    });
    if (!row || index[String(row[A_ID - 1])]) return;
    index[String(row[A_ID - 1])] = true;
    rows.push(row);
  });
  if (rows.length) sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, ACTIVITY_HEADERS.length).setValues(rows);
}

// ---------------------------------------------------------------------
//  Эсептөө
// ---------------------------------------------------------------------
/** Сайттагы эреже: 3 суроолук эски тест 2/3, калгандары CONFIG.PASS_PERCENT. */
function passed(score, total) {
  if (!total) return false;
  return total <= 3 ? score * 3 >= total * 2 : score / total * 100 >= CONFIG.PASS_PERCENT - 1e-9;
}

function practiceMax(project) {
  const normal = MODULES.filter(function (m) { return !m.project; }).length;
  return project ? points_().PROJECT : Math.round(points_().PRACTICES / Math.max(normal, 1) * 100) / 100;
}

function gradeFor(points) {
  const total = points_().TESTS + points_().PRACTICES + points_().PROJECT;
  const percent = points / total * 100;
  const list = CONFIG.GRADES.slice().sort(function (a, b) { return b.min - a.min; });
  for (let i = 0; i < list.length; i++) if (percent >= list[i].min - 1e-9) return list[i].grade;
  return list[list.length - 1].grade;
}

function round1(value) {
  return Math.round(value * 10) / 10;
}

function readManual() {
  const sheet = book().getSheetByName(MANUAL);
  const map = {};
  if (!sheet || sheet.getLastRow() < 2) return map;
  sheet.getRange(2, 1, sheet.getLastRow() - 1, 3).getValues().forEach(function (v) {
    const email = String(v[0] || '').trim().toLowerCase();
    const module = moduleByKey(v[1]);
    const points = v[2] === '' ? null : Number(v[2]);
    if (email && module && points != null && isFinite(points)) map[email + '|' + module.roman] = points;
  });
  return map;
}

/** Бир катышуучунун «Аракеттер» катарларынан бардык көрсөткүчтөрдү эсептейт. */
function computeProgress(rows, manual, email) {
  // Кайра каттоодон кийинки жазуулар гана эсептелет (баракта жазуулар келген тартибинде турат).
  let from = 0;
  rows.forEach(function (r, i) { if (r[A_TYPE - 1] === 'rereg') from = i + 1; });
  const mine = rows.slice(from).filter(function (r) { return r[A_TYPE - 1] !== 'rereg'; });
  const mod = MODULES.map(function () { return {attempts: 0, bestPct: -1, bestText: '', passed: false, practice: false, opened: false}; });
  const all = [];
  let logins = 0, lectures = 0, seconds = 0, last = null, certificate = null;
  mine.forEach(function (r) {
    const type = r[A_TYPE - 1];
    const time = new Date(r[A_TIME - 1]);
    if (!isNaN(time.getTime()) && (!last || time > last)) last = time;
    const m = moduleByKey(r[A_MROMAN - 1]);
    const i = moduleIndex(m);
    if (type === 'login') logins++;
    else if (type === 'lecture') { lectures++; if (i >= 0) mod[i].opened = true; }
    else if (type === 'certificate') { if (!certificate || time > certificate) certificate = time; }
    else if (type === 'test' && i >= 0) {
      const score = Number(r[A_SCORE - 1]), total = Number(r[A_TOTAL - 1]);
      if (!total || !isFinite(score)) return;
      const pct = score / total * 100;
      mod[i].attempts++;
      all.push(pct);
      if (r[A_SECONDS - 1] !== '' && isFinite(Number(r[A_SECONDS - 1]))) seconds += Number(r[A_SECONDS - 1]);
      if (pct > mod[i].bestPct) { mod[i].bestPct = pct; mod[i].bestText = score + '/' + total; }
      if (passed(score, total)) mod[i].passed = true;
    } else if (type === 'practice' && i >= 0) {
      mod[i].practice = true;
    }
  });
  let testPoints = 0, practicePoints = 0, projectPoints = 0, practices = 0, done = 0;
  const testPer = points_().TESTS / MODULES.length;
  const modCells = [];
  MODULES.forEach(function (m, i) {
    const s = mod[i];
    if (s.bestPct >= 0) testPoints += s.bestPct / 100 * testPer;
    if (s.practice) {
      practices++;
      const max = practiceMax(!!m.project);
      const key = email + '|' + m.roman;
      const given = Object.prototype.hasOwnProperty.call(manual, key)
        ? Math.max(0, Math.min(max, manual[key])) : max * CONFIG.PRACTICE_AUTO_FRACTION;
      if (m.project) projectPoints += given; else practicePoints += given;
    } else {
      // Практика жок болсо да, мугалим упай койсо эсепке алынат.
      const key = email + '|' + m.roman;
      if (Object.prototype.hasOwnProperty.call(manual, key)) {
        const max = practiceMax(!!m.project);
        const given = Math.max(0, Math.min(max, manual[key]));
        if (m.project) projectPoints += given; else practicePoints += given;
      }
    }
    const complete = s.passed && s.practice;
    if (complete) done++;
    let status = '—';
    if (complete) status = '✓ Бүттү';
    else if (s.passed) status = 'Тест өттү (практика жок)';
    else if (s.practice) status = 'Практика бар (тест өтө элек)';
    else if (s.attempts) status = 'Жүрүүдө';
    modCells.push(s.bestText || '—', s.attempts, status);
  });
  const total = round1(testPoints + practicePoints + projectPoints);
  const hasWork = all.length > 0 || practices > 0;
  const finished = done >= CONFIG.REQUIRED_MODULES;
  const average = all.length ? Math.round(all.reduce(function (a, b) { return a + b; }, 0) / all.length) : '';
  return {
    logins: logins, lectures: lectures, last: last, certificate: certificate, modCells: modCells,
    practices: practices, done: done, average: average, minutes: Math.round(seconds / 60),
    testPoints: round1(testPoints), practicePoints: round1(practicePoints), projectPoints: round1(projectPoints),
    total: total, current: hasWork ? gradeFor(total) : '', final: finished ? gradeFor(total) : '—',
    state: finished ? 'Бүттү' : (hasWork || logins || lectures) ? 'Жүрүүдө' : 'Башталган жок',
  };
}

function progressRow(participantValues, result, rowNumber) {
  const reg = participantValues[0];
  // Формула эмес, даяр текст: орус/кыргыз локалында да «#ERROR!» чыкпайт.
  // Бош абал — эски катар, сайтта «уруксат берилди» катары окулат.
  const status = String(participantValues[STATUS_COLUMN - 1] || '').trim() || STATUS_APPROVED;
  const last = result.last || participantValues[7] || '';
  const row = [
    participantValues[1], participantValues[2], participantValues[3], reg, status,
    last, result.logins, result.lectures,
  ].concat(result.modCells, [
    result.practices + '/' + MODULES.length, result.done + '/' + MODULES.length, result.average,
    result.minutes, result.testPoints, result.practicePoints, result.projectPoints, result.total,
    result.current, result.final, result.state, result.certificate || '', new Date(),
  ]);
  return row;
}

/** Катарларды бир жолу жазат (setValues формулаларды да кабыл алат). */
function writeProgressRows(sheet, startRow, rows) {
  if (!rows.length) return;
  sheet.getRange(startRow, 1, rows.length, rows[0].length).setValues(rows);
}

function readActivityRows() {
  const sheet = ensureActivitySheet();
  if (sheet.getLastRow() < 2) return [];
  return sheet.getRange(2, 1, sheet.getLastRow() - 1, ACTIVITY_HEADERS.length).getValues();
}

/**
 * «Прогресс» барагынын E тилкесин (Кирүү абалы) «Катышуучулар» барагындагы I тилкеден жаңыртат.
 * Администратор абалды өзгөрткөндөн кийин да бул кийинки окуяда же кайра эсептөөдө көрүнөт.
 */
function syncProgressStatuses() {
  const progress = book().getSheetByName(PROGRESS);
  const participants = book().getSheetByName(PARTICIPANTS);
  if (!progress || !participants || progress.getLastRow() < 2 || participants.getLastRow() < 2) return;
  const map = {};
  participants.getRange(2, 1, participants.getLastRow() - 1, STATUS_COLUMN).getValues().forEach(function (r) {
    const email = String(r[3] || '').trim().toLowerCase();
    if (email && !map[email]) map[email] = String(r[STATUS_COLUMN - 1] || '').trim() || STATUS_APPROVED;
  });
  const count = progress.getLastRow() - 1;
  const emails = progress.getRange(2, 3, count, 1).getValues();
  const values = emails.map(function (r) {
    return [map[String(r[0] || '').trim().toLowerCase()] || ''];
  });
  progress.getRange(2, pcol('status'), count, 1).setNumberFormat('@').setValues(values);
}

/** Бир катышуучунун «Прогресс» катарын жаңыртат (сайттан ар бир жаңы аракет келгенде чакырылат). */
function updateProgressFor(email) {
  email = String(email || '').trim().toLowerCase();
  if (!email) return;
  const progress = ensureProgressSheet();
  const participants = book().getSheetByName(PARTICIPANTS);
  const found = participants ? findParticipant(participants, email) : null;
  if (!found) return;
  const rows = readActivityRows().filter(function (r) { return String(r[A_EMAIL - 1]).toLowerCase() === email; });
  let rowNumber = 0;
  if (progress.getLastRow() > 1) {
    const emails = progress.getRange(2, 3, progress.getLastRow() - 1, 1).getValues();
    for (let i = 0; i < emails.length; i++) {
      if (String(emails[i][0]).trim().toLowerCase() === email) { rowNumber = i + 2; break; }
    }
  }
  if (!rowNumber) rowNumber = progress.getLastRow() + 1;
  const result = computeProgress(rows, readManual(), email);
  writeProgressRows(progress, rowNumber, [progressRow(found.values, result, rowNumber)]);
  safely(syncProgressStatuses);
}

/** Бардык катышуучулардын «Прогресс» барагын нөлдөн кайра эсептейт. */
function rebuildProgress() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const progress = ensureProgressSheet();
    const participants = book().getSheetByName(PARTICIPANTS);
    if (!participants || participants.getLastRow() < 2) return;
    const people = participants.getRange(2, 1, participants.getLastRow() - 1, 11).getValues();
    const rows = readActivityRows();
    const byEmail = {};
    rows.forEach(function (r) {
      const e = String(r[A_EMAIL - 1]).trim().toLowerCase();
      (byEmail[e] = byEmail[e] || []).push(r);
    });
    const manual = readManual();
    if (progress.getLastRow() > 1) progress.getRange(2, 1, progress.getLastRow() - 1, progress.getMaxColumns()).clearContent();
    const seen = {};
    const out = [];
    people.forEach(function (p) {
      const email = String(p[3] || '').trim().toLowerCase();
      if (!email || seen[email]) return;
      seen[email] = true;
      const result = computeProgress(byEmail[email] || [], manual, email);
      out.push(progressRow(p, result, out.length + 2));
    });
    writeProgressRows(progress, 2, out);
    applyProgressFormat(progress);
    safely(syncProgressStatuses);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Бир жолу колдонулат. Өзү иштебейт — редактордон гана чакырыңыз.
 * 2026-12-05 23:26 (Asia/Bishkek) кийин тарых журналына жаңылыш түшкөн
 * информатика жазууларын ТИЗМЕЛЕЙТ (логго жазат). Эч нерсени өчүрбөйт жана өзгөртпөйт.
 */
function repairMisroutedInformatics_() {
  const cutoff = new Date('2026-12-05T23:26:00+06:00');
  const idLooks = function (id) {
    return /^(read:|quiz:|course-practice-|python:)/.test(String(id || ''));
  };
  const later = function (value) {
    const d = value instanceof Date ? value : new Date(value);
    return !isNaN(d.getTime()) && d.getTime() >= cutoff.getTime();
  };
  const ss = book();
  const lines = [];
  const emails = {};
  function add(sheetName, row, text) {
    lines.push(sheetName + '!' + row + ': ' + text);
  }
  const tasks = ss.getSheetByName(TASKS);
  if (tasks && tasks.getLastRow() > 1) {
    const values = tasks.getRange(2, 1, tasks.getLastRow() - 1, 8).getValues();
    values.forEach(function (r, i) {
      if (later(r[0]) && idLooks(r[7])) {
        add(TASKS, i + 2, [r[0], r[1], r[2], r[3], r[4], r[7]].join(' | '));
        emails[String(r[2] || '').trim().toLowerCase()] = true;
      }
    });
  }
  const activity = ss.getSheetByName(ACTIVITY);
  if (activity && activity.getLastRow() > 1) {
    const values = activity.getRange(2, 1, activity.getLastRow() - 1, ACTIVITY_HEADERS.length).getValues();
    values.forEach(function (r, i) {
      const id = r[A_ID - 1];
      const when = r[A_TIME - 1] || r[A_RECEIVED - 1];
      if (later(when) && idLooks(id)) {
        add(ACTIVITY, i + 2, [when, r[A_NAME - 1], r[A_EMAIL - 1], id].join(' | '));
        emails[String(r[A_EMAIL - 1] || '').trim().toLowerCase()] = true;
      }
    });
  }
  const people = ss.getSheetByName(PARTICIPANTS);
  if (people && people.getLastRow() > 1) {
    const values = people.getRange(2, 1, people.getLastRow() - 1, 11).getValues();
    values.forEach(function (r, i) {
      const email = String(r[3] || '').trim().toLowerCase();
      const when = r[0] || r[7];
      if (email && emails[email] && later(when)) {
        add(PARTICIPANTS, i + 2, [r[0], r[1], email, r[7], r[8]].join(' | '));
      }
    });
  }
  Logger.log('Жаңылыш информатика жазуулары (' + lines.length + '):\n' + (lines.join('\n') || 'жок'));
  return lines;
}


/* =====================================================================
 *  ИНФОРМАТИКА КУРСУ (v3): таблицаны даярдоо жана кайра эсептөө.
 *  Экөө тең редактордон иштетилет (информатика таблицасында меню жок).
 * ===================================================================== */
const PARTICIPANT_HEADERS = ['Катталган убактысы', 'Аты-жөнү', 'Мектеп же аймак', 'Электрондук почта', 'Бүткөн модулдар',
  'Тесттин орточо упайы', 'Практикалык иштер', 'Акыркы аракет', STATUS_HEADER, RESET_HEADER, REGISTRATION_HEADER];
const TASK_HEADERS = ['Убакыт', 'Аты-жөнү', 'Электрондук почта', 'Модуль', 'Түрү', 'Упай', 'Иштин тексти', 'Жазуунун номери'];

/** Эски (localStorage) информатика барагынын «Катышуучулар» түзүлүшүн таанып, аны архив катары атын өзгөртүп калтырат. */
function archiveOldInformatikaSheet_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) return;
  const width = Math.max(sheet.getLastColumn(), 1);
  const head = sheet.getRange(1, 1, 1, width).getValues()[0].map(function (v) { return String(v || '').trim(); });
  const isOld = head.indexOf('Туташуу идентификатору') !== -1 || head[8] === 'Акыркы кирүү';
  if (!isOld) return;
  let target = name + ' (эски)';
  for (let i = 2; ss.getSheetByName(target); i++) target = name + ' (эски ' + i + ')';
  sheet.setName(target);
}

function prepareSheet_(ss, name, headers, widths) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#1D3557')
      .setFontColor('#FFFFFF').setWrap(true).setVerticalAlignment('middle');
    sheet.setFrozenRows(1);
    widths.forEach(function (w, i) { sheet.setColumnWidth(i + 1, w); });
  } else if (!String(sheet.getRange(1, 1).getValue() || '').trim()) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  }
  return sheet;
}

/** Биринчи жолу: информатика таблицасына тарыхтыкындай барактарды түзөт жана прогрессти эсептейт. */
function setupInformatika() {
  useCourse({course: 'informatika'});
  const ss = book();
  archiveOldInformatikaSheet_(ss, PARTICIPANTS);
  const people = prepareSheet_(ss, PARTICIPANTS, PARTICIPANT_HEADERS, [150, 200, 200, 230, 110, 120, 110, 150, 160, 160, 120]);
  people.getRange('A2:A').setNumberFormat('dd.MM.yyyy HH:mm:ss');
  people.getRange('H2:H').setNumberFormat('dd.MM.yyyy HH:mm:ss');
  ensureAccessColumn(people);
  ensureResetColumn(people);
  applyStatusColors(people);
  applyResetFormat(people);
  people.hideColumns(REGISTRATION_COLUMN);
  const tasks = prepareSheet_(ss, TASKS, TASK_HEADERS, [150, 200, 230, 260, 160, 80, 380, 150]);
  tasks.getRange('A2:A').setNumberFormat('dd.MM.yyyy HH:mm:ss');
  setupProgress();
}

/** Информатика курсунун «Прогресс» барагын нөлдөн кайра эсептейт. */
function rebuildInformatikaProgress() {
  useCourse({course: 'informatika'});
  rebuildProgress();
}

/* =====================================================================
 *  v4: ТҮЗМӨКТӨР АРАЛЫК КИРҮҮ
 *  Мурун аккаунт (сыр сөздүн хеши) жалаң гана каттоо жасалган телефондун браузеринде сакталчу,
 *  ошондуктан ошол эле логин-сыр сөз менен башка түзмөктөн кирүү мүмкүн эмес болчу.
 *  Эми сайт сыр сөздүн PBKDF2-хешин (сыр сөздүн өзүн эмес) ушул жерге жөнөтөт:
 *   - хештин SHA-256 дайджести Script Properties'те сакталат (таблицада КӨРҮНБӨЙТ);
 *   - прогресстин көчүрмөсү жашырылган «Синхрондоо (тех.)» барагында сакталат;
 *   - кирүү абалы (Каралууда / Уруксат берилди / Өчүрүлгөн) мурдагыдай «Катышуучулар» барагынан алынат.
 *  Иштер: salt, login, setcred, resetcred, putsnap (бардыгы POST, JSON).
 * ===================================================================== */
const CROSS_ACTIONS = {salt: 1, login: 1, setcred: 1, resetcred: 1, putsnap: 1, linkpin: 1, pinlogin: 1, pinlookup: 1};
const SYNC_SHEET = 'Синхрондоо (тех.)';
const SYNC_CHUNK = 40000;
const SYNC_MAX_CHUNKS = 12;
const CROSS_MAX_FAILS = 10;

function peekCross_(e) {
  try {
    const data = readPayload(e);
    if (data && typeof data === 'object' && CROSS_ACTIONS[data.action] === 1) return data;
  } catch (err) {
    // Кадимки каттоо агымына өтөт.
  }
  return null;
}

function crossDispatch_(data) {
  try {
    const action = data.action;
    if (action === 'salt') return json(crossSalt_(data));
    if (action === 'login') return json(crossLogin_(data));
    if (action === 'pinlogin') return json(crossPinLogin_(data));
    if (action === 'pinlookup') return json(crossPinLookup_(data));
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      if (action === 'setcred') return json(crossSetCred_(data));
      if (action === 'linkpin') return json(crossLinkPin_(data));
      if (action === 'resetcred') return json(crossResetCred_(data));
      if (action === 'putsnap') return json(crossPutSnap_(data));
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return json({ok: false, error: 'failed'});
  }
  return json({ok: false, error: 'missing'});
}

function crossEmail_(value) {
  const text = String(value == null ? '' : value).trim().toLowerCase();
  return text.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(text) ? text : '';
}

function crossName_(value) {
  return String(value == null ? '' : value).normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
}

function crossHex_(value, length) {
  return typeof value === 'string' && value.length === length && /^[a-f0-9]+$/.test(value);
}

function crossDigest_(hash) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'cred:' + hash));
}

function crossKey_(email) {
  return 'cred|' + ACTIVE_COURSE + '|' + email;
}

function crossRead_(email) {
  try {
    const raw = PropertiesService.getScriptProperties().getProperty(crossKey_(email));
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

function crossWrite_(email, record) {
  PropertiesService.getScriptProperties().setProperty(crossKey_(email), JSON.stringify(record));
}

function crossFailKey_(email) {
  return 'lf|' + ACTIVE_COURSE + '|' + email;
}

function crossLocked_(email) {
  return Number(CacheService.getScriptCache().get(crossFailKey_(email)) || 0) >= CROSS_MAX_FAILS;
}

function crossFail_(email) {
  const cache = CacheService.getScriptCache();
  cache.put(crossFailKey_(email), String(Number(cache.get(crossFailKey_(email)) || 0) + 1), 900);
}

function crossParticipant_(email) {
  const sheet = book().getSheetByName(PARTICIPANTS);
  return sheet ? findParticipant(sheet, email) : null;
}

function crossEmailByName_(name) {
  const wanted = crossName_(name);
  const sheet = book().getSheetByName(PARTICIPANTS);
  if (!wanted || !sheet) return '';
  const values = sheet.getDataRange().getValues();
  const found = [];
  for (let i = 1; i < values.length; i++) {
    if (crossName_(values[i][1]) !== wanted) continue;
    const email = crossEmail_(values[i][3]);
    if (email && found.indexOf(email) === -1) found.push(email);
  }
  return found.length === 1 ? found[0] : '';
}

/** Логин (почта же аты-жөнү) боюнча сервердеги туз (salt) — хешти жаңы түзмөктө эсептөө үчүн. */
function crossSalt_(data) {
  const identifier = String(data.identifier || '').trim();
  const email = crossEmail_(identifier) || crossEmailByName_(identifier);
  const cred = email ? crossRead_(email) : null;
  if (!cred) return {ok: true, found: false};
  return {ok: true, found: true, email: email, salt: cred.salt};
}

function crossProfile_(email, participant, cred) {
  return {
    email: email,
    name: String(participant.values[1] || ''),
    school: String(participant.values[2] || ''),
    district: String(participant.values[DISTRICT_COLUMN - 1] || ''),
    salt: cred.salt,
    registration: cred.registration || '',
  };
}

function crossLogin_(data) {
  const email = crossEmail_(data.email);
  if (!email || !crossHex_(data.hash, 64)) return {ok: false, error: 'missing'};
  if (crossLocked_(email)) return {ok: true, result: 'locked'};
  const cred = crossRead_(email);
  if (!cred) return {ok: true, result: 'none'};
  if (!pinAuthenticated_(email, data.hash, cred)) {
    crossFail_(email);
    return {ok: true, result: 'bad'};
  }
  CacheService.getScriptCache().remove(crossFailKey_(email));
  const participant = crossParticipant_(email);
  if (!participant || participant.registration !== registrationDigest(cred.registration)) return {ok: true, result: 'none'};
  return {ok: true, result: 'ok', profile: crossProfile_(email, participant, cred), snapshot: crossReadSnap_(email)};
}

/** Сайт өз аккаунтун серверге бир жолу жазат (же сыр сөз алмашканда жаңылайт). */
function crossSetCred_(data) {
  const email = crossEmail_(data.email);
  if (data.pin && !isStrictKyrgyzPin(data.pin)) return {ok: false, error: 'invalidPin'};
  const registration = data.registration ? String(data.registration) : '';
  const prev = data.prev ? String(data.prev) : '';
  if (!email || !crossHex_(data.salt, 32) || !crossHex_(data.hash, 64) ||
      (registration && !crossHex_(registration, 32)) || (prev && !crossHex_(prev, 64))) {
    return {ok: false, error: 'missing'};
  }
  const participant = crossParticipant_(email);
  if (!participant) return {ok: true, result: 'nopart'};
  if (participant.access === 'removed') return {ok: true, result: 'removed'};
  if (participant.registration !== registrationDigest(registration)) return {ok: true, result: 'replaced'};
  const digest = crossDigest_(data.hash);
  const cred = crossRead_(email);
  if (cred && cred.digest === digest) return {ok: true, result: 'same'};
  if (cred && pinAuthenticated_(email, data.hash, cred)) return {ok: true, result: 'same'};
  if (cred) {
    const knowsPrevious = !!prev && crossDigest_(prev) === cred.digest;
    const newRegistration = !!registration && cred.registration !== registration;
    if (!knowsPrevious && !newRegistration) return {ok: true, result: 'conflict'};
  }
  crossWrite_(email, {salt: data.salt, digest: digest, registration: registration, at: new Date().toISOString()});
  return {ok: true, result: 'set'};
}

/** Админ «Сыр сөздү жаңыртуу = Уруксат» койгондо: каалаган түзмөктөн жаңы сыр сөз коюуга болот. */
function crossResetCred_(data) {
  const email = crossEmail_(data.email);
  if (!email || !crossHex_(data.salt, 32) || !crossHex_(data.hash, 64)) return {ok: false, error: 'missing'};
  const sheet = book().getSheetByName(PARTICIPANTS);
  const participant = sheet ? findParticipant(sheet, email) : null;
  if (!participant) return {ok: true, result: 'none'};
  if (participant.access === 'removed') return {ok: true, result: 'removed'};
  if (classifyReset(participant.values[STATUS_COLUMN - 1], participant.values[RESET_COLUMN - 1]) !== 'allowed') {
    return {ok: true, result: 'denied'};
  }
  const cred = crossRead_(email);
  const candidates = [String(data.registration || ''), String(cred && cred.registration || '')];
  let registration = null;
  for (let i = 0; i < candidates.length && registration === null; i++) {
    const value = candidates[i];
    if ((value === '' || crossHex_(value, 32)) && participant.registration === registrationDigest(value)) registration = value;
  }
  if (registration === null) return {ok: true, result: 'denied'};
  crossWrite_(email, {salt: data.salt, digest: crossDigest_(data.hash), registration: registration, at: new Date().toISOString()});
  CacheService.getScriptCache().remove(crossFailKey_(email));
  sheet.getRange(participant.row, RESET_COLUMN).setValue('');
  return {ok: true, result: 'ok', profile: crossProfile_(email, participant, {salt: data.salt, registration: registration})};
}

function crossSnapSheet_(create) {
  const ss = book();
  let sheet = ss.getSheetByName(SYNC_SHEET);
  if (!sheet && create) {
    sheet = ss.insertSheet(SYNC_SHEET);
    sheet.getRange(1, 1, 1, 2).setValues([['Электрондук почта', 'Жаңыртылды']]);
    safely(function () { sheet.hideSheet(); });
  }
  return sheet;
}

function crossSnapRow_(sheet, email) {
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0] || '').trim().toLowerCase() === email) return {row: i + 1, values: values[i]};
  }
  return null;
}

function crossReadSnap_(email) {
  const sheet = crossSnapSheet_(false);
  const found = sheet ? crossSnapRow_(sheet, email) : null;
  if (!found) return null;
  let text = '';
  for (let i = 2; i < found.values.length; i++) text += String(found.values[i] || '');
  return text ? {stamp: String(found.values[1] || ''), json: text} : null;
}

/** Прогресстин көчүрмөсүн сактайт. Башка түзмөк мурда жазып койсо — 'stale' кайтарат, сайт аларды бириктирет. */
function crossPutSnap_(data) {
  const email = crossEmail_(data.email);
  const snapshot = typeof data.snapshot === 'string' ? data.snapshot : '';
  if (!email || !crossHex_(data.hash, 64) || !snapshot) return {ok: false, error: 'missing'};
  if (snapshot.length > SYNC_CHUNK * SYNC_MAX_CHUNKS) return {ok: false, error: 'tooLarge'};
  if (crossLocked_(email)) return {ok: true, result: 'locked'};
  const cred = crossRead_(email);
  if (!cred) return {ok: true, result: 'none'};
  if (!pinAuthenticated_(email, data.hash, cred)) {
    crossFail_(email);
    return {ok: true, result: 'bad'};
  }
  const participant = crossParticipant_(email);
  if (!participant || participant.access === 'removed' || participant.registration !== registrationDigest(cred.registration)) {
    return {ok: true, result: 'none'};
  }
  const sheet = crossSnapSheet_(true);
  const found = crossSnapRow_(sheet, email);
  const base = String(data.base || '');
  if (found && String(found.values[1] || '') && String(found.values[1]) !== base) {
    return {ok: true, result: 'stale', snapshot: crossReadSnap_(email)};
  }
  const stamp = new Date().toISOString();
  const chunks = [];
  for (let i = 0; i < snapshot.length; i += SYNC_CHUNK) chunks.push(snapshot.slice(i, i + SYNC_CHUNK));
  const row = [email, stamp].concat(chunks);
  const width = 2 + SYNC_MAX_CHUNKS;
  while (row.length < width) row.push('');
  if (sheet.getMaxColumns() < width) sheet.insertColumnsAfter(sheet.getMaxColumns(), width - sheet.getMaxColumns());
  if (found) sheet.getRange(found.row, 1, 1, width).setValues([row]);
  else sheet.appendRow(row);
  return {ok: true, result: 'saved', stamp: stamp};
}

/* =====================================================================
 *  v5: 20 курсту даярдоо, текшерүү, кайтарым байланыш
 * ===================================================================== */
const FEEDBACK_SHEET = 'Кайтарым байланыш / Отзывы';

function pingInfo_() {
  return {
    ok: true,
    service: 'chyi-courses',
    version: 5,
    courses: Object.keys(COURSE_SHEETS).length,
    slugs: Object.keys(COURSE_SHEETS),
    crossLogin: 1,
  };
}

function peekFeedback_(e) {
  try {
    const data = readPayload(e);
    if (data && typeof data === 'object' && data.action === 'feedback') return data;
  } catch (err) {
    // Кадимки агым.
  }
  return null;
}

/** Сайттагы сурамжылоонун жооптору: [убакыт, 4 баа (1–5), 3 текст жооп] «Кайтарым байланыш / Отзывы» барагына. */
function appendFeedback_(data) {
  const answers = Array.isArray(data.answers) ? data.answers.slice(0, 7) : [];
  if (!answers.length) return {ok: false, error: 'missing'};
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = book();
    let sheet = ss.getSheetByName(FEEDBACK_SHEET);
    if (!sheet) sheet = ss.insertSheet(FEEDBACK_SHEET);
    const row = [new Date()].concat(answers.map(function (v) { return safeCell(String(v == null ? '' : v).slice(0, 2000)); }));
    while (row.length < 8) row.push('');
    sheet.appendRow(row);
    return {ok: true};
  } finally {
    lock.releaseLock();
  }
}

/** Бир курстун таблицасын даярдайт (барактар, тилкелер, прогресс). Мисалы: setupCourse('matematika'). */
function setupCourse(slug) {
  if (!useCourse({course: slug})) throw new Error('Белгисиз курс: ' + slug);
  const ss = book();
  archiveOldInformatikaSheet_(ss, PARTICIPANTS);
  const people = prepareSheet_(ss, PARTICIPANTS, PARTICIPANT_HEADERS, [150, 200, 200, 230, 110, 120, 110, 150, 160, 160, 120]);
  people.getRange('A2:A').setNumberFormat('dd.MM.yyyy HH:mm:ss');
  people.getRange('H2:H').setNumberFormat('dd.MM.yyyy HH:mm:ss');
  ensureAccessColumn(people);
  ensureResetColumn(people);
  applyStatusColors(people);
  applyResetFormat(people);
  safely(function () { people.hideColumns(REGISTRATION_COLUMN); });
  const tasks = prepareSheet_(ss, TASKS, TASK_HEADERS, [150, 200, 230, 260, 160, 80, 380, 150]);
  tasks.getRange('A2:A').setNumberFormat('dd.MM.yyyy HH:mm:ss');
  crossSnapSheet_(true);
  setupProgress();
  return slug;
}

/** Бардык 20 курсту даярдайт. 6 мүнөттөн ашса, кайра иштетиңиз (даяр курстар бузулбайт). */
function setupAllCourses() {
  const report = [];
  Object.keys(COURSE_SHEETS).forEach(function (slug) {
    try {
      setupCourse(slug);
      report.push('✓ ' + COURSE_SHEETS[slug].no + ' ' + slug);
    } catch (err) {
      report.push('✗ ' + COURSE_SHEETS[slug].no + ' ' + slug + ': ' + err);
    }
  });
  Logger.log(report.join('\n'));
  return report;
}

function rebuildAllProgress() {
  const report = [];
  Object.keys(COURSE_SHEETS).forEach(function (slug) {
    try {
      useCourse({course: slug});
      rebuildProgress();
      report.push('✓ ' + slug);
    } catch (err) {
      report.push('✗ ' + slug + ': ' + err);
    }
  });
  Logger.log(report.join('\n'));
  return report;
}

/** Ар бир таблица ачылабы жана «Катышуучулар» барагы барбы — текшерет (эч нерсе жазбайт). */
function checkAllCourses() {
  const report = [];
  Object.keys(COURSE_SHEETS).forEach(function (slug) {
    const info = COURSE_SHEETS[slug];
    try {
      const ss = SpreadsheetApp.openById(info.sheetId);
      const people = ss.getSheetByName(PARTICIPANTS);
      report.push('✓ ' + info.no + ' ' + slug + ' — ' + ss.getName() + (people ? ' (катышуучу: ' + Math.max(people.getLastRow() - 1, 0) + ')' : ' (Катышуучулар барагы жок!)'));
    } catch (err) {
      report.push('✗ ' + info.no + ' ' + slug + ': ' + err);
    }
  });
  Logger.log(report.join('\n'));
  return report;
}



/* Формат КР ПИН текшерилет; мамлекеттик реестр менен салыштырылбайт. */
function isStrictKyrgyzPin(value) {
  var p = String(value == null ? '' : value).replace(/[\s-]+/g, '');
  if (!/^[12][0-9]{13}$/.test(p)) return false;
  var day = Number(p.slice(1, 3)), month = Number(p.slice(3, 5)), year = Number(p.slice(5, 9));
  if (year < 1940 || year > new Date().getFullYear() - 16 || month < 1 || month > 12 || day < 1) return false;
  var leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  var days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
  if (day > days || p.slice(9) === '00000') return false;
  var asc = true, desc = true, same = true;
  for (var i = 1; i < p.length; i++) {
    var a = Number(p.charAt(i - 1)), b = Number(p.charAt(i));
    if (b !== (a + 1) % 10) asc = false;
    if (b !== (a + 9) % 10) desc = false;
    if (b !== a) same = false;
  }
  return !(asc || desc || same);
}

function pinHex_(text) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join('');
}
function pinCloudEmail_(pin) {
  return 'p' + pinHex_('chyi-pin:' + pin).slice(0, 24) + '@pin.chyi-institut.kg';
}
function pinProof_(pin) {
  return pinHex_('chyi-pin-login:' + ACTIVE_COURSE + ':' + pin);
}
function pinAccountKey_(email) {
  return 'pinaccount|' + ACTIVE_COURSE + '|' + email;
}
function pinAuthenticated_(email, hash, cred) {
  if (!cred) return false;
  if (crossDigest_(hash) === cred.digest) return true;
  try {
    var raw = PropertiesService.getScriptProperties().getProperty(pinAccountKey_(email));
    if (!raw) return false;
    var link = JSON.parse(raw);
    return link.registration === String(cred.registration || '') && link.digest === crossDigest_(hash);
  } catch (e) { return false; }
}
function crossLinkPin_(data) {
  var email = crossEmail_(data.email);
  var pin = String(data.pin || '').replace(/[\s-]+/g, '');
  if (!isStrictKyrgyzPin(pin)) return {ok:false, error:'invalidPin'};
  if (!email || !crossHex_(data.hash,64)) return {ok:false, error:'missing'};
  if (crossLocked_(email)) return {ok:true,result:'locked'};
  var cred = crossRead_(email);
  if (!cred) return {ok:true,result:'none'};
  if (!pinAuthenticated_(email,data.hash,cred)) {
    crossFail_(email);
    return {ok:true,result:'bad'};
  }
  var participant = crossParticipant_(email);
  if (!participant || participant.access === 'removed' || participant.registration !== registrationDigest(cred.registration)) return {ok:true,result:'none'};
  var props = PropertiesService.getScriptProperties();
  var alias = pinCloudEmail_(pin);
  var key = 'pinlink|' + ACTIVE_COURSE + '|' + alias;
  var raw = props.getProperty(key);
  if (raw && raw !== email) {
    var previous = crossParticipant_(raw);
    if (previous && previous.access !== 'removed') return {ok:true,result:'conflict'};
  }
  var existingRaw = props.getProperty(pinAccountKey_(email));
  var proofDigest = crossDigest_(pinProof_(pin));
  if (existingRaw) {
    var existing = JSON.parse(existingRaw);
    if (existing.registration === String(cred.registration || '') && existing.digest !== proofDigest) return {ok:true,result:'conflict'};
  }
  props.setProperty(key,email);
  props.setProperty(pinAccountKey_(email),JSON.stringify({digest:proofDigest,registration:String(cred.registration || '')}));
  return {ok:true,result:'ok'};
}
/**
 * Бир жолу катталган ПИН каалаган курста: ушул курста табылбаса, башка курстардан издейт.
 * Аты-жөнү жана мектеби гана кайтарылат (прогресс, сыр сөз эмес). Сайт ошол маалымат менен
 * угуучуну ушул курска өзү жазат.
 */
function crossPinLookup_(data) {
  var pin = String(data.pin || '').replace(/[\s-]+/g, '');
  if (!isStrictKyrgyzPin(pin)) return {ok:false, error:'invalidPin'};
  var found = findPinProfileAnywhere_(pin);
  if (found) return {ok:true, result:'ok', profile:{name: found.name, school: found.school, district: found.district || ''}, course: found.course, approval: found.approval};
  return {ok:true, result:'none', approval:'none'};
}

/**
 * Бардык курстардын таблицаларынан ушул ПИН менен катталган угуучуну издейт.
 * approval: кайсы бир курста «Уруксат берилди» (же бош) болсо 'approved', болбосо 'pending'.
 * Админ уруксатты бир жолу берет — ошол бир жолку уруксат бардык курстарга жарактуу.
 */
function findPinProfileAnywhere_(pin) {
  var alias = pinCloudEmail_(pin);
  var saved = {course: ACTIVE_COURSE, sheet: ACTIVE_SHEET_ID, modules: MODULES};
  var found = null;
  var approved = false;
  var props = PropertiesService.getScriptProperties();
  try {
    var slugs = Object.keys(COURSE_SHEETS);
    for (var i = 0; i < slugs.length; i++) {
      var slug = slugs[i];
      try {
        useCourse({course: slug});
        var mapped = props.getProperty('pinlink|' + slug + '|' + alias);
        var email = mapped || alias;
        var participant = crossParticipant_(email);
        if (!participant && email !== alias) participant = crossParticipant_(alias);
        if (!participant && email !== pin) participant = crossParticipant_(pin);
        if (!participant || participant.access === 'removed') continue;
        var name = String(participant.values[1] || '').trim();
        if (!found && name) found = {name: name, school: String(participant.values[2] || '').trim(), district: String(participant.values[DISTRICT_COLUMN - 1] || '').trim(), course: slug};
        if (participant.access === 'approved') approved = true;
      } catch (err) {
        // Бул курстун таблицасы ачылбаса, кийинкисин карайбыз.
      }
    }
  } finally {
    ACTIVE_COURSE = saved.course;
    ACTIVE_SHEET_ID = saved.sheet;
    MODULES = saved.modules;
  }
  if (!found) return null;
  found.approval = 'approved';
  return found;
}

function crossPinLogin_(data) {
  var pin = String(data.pin || '').replace(/[\s-]+/g, '');
  if (!isStrictKyrgyzPin(pin)) return {ok:false,error:'invalidPin'};
  var alias = pinCloudEmail_(pin);
  var mapped = PropertiesService.getScriptProperties().getProperty('pinlink|' + ACTIVE_COURSE + '|' + alias);
  var email = mapped || alias;
  if (!mapped && !crossRead_(alias)) {
    var elsewhere = findPinProfileAnywhere_(pin);
    if (elsewhere) return {ok:true, result:'ok', pin:pin, crossCourse:1, profile:{email:alias, name:elsewhere.name, school:elsewhere.school, district:elsewhere.district || '', salt:'', registration:''}, approval:elsewhere.approval, snapshot:null};
  }
  if (mapped) {
    var cred = crossRead_(email);
    var proof = pinProof_(pin);
    if (!cred || !pinAuthenticated_(email,proof,cred)) return {ok:true,result:'none'};
    if (crossLocked_(email)) return {ok:true,result:'locked'};
    var participant = crossParticipant_(email);
    if (!participant || participant.registration !== registrationDigest(cred.registration)) return {ok:true,result:'none'};
    return {ok:true,result:'ok',pin:pin,hash:proof,profile:crossProfile_(email,participant,cred),snapshot:crossReadSnap_(email)};
  }
  return {ok:true,result:'none'};
}

/**
 * Бир жолку кошумча функция (милдеттүү эмес):
 * Бардык курстардын «Катышуучулар» барагындагы эски «Каралууда» жазууларын
 * «Уруксат берилди» кылып жаңыртат. (Анткени жаңы код «Каралууда» абалын
 * ансыз деле ачык деп кабыл алат.)
 */
function approveAllPending() {
  var slugs = Object.keys(COURSE_SHEETS);
  var updated = 0;
  for (var i = 0; i < slugs.length; i++) {
    try {
      var ss = SpreadsheetApp.openById(COURSE_SHEETS[slugs[i]]);
      var sh = ss.getSheetByName(PARTICIPANTS);
      if (!sh) continue;
      var lastRow = sh.getLastRow();
      if (lastRow < 2) continue;
      var rng = sh.getRange(2, STATUS_COLUMN, lastRow - 1, 1);
      var vals = rng.getValues();
      var changed = false;
      for (var r = 0; r < vals.length; r++) {
        var v = String(vals[r][0] || '').trim();
        if (v === STATUS_PENDING) {
          vals[r][0] = STATUS_APPROVED;
          changed = true;
          updated++;
        }
      }
      if (changed) rng.setValues(vals);
    } catch (err) {}
  }
  return { ok: true, updated: updated };
}
