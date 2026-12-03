export type AlgorithmicFamilyId =
  | 'packing'
  | 'text'
  | 'graphs'
  | 'media'
  | 'constraints';

export interface AlgorithmicToolLink {
  id: string;
  path: string;
  title: Record<string, string>;
  metricBadge: Record<string, string>;
}

export interface AlgorithmicFamily {
  id: AlgorithmicFamilyId;
  iconName: 'box' | 'file-search' | 'route' | 'audio-waveform' | 'calendar-check';
  accentClass: string;
  badgeTextClass: string;
  borderHoverClass: string;
  title: Record<string, string>;
  subtitle: Record<string, string>;
  tools: AlgorithmicToolLink[];
}

export const FEATURED_SUITE_COPY: Record<
  string,
  {
    eyebrow: string;
    heading: string;
    subheading: string;
    specsLine: string;
    allFamiliesLabel: string;
    openTool: string;
  }
> = {
  en: {
    eyebrow: 'Featured Algorithmic Suite',
    heading: '13 Client-Side Computational Tools Across 5 Engine Families',
    subheading:
      'Execute bin packing, fuzzy deduplication, TSP routing, FFT audio analysis, image compression, and backtracking schedules directly in your browser.',
    specsLine: '100% Browser Execution · Offline PWA · Zero Server Uploads · Excel & Print Export',
    allFamiliesLabel: 'All 5 Families',
    openTool: 'Launch tool',
  },
  he: {
    eyebrow: 'חבילת האלגוריתמים המקודמת',
    heading: '13 כלים אלגוריתמיים מתקדמים מ־5 משפחות חישוב בדפדפן',
    subheading:
      'הרצה מקומית בצד הלקוח של אופטימיזציית חיתוך ואריזה, ניקוי רשימות, תכנון מסלולים, עיבוד תמונה ואודיו ושיבוץ משמרות ללא שליחת מידע לשרת.',
    specsLine: '100% בדפדפן · עובד אופליין PWA · פרטיות מלאה · ייצוא Excel והדפסה',
    allFamiliesLabel: 'כל 5 המשפחות',
    openTool: 'פתיחת הכלי',
  },
  es: {
    eyebrow: 'Suite Algorítmica Destacada',
    heading: '13 Herramientas Computacionales Locales en 5 Familias',
    subheading:
      'Ejecuta corte y empaquetado, deduplicación difusa, rutas multi-parada, análisis FFT, compresión de imágenes y cuadrantes en tu navegador.',
    specsLine: '100% en Navegador · PWA Sin Conexión · Cero Subidas al Servidor · Exportación Excel',
    allFamiliesLabel: 'Todas (5)',
    openTool: 'Abrir herramienta',
  },
  fr: {
    eyebrow: 'Suite Algorithmique Vedette',
    heading: '13 Outils Algorithmiques Locaux répartis en 5 Familles',
    subheading:
      'Exécutez découpe 2D, colisage 3D, déduplication floue, tournées multi-arrêts, analyse FFT, compression web et plannings directement dans le navigateur.',
    specsLine: '100% Navigateur · PWA Hors-Ligne · Zéro Envoi Serveur · Export Excel & Impression',
    allFamiliesLabel: 'Les 5 Familles',
    openTool: 'Ouvrir',
  },
  ar: {
    eyebrow: 'حزمة الخوارزميات المميزة',
    heading: '13 أداة حوسبية محلية عبر 5 عائلات خوارزمية متقدمة',
    subheading:
      'تنفيذ محلي داخل المتصفح لقص الألواح والتعبئة، تنظيف القوائم، تخطيط المسارات، تحليل الترددات وضغط الصور وجدولة المناوبات بخصوصية تامة.',
    specsLine: '100% في المتصفح · دعم PWA دون إنترنت · خصوصية كاملة · تصدير Excel والطباعة',
    allFamiliesLabel: 'جميع العائلات (5)',
    openTool: 'فتح الأداة',
  },
  ru: {
    eyebrow: 'Продвинутая алгоритмическая серия',
    heading: '13 клиентских вычислительных инструментов из 5 семейств',
    subheading:
      'Выполняйте раскрой листов, 3D-упаковку, нечеткую дедупликацию, маршрутизацию, БПФ-анализ, сжатие фото и составление графиков локально в браузере.',
    specsLine: '100% в браузере · Офлайн PWA · Без отправки на сервер · Экспорт в Excel',
    allFamiliesLabel: 'Все 5 семейств',
    openTool: 'Открыть',
  },
};

export const ALGORITHMIC_FAMILIES: AlgorithmicFamily[] = [
  {
    id: 'packing',
    iconName: 'box',
    accentClass: 'bg-sky-500/10 border-sky-500/20',
    badgeTextClass: 'text-sky-700 dark:text-sky-300',
    borderHoverClass: 'hover:border-sky-500/60',
    title: {
      en: 'Bin Packing & Cutting Stock',
      he: 'אופטימיזציית אריזה וחיתוך חומרים',
      es: 'Corte de Materiales y Empaquetado',
      fr: 'Découpe de Matériaux & Colisage',
      ar: 'تحسين التعبئة وقص المواد',
      ru: 'Раскрой материалов и упаковка',
    },
    subtitle: {
      en: '2D Guillotine cutting sheets, 3D container Tetris packing & A4/Letter label imposition.',
      he: 'חיתוך לוחות עם מרווח להב, תכנון תלת־ממדי לארגזים ומזוודות ופריסת מדבקות A4.',
      es: 'Planos de corte 2D, carga de cajas en 3D e imposición de etiquetas para impresión.',
      fr: 'Plans de découpe 2D avec trait de scie, chargement 3D et planches A4 d’étiquettes.',
      ar: 'مخططات القص ثنائي الأبعاد وتعبئة الصناديق ثلاثية الأبعاد وتنسيق ملصقات A4.',
      ru: '2D-раскрой листов с пропилом, 3D-размещение грузов и верстка наклеек A4.',
    },
    tools: [
      {
        id: 'material-cutting-optimizer',
        path: '/calculators/material-cutting-optimizer',
        title: {
          en: 'Material Cutting Optimizer',
          he: 'מחשבון חיתוך חומרים (עץ/זכוכית)',
          es: 'Optimizador de Corte de Tableros',
          fr: 'Optimiseur de Découpe de Panneaux',
          ar: 'محسن قص الألواح والمواد',
          ru: 'Оптимизатор раскроя листов',
        },
        metricBadge: {
          en: '2D Guillotine + Kerf',
          he: 'שרטוט גיליוטינה + להב',
          es: 'Corte 2D + Sierra',
          fr: '2D + Trait de scie',
          ar: 'قص 2D + سمك الشفرة',
          ru: '2D + пропил',
        },
      },
      {
        id: 'packing-3d-planner',
        path: '/calculators/packing-3d-planner',
        title: {
          en: '3D Trunk & Suitcase Planner',
          he: 'מתכנן אריזה 3D (מזוודה/מכולה)',
          es: 'Planificador de Carga 3D',
          fr: 'Planificateur de Colisage 3D',
          ar: 'مخطط التعبئة ثلاثي الأبعاد',
          ru: '3D-планировщик упаковки',
        },
        metricBadge: {
          en: 'First-Fit Decreasing 3D',
          he: 'נפח ומשקל 3D',
          es: 'Volumen 3D + Peso',
          fr: 'Volume 3D interactif',
          ar: 'ترتيب ثلاثي الأبعاد',
          ru: '3D-сцена + объем',
        },
      },
      {
        id: 'print-label-layout',
        path: '/calculators/print-label-layout',
        title: {
          en: 'Print Sheet & Label Layout',
          he: 'מחולל פריסת מדבקות להדפסה A4',
          es: 'Generador de Hojas de Etiquetas',
          fr: 'Mise en Page d’Étiquettes A4',
          ar: 'منشئ صفحات الملصقات للطباعة',
          ru: 'Макет этикеток для печати A4',
        },
        metricBadge: {
          en: 'A4 / Letter Print PDF',
          he: 'A4 / הדפסה נקייה',
          es: 'Impresión A4 / Letter',
          fr: 'Impression A4 / US',
          ar: 'طباعة A4 / Letter',
          ru: 'Печать A4 / Letter',
        },
      },
    ],
  },
  {
    id: 'text',
    iconName: 'file-search',
    accentClass: 'bg-teal-500/10 border-teal-500/20',
    badgeTextClass: 'text-teal-700 dark:text-teal-300',
    borderHoverClass: 'hover:border-teal-500/60',
    title: {
      en: 'Fuzzy Search & Text Intelligence',
      he: 'ניקוי רשימות, השוואת טקסט וסיכום',
      es: 'Limpieza de Listas, Diff y Resumen',
      fr: 'Déduplication, Diff & Résumé',
      ar: 'تنظيف القوائم ومقارنة النصوص والتلخيص',
      ru: 'Очистка списков, Diff и суммаризация',
    },
    subtitle: {
      en: 'Levenshtein CSV deduplication, Myers word-level diff & multilingual TextRank extraction.',
      he: 'איחוד כפילויות לפי לוינשטיין, השוואת מסמכים מדויקת ומנוע סיכום TextRank במכשיר.',
      es: 'Limpieza CSV con distancia Levenshtein, comparación Diff y extracción TextRank.',
      fr: 'Déduplication CSV (Levenshtein), comparateur Diff et résumé extractif TextRank.',
      ar: 'اكتشاف التكرار بمسافة ليفنشتاين، مقارنة النصوص وتلخيص المقالات محلياً.',
      ru: 'Поиск дубликатов Левенштейна, построчный Diff и алгоритмический суммаризатор.',
    },
    tools: [
      {
        id: 'list-deduplicator',
        path: '/calculators/list-deduplicator',
        title: {
          en: 'CSV & List Deduplicator',
          he: 'ניקוי ואיחוד רשימות (לוינשטיין)',
          es: 'Limpiador de Duplicados CSV',
          fr: 'Déduplicateur de Listes CSV',
          ar: 'تنظيف ودمج القوائم المكررة',
          ru: 'Поиск дубликатов в списках/CSV',
        },
        metricBadge: {
          en: 'Levenshtein + XLSX',
          he: 'לוינשטיין + Excel',
          es: 'Levenshtein + Excel',
          fr: 'Levenshtein + Excel',
          ar: 'ليفنشتاين + Excel',
          ru: 'Левенштейн + Excel',
        },
      },
      {
        id: 'text-diff-tool',
        path: '/calculators/text-diff-tool',
        title: {
          en: 'Private Text & Code Diff',
          he: 'כלי השוואת טקסט וקוד (Diff)',
          es: 'Comparador Diff Privado',
          fr: 'Comparateur de Texte & Code',
          ar: 'أداة مقارنة النصوص والكود',
          ru: 'Сравнение текста и кода (Diff)',
        },
        metricBadge: {
          en: 'Side-by-Side / Unified',
          he: 'השוואת מילים ושורות',
          es: 'Línea y Palabra',
          fr: 'Ligne & Mot',
          ar: 'مقارنة بالكلمة والسطر',
          ru: 'Построчно и по словам',
        },
      },
      {
        id: 'textrank-summarizer',
        path: '/calculators/textrank-summarizer',
        title: {
          en: 'TextRank & TF-IDF Summarizer',
          he: 'מנוע סיכום מאמרים (TextRank)',
          es: 'Resumidor TextRank y TF-IDF',
          fr: 'Synthèse TextRank & TF-IDF',
          ar: 'محرك تلخيص المقالات (TextRank)',
          ru: 'Суммаризатор TextRank и TF-IDF',
        },
        metricBadge: {
          en: '6-Lang Stopwords',
          he: 'סיכום מתמטי מקומי',
          es: 'Extractivo Multilingüe',
          fr: 'Extractif 6 Langues',
          ar: 'تلخيص رياضي محلي',
          ru: '6 языков + TF-IDF',
        },
      },
    ],
  },
  {
    id: 'graphs',
    iconName: 'route',
    accentClass: 'bg-indigo-500/10 border-indigo-500/20',
    badgeTextClass: 'text-indigo-700 dark:text-indigo-300',
    borderHoverClass: 'hover:border-indigo-500/60',
    title: {
      en: 'Graph Theory & Route Planning',
      he: 'גרפים, מסלולים ותלויות פרויקטים',
      es: 'Grafos, Rutas y Dependencias',
      fr: 'Graphes, Tournées & Dépendances',
      ar: 'الرسوم البيانية والمسارات والاعتماديات',
      ru: 'Графы, маршруты и зависимости',
    },
    subtitle: {
      en: 'Multi-stop 2-opt TSP route optimization & CPM critical-path topological project scheduling.',
      he: 'סדר נסיעה אופטימלי מרובה עצירות ומנהל תלויות פרויקטים ולימודים עם זיהוי נתיב קריטי.',
      es: 'Rutas óptimas TSP con 2-Opt y planificación CPM de dependencias y cuellos de botella.',
      fr: 'Tournées TSP 2-Opt et ordonnancement topologique avec détection du chemin critique.',
      ar: 'تحسين المسارات متعددة التوقفات وإدارة تبعيات المشاريع واكتشاف المسار الحرج.',
      ru: 'Оптимизация маршрутов 2-Opt (TSP) и критический путь (CPM) в графе задач.',
    },
    tools: [
      {
        id: 'multi-stop-route-planner',
        path: '/calculators/multi-stop-route-planner',
        title: {
          en: 'Multi-Stop Route Planner (TSP)',
          he: 'מתכנן מסלול מרובה עצירות',
          es: 'Planificador de Rutas Multi-Parada',
          fr: 'Planificateur de Tournée (TSP)',
          ar: 'مخطط المسارات متعدد التوقفات',
          ru: 'Оптимизатор маршрута по точкам',
        },
        metricBadge: {
          en: 'Nearest + 2-Opt',
          he: 'קירוב 2-Opt + קואורדינטות',
          es: 'Heurística 2-Opt',
          fr: 'Optimisation 2-Opt',
          ar: 'تحسين 2-Opt',
          ru: '2-Opt оптимизация',
        },
      },
      {
        id: 'dependency-topo-planner',
        path: '/calculators/dependency-topo-planner',
        title: {
          en: 'Project Dependency Planner',
          he: 'מנהל תלויות ונתיב קריטי (DAG)',
          es: 'Gestor de Dependencias (DAG)',
          fr: 'Ordonnanceur Topologique (CPM)',
          ar: 'مخطط تبعيات المشاريع والمسار الحرج',
          ru: 'Планировщик зависимостей задач',
        },
        metricBadge: {
          en: 'Kahn + Critical Path',
          he: 'מיון טופולוגי + CPM',
          es: 'Orden Topológico + CPM',
          fr: 'Tri Topologique + CPM',
          ar: 'الترتيب الطوبولوجي',
          ru: 'Топ. сортировка + CPM',
        },
      },
    ],
  },
  {
    id: 'media',
    iconName: 'audio-waveform',
    accentClass: 'bg-purple-500/10 border-purple-500/20',
    badgeTextClass: 'text-purple-700 dark:text-purple-300',
    borderHoverClass: 'hover:border-purple-500/60',
    title: {
      en: 'Image, Color & Audio Signal Processing',
      he: 'עיבוד תמונה וצליל בזמן אמת בדפדפן',
      es: 'Imagen, Paletas y Señal de Audio FFT',
      fr: 'Image, Couleurs K-Means & Audio FFT',
      ar: 'معالجة الصور والألوان والصوتيات (FFT)',
      ru: 'Изображения, палитра и звук (БПФ)',
    },
    subtitle: {
      en: 'K-Means dominant color extraction, private Canvas image optimizer & live microphone FFT tuner.',
      he: 'חילוץ פלטת צבעים מתמונה, כיווץ ושינוי גודל ללא העלאה לענן וטיונר תדרים בזמן אמת.',
      es: 'Paleta K-Means, compresión WebP/JPEG privada en Canvas y afinador cromático FFT.',
      fr: 'Palette K-Means, compression Canvas sans cloud et accordeur chromatique FFT.',
      ar: 'استخراج الألوان بـ K-Means، ضغط الصور محلياً وموالف الترددات الصوتي الحي.',
      ru: 'Палитра K-Means, локальное сжатие в Canvas и хроматический тюнер по микрофону.',
    },
    tools: [
      {
        id: 'image-palette-extractor',
        path: '/calculators/image-palette-extractor',
        title: {
          en: 'Image Color Palette (K-Means)',
          he: 'מחולל פלטת צבעים מתמונה',
          es: 'Extractor de Paleta K-Means',
          fr: 'Palette de Couleurs (K-Means)',
          ar: 'مستخرج لوحة ألوان الصور',
          ru: 'Палитра цветов из фото (K-Means)',
        },
        metricBadge: {
          en: 'HEX / RGB / CSS Vars',
          he: 'קודי HEX / RGB / CSS',
          es: 'HEX / RGB / CSS',
          fr: 'HEX / RGB / CSS',
          ar: 'HEX / RGB / CSS',
          ru: 'HEX / RGB / CSS',
        },
      },
      {
        id: 'image-compressor-resizer',
        path: '/calculators/image-compressor-resizer',
        title: {
          en: 'Private Image Compressor',
          he: 'כיווץ ושינוי גודל תמונות',
          es: 'Compresor Privado de Imágenes',
          fr: 'Compresseur d’Images Privé',
          ar: 'ضاغط ومغير أبعاد الصور محلياً',
          ru: 'Локальное сжатие изображений',
        },
        metricBadge: {
          en: 'WebP / JPEG / PNG',
          he: 'דחיסת Canvas מקומית',
          es: 'WebP / JPEG / PNG',
          fr: 'WebP / JPEG / PNG',
          ar: 'WebP / JPEG / PNG',
          ru: 'WebP / JPEG / PNG',
        },
      },
      {
        id: 'fft-instrument-tuner',
        path: '/calculators/fft-instrument-tuner',
        title: {
          en: 'FFT Instrument & Pitch Tuner',
          he: 'טיונר ומנתח תדרים (FFT)',
          es: 'Afinador Cromático FFT',
          fr: 'Accordeur & Analyseur FFT',
          ar: 'موالف الآلات ومحلل الترددات FFT',
          ru: 'БПФ-тюнер и анализатор частоты',
        },
        metricBadge: {
          en: 'Web Audio Hz / Cents',
          he: 'זיהוי תווים + סנטים',
          es: 'Hz / Cents en vivo',
          fr: 'Hz / Cents temps réel',
          ar: 'تردد حي بالهرتز',
          ru: 'Живой БПФ (Гц/центы)',
        },
      },
    ],
  },
  {
    id: 'constraints',
    iconName: 'calendar-check',
    accentClass: 'bg-amber-500/10 border-amber-500/20',
    badgeTextClass: 'text-amber-700 dark:text-amber-300',
    borderHoverClass: 'hover:border-amber-500/60',
    title: {
      en: 'Constraint Solving & Scheduling',
      he: 'שיבוץ הוגן, אילוצים ודפי חידות',
      es: 'Turnos, Restricciones y Pasatiempos',
      fr: 'Plannings sous Contraintes & Jeux',
      ar: 'جدولة المناوبات والألغاز المنطقية',
      ru: 'Расписания с ограничениями и задачи',
    },
    subtitle: {
      en: 'Fair backtracking shift roster builder & unique-solution Sudoku / Word Search worksheet generator.',
      he: 'סידור עבודה הוגן עם תורנויות ואילוצי חופש ומחולל דפי סודוקו ותפזורת מוכנים להדפסה.',
      es: 'Turnos equitativos por backtracking y hojas de Sudoku y sopas de letras con solución única.',
      fr: 'Plannings équitables par backtracking et fiches Sudoku / Mots mêlés prêtes à imprimer.',
      ar: 'توزيع المناوبات العادل بالرجوع للخلف ومنشئ أوراق سودوكو وبحث كلمات للطباعة.',
      ru: 'Справедливый график смен (backtracking) и печатные листы судоку/филвордов.',
    },
    tools: [
      {
        id: 'shift-roster-scheduler',
        path: '/calculators/shift-roster-scheduler',
        title: {
          en: 'Fair Shift Roster Scheduler',
          he: 'משבץ משמרות ואילוצים הוגן',
          es: 'Planificador Justo de Turnos',
          fr: 'Générateur de Planning Équitable',
          ar: 'مجدول المناوبات والعدالة',
          ru: 'Справедливый график смен',
        },
        metricBadge: {
          en: 'CSP Backtracking + XLSX',
          he: 'אלגוריתם אילוצים + Excel',
          es: 'Backtracking + Excel',
          fr: 'Backtracking + Excel',
          ar: 'خوارزمية القيود + Excel',
          ru: 'Backtracking + Excel',
        },
      },
      {
        id: 'puzzle-worksheet-generator',
        path: '/calculators/puzzle-worksheet-generator',
        title: {
          en: 'Sudoku & Word Search Studio',
          he: 'מחולל חידות ודפי תפזורת להדפסה',
          es: 'Generador de Sudoku y Sopas',
          fr: 'Studio Sudoku & Mots Mêlés',
          ar: 'منشئ أوراق سودوكو والكلمات المتقاطعة',
          ru: 'Генератор судоку и филвордов',
        },
        metricBadge: {
          en: 'Unique Solution + A4 Print',
          he: 'פתרון יחיד + הדפסת תשובות',
          es: 'Solución Única + A4',
          fr: 'Solution Unique + A4',
          ar: 'حل فريد + طباعة A4',
          ru: 'Уникальное решение + A4',
        },
      },
    ],
  },
];
