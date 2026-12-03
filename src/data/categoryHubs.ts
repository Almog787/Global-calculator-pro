export interface CategoryHubInfo {
  title: Record<string, string>;
  subtitle: Record<string, string>;
  introText: Record<string, string>;
  keyBenefits: Record<string, string[]>;
  recommendedWorkflow: Record<string, string>;
  expertQuote: Record<string, string>;
}

export const categoryHubsData: Record<string, CategoryHubInfo> = {
  finance: {
    title: {
      he: "מחשבונים פיננסיים, השקעות וחיסכון",
      en: "Financial, Investment & Wealth Calculators",
      es: "Calculadoras Financieras, Inversiones y Ahorro",
      fr: "Calculatrices Financières, Investissements et Épargne",
      ar: "حاسبات مالية، استثمار وادخار",
      ru: "Финансовые, инвестиционные и сберегательные калькуляторы",
    },
    subtitle: {
      he: "כלים מתקדמים לתכנון פרישה, ניתוח ריבית דריבית, החזרי הלוואות ומינוף פיננסי בדיוק אקטוארי.",
      en: "Precision tools for retirement planning, compound interest projection, loan amortization, and capital growth.",
      es: "Herramientas de alta precisión para planificación de jubilación, interés compuesto y amortización.",
      fr: "Outils précis pour préparer sa retraite, calculer les intérêts composés et amortir ses emprunts.",
      ar: "أدوات دقيقة للتخطيط المالي، حساب الفائدة المركبة، وجداول سداد القروض.",
      ru: "Точные инструменты для планирования пенсии, сложных процентов, графика погашения кредитов и роста капитала.",
    },
    introText: {
      he: "תכנון פיננסי מושכל מבוסס על מתמטיקה מדויקת ולא על תחושות בטן. מחשבוני הכספים וההשקעות של GlobalCalc Pro פותחו על פי לוחות סילוקין סטנדרטיים ונוסחאות ריבית דריבית מתקדמות, תוך שימוש במנוע חישוב עשרוני בעל דיוק גבוה (Arbitrary Precision) למניעת שגיאות עיגול. בין אם אתם מתכננים הפקדות חודשיות לקרן השתלמות או קופת גמל להשקעה, בוחנים כדאיות פירעון מוקדם של הלוואה, או מעריכים את שווי התיק בעוד 20 שנה – חישוב מדויק של עמלות, ריביות ואינפלציה מאפשר לקבל החלטות מושכלות שחוסכות עשרות אלפי שקלים וממקסמות את התשואה המצטברת לאורך זמן.",
      en: "Smart financial management starts with rigorous quantitative analysis. GlobalCalc Pro financial calculators are built using actuarial amortization algorithms and compound capitalization models with high-precision decimal math. Whether you are projecting long-term index fund returns, calculating loan payoffs, or planning for financial independence, accurate modeling helps you optimize cash flow and compound lifetime wealth.",
      es: "La toma de decisiones financieras inteligentes requiere rigor matemático. Nuestras herramientas calculan el interés compuesto, la amortización de deudas y la rentabilidad de inversiones con máxima precisión decimal.",
      fr: "Une gestion financière optimale repose sur des calculs rigoureux. Nos simulateurs utilisent des formules actuarielles reconnues pour projeter vos rendements et amortir vos crédits sans approximations.",
      ar: "الإدارة المالية السليمة تعتمد على الدقة الحسابية العالية. تقدم حاسباتنا المالية نماذج دقيقة لحساب الفائدة المركبة، وجداول سداد القروض، وتخطيط الثروة على المدى الطويل.",
      ru: "Грамотное управление финансами начинается с точных математических расчетов. Финансовые калькуляторы GlobalCalc Pro используют актуарные алгоритмы амортизации и модели сложных процентов на базе десятичной арифметики высокой точности, помогая оптимизировать бюджет и приумножать капитал.",
    },
    keyBenefits: {
      he: [
        "דיוק עשרוני מלא ללא סטיות נקודה צפה (Decimal.js)",
        "השוואת תרחישי תשואה ופירעון מוקדם בזמן אמת",
        "ייצוא דוחות ולוחות סילוקין מפורטים לקובץ Excel",
        "תאימות מלאה למודלים בנקאיים וקרנות פנסיה"
      ],
      en: [
        "Full Decimal.js precision preventing floating-point rounding errors",
        "Instant real-time scenario comparison with live charts",
        "One-click Excel export for financial and amortization reports",
        "Standard banking and institutional mathematical compliance"
      ],
      ru: [
        "Высокая десятичная точность без ошибок округления (Decimal.js)",
        "Мгновенное сравнение сценариев с интерактивными графиками",
        "Экспорт финансовых отчетов и графиков платежей в Excel",
        "Соответствие стандартным банковским формулам расчета"
      ]
    },
    recommendedWorkflow: {
      he: "מומלץ להתחיל בבדיקת מחשבון ריבית דריבית להגדרת יעד חיסכון, לשלב עם מחשבון אינפלציה לבדיקת כוח הקנייה הריאלי, ולהשתמש במחשבון החזר חובות לחיסול מהיר של התחייבויות יקרות.",
      en: "Recommended workflow: Start with Compound Interest to define savings goals, factor in purchasing power with the Inflation Calculator, and clear high-interest liabilities using Debt Snowball.",
      ru: "Рекомендуемый порядок: начните с калькулятора сложных процентов для постановки цели, учтите инфляцию и ускорьте закрытие дорогих долгов."
    },
    expertQuote: {
      he: "״ריבית דריבית היא הפלא השמיני בתבל. מי שמבין אותה – מרוויח אותה; מי שלא – משלם אותה.״ — אלברט איינשטיין",
      en: "\"Compound interest is the eighth wonder of the world. He who understands it, earns it; he who doesn't, pays it.\" — Albert Einstein",
      ru: "«Сложный процент — восьмое чудо света. Кто понимает его — зарабатывает; кто не понимает — платит.» — Альберт Эйнштейн"
    }
  },
  'real-estate': {
    title: {
      he: "מחשבוני נדל״ן, משכנתאות ומס רכישה",
      en: "Real Estate, Mortgage & Property Investment Calculators",
      es: "Calculadoras de Bienes Raíces e Hipotecas",
      fr: "Calculatrices Immobilières, Prêts et Fiscalité",
      ar: "حاسبات العقارات، الرهن العقاري والضرائب",
      ru: "Калькуляторы недвижимости, ипотеки и налогов",
    },
    subtitle: {
      he: "בדיקת החזר חודשי, מדרגות מס רכישה עדכניות, תשואת Cap Rate והשוואת קנייה מול שכירות.",
      en: "Calculate monthly payments, current purchase tax brackets, Cap Rate rental yields, and buy-vs-rent breakevens.",
      es: "Simulación de hipotecas, impuestos de transmisiones patrimoniales y rentabilidad inmobiliaria.",
      fr: "Simulateurs de crédit immobilier, frais de notaire et rentabilité locative.",
      ar: "حساب أقساط الرهن العقاري، شرائح الضرائب العقارية، ومقارنة الشراء مقابل الإيجار.",
      ru: "Расчет ежемесячного платежа по ипотеке, налога на покупку, доходности аренды (Cap Rate) и сравнение покупки с арендой.",
    },
    introText: {
      he: "רכישת דירה היא בדרך כלל העסקה הכלכלית המשמעותית ביותר בחייו של אדם או משפחה. כדי להימנע מטעויות קריטיות בעלות של מאות אלפי שקלים, פיתחנו מרכז מחשבוני נדל״ן מקיף הכולל את נוסחת שפיצר למשכנתאות, סימולטור מדרגות מס רכישה מעודכן (כולל הבחנה בין דירה יחידה לדירה נוספת), מחשבון תשואת שכירות (Cap Rate) ומחשבון שכירות מול קנייה. שימוש בכלים אלו מעניק תמונה מלאה על יכולת ההחזר החודשית, עלויות נלוות (עו״ד, תיווך, מסים ושיפוץ) ושווי הנכס לאורך 10 עד 30 שנה.",
      en: "Real estate transactions represent the largest financial commitment most individuals ever make. GlobalCalc Pro provides end-to-end property analysis: standard mortgage amortization, latest regulatory purchase tax tiers, capitalization rate (Cap Rate) analytics, and multi-decade rent vs. buy financial models. Calculating total interest, transaction expenses, and capital appreciation ensures you invest with confidence.",
      es: "La compra de vivienda requiere un análisis exhaustivo. Nuestras herramientas calculan cuotas hipotecarias, impuestos vigentes y la rentabilidad neta de tus inversiones.",
      fr: "L'investissement immobilier demande une précision sans faille. Calculez vos mensualités, frais d'acquisition et rentabilités locatives en toute simplicité.",
      ar: "شراء العقارات يتطلب تخطيطاً دقيقاً. تتيح حاسباتنا العقارية تقدير الأقساط الشهرية، الضرائب، والعائد الاستثماري لمساعدتك في اتخاذ القرار الأمثل.",
      ru: "Покупка недвижимости — одно из важнейших финансовых решений. Калькуляторы GlobalCalc Pro охватывают аннуитетный график ипотеки, налоги на сделку, чистую арендную доходность и долгосрочное сравнение покупки и аренды.",
    },
    keyBenefits: {
      he: [
        "מדרגות מס רכישה מעודכנות לפי הנחיות רשות המסים",
        "סימולציית לוח שפיצר מלאה עד 30 שנה עם גרף פריסה",
        "בדיקת יכולת החזר והגבלות בנק ישראל (עד 50% יחס החזר)",
        "השוואת תשואת נדל״ן מול השקעה במדדי שוק ההון"
      ],
      en: [
        "Updated regulatory property tax brackets and deductions",
        "Full 30-year Spitzer amortization schedule with visual breakdown",
        "Debt-to-income and loan-to-value (LTV) affordability compliance",
        "Direct real estate ROI vs. stock index fund compounding comparisons"
      ],
      ru: [
        "Актуальные налоговые ставки и расчет сопутствующих расходов на сделку",
        "Полный график ипотечных платежей на срок до 30 лет",
        "Оценка доступности ипотеки и долговой нагрузки (DTI)",
        "Сравнение доходности недвижимости с фондовым рынком"
      ]
    },
    recommendedWorkflow: {
      he: "בדקו תחילה את 'מחשבון יכולת החזר משכנתא' לקביעת תקציב היעד, המשיכו ל'מחשבון מס רכישה' לחישוב עלויות העסקה, והשוו ב'מחשבון שכירות מול קנייה'.",
      en: "Recommended workflow: Check Mortgage Affordability to establish your budget ceiling, compute closing taxes with the Purchase Tax Calculator, and compare long-term wealth in Rent vs. Buy.",
      ru: "Рекомендуемый порядок: оцените доступный бюджет в калькуляторе ипотеки, рассчитайте налоги и сравните покупку с арендой."
    },
    expertQuote: {
      he: "״ההבדל בין משכנתא טובה למשכנתא לא מתאימה יכול להסתכם במאות אלפי שקלים של ריביות מיותרות.״",
      en: "\"The difference between an optimized mortgage structure and a generic loan can easily exceed tens of thousands in avoided interest.\"",
      ru: "«Разница между продуманной структурой ипотеки и стандартным предложением может составлять десятки тысяч в переплате по процентам.»"
    }
  },
  health: {
    title: {
      he: "מחשבוני בריאות, הריון ופיזיולוגיה",
      en: "Health, Pregnancy & Physiological Calculators",
      es: "Calculadoras de Salud, Embarazo y Bienestar",
      fr: "Calculatrices de Santé, Grossesse et Métabolisme",
      ar: "حاسبات الصحة، الحمل والأيض",
      ru: "Калькуляторы здоровья, беременности и метаболизма",
    },
    subtitle: {
      he: "מעקב שבועות הריון, מדדי BMI לפי ארגון הבריאות העולמי, שריפת קלוריות BMR/TDEE וצריכת מים יומית.",
      en: "Clinical pregnancy tracking, WHO BMI classifications, Mifflin-St Jeor metabolic expenditure, and optimal hydration.",
      es: "Seguimiento de embarazo, índice de masa corporal según la OMS, gasto calórico TMB y consumo de agua.",
      fr: "Suivi de grossesse, classification IMC OMS, calcul du métabolisme de base et hydratation quotidienne.",
      ar: "متابعة أسابيع الحمل، مؤشر كتلة الجسم، السعرات الحرارية اليومية واستهلاك الماء المثالي.",
      ru: "Календарь беременности по неделям, ИМТ по нормам ВОЗ, расчет калорий BMR/TDEE и дневная норма воды.",
    },
    introText: {
      he: "שמירה על אורח חיים בריא ומעקב קליני מבוססים על מדדים פיזיולוגיים מוכחים. מחשבוני הבריאות באתר מבוססים על פרוטוקולים בינלאומיים של ארגון הבריאות העולמי (WHO), איגוד הגינקולוגים האמריקאי (ACOG) ומשוואות חילוף חומרים מתקדמות דוגמת Mifflin-St Jeor. בין אם את עוקבת אחר התפתחות העובר ותאריך הלידה המשוער, מנטר את מדד מסת הגוף (BMI) ויעד המשקל התקין, או מחשב את הוצאת האנרגיה היומית (TDEE) לתפריט חיטוב או מסה – הכלים מספקים תובנות מדעיות ברורות ומובנות.",
      en: "Evidence-based wellness requires scientifically grounded physiological calculations. GlobalCalc Pro health tools implement clinical standards from the World Health Organization (WHO), American College of Obstetricians and Gynecologists (ACOG), and Mifflin-St Jeor metabolic equations. From gestational milestone tracking and target hydration to body composition indices, calculate your health metrics with clinical accuracy.",
      es: "El bienestar óptimo se basa en datos científicos contrastados. Nuestras calculadoras de salud implementan protocolos oficiales de la OMS y fórmulas metabólicas estándar.",
      fr: "La santé au quotidien s'appuie sur des indicateurs scientifiques fiables. Découvrez nos simulateurs validés selon les critères médicaux internationaux.",
      ar: "الحفاظ على الصحة السليمة يبدأ من القياسات الدقيقة. تعتمد حاسباتنا الصحية على معايير منظمة الصحة العالمية والبروتوكولات الطبية المعتمدة.",
      ru: "Забота о здоровье опирается на научно обоснованные физиологические показатели. Калькуляторы здоровья GlobalCalc Pro используют стандарты ВОЗ, акушерские протоколы и формулу Миффлина — Сан-Жеора для точного расчета метаболизма, ИМТ, гидратации и срока беременности.",
    },
    keyBenefits: {
      he: [
        "סיווג BMI רשמי לפי טבלאות ארגון הבריאות העולמי (WHO)",
        "חישוב שבועות הריון ותאריך לידה לפי כלל נייגלה (Naegele's Rule)",
        "הערכת צריכת קלוריות יומית (TDEE) לפי רמת פעילות גופנית",
        "מחשבון צריכת מים מותאם משקל ומאמץ גופני"
      ],
      en: [
        "Official WHO Body Mass Index risk strata and target healthy weights",
        "Clinical gestational age and EDD calculation via Naegele's rule",
        "Mifflin-St Jeor Basal Metabolic Rate (BMR) and TDEE estimation",
        "Personalized daily hydration volume based on body mass and activity"
      ],
      ru: [
        "Классификация ИМТ по официальным таблицам ВОЗ и идеальный вес",
        "Расчет срока беременности и ПДР по правилу Негеле",
        "Расчет базового метаболизма (BMR) и суточного расхода калорий (TDEE)",
        "Персональная норма потребления воды с учетом веса и активности"
      ]
    },
    recommendedWorkflow: {
      he: "מומלץ לבדוק את מחשבון ה-BMI לקבלת תמונת מצב ראשונית, לעבור למחשבון BMR לקביעת תפריט קלורי יומי, ולהשתמש במחשבון צריכת מים לשמירה על הידרציה מיטבית.",
      en: "Recommended workflow: Check BMI for overall body mass classification, calculate daily caloric balance with BMR/TDEE, and ensure optimal hydration with the Water Intake Calculator.",
      ru: "Рекомендуемый порядок: проверьте ИМТ для оценки базовых показателей, рассчитайте суточную норму калорий (BMR/TDEE) и определите оптимальный водный баланс."
    },
    expertQuote: {
      he: "״גוף האדם הוא המכונה המתוחכמת ביותר בעולם – ניהול מושכל של תזונה, שינה ומים הוא המפתח לאריכות ימים.״",
      en: "\"Tracking baseline metabolic and physiological indicators is the foundational step toward sustainable health and longevity.\"",
      ru: "«Отслеживание базовых метаболических показателей — первый шаг к устойчивому здоровью и долголетию.»"
    }
  },
  math: {
    title: {
      he: "מחשבוני מתמטיקה, אחוזים, גרפים והמרות",
      en: "Mathematics, Percentages, Algorithms & Unit Conversion",
      es: "Calculadoras Matemáticas, Porcentajes, Algoritmos y Conversión",
      fr: "Calculatrices Mathématiques, Algorithmes et Conversions",
      ar: "حاسبات الرياضيات، الخوارزميات، النسب المئوية والتحويلات",
      ru: "Калькуляторы математики, алгоритмов, процентов и конвертации",
    },
    subtitle: {
      he: "חישוב הנחות ואחוזים, המרת יחידות, משוואות, אלגברה לינארית ודפי סודוקו להדפסה.",
      en: "Instant percentages, metric/imperial conversions, matrix algebra, statistics, and CSP puzzle generators.",
      es: "Cálculos instantáneos de porcentajes, conversiones métricas, álgebra lineal, estadística y generadores de puzles.",
      fr: "Pourcentages, conversion d'unités, matrices, équations, statistiques et générateurs de grilles Sudoku.",
      ar: "حساب النسب المئوية، تحويل الوحدات، المصفوفات، الإحصاء ومولدات ألغاز السودوكو.",
      ru: "Расчет процентов, конвертер величин, матрицы, статистика и генератор головоломок Судоку.",
    },
    introText: {
      he: "מתמטיקה יומיומית ומחקר מדעי מבוססים על דיוק חסר פשרות – החל מחישוב הנחות ומס, דרך המרת יחידות הנדסיות, משוואות ריבועיות, מטריצות ורגרסיה לינארית, ועד מחוללי סודוקו ותפזורות מילים המופעלים בדפדפן. בעזרת מנוע Decimal.js ואלגוריתמי Backtracking מקומיים תקבלו תוצאות מיידיות בפרטיות מלאה.",
      en: "Mathematical precision powers commerce, engineering, and education. GlobalCalc Pro combines Decimal.js percentage and unit tools with quadratic solvers, linear algebra matrices, Z-score statistics, and deterministic Backtracking puzzle worksheet generators running 100% client-side.",
      es: "Herramientas matemáticas rápidas y exactas para calcular porcentajes, convertir unidades, resolver matrices, estadística y generar tableros de Sudoku con solución única.",
      fr: "Des outils mathématiques précis pour remises, conversions d'unités, algèbre matricielle, statistiques Z-score et génération de grilles Sudoku imprimables.",
      ar: "حلول رياضية فورية ودقيقة لحساب النسب المئوية، تحويل الوحدات، حل المعادلات والمصفوفات، ومولدات ألغاز السودوكو والبحث عن الكلمات.",
      ru: "Математическая точность важна в торговле, науке и учебе. Инструменты GlobalCalc Pro объединяют движок Decimal.js для процентов и конвертации, решение уравнений, матрицы, статистику и генератор головоломок для печати.",
    },
    keyBenefits: {
      he: [
        "מחשבון אחוזים רב-מצבי והמרת יחידות מדויקת",
        "פתרון משוואות ריבועיות, מטריצות ורגרסיה לינארית",
        "מחולל סודוקו (9×9) ותפזורות מילים להדפסה ב-PDF",
        "העתקה ושיתוף קישורים ישירים בלחיצת כפתור"
      ],
      en: [
        "Multi-modal percentages and exact metric/imperial conversions",
        "Quadratic, matrix algebra, Z-score, and regression solvers",
        "Unique-solution 9×9 Sudoku & multilingual word search worksheets",
        "Clean URL sharing and instant one-click export"
      ],
      ru: [
        "Многофункциональный калькулятор процентов и конвертер величин",
        "Решение квадратных уравнений, матриц и линейной регрессии",
        "Генератор Судоку (9×9) и мультиязычных филвордов для печати PDF",
        "Удобное сохранение параметров в URL и экспорт результатов"
      ]
    },
    recommendedWorkflow: {
      he: "השתמשו במחשבון האחוזים לחישובים מסחריים, בממירי היחידות להנדסה ומדע, ובמחולל החידות ליצירת דפי עבודה מודפסים לתלמידים.",
      en: "Use Percentage Finder for retail margins, Scientific Units for engineering precision, and the Puzzle Worksheet Generator for printable classroom sheets.",
      ru: "Используйте калькулятор процентов для расчетов, научный конвертер для физики и генератор головоломок для печати рабочих листов."
    },
    expertQuote: {
      he: "״מתמטיקה היא השפה שבה נכתב היקום.״ — גלילאו גליליי",
      en: "\"Mathematics is the language in which the universe is written.\" — Galileo Galilei",
      ru: "«Математика — это язык, на котором написана книга природы.» — Галилео Галилей"
    }
  },
  tech: {
    title: {
      he: "מחשבוני טכנולוגיה, אלגוריתמים והנדסה בדפדפן",
      en: "Technology, Algorithmic Solvers & Engineering Tools",
      es: "Calculadoras de Tecnología, Algoritmos e Ingeniería",
      fr: "Outils Technologiques, Algorithmes et Ingénierie",
      ar: "أدوات التكنولوجيا، الخوارزميات والهندسة في المتصفح",
      ru: "Технологические калькуляторы, алгоритмы и инженерные инструменты",
    },
    subtitle: {
      he: "אופטימיזציית חיתוך חומרים, אריזת תלת-ממד, מיון טופולוגי, מסלולי TSP, ניקוי CSV וכיווץ תמונות מקומי.",
      en: "2D/1D cutting optimization, 3D bin packing, Levenshtein CSV deduplication, LCS text diff, TextRank NLP, TSP routing, image optimization, and FFT audio analysis.",
      es: "Optimización de corte 2D, empaque 3D, limpieza de duplicados CSV, comparador Diff, rutas TSP, compresión de imágenes y análisis FFT.",
      fr: "Optimisation de découpe 2D, colisage 3D, déduplication CSV, comparateur Diff, résumé TextRank, tournées TSP, compression d'images et accordeur FFT.",
      ar: "تحسين قص المواد 2D، التعبئة ثلاثية الأبعاد، تنظيف القوائم، مقارنة النصوص، تخطيط المسارات، ضغط الصور وتحليل الترددات.",
      ru: "Оптимизация раскроя 2D, 3D-упаковка, поиск дубликатов CSV, сравнение кода Diff, маршрутизация TSP, сжатие фото и БПФ-тюнер.",
    },
    introText: {
      he: "מפתחים, מהנדסים, מעצבים ומנהלי תפעול זקוקים לכלים אלגוריתמיים מדויקים שפועלים מיידית בדפדפן בפרטיות מוחלטת ובמצב אופליין. חבילת הכלים הטכנולוגית של GlobalCalc Pro מאגדת חמישה מנועים קלאסיים: אופטימיזציית חיתוך ואריזה (Bin Packing), עיבוד טקסט וניקוי נתונים (Levenshtein, LCS Diff, TextRank), אלגוריתמי גרפים (TSP ומנהל תלויות טופולוגי), עיבוד מדיה ואודיו (K-Means, WebP/JPEG Canvas, FFT) ופתרון אילוצים — לצד ממירי בסיסים, פעולות Bitwise והנדסה מדעית.",
      en: "Engineers, developers, designers, and operations planners rely on fast, zero-server browser utilities that keep sensitive files on the device. GlobalCalc Pro unifies five classic client-side algorithm suites—2D Cutting Stock & 3D Bin Packing, Levenshtein CSV Deduplication & Text Diff/TextRank, TSP Routing & Topological Dependency Critical Path, Canvas Image Optimization & FFT Audio Pitch Analysis, and CSP Shift Scheduling—alongside binary logic and scientific unit conversions.",
      es: "Ingenieros y desarrolladores cuentan con suites algorítmicas 100% locales en el navegador: optimización de corte y carga 3D, limpieza de listas con Levenshtein, comparación Diff y TextRank, rutas TSP, orden topológico, compresión WebP y analizador FFT.",
      fr: "Développeurs et ingénieurs bénéficient d'outils algorithmiques exécutés localement sans transfert serveur : découpe de panneaux 2D, colisage 3D, déduplication Levenshtein, comparateur Diff, résumé TextRank, optimisation TSP et compression d'images.",
      ar: "يحصل المطورون والمهندسون على حزمة خوارزميات متكاملة تعمل محلياً داخل المتصفح بخصوصية تامة: قص الألواح والتعبئة ثلاثية الأبعاد، تنظيف قوائم CSV، مقارنة الأكواد، تلخيص المقالات، تخطيط المسارات، وضغط الصور.",
      ru: "Инженеры, разработчики и дизайнеры получают мощный набор клиентских алгоритмов без загрузки данных на сервер: раскрой материалов 1D/2D, 3D-упаковка, нечёткая очистка CSV по Левенштейну, сравнение Diff, суммаризация TextRank, маршрутизация TSP, критический путь (CPM), сжатие изображений и БПФ-анализ звука.",
    },
    keyBenefits: {
      he: [
        "אופטימיזציית חיתוך חומרים (2D/1D), אריזה תלת-ממדית ופריסת מדבקות",
        "ניקוי כפילויות CSV, השוואת טקסט/קוד (Diff) וסיכום מאמרים (TextRank)",
        "מתכנן מסלולים (TSP) וניהול תלויות ונתיב קריטי (Topological Sort)",
        "חילוץ פלטת צבעים (K-Means), כיווץ תמונות מקומי וטיונר תדרים FFT"
      ],
      en: [
        "2D guillotine sheet cutting, 3D container packing, and A4 label imposition",
        "Levenshtein CSV deduplication, LCS text diff, and 6-language TextRank NLP",
        "Nearest-Neighbor + 2-Opt route planning and Topological Critical Path graphs",
        "K-Means color extraction, Safari-safe Canvas compression, and Web Audio FFT tuner"
      ],
      ru: [
        "Карты раскроя 1D/2D, 3D-упаковка багажа и печатная раскладка A4",
        "Дедупликация CSV по Левенштейну, сравнение кода Diff и анализ TextRank",
        "Оптимизация маршрута 2-Opt (TSP) и критический путь зависимостей",
        "Палитра K-Means, безопасное сжатие WebP/JPEG и БПФ-анализатор звука"
      ]
    },
    recommendedWorkflow: {
      he: "בחרו את משפחת האלגוריתם הרלוונטית: חיתוך ואריזה לתפעול וייצור, כלי הטקסט וה-Diff לבדיקות מסמכים וקוד, וגרפים לחיזוי מסלולים וצווארי בקבוק בפרויקטים.",
      en: "Pair Material Cutting and 3D Packing for manufacturing logistics, run CSV Deduplicator and Text Diff offline for confidential files, or model bottlenecks via Dependency Topological Sort.",
      ru: "Комбинируйте раскрой листов и 3D-упаковку для логистики, проверяйте конфиденциальные файлы в Diff и очищайте базы в дедупликаторе без отправки в сеть."
    },
    expertQuote: {
      he: "״האלגוריתם הטוב ביותר הוא זה שרץ קרוב לדאטה — אצל המשתמש בדפדפן, בפרטיות מוחלטת ובמהירות אפסית.״",
      en: "\"Fast, deterministic algorithms running directly inside the user's browser deliver zero-latency privacy without cloud lock-in.\"",
      ru: "«Быстрые детерминированные алгоритмы в браузере обеспечивают мгновенный отклик и полную конфиденциальность данных.»"
    }
  },
  lifestyle: {
    title: {
      he: "מחשבוני לייפסטייל, משמרות, נסיעות ויצירה",
      en: "Lifestyle, Shift Scheduling, Travel & Everyday Utilities",
      es: "Calculadoras de Estilo de Vida, Turnos, Viajes y Uso Diario",
      fr: "Calculatrices Quotidiennes, Plannings, Voyages et Loisirs",
      ar: "حاسبات الحياة اليومية، المناوبات، الرحلات والطباعة",
      ru: "Повседневные калькуляторы для поездок, смен, печати и быта",
    },
    subtitle: {
      he: "סידור משמרות הוגן, תכנון מסלולים ואריזת מזוודה 3D, פריסת מדבקות, פיצול חשבונות, שעות שינה וגיל מדויק.",
      en: "Fair shift rosters, 3D suitcase packing, multi-stop road trips, printable labels, restaurant tips, sleep cycles, and chronological age.",
      es: "Cuadrantes de turnos justos, empaque 3D de maletas, rutas multi-parada, etiquetas A4, propinas, sueño y edad exacta.",
      fr: "Plannings d'équipes équilibrés, valise 3D, itinéraires multi-étapes, planches A4, additions, sommeil et calcul d'âge.",
      ar: "جداول المناوبات العادلة، تعبئة الحقائب ثلاثياً، تخطيط الرحلات، ملصقات الطباعة، الفواتير، النوم والعمر الدقيق.",
      ru: "Честный график смен, 3D-упаковка чемодана, маршруты с остановками, печать этикеток, чаевые, циклы сна и точный возраст.",
    },
    introText: {
      he: "משימות יום-יום, תכנון חופשות ועבודה בצוות הופכים לפשוטים ויעילים בעזרת כלי הלייפסטייל והתכנון החכם של GlobalCalc Pro. משיבוץ הוגן של משמרות לצוות, תכנון מסלול מרובה עצירות (TSP) ואריזה תלת-ממדית של מזוודה או תא מטען, ועד פריסת מדבקות A4, דפי סודוקו להדפסה, חישוב טיפ ופיצול הוצאות דלק, או תכנון שעות שינה לפי מחזורי REM.",
      en: "Daily logistics, travel planning, and team coordination become effortless with GlobalCalc Pro everyday tools. From fair CSP shift scheduling, multi-stop trip sequencing, 3D trunk/suitcase packing, and A4 sticker sheet printing to fair dining tip splits, shared fuel expenses, and 90-minute REM sleep timing.",
      es: "Organiza viajes, equipos y tareas diarias sin esfuerzo: planificación justa de turnos, maletas en 3D, optimización de paradas, etiquetas para imprimir, propinas y ciclos de sueño.",
      fr: "Simplifiez vos projets quotidiens : plannings d'équipe équitables, rangement 3D de valise, tournées multi-étapes, étiquettes A4, partage d'addition et cycles de sommeil.",
      ar: "اجعل المهام اليومية والرحلات وإدارة الفرق أسهل عبر أدوات متكاملة: جدولة المناوبات العادلة، ترتيب الحقائب ثلاثياً، تخطيط المسارات، طباعة الملصقات، وتقسيم الفواتير.",
      ru: "Ежедневные задачи, путешествия и координация команды решаются быстрее с инструментами GlobalCalc Pro: от честных графиков смен, 3D-упаковки багажа и маршрутов с остановками до раскладки наклеек А4, разделения счетов и планирования сна.",
    },
    keyBenefits: {
      he: [
        "מחולל סידור עבודה ותורנויות הוגן עם אילוצים וייצוא לאקסל",
        "אריזת מזוודה 3D, מסלול נסיעות מרובה עצירות והוצאות דלק",
        "פריסת מדבקות וכרטיסים להדפסה (A4/Letter) ומחולל סודוקו",
        "מחשבוני שינה (REM), טיפ במסעדה, בישול וגיל מדויק"
      ],
      en: [
        "Conflict-free Backtracking shift scheduler with Excel roster export",
        "3D suitcase/trunk packing, multi-stop TSP route optimizer, and fuel split",
        "Printable A4 sticker/label sheets and custom classroom puzzle worksheets",
        "90-minute REM sleep cycles, tip splitter, roasting timer, and exact age"
      ],
      ru: [
        "Генератор графика дежурств без накладок с экспортом в Excel",
        "3D-упаковка чемодана и оптимизация автомаршрута по точкам",
        "Печатные листы этикеток А4 и генератор головоломок Судоку",
        "Циклы сна REM, калькулятор чаевых, времени готовки и точного возраста"
      ]
    },
    recommendedWorkflow: {
      he: "תכננו את הרשימה והציוד במתכנן האריזה 3D, סדרו את היעדים במתכנן המסלולים ופצלו הוצאות דלק וארוחות בצורה הוגנת בסיום הדרך.",
      en: "Pack efficiently with the 3D Suitcase Planner, order your stops via the Multi-Stop Route Optimizer, and split trip fuel and meals cleanly.",
      ru: "Спланируйте багаж в 3D-упаковщике, постройте оптимальный маршрут по точкам и разделите расходы на топливо и кафе."
    },
    expertQuote: {
      he: "״סדר ותכנון מראש חוסכים זמן יקר, כסף וחיכוכים מיותרים בכל נסיעה ובכל צוות.״",
      en: "\"Smart planning saves valuable time, travel distance, and coordination friction across everyday life.\"",
      ru: "«Грамотное планирование экономит время, километры пути и бюджет в любой поездке и команде.»"
    }
  }
};
