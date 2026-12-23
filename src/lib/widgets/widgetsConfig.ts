import { buildFullCanonicalUrl, localizePath } from '../../utils/localePath';


export interface WidgetOption {
  id: string;
  slug: string;
  name: { en: string; he: string; es: string; fr: string; ar: string; ru: string };
  description: { en: string; he: string; es: string; fr: string; ar: string; ru: string };
  category: string;
  icon: string;
  defaultHeight: number;
}

export const AVAILABLE_WIDGETS: WidgetOption[] = [
  {
    id: 'mortgage',
    slug: 'mortgage-calculator',
    name: {
      en: 'Mortgage & Loan Calculator',
      he: 'מחשבון משכנתא והלוואות',
      es: 'Calculadora de Hipoteca y Préstamos',
      fr: 'Calculateur de Prêt Immobilier',
      ar: 'حاسبة الرهن العقاري والقروض'
    ,
      ru: 'Ипотечный калькулятор'
    },
    description: {
      en: 'Calculate monthly amortized mortgage payments, total interest, and scenario comparisons.',
      he: 'חישוב החזר חודשי, לוח סילוקין, ריבית מצטברת והשוואת מסלולים.',
      es: 'Calcula pagos mensuales de hipoteca, intereses totales y amortización.',
      fr: 'Calculez vos mensualités, le coût total du crédit et l\'amortissement.',
      ar: 'حساب الأقساط الشهرية للرهن العقاري، إجمالي الفוائد وجدول السداد.'
    ,
      ru: 'Расчет ежемесячных платежей по ипотеке, переплаты по процентам и сравнение графиков.'
    },
    category: 'Finance / Real Estate',
    icon: 'home',
    defaultHeight: 680
  },
  {
    id: 'compound',
    slug: 'compound-interest',
    name: {
      en: 'Compound Interest & Wealth Planner',
      he: 'מחשבון ריבית דריבית ותכנון הון',
      es: 'Calculadora de Interés Compuesto',
      fr: 'Calculateur d\'Intérêts Composés',
      ar: 'حاسبة الفائدة المركبة والادخار'
    ,
      ru: 'Калькулятор сложных процентов'
    },
    description: {
      en: 'Project future investment wealth, monthly DCA compounding, and reverse retirement targets.',
      he: 'חיזוי צמיחת תיק השקעות, ריבית דריבית חודשית וחישוב הפקדה ליעד הון.',
      es: 'Proyecta el crecimiento de tus ahorros e inversiones a largo plazo.',
      fr: 'Simulez l\'effet boule de neige des intérêts composés et votre épargne.',
      ar: 'توقع نمو استثماراتك وادخارك المالي المستقبلي بالفوائد المركبة.'
    ,
      ru: 'Расчет прироста инвестиционного капитала, ежемесячных довложений и финансовой цели.'
    },
    category: 'Finance / Investing',
    icon: 'trending_up',
    defaultHeight: 700
  },
  {
    id: 'salary',
    slug: 'salary-calculator',
    name: {
      en: 'Salary & Net Income Calculator',
      he: 'מחשבון שכר נטו וברוטו',
      es: 'Calculadora de Salario Neto y Bruto',
      fr: 'Calculateur Salaire Brut / Net',
      ar: 'حاسبة الراتب الصافي والإجمالي'
    ,
      ru: 'Калькулятор зарплаты Gross / Net'
    },
    description: {
      en: 'Estimate gross to net take-home pay with income tax, social security, and health deductions.',
      he: 'חישוב מדויק של שכר נטו משכר ברוטו, כולל מדרגות מס הכנסה וביטוח לאומי.',
      es: 'Calcula el sueldo neto mensual a partir del bruto con retenciones fiscales.',
      fr: 'Convertissez salaire brut en salaire net avec les cotisations sociales.',
      ar: 'حساب الراتب الصافي بعد خصم الضرائب والتأمينات الاجتماعية.'
    ,
      ru: 'Расчет чистого дохода из оклада с учетом подоходного налога и социальных взносов.'
    },
    category: 'Work / Taxes',
    icon: 'payments',
    defaultHeight: 650
  },
  {
    id: 'bmi',
    slug: 'bmi-calculator',
    name: {
      en: 'BMI Health & Weight Index',
      he: 'מחשבון BMI ומשקל בריא',
      es: 'Calculadora de IMC y Peso Saludable',
      fr: 'Calculateur d\'IMC (Masse Corporelle)',
      ar: 'حاسبة مؤشر كتلة الجسم (BMI)'
    ,
      ru: 'Калькулятор индекса массы тела (ИМТ)'
    },
    description: {
      en: 'Evaluate body mass index, healthy weight range, and tailored health guidance.',
      he: 'חישוב מדד מסת הגוף (BMI), טווח משקל מומלץ לפי גובה וקטגוריות בריאות.',
      es: 'Determina el índice de masa corporal y rango de peso saludable.',
      fr: 'Évaluez votre indice de masse corporelle et zone de poids santé.',
      ar: 'تقييم مؤشر كتلة الجسم والوزن الصحي المثالي للبالغين.'
    ,
      ru: 'Оценка индекса массы тела, диапазона здорового веса и рекомендации ВОЗ.'
    },
    category: 'Health & Fitness',
    icon: 'monitor_weight',
    defaultHeight: 600
  },
  {
    id: 'percentage',
    slug: 'percentage-finder',
    name: {
      en: 'Percentage & Discount Calculator',
      he: 'מחשבון אחוזים והנחות',
      es: 'Calculadora de Porcentajes y Descuentos',
      fr: 'Calculateur de Pourcentages et Remises',
      ar: 'حاسبة النسب المئوية والخصومات'
    ,
      ru: 'Калькулятор процентов и скидок'
    },
    description: {
      en: 'Instant percentage increase, sale discounts, ratio comparisons, and reverse percentages.',
      he: 'חישוב אחוזים מכל סוג: שינוי באחוזים, הנחות במבצע, מע״מ והפרשים.',
      es: 'Calcula rebajas, aumento porcentual e impuestos rápidamente.',
      fr: 'Calculez remises commerciales, TVA et hausses en pourcentage.',
      ar: 'حساب الخصومات التجارية، الزيادة المئوية والضرائب بسهولة.'
    ,
      ru: 'Быстрый расчет скидок на распродаже, процентного изменения и наценки.'
    },
    category: 'Math & Commerce',
    icon: 'percent',
    defaultHeight: 580
  },
  {
    id: 'unit',
    slug: 'unit-converter',
    name: {
      en: 'Unit Converter (Length, Weight, Temp)',
      he: 'ממיר מידות ויחידות מידה',
      es: 'Conversor Universal de Unidades',
      fr: 'Convertisseur d\'Unités Universel',
      ar: 'محول وحدات القياس الشامل'
    ,
      ru: 'Универсальный конвертер величин'
    },
    description: {
      en: 'Convert units across metric and imperial systems with high-precision decimals.',
      he: 'המרה מהירה בין יחידות אורך, משקל, טמפרטורה, נפח ושטח בדיוק מקסימלי.',
      es: 'Convierte medidas métricas e imperiales al instante.',
      fr: 'Convertissez unités de longueur, masse, volume et température.',
      ar: 'تحويل وحدات الطول والوزن ودرجات الحرارة والمساحة بدقة فائقة.'
    ,
      ru: 'Мгновенный перевод единиц длины, веса, объема, температуры и площади.'
    },
    category: 'Science & Tools',
    icon: 'sync_alt',
    defaultHeight: 580
  },
  {
    id: 'tip',
    slug: 'tip-calculator',
    name: {
      en: 'Tip & Bill Split Calculator',
      he: 'מחשבון טיפ וחלוקת חשבון',
      es: 'Calculadora de Propinas y Cuentas',
      fr: 'Calculateur de Pourboire et Addition',
      ar: 'حاسبة البقشيش وتقسيم الفاتورة'
    ,
      ru: 'Калькулятор чаевых и деления счета'
    },
    description: {
      en: 'Split restaurant bills fairly among friends with custom gratuity percentages.',
      he: 'חישוב טיפ במסעדה וחלוקת חשבון שווה והוגנת בין סועדים בלחיצת כפתור.',
      es: 'Divide la cuenta del restaurante y añade la propina adecuada.',
      fr: 'Partagez l\'addition au restaurant et ajoutez le pourboire adapté.',
      ar: 'تقسيم فاتورة المطعم وحساب البقشيش العادل بين الأصدقاء.'
    ,
      ru: 'Разделение счета в ресторане и расчет справедливых чаевых на человека.'
    },
    category: 'Daily Living',
    icon: 'receipt_long',
    defaultHeight: 580
  },
  {
    id: 'age',
    slug: 'age-calculator',
    name: {
      en: 'Age & Milestone Calculator',
      he: 'מחשבון גיל וימי הולדת',
      es: 'Calculadora de Edad y Aniversarios',
      fr: 'Calculateur d\'Âge et Dates Clés',
      ar: 'حاسبة العمر وتواريخ الميلاد'
    ,
      ru: 'Калькулятор точного возраста'
    },
    description: {
      en: 'Calculate exact age in years, months, days, hours, and next upcoming birthday.',
      he: 'חישוב גיל מדויק בשנים, חודשים, ימים ושעות, יחד עם ספירה לאחור ליום ההולדת.',
      es: 'Calcula tu edad exacta en días, meses y próximo cumpleaños.',
      fr: 'Calculez votre âge exact et compte à rebours jusqu\'au prochain anniversaire.',
      ar: 'حساب العمر الدقيق بالسنوات والأشهر والأيام والساعات مع العد التنازلي.'
    ,
      ru: 'Расчет возраста в годах, месяцах, днях, часах и таймер до дня рождения.'
    },
    category: 'Personal Tools',
    icon: 'cake',
    defaultHeight: 580
  },
  {
    id: 'z-score',
    slug: 'calculators/z-score',
    name: {
      en: 'Z-Score & Normal Distribution Calculator',
      he: 'מחשבון ציון תקן Z והתפלגות נורמלית',
      es: 'Calculadora de Z-Score y Distribución Normal',
      fr: 'Calculateur de Score Z et Loi Normale',
      ar: 'حاسبة الدرجة المعيارية Z والتوزيع الطبيعي'
    ,
      ru: 'Калькулятор Z-оценки и распределения Гаусса'
    },
    description: {
      en: 'Compute standard normal Z-scores, percentiles, tail probabilities, and bell curves.',
      he: 'חישוב ציון תקן Z, הסתברויות זנב, אחוזונים ותרשים עקומת פעמון גאוס אינטראקטיבי.',
      es: 'Calcula puntuaciones Z, probabilidades acumuladas y campana de Gauss.',
      fr: 'Calculez le score Z standardisé, les percentiles et la courbe de Gauss.',
      ar: 'حساب الدرجة المعيارية Z، الاحتمالات التراكمية ومنحنى التوزيع الطبيعي.'
    ,
      ru: 'Статистический расчет Z-оценки, p-value, перцентилей и интерактивная колоколообразная кривая.'
    },
    category: 'Statistics & Math',
    icon: 'analytics',
    defaultHeight: 640
  },
  {
    id: 'linear-regression',
    slug: 'calculators/linear-regression',
    name: {
      en: 'Linear Regression & Correlation Calculator',
      he: 'מחשבון רגרסיה לינארית ומתאם פירסון',
      es: 'Calculadora de Regresión Lineal y Correlación',
      fr: 'Calculateur de Régression Linéaire et Corrélation',
      ar: 'حاسبة الانحدار الخطي ومعامل الارتباط'
    ,
      ru: 'Калькулятор линейной регрессии'
    },
    description: {
      en: 'Calculate best-fit line y = mx + b, Pearson r, R-squared, and scatter plot trendline.',
      he: 'מציאת קו מגמה y = mx + b, מקדם מתאם פירסון r, שונות מוסברת R² ותרשים פיזור.',
      es: 'Calcula la recta y = mx + b, correlación de Pearson y gráfico de dispersión.',
      fr: 'Trouvez la droite de régression, le coefficient de corrélation r et le nuage de points.',
      ar: 'إيجاد معادلة خط الانحدار ومعامل ارتباط بيرسون ومخطط التشتت.'
    ,
      ru: 'Построение линии тренда, вычисление коэффициента корреляции Пирсона r и R².'
    },
    category: 'Statistics & Math',
    icon: 'show_chart',
    defaultHeight: 660
  },
  {
    id: 'quadratic',
    slug: 'calculators/quadratic-equation',
    name: {
      en: 'Quadratic Equation Solver',
      he: 'מחשבון משוואה ריבועית ופרבולה',
      es: 'Calculadora de Ecuaciones Cuadráticas',
      fr: 'Résolveur d\'Équations du Second Degré',
      ar: 'حاسبة المعادلات التربيعية'
    ,
      ru: 'Решение квадратных уравнений'
    },
    description: {
      en: 'Solve quadratic equations ax² + bx + c = 0 with real/complex roots and vertex.',
      he: 'פתרון משוואות ריבועיות עם שורשים ממשיים ומרוכבים, דיסקרימיננטה וקודקוד פרבולה.',
      es: 'Halla raíces reales, complejas, vértice y discriminante.',
      fr: 'Résolvez les équations ax² + bx + c = 0 avec racines et tracé du sommet.',
      ar: 'حل المعادلات التربيعية مع إيجاد الجذور والمميز ورأس القطع المكافئ.'
    ,
      ru: 'Пошаговый расчет корней через дискриминант D с интерактивным графиком параболы.'
    },
    category: 'Algebra & Math',
    icon: 'function',
    defaultHeight: 650
  },
  {
    id: 'linear-system',
    slug: 'calculators/linear-system',
    name: {
      en: 'Linear Equations System Solver',
      he: 'מחשבון מערכת משוואות לינאריות',
      es: 'Sistemas de Ecuaciones Lineales',
      fr: 'Systèmes d\'Équations Linéaires',
      ar: 'حاسبة أنظمة المعادلات الخطية'
    ,
      ru: 'Решение систем уравнений 2x2'
    },
    description: {
      en: 'Solve 2x2 simultaneous linear systems using Cramer\'s rule and line intersections.',
      he: 'פתרון מערכת שתי משוואות בשני נעלמים בשיטת קרמר ומציאת נקודת חיתוך.',
      es: 'Resuelve sistemas 2x2 con determinantes y punto de intersección.',
      fr: 'Résolvez les systèmes à 2 inconnues avec la règle de Cramer.',
      ar: 'حل معادلتين خطيتين بمجهولين بطريقة كرامر مع الرسم البياني.'
    ,
      ru: 'Решение системы из 2 уравнений методом Крамера, матричным способом и графиком.'
    },
    category: 'Algebra & Math',
    icon: 'layers',
    defaultHeight: 650
  },
  {
    id: 'base-converter',
    slug: 'calculators/base-converter',
    name: {
      en: 'Binary, Hex & Base Converter',
      he: 'ממיר בסיסים: בינארי, הקסה ועשרוני',
      es: 'Conversor de Bases Numéricas',
      fr: 'Convertisseur de Bases Numériques',
      ar: 'محول أنظمة العد الثنائية والسداسية'
    ,
      ru: 'Конвертер систем счисления'
    },
    description: {
      en: 'Convert numbers across Binary, Octal, Decimal, Hexadecimal, and custom bases.',
      he: 'המרת מספרים מהירה בין בסיס 2, 8, 10, 16 וכל בסיס מותאם אישית.',
      es: 'Convierte números entre bases 2, 8, 10, 16 y personalizadas.',
      fr: 'Convertissez entre binaire, octal, décimal et hexadécimal.',
      ar: 'تحويل الأرقام بين النظام الثنائي والعشري والسداسي عشر.'
    ,
      ru: 'Перевод чисел между двоичной (BIN), восьмеричной (OCT), десятичной (DEC) и 16-ричной (HEX).'
    },
    category: 'Computer Science',
    icon: 'binary',
    defaultHeight: 600
  },
  {
    id: 'bitwise',
    slug: 'calculators/bitwise-calculator',
    name: {
      en: 'Bitwise Logic Calculator',
      he: 'מחשבון פעולות סיביות ולוגיקה',
      es: 'Calculadora Bitwise y Lógica',
      fr: 'Calculateur Bitwise et Logique',
      ar: 'حاسبة العمليات المنطقية على البتات'
    ,
      ru: 'Побитовый калькулятор'
    },
    description: {
      en: 'Evaluate AND, OR, XOR, NOT and Bit Shifts on 8, 16, 32-bit integers.',
      he: 'חישוב פעולות סיביות AND, OR, XOR, NOT והזזות סיביות בינאריות.',
      es: 'Calcula compuertas lógicas bit a bit y desplazamientos binarios.',
      fr: 'Évaluez les opérations bit à bit et décalages sur entiers.',
      ar: 'تقييم العمليات المنطقية على البتات مع جدول مقارنة ثنائي.'
    ,
      ru: 'Побитовые логические операции AND, OR, XOR, NOT и битовые сдвиги с наглядным представлением.'
    },
    category: 'Computer Science',
    icon: 'cpu',
    defaultHeight: 620
  },
  {
    id: 'triangle',
    slug: 'calculators/triangle-solver',
    name: {
      en: 'Triangle Solver',
      he: 'מחשבון משולשים וטריגונומטריה',
      es: 'Calculadora de Triángulos',
      fr: 'Résolveur de Triangles',
      ar: 'حاسبة حل المثلثات'
    ,
      ru: 'Калькулятор треугольника'
    },
    description: {
      en: 'Solve sides, angles, area via Heron\'s formula, inradius and circumradius.',
      he: 'חישוב זוויות, צלעות, שטח לפי הרון ורדיוס מעגל חוסם וחסום.',
      es: 'Halla lados, ángulos, área con fórmula de Herón y radios.',
      fr: 'Résolvez les triangles avec angles, formule de Héron et rayons.',
      ar: 'حساب زوايا وأضلاع ومساحة المثلث مع الدائرة المحيطة والداخلية.'
    ,
      ru: 'Расчет всех сторон, углов, высот, площади и периметра по теореме синусов и косинусов.'
    },
    category: 'Geometry & Math',
    icon: 'change_history',
    defaultHeight: 650
  },
  {
    id: 'circle-sector',
    slug: 'calculators/circle-sector',
    name: {
      en: 'Circle Sector & Arc Calculator',
      he: 'מחשבון גזרה וקשת במעגל',
      es: 'Sector Circular y Longitud de Arco',
      fr: 'Secteur Circulaire et Longueur d\'Arc',
      ar: 'حاسبة القطاع الدائري وطول القوس'
    ,
      ru: 'Калькулятор сектора круга и дуги'
    },
    description: {
      en: 'Calculate arc length, sector area, chord length, and segment area.',
      he: 'חישוב אורך קשת, שטח גזרה, אורך מיתר ושטח מקטע מעגלי מרדיוס וזווית.',
      es: 'Calcula arco, área del sector circular, cuerda y segmento.',
      fr: 'Calculez longueur d\'arc, aire du secteur, corde et segment.',
      ar: 'حساب طول القوس ومساحة القطاع والوتر والمقطع الدائري.'
    ,
      ru: 'Расчет площади сектора, длины дуги, хорды и сегмента по радиусу и центральному углу.'
    },
    category: 'Geometry & Math',
    icon: 'pie_chart',
    defaultHeight: 650
  },
  {
    id: 'matrix',
    slug: 'calculators/matrix-calculator',
    name: {
      en: 'Matrix Calculator & Linear Algebra',
      he: 'מחשבון מטריצות ואלגברה לינארית',
      es: 'Calculadora de Matrices',
      fr: 'Calculateur de Matrices',
      ar: 'حاسبة المصفوفات والجبر الخطي'
    ,
      ru: 'Матричный калькулятор онлайн'
    },
    description: {
      en: 'Determinant, inverse matrix, transpose, rank, trace, and matrix multiplication.',
      he: 'דטרמיננטה, מטריצה הופכית, שחלוף, דרגה, עקבה וכפל מטריצות.',
      es: 'Determinante, inversa, traspuesta, rango, traza y producto matricial.',
      fr: 'Déterminant, inverse, transposée, rang, trace et produit matriciel.',
      ar: 'المحدد والمعكوس والمنقول والرتبة والأثر وضرب المصفوفات.'
    ,
      ru: 'Операции с матрицами: умножение, определитель, обратная матрица, ранг и транспонирование.'
    },
    category: 'Linear Algebra & Math',
    icon: 'grid_on',
    defaultHeight: 680
  },
  {
    id: 'complex-numbers',
    slug: 'calculators/complex-numbers',
    name: {
      en: 'Complex Numbers Calculator',
      he: 'מחשבון מספרים מרוכבים',
      es: 'Calculadora de Números Complejos',
      fr: 'Calculateur de Nombres Complexes',
      ar: 'حاسبة الأعداد المركبة'
    ,
      ru: 'Калькулятор комплексных чисел'
    },
    description: {
      en: 'Arithmetic, polar & Euler forms, modulus, argument, and Argand plane diagram.',
      he: 'פעולות חשבון, הצגה קוטבית ואוילר, מודולוס, ארגומנט ומישור גאוס.',
      es: 'Aritmética, forma polar y Euler, módulo, argumento y plano complejo.',
      fr: 'Formes polaire et Euler, module, argument et plan complexe.',
      ar: 'العمليات الحسابية والصيغة القطبية وأويلر والمقياس والمستوى المركب.'
    ,
      ru: 'Арифметика комплексных чисел, алгебраическая, тригонометрическая формы и плоскость Гаусса.'
    },
    category: 'Advanced Math',
    icon: 'compass',
    defaultHeight: 680
  },
  {
    id: 'retirement',
    slug: 'calculators/retirement-planner',
    name: {
      en: 'Retirement & Pension Planner',
      he: 'מחשבון פנסיה ותכנון פרישה',
      es: 'Planificador de Jubilación y Pensiones',
      fr: 'Calculateur de Retraite et Pension',
      ar: 'حاسبة التقاعد والراتب التقاعدי',
      ru: 'Пенсионный калькулятор и планирование'
    },
    description: {
      en: 'Simulate pension accumulation, monthly benefits, annuity factor, and management fees.',
      he: 'חישוב צבירה פנסיונית בגיל פרישה, קצבה חודשית לפי מקדם המרה ודמי ניהול.',
      es: 'Calcula tu fondo de jubilación acumulado, pensión mensual estimada y comisiones.',
      fr: 'Estimez votre capital à la retraite, rente mensuelle et frais de gestion.',
      ar: 'محاكاة تراكم المدخرات التقاعدية والراتب الشهري المتوقع ورسوم الإدارة.',
      ru: 'Расчет пенсионных накоплений, ежемесячной пенсии и комиссий фонда.'
    },
    category: 'Finance / Pension',
    icon: 'account_balance',
    defaultHeight: 740
  },
  {
    id: 'capital-gains',
    slug: 'calculators/capital-gains-tax',
    name: {
      en: 'Capital Gains Tax Calculator',
      he: 'מחשבון מס רווחי הון והשקעות',
      es: 'Calculadora de Ganancias de Capital',
      fr: 'Calculateur de Plus-Values Mobilières',
      ar: 'حاسبة ضريبة الأرباح الرأسمالية',
      ru: 'Калькулятор налога на прирост капитала'
    },
    description: {
      en: 'Compute real and nominal capital gains tax on stocks, crypto, real estate, and loss offsets.',
      he: 'חישוב מס רווחי הון ריאלי (25%), ניכוי אינפלציה, קיזוז הפסדי עבר ומניות וקריפטו.',
      es: 'Calcula el impuesto sobre plusvalías en acciones, cripto e inversiones con ajuste de inflación.',
      fr: 'Calculez l\'impôt sur les plus-values d\'actions, crypto et investissements.',
      ar: 'حساب ضريبة أرباح الأسهم والعملات الرقمية والعقارات مع خصم التضخم والخסائر.',
      ru: 'Расчет налога на прибыль от акций, криптовалюты и недвижимости.'
    },
    category: 'Finance / Taxes',
    icon: 'request_quote',
    defaultHeight: 720
  },
  {
    id: 'car-finance-lease',
    slug: 'calculators/car-finance-lease',
    name: {
      en: 'Car Finance vs Lease vs Cash Calculator',
      he: 'מחשבון ליסינג מול מימון מול רכישה במזומן',
      es: 'Calculadora de Financiamiento vs Leasing vs Contado',
      fr: 'Crédit Auto vs Leasing (LOA/LLD) vs Comptant',
      ar: 'حاسبة تمويل السيارات مقابل التأجير التمويלי والنقد',
      ru: 'Калькулятор автокредита, лизинга и покупки за наличные'
    },
    description: {
      en: 'Compare auto loan finance, lease, and cash purchase. Evaluate monthly cost & retained equity.',
      he: 'השוואה מקיפה בין מימון בנקאי, עסקת ליסינג וקנייה במזומן כולל ירידת ערך ועלות נטו.',
      es: 'Compara préstamo de auto, leasing y compra al contado para encontrar la opción más económica.',
      fr: 'Comparez le crédit automobile classique, le leasing (LOA/LLD) et l\'achat au comptant.',
      ar: 'مقارنة دقيقة بين القرض البنكي، التأجير التمويلي، والدفع نقداً לשراء السيارات.',
      ru: 'Сравните автокредит, лизинг и покупку авто за наличные: ежемесячные взносы и чистая стоимость.'
    },
    category: 'Auto / Finance',
    icon: 'directions_car',
    defaultHeight: 720
  },
  {
    id: 'scientific-units',
    slug: 'calculators/scientific-unit-engine',
    name: {
      en: 'Scientific Unit Engine & Engineering Converter',
      he: 'ממיר מידות הנדסיות ומדעיות מורכבות',
      es: 'Motor de Conversión de Unidades Científicas e Ingeniería',
      fr: 'Convertisseur d\'Unités Scientifiques et Ingénierie',
      ar: 'محول الوحدات العلمية والهندسية المتقدم',
      ru: 'Инженерный конвертер физических и научных величин'
    },
    description: {
      en: 'High-precision conversions for Pressure, Energy, Power, Force, Torque, Flow Rate, Viscosity, Bandwidth.',
      he: 'המרה מדעית מתקדמת של לחץ, אנרגיה, הספק, כוח, מומנט, ספיקה, צמיגות, רוחב פס וטיפוגרפיה.',
      es: 'Conversiones de alta precisión para presión, energía, potencia, fuerza, torsión y viscosidad.',
      fr: 'Conversions haute précision pour pression, énergie, puissance, force, débit et viscosité.',
      ar: 'تحويلات فائقة الدقة للضغط، الطاقة، القدرة، القوة، عزم الدوران واللزوجة.',
      ru: 'Прецизионный перевод единиц давления, энергии, мощности, силы, крутящего момента и вязкости.'
    },
    category: 'Science & Engineering',
    icon: 'science',
    defaultHeight: 700
  },
  {
    id: 'purchasing-power',
    slug: 'calculators/purchasing-power',
    name: {
      en: 'Global Purchasing Power & Relocation Calculator',
      he: 'מחשבון כוח קנייה והשוואת עלויות מחייה בין ערים',
      es: 'Calculadora de Poder Adquisitivo y Coste de Vida Global',
      fr: 'Calculateur de Pouvoir d\'Achat et Coût de la Vie',
      ar: 'حاسبة القوة الشرائية وتكلفة المعيشة بين المدن',
      ru: 'Калькулятор покупательской способности и стоимости жизни'
    },
    description: {
      en: 'Compare cost of living, rent, groceries, and equivalent net salary across global cities.',
      he: 'השוואת עלויות מחייה, שכירות, מזון ושכר שווה ערך בערים מובילות בעולם.',
      es: 'Compara el coste de vida, alquiler y salario equivalente en las principales ciudades del mundo.',
      fr: 'Comparez le coût de la vie, les loyers et le salaire équivalent entre les grandes métropoles.',
      ar: 'قارن تكلفة المعيشة والإيجار والراتب المماثل بين أبرز مدن العالم.',
      ru: 'Сравнение стоимости жизни, аренды и эквивалентной зарплаты в крупнейших мегаполисах.'
    },
    category: 'Lifestyle / Global',
    icon: 'public',
    defaultHeight: 740
  },
  {
    id: 'household-budget',
    slug: 'calculators/household-budget',
    name: {
      en: 'Household Budget Calculator',
      he: 'מחשבון תקציב משק בית',
      es: 'Calculadora de Presupuesto Familiar',
      fr: 'Calculateur de Budget Familial',
      ar: 'حاسبة ميزانية الأسرة والمنزل',
      ru: 'Калькулятор семейного бюджета'
    },
    description: {
      en: 'Track monthly income, housing, groceries, utilities, transportation, and savings with automatic balance & chart.',
      he: 'ניהול הכנסה חודשית, דיור, מצרכים, שירותים, תחבורה וחסכונות עם חישוב יתרה אוטומטי ותרשים.',
      es: 'Planifica ingresos, vivienda, alimentación, servicios, transporte y ahorro con saldo automático y gráfico.',
      fr: 'Suivez revenus, logement, courses, charges, transport et épargne avec calcul du reste à vivre.',
      ar: 'خطط للدخل الشهري والسكن والمشتريات والمرافق والمواصلات والادخار مع رسم بياني تفاعلي.',
      ru: 'Планирование ежемесячного дохода, жилья, продуктов, ЖКУ, транспорта и сбережений с диаграммой.'
    },
    category: 'Finance / Budgeting',
    icon: 'account_balance_wallet',
    defaultHeight: 740
  },
  {
    id: 'material-cutting-optimizer',
    slug: 'calculators/material-cutting-optimizer',
    name: {
      en: '2D Material Cutting Optimizer',
      he: 'מחשבון חיתוך חומרים (עץ/זכוכית)',
      es: 'Optimizador de Corte de Tableros 2D',
      fr: 'Optimiseur de Découpe de Panneaux 2D',
      ar: 'محسن قص الألواح والمواد 2D',
      ru: 'Оптимизатор раскроя листов 2D'
    },
    description: {
      en: 'Optimize 2D rectangular panel cutting with blade kerf, trim margins, grain lock, and interactive cut diagrams.',
      he: 'תכנון פריסת חיתוך לוחות עם מרווח להב, שולי ניקוי, כיוון סיבים ושרטוט חיתוך וקטורי.',
      es: 'Optimiza cortes en tableros considerando grosor de sierra, márgenes y dirección de veta.',
      fr: 'Optimisez vos plans de découpe de panneaux avec trait de scie, marges et sens du fil.',
      ar: 'تحسين تخطيط قص الألواح مع سمك الشفرة والهوامش واتجاه الألياف ومخطط القص.',
      ru: 'Оптимизация карт раскроя листов с учетом толщины пропила, отступов и направления волокон.'
    },
    category: 'Engineering & CAD',
    icon: 'content_cut',
    defaultHeight: 760
  },
  {
    id: 'packing-3d-planner',
    slug: 'calculators/packing-3d-planner',
    name: {
      en: '3D Suitcase, Trunk & Container Planner',
      he: 'מתכנן אריזה תלת־ממדי (מזוודה ומכולה)',
      es: 'Planificador de Carga y Equipaje 3D',
      fr: 'Planificateur de Colisage & Coffre 3D',
      ar: 'مخطط التعبئة ثلاثي الأبعاد للحقائب والحاويات',
      ru: '3D-планировщик упаковки багажа и коробок'
    },
    description: {
      en: 'Simulate 3D bin packing with interactive visualization, item rotations, volume utilization, and payload weight.',
      he: 'הדמיית אריזה תלת־ממדית בזמן אמת עם סיבוב פריטים, ניצולת נפח ומשקל כולל.',
      es: 'Simula el empaquetado 3D interactivo con rotaciones, ocupación de volumen y límite de peso.',
      fr: 'Simulez le chargement 3D interactif avec rotations d’articles, volume utile et charge maximale.',
      ar: 'محاكاة التعبئة ثلاثية الأبعاد مع التدوير وحساب نسبة استغلال الحجم والوزن الإجمالي.',
      ru: 'Интерактивная 3D-упаковка с вращением предметов, расчетом полезного объема и веса груза.'
    },
    category: 'Logistics & 3D',
    icon: 'view_in_ar',
    defaultHeight: 760
  },
  {
    id: 'print-label-layout',
    slug: 'calculators/print-label-layout',
    name: {
      en: 'Print Sheet & Label Imposition Generator',
      he: 'מחולל פריסת מדבקות וכרטיסים להדפסה',
      es: 'Generador de Hojas de Etiquetas para Impresión',
      fr: 'Générateur de Planches d’Étiquettes A4',
      ar: 'منشئ صفحات الملصقات والبطاقات للطباعة',
      ru: 'Генератор листов наклеек и этикеток A4'
    },
    description: {
      en: 'Arrange stickers, shipping labels, and business cards on A4 or Letter sheets to minimize paper waste.',
      he: 'סידור מדבקות, תוויות משלוח וכרטיסי ביקור על דפי A4 או Letter בחיסכון מרבי של נייר.',
      es: 'Distribuye etiquetas y tarjetas en hojas A4 o Carta optimizando el aprovechamiento del papel.',
      fr: 'Disposez étiquettes et cartes sur feuilles A4 ou Letter avec aperçu et impression directe.',
      ar: 'تنسيق الملصقات والبطاقات على ورق A4 أو Letter لتقليل الفاقد مع معاينة جاهزة للطباعة.',
      ru: 'Автоматическая раскладка наклеек и визиток на листах A4 и Letter с выводом на печать.'
    },
    category: 'Print & Productivity',
    icon: 'print',
    defaultHeight: 720
  },
  {
    id: 'list-deduplicator',
    slug: 'calculators/list-deduplicator',
    name: {
      en: 'Smart CSV & List Deduplicator',
      he: 'כלי ניקוי ואיחוד רשימות (לוינשטיין)',
      es: 'Limpiador Inteligente de Duplicados CSV',
      fr: 'Déduplicateur Intelligent de Listes CSV',
      ar: 'منظف ودامج القوائم المكررة الذكي',
      ru: 'Умный поиск дубликатов в списках и CSV'
    },
    description: {
      en: 'Detect exact and near-duplicate names, emails, or SKUs locally using Levenshtein fuzzy matching and Excel export.',
      he: 'זיהוי כפילויות זהות וכמעט־זהות ברשימות שמות ולקוחות באמצעות מרחק לוינשטיין וייצוא לאקסל.',
      es: 'Detecta duplicados exactos y aproximados con distancia de Levenshtein y exporta a Excel.',
      fr: 'Repérez doublons exacts et proches (distance de Levenshtein) avec export CSV/Excel local.',
      ar: 'اكتشف التكرارات المتطابقة والمتقاربة محلياً باستخدام خوارزمية ليفنشتاين مع التصدير.',
      ru: 'Поиск точных и нечетких дубликатов по расстоянию Левенштейна с выгрузкой в Excel и CSV.'
    },
    category: 'Data & Text',
    icon: 'filter_alt',
    defaultHeight: 740
  },
  {
    id: 'text-diff-tool',
    slug: 'calculators/text-diff-tool',
    name: {
      en: 'Private Client-Side Text & Code Diff',
      he: 'כלי השוואת גרסאות טקסט וקוד (Diff)',
      es: 'Comparador Privado de Texto y Código',
      fr: 'Comparateur Privé de Texte et Code',
      ar: 'أداة مقارنة النصوص والأكواد بخصوصية تامة',
      ru: 'Приватное сравнение текстов и кода (Diff)'
    },
    description: {
      en: 'Compare two text or code drafts side-by-side or unified with line and inline word highlighting privately.',
      he: 'השוואת מסמכים וקוד ברמת השורה והמילה זה לצד זה במכשיר המשתמש ללא העלאת מידע לשרת.',
      es: 'Compara versiones de texto o código en vista paralela o unificada sin subir datos a servidores.',
      fr: 'Comparez deux versions de texte ou code côte à côte avec surlignage mot à mot local.',
      ar: 'قارن بين نسختين من النصوص أو الأكواد جنباً إلى جنب محلياً دون إرسال أي بيانات للخادم.',
      ru: 'Построчное и пословное сравнение текстов и кода рядом или единым блоком локально в браузере.'
    },
    category: 'Developer & Text',
    icon: 'difference',
    defaultHeight: 740
  },
  {
    id: 'textrank-summarizer',
    slug: 'calculators/textrank-summarizer',
    name: {
      en: 'TextRank & TF-IDF Article Summarizer',
      he: 'מנוע סיכום מאמרים מתמטי (TextRank)',
      es: 'Resumidor de Artículos TextRank y TF-IDF',
      fr: 'Résumeur d’Articles TextRank & TF-IDF',
      ar: 'محرك تلخيص المقالات (TextRank & TF-IDF)',
      ru: 'Суммаризатор статей (TextRank и TF-IDF)'
    },
    description: {
      en: 'Extract top key sentences and keywords from long articles locally across 6 languages using graph centrality.',
      he: 'חילוץ משפטי מפתח ומילות נושא ממאמרים ארוכים ב־6 שפות בעזרת גרף דמיון ו־TF-IDF.',
      es: 'Extrae oraciones clave y palabras relevantes de artículos largos localmente en 6 idiomas.',
      fr: 'Extrayez les phrases essentielles et mots-clés d’un texte dans 6 langues sans IA distante.',
      ar: 'استخرج أهم الجمل والكلمات المفتاحية من المقالات الطويلة محلياً عبر 6 لغات.',
      ru: 'Извлечение ключевых предложений и терминов из длинных текстов на 6 языках без нейросетей.'
    },
    category: 'NLP & Text',
    icon: 'summarize',
    defaultHeight: 740
  },
  {
    id: 'multi-stop-route-planner',
    slug: 'calculators/multi-stop-route-planner',
    name: {
      en: 'Multi-Stop Route Optimizer (TSP)',
      he: 'מתכנן מסלול מרובה עצירות (TSP)',
      es: 'Optimizador de Rutas Multi-Parada (TSP)',
      fr: 'Optimiseur de Tournée Multi-Arrêts (TSP)',
      ar: 'مخطط ومُحسن المسارات متعدد التوقفات',
      ru: 'Оптимизатор маршрута по точкам (TSP)'
    },
    description: {
      en: 'Find the shortest multi-stop delivery or travel sequence using Nearest-Neighbor and 2-Opt optimization.',
      he: 'מציאת סדר העצירות הקצר ביותר לשליחים, טכנאים וטיולים עם השוואת חיסכון בקילומטרים.',
      es: 'Encuentra la secuencia más corta entre paradas con heurística 2-Opt y cálculo de ahorro.',
      fr: 'Calculez l’ordre de passage optimal pour livraisons et tournées avec l’algorithme 2-Opt.',
      ar: 'ابحث عن أقصر تسلسل للتوقفات للتوصيل والرحلات مع حساب المسافة الموفرة.',
      ru: 'Поиск кратчайшего порядка объезда точек доставки с алгоритмом 2-Opt и оценкой экономии.'
    },
    category: 'Logistics & Graphs',
    icon: 'route',
    defaultHeight: 760
  },
  {
    id: 'dependency-topo-planner',
    slug: 'calculators/dependency-topo-planner',
    name: {
      en: 'Project Dependency & Critical Path Planner',
      he: 'מנהל תלויות משימות ונתיב קריטי (DAG)',
      es: 'Planificador de Dependencias y Ruta Crítica',
      fr: 'Ordonnanceur de Dépendances & Chemin Critique',
      ar: 'مخطط تبعيات المهام والمسار الحرج',
      ru: 'Планировщик зависимостей и критического пути'
    },
    description: {
      en: 'Compute topological execution order, cycle detection, and critical-path bottlenecks for projects or courses.',
      he: 'חישוב סדר ביצוע חוקי (מיון טופולוגי), זיהוי מעגלים ונתיב קריטי לצווארי בקבוק.',
      es: 'Calcula orden topológico, detecta ciclos y ubica la ruta crítica de proyectos o estudios.',
      fr: 'Calculez l’ordre topologique d’exécution, détectez les cycles et identifiez le chemin critique.',
      ar: 'احسب الترتيب الطوبولوجي للمهام واكتشف الدورات والمسار الحرج لاختناقات المشاريع.',
      ru: 'Топологическая сортировка задач, поиск циклов и расчет критического пути проекта.'
    },
    category: 'Project Management',
    icon: 'account_tree',
    defaultHeight: 760
  },
  {
    id: 'image-palette-extractor',
    slug: 'calculators/image-palette-extractor',
    name: {
      en: 'Image Color Palette Extractor (K-Means)',
      he: 'מחולל פלטת צבעים מתמונה (K-Means)',
      es: 'Extractor de Paleta de Colores (K-Means)',
      fr: 'Extracteur de Palette Couleurs (K-Means)',
      ar: 'مستخرج لوحة ألوان الصور (K-Means)',
      ru: 'Генератор цветовой палитры из фото'
    },
    description: {
      en: 'Extract dominant color swatches, HEX/RGB/HSL codes, and ready CSS variables from any image locally.',
      he: 'חילוץ צבעים דומיננטיים מכל תמונה עם קודי HEX/RGB/HSL וייצוא משתני CSS ו־JSON.',
      es: 'Extrae colores dominantes, códigos HEX/RGB/HSL y variables CSS desde cualquier imagen local.',
      fr: 'Extrayez les couleurs dominantes, codes HEX/RGB/HSL et variables CSS localement.',
      ar: 'استخرج الألوان الأساسية وأكواد HEX/RGB/HSL ومتغيرات CSS من أي صورة محلياً.',
      ru: 'Извлечение доминирующих цветов из изображения в форматах HEX, RGB, HSL и CSS-переменных.'
    },
    category: 'Design & Media',
    icon: 'palette',
    defaultHeight: 740
  },
  {
    id: 'image-compressor-resizer',
    slug: 'calculators/image-compressor-resizer',
    name: {
      en: 'Private Client-Side Image Compressor & Resizer',
      he: 'כיווץ ושינוי גודל תמונות בפרטיות מלאה',
      es: 'Compresor y Redimensionador Privado de Imágenes',
      fr: 'Compresseur et Redimensionneur d’Images Privé',
      ar: 'ضاغط ومغير أبعاد الصور محلياً',
      ru: 'Приватное сжатие и ресайз изображений'
    },
    description: {
      en: 'Compress and resize photos to WebP, JPEG, or PNG directly on Canvas with zero cloud uploads.',
      he: 'אופטימיזציה של תמונות ל־WebP, JPEG ו־PNG ישירות בדפדפן בלי להעלות תמונות לשרת.',
      es: 'Comprime y redimensiona fotos a WebP, JPEG o PNG localmente mediante Canvas HTML5.',
      fr: 'Compressez et redimensionnez vos images en WebP, JPEG ou PNG sans aucun envoi serveur.',
      ar: 'اضغط الصور وغير أبعادها إلى WebP أو JPEG أو PNG مباشرة عبر المتصفح دون رفع.',
      ru: 'Сжатие и изменение размера фото в WebP, JPEG и PNG на клиенте без загрузки на сервер.'
    },
    category: 'Media Optimization',
    icon: 'compress',
    defaultHeight: 740
  },
  {
    id: 'fft-instrument-tuner',
    slug: 'calculators/fft-instrument-tuner',
    name: {
      en: 'Real-Time FFT Instrument & Pitch Tuner',
      he: 'טיונר ומנתח תדרים לכלי נגינה (FFT)',
      es: 'Afinador Cromático y Analizador FFT',
      fr: 'Accordeur Chromatique & Analyseur FFT',
      ar: 'موالف الآلات ومحلل الترددات الصوتي (FFT)',
      ru: 'Хроматический БПФ-тюнер и анализатор частоты'
    },
    description: {
      en: 'Detect musical pitch, cents offset, and live FFT frequency spectrum from your microphone or test tones.',
      he: 'זיהוי תווים מדויק, סטייה בסנטים וספקטרום תדרים חי מהמיקרופון או מטון בדיקה.',
      es: 'Detecta notas musicales, desviación en cents y espectro FFT en vivo desde micrófono o tono.',
      fr: 'Détectez la note musicale, l’écart en cents et le spectre FFT en temps réel via micro.',
      ar: 'اكشف النغمة الموسيقية والانحراف بالسنت وطيف الترددات الحي عبر الميكروفون.',
      ru: 'Точное определение нот, отклонения в центах и спектра частот в реальном времени по БПФ.'
    },
    category: 'Audio & Music',
    icon: 'graphic_eq',
    defaultHeight: 720
  },
  {
    id: 'shift-roster-scheduler',
    slug: 'calculators/shift-roster-scheduler',
    name: {
      en: 'Fair Shift Roster & Constraint Scheduler',
      he: 'משבץ משמרות ואילוצים הוגן (Backtracking)',
      es: 'Planificador Justo de Turnos y Restricciones',
      fr: 'Générateur Équitable de Planning de Gardes',
      ar: 'مجدول المناوبات والقيود العادل',
      ru: 'Планировщик справедливого графика смен'
    },
    description: {
      en: 'Generate balanced shift schedules honoring unavailable days, consecutive shift limits, and Excel export.',
      he: 'בניית סידור עבודה אוטומטי והוגן עם התחשבות באילוצי חופש, מנוחה וייצוא לאקסל.',
      es: 'Crea cuadrantes equilibrados respetando días libres, descansos y exportación a Excel.',
      fr: 'Générez des plannings équilibrés respectant indisponibilités, repos et export Excel.',
      ar: 'أنشئ جداول مناوبات متوازنة تراعي أيام الإجازة وحدود التعاقب مع تصدير Excel.',
      ru: 'Составление сбалансированного графика смен с учетом выходных и выгрузкой в Excel.'
    },
    category: 'Operations & Scheduling',
    icon: 'calendar_month',
    defaultHeight: 760
  },
  {
    id: 'puzzle-worksheet-generator',
    slug: 'calculators/puzzle-worksheet-generator',
    name: {
      en: 'Printable Sudoku & Word Search Generator',
      he: 'מחולל דפי סודוקו ותפזורת להדפסה',
      es: 'Generador de Sudoku y Sopas de Letras',
      fr: 'Générateur de Fiches Sudoku & Mots Mêlés',
      ar: 'منشئ أوراق السودوكو والبحث عن الكلمات للطباعة',
      ru: 'Генератор судоку и филвордов для печати'
    },
    description: {
      en: 'Create unique-solution Sudoku boards and multilingual word search sheets with printable A4 answer keys.',
      he: 'יצירת לוחות סודוקו בעלי פתרון יחיד ותפזורות מילים בעברית ובאנגלית מוכנות להדפסת A4.',
      es: 'Crea tableros de Sudoku con solución única y sopas de letras listas para imprimir en A4.',
      fr: 'Créez des grilles de Sudoku à solution unique et mots mêlés prêts à imprimer en A4.',
      ar: 'أنشئ ألغاز سودوكو بحل فريد وأوراق بحث كلمات متعددة اللغات جاهزة لطباعة A4.',
      ru: 'Создание судоку с единственным решением и сетки филвордов с готовыми листами A4 для печати.'
    },
    category: 'Education & Puzzles',
    icon: 'extension',
    defaultHeight: 760
  },
  {
    id: 'mortgage-affordability',
    slug: 'calculators/mortgage-affordability',
    name: {
      en: 'Mortgage Affordability Calculator',
      he: 'מחשבון יכולת החזר ומשכנתא מרבית',
      es: 'Calculadora de Asequibilidad Hipotecaria',
      fr: 'Calculateur de Capacité d’Emprunt Immobilier',
      ar: 'حاسبة القدرة على تحمل الرهن العقاري',
      ru: 'Калькулятор доступной ипотеки'
    },
    description: {
      en: 'Estimate maximum home purchase budget from monthly income, down payment, debts, and interest rates.',
      he: 'חישוב תקציב רכישת דירה מרבי לפי הכנסה חודשית, הון עצמי, התחייבויות וריבית משכנתא.',
      es: 'Estima el presupuesto máximo de compra según ingresos mensuales, cuota inicial y tasa de interés.',
      fr: 'Estimez votre budget immobilier maximal selon revenus mensuels, apport et taux d’emprunt.',
      ar: 'احسب الحد الأقصى لميزانية شراء المنزل بناءً على الدخل الشهري والدفعة الأولى والفائدة.',
      ru: 'Расчет максимального бюджета на покупку жилья по доходу, первому взносу и ставке.'
    },
    category: 'Finance / Real Estate',
    icon: 'account_balance',
    defaultHeight: 680
  },
  {
    id: 'refinance',
    slug: 'calculators/refinance',
    name: {
      en: 'Mortgage Refinance Calculator',
      he: 'מחשבון מחזור משכנתא וחיסכון',
      es: 'Calculadora de Refinanciamiento Hipotecario',
      fr: 'Calculateur de Rachat de Crédit Immobilier',
      ar: 'حاسبة إعادة تمويل الرهن العقاري',
      ru: 'Калькулятор рефинансирования ипотеки'
    },
    description: {
      en: 'Calculate monthly payment savings, total interest reduction, and break-even month when refinancing.',
      he: 'בדיקת כדאיות מחזור משכנתא: חיסכון חודשי, חיסכון בריבית הכוללת ונקודת איזון לעמלות.',
      es: 'Calcula el ahorro mensual, reducción total de intereses y punto de equilibrio al refinanciar.',
      fr: 'Calculez l’économie mensuelle, la baisse des intérêts et le seuil de rentabilité du rachat.',
      ar: 'احسب التوفير الشهري وتقليل الفوائد الإجمالية ونقطة التعادل عند إعادة التمويل.',
      ru: 'Расчет ежемесячной экономии, снижения переплаты и срока окупаемости рефинансирования.'
    },
    category: 'Finance / Real Estate',
    icon: 'autorenew',
    defaultHeight: 680
  },
  {
    id: 'vat',
    slug: 'calculators/vat',
    name: {
      en: 'VAT & Sales Tax Calculator',
      he: 'מחשבון מע״מ (הוספה וחילוץ)',
      es: 'Calculadora de IVA e Impuestos',
      fr: 'Calculateur de TVA (HT / TTC)',
      ar: 'حاسبة ضريبة القيمة المضافة',
      ru: 'Калькулятор НДС (начисление и выделение)'
    },
    description: {
      en: 'Add or extract Value Added Tax (17%, 18%, 20% or custom rate) with instant net, tax, and gross figures.',
      he: 'הוספה או חילוץ מע״מ בלחיצה אחת (17%, 18% או שיעור מותאם) עם פירוט סכום נטו, מס וכולל.',
      es: 'Añade o extrae el IVA (17%, 18%, 21% o personalizado) obteniendo base imponible, cuota y total.',
      fr: 'Ajoutez ou extrayez la TVA (20%, 10% ou taux libre) pour convertir instantanément HT et TTC.',
      ar: 'أضف أو استخرج ضريبة القيمة المضافة بنقرة واحدة مع عرض المبلغ الصافي والضريبة والإجمالي.',
      ru: 'Начисление и выделение НДС по любой ставке с мгновенным расчетом суммы без налога и итога.'
    },
    category: 'Work / Taxes',
    icon: 'receipt_long',
    defaultHeight: 600
  },
  {
    id: 'break-even',
    slug: 'calculators/break-even',
    name: {
      en: 'Break-Even Point Calculator',
      he: 'מחשבון נקודת איזון עסקית',
      es: 'Calculadora de Punto de Equilibrio',
      fr: 'Calculateur de Seuil de Rentabilité',
      ar: 'حاسبة نقطة التعادل التجاري',
      ru: 'Калькулятор точки безубыточности'
    },
    description: {
      en: 'Determine required unit sales and revenue to cover fixed and variable costs and reach profitability.',
      he: 'חישוב כמות היחידות וההכנסה הנדרשת לכיסוי הוצאות קבועות ומשתנות והגעה לרווחיות.',
      es: 'Determina las unidades y ventas necesarias para cubrir costos fijos y variables sin pérdidas.',
      fr: 'Calculez le volume de ventes et le chiffre d’affaires requis pour couvrir vos charges.',
      ar: 'حدد عدد الوحدات والإيرادات اللازمة لتغطية التكاليف الثابتة والمتغيرة وتحقيق التعادل.',
      ru: 'Расчет объема продаж и выручки, необходимых для покрытия постоянных и переменных затрат.'
    },
    category: 'Math & Commerce',
    icon: 'balance',
    defaultHeight: 640
  },
  {
    id: 'inflation',
    slug: 'calculators/inflation',
    name: {
      en: 'Inflation & Purchasing Power Calculator',
      he: 'מחשבון אינפלציה ושחיקת ערך הכסף',
      es: 'Calculadora de Inflación y Poder Adquisitivo',
      fr: 'Calculateur d’Inflation et Pouvoir d’Achat',
      ar: 'حاسبة التضخم والقوة الشرائية',
      ru: 'Калькулятор инфляции и покупательной способности'
    },
    description: {
      en: 'Project how annual inflation erodes real purchasing power or increases future living expenses over time.',
      he: 'חישוב השפעת האינפלציה השנתית על כוח הקנייה האמיתי ועלויות המחיה העתידיות.',
      es: 'Proyecta cómo la inflación anual reduce el poder adquisitivo real y encarece gastos futuros.',
      fr: 'Évaluez l’impact de l’inflation annuelle sur le pouvoir d’achat réel et les coûts futurs.',
      ar: 'احسب كيف يؤثر التضخم السنوي على القوة الشرائية الحقيقية وتكاليف المعيشة المستقبلية.',
      ru: 'Оценка влияния годовой инфляции на реальную покупательную способность и будущие расходы.'
    },
    category: 'Finance / Investing',
    icon: 'trending_down',
    defaultHeight: 640
  },
  {
    id: 'credit-card-payoff',
    slug: 'calculators/credit-card-payoff',
    name: {
      en: 'Credit Card Payoff Calculator',
      he: 'מחשבון סילוק חוב בכרטיס אשראי',
      es: 'Calculadora de Pago de Tarjeta de Crédito',
      fr: 'Calculateur de Remboursement Carte de Crédit',
      ar: 'حاسبة سداد ديون بطاقة الائتمان',
      ru: 'Калькулятор погашения кредитной карты'
    },
    description: {
      en: 'Calculate months to zero balance and total APR interest paid based on fixed monthly payments.',
      he: 'חישוב מספר החודשים לסגירת חוב בכרטיס אשראי וסך הריבית שתשולם לפי החזר חודשי.',
      es: 'Calcula los meses hasta saldar la tarjeta y el interés total según tu pago mensual fijo.',
      fr: 'Calculez le nombre de mois pour solder votre carte et les intérêts totaux selon la mensualité.',
      ar: 'احسب الأشهر المتبقية لسداد رصيد البطاقة وإجمالي الفوائد بناءً على الدفعة الشهرية.',
      ru: 'Расчет срока закрытия долга по кредитной карте и переплаты по процентам при заданном платеже.'
    },
    category: 'Finance / Budgeting',
    icon: 'credit_card',
    defaultHeight: 660
  },
  {
    id: 'bmr',
    slug: 'calculators/bmr',
    name: {
      en: 'BMR & TDEE Calorie Calculator',
      he: 'מחשבון BMR וצריכת קלוריות יומית',
      es: 'Calculadora de TMB y Calorías (TDEE)',
      fr: 'Calculateur de Métabolisme de Base (BMR)',
      ar: 'حاسبة معدل الأيض الأساسي والسعرات',
      ru: 'Калькулятор БМР и суточной нормы калорий'
    },
    description: {
      en: 'Compute Basal Metabolic Rate and daily calorie expenditure targets for weight maintenance, loss, or gain.',
      he: 'חישוב קצב חילוף החומרים הבסיסי והצריכה הקלורית היומית לחיטוב, שמירה או עלייה במשקל.',
      es: 'Calcula la tasa metabólica basal y gasto calórico diario según nivel de actividad física.',
      fr: 'Calculez votre métabolisme de base et vos besoins caloriques quotidiens selon l’activité.',
      ar: 'احسب معدل الأيض الأساسي واحتياجات السعرات اليومية لفقدان الوزن أو الحفاظ عليه.',
      ru: 'Расчет базового метаболизма (BMR) и суточного расхода калорий (TDEE) с учетом активности.'
    },
    category: 'Health & Fitness',
    icon: 'local_fire_department',
    defaultHeight: 660
  },
  {
    id: 'water-intake',
    slug: 'calculators/water-intake',
    name: {
      en: 'Daily Water Intake Calculator',
      he: 'מחשבון שתיית מים יומית מומלצת',
      es: 'Calculadora de Consumo Diario de Agua',
      fr: 'Calculateur d’Hydratation Quotidienne',
      ar: 'حاسبة احتياج الماء اليومي',
      ru: 'Калькулятор суточной нормы воды'
    },
    description: {
      en: 'Determine optimal daily hydration volume in liters and cups adjusted for weight, exercise, and climate.',
      he: 'חישוב כמות המים היומית המומלצת בליטרים ובכוסות לפי משקל גוף, אימונים ואקלים.',
      es: 'Determina los litros y vasos de agua diarios ideales según peso corporal, ejercicio y clima.',
      fr: 'Déterminez votre besoin quotidien en eau (litres et verres) selon poids, sport et climat.',
      ar: 'احسب كمية الماء المثالية يومياً باللترات والأكواب حسب الوزن والنشاط والمناخ.',
      ru: 'Определение оптимального объема воды в литрах и стаканах по весу, нагрузкам и климату.'
    },
    category: 'Health & Fitness',
    icon: 'water_drop',
    defaultHeight: 600
  },
  {
    id: 'date-difference',
    slug: 'calculators/date-difference',
    name: {
      en: 'Date Duration & Business Days Calculator',
      he: 'מחשבון הפרש תאריכים וימי עסקים',
      es: 'Calculadora de Días entre Fechas',
      fr: 'Calculateur de Durée et Jours Ouvrés',
      ar: 'حاسبة الفرق بين التواريخ وأيام العمل',
      ru: 'Калькулятор разницы дат и рабочих дней'
    },
    description: {
      en: 'Count exact calendar days, weeks, months, weekends, and working business days between two dates.',
      he: 'ספירת ימים מדויקת, שבועות, חודשים וימי עסקים פעילים בין שני תאריכים נבחרים.',
      es: 'Cuenta días calendario exactos, semanas, meses y días hábiles entre dos fechas.',
      fr: 'Comptez les jours exacts, semaines, mois et jours ouvrés entre deux dates données.',
      ar: 'احسب عدد الأيام والأسابيع والشهور وأيام العمل الدقيقة بين تاريخين محددين.',
      ru: 'Точный подсчет календарных дней, недель, месяцев и рабочих дней между двумя датами.'
    },
    category: 'Personal Tools',
    icon: 'date_range',
    defaultHeight: 620
  },
  {
    id: 'bill-splitter',
    slug: 'calculators/bill-splitter',
    name: {
      en: 'Group Bill & Tip Splitter',
      he: 'מחשבון פיצול חשבון מסעדה וטיפ',
      es: 'Divisor de Cuenta y Propina en Grupo',
      fr: 'Partage d’Addition et Pourboire',
      ar: 'حاسبة تقسيم الفاتورة والإكرامية',
      ru: 'Разделитель счета и чаевых'
    },
    description: {
      en: 'Split restaurant bills evenly or with custom diner weights, tax, and tip percentages.',
      he: 'חלוקת חשבון קבוצתית במסעדה כולל טיפ, הנחות או סכומים פרטניים לכל סועד.',
      es: 'Divide cuentas de restaurante de forma equitativa o personalizada incluyendo propina.',
      fr: 'Répartissez facilement l’addition entre convives avec pourboire et ajustements individuels.',
      ar: 'قسّم فاتورة المطعم بالتساوي أو حسب حصة كل شخص مع الإكرامية والضريبة.',
      ru: 'Удобное деление ресторанного счета между гостями с учетом чаевых и долей.'
    },
    category: 'Daily Living',
    icon: 'group',
    defaultHeight: 640
  },
  {
    id: 'currency-converter',
    slug: 'calculators/currency-converter',
    name: {
      en: 'Live Currency & FX Converter',
      he: 'ממיר מטבעות ושערי חליפין חיים',
      es: 'Conversor de Divisas en Tiempo Real',
      fr: 'Convertisseur de Devises en Direct',
      ar: 'محول العملات وأسعار الصرف المباشرة',
      ru: 'Конвертер валют по актуальному курсу'
    },
    description: {
      en: 'Convert USD, EUR, ILS, GBP, JPY, and major global currencies with live exchange rates and quick comparison.',
      he: 'המרת דולר, אירו, שקל, ליש״ט ומטבעות מרכזיים בעולם לפי שערים עדכניים בזמן אמת.',
      es: 'Convierte USD, EUR, ILS, GBP y divisas globales con tipos de cambio actualizados al instante.',
      fr: 'Convertissez USD, EUR, ILS, GBP et devises mondiales avec des taux de change actualisés.',
      ar: 'حوّل الدولار واليورو والشيكل والجنيه الإسترليني وأبرز العملات بأسعار صرف فورية.',
      ru: 'Быстрая конвертация USD, EUR, ILS, GBP, RUB и мировых валют по текущему курсу.'
    },
    category: 'Finance / Budgeting',
    icon: 'currency_exchange',
    defaultHeight: 620
  },
  {
    id: 'sleep-calculator',
    slug: 'calculators/sleep-calculator',
    name: {
      en: '90-Minute Sleep Cycle Calculator',
      he: 'מחשבון מחזורי שינה ושעת יקיצה',
      es: 'Calculadora de Ciclos de Sueño',
      fr: 'Calculateur de Cycles de Sommeil',
      ar: 'حاسبة دورات النوم الصحية',
      ru: 'Калькулятор циклов сна (90 минут)'
    },
    description: {
      en: 'Find optimal bedtimes or wake-up alarms aligned to natural 90-minute REM and deep sleep cycles.',
      he: 'מציאת שעות שינה והתעוררות אופטימליות המבוססות על מחזורי שינה טבעיים של 90 דקות.',
      es: 'Encuentra la hora ideal para dormir o despertar según ciclos naturales de sueño de 90 minutos.',
      fr: 'Trouvez l’heure idéale de coucher ou de réveil alignée sur les cycles naturels de 90 min.',
      ar: 'اعثر على أفضل أوقات النوم والاستيقاظ المتوافقة مع دورات النوم الطبيعية (90 دقيقة).',
      ru: 'Подбор идеального времени отхода ко сну или пробуждения по 90-минутным фазам сна.'
    },
    category: 'Health & Fitness',
    icon: 'bedtime',
    defaultHeight: 620
  },
  {
    id: 'cooking-timer',
    slug: 'calculators/cooking-timer',
    name: {
      en: 'Meat Roasting & Cooking Timer',
      he: 'מחשבון זמני צלייה ובישול בשר',
      es: 'Temporizador de Asado y Cocción de Carnes',
      fr: 'Calculateur de Temps de Cuisson des Viandes',
      ar: 'حاسبة وقت ودرجة طهي اللحوم',
      ru: 'Калькулятор времени запекания мяса'
    },
    description: {
      en: 'Compute oven temperature, resting duration, and exact roasting minutes by meat cut, weight, and doneness.',
      he: 'חישוב טמפרטורת תנור, זמן צלייה מדויק וזמן מנוחה לפי סוג הנתח, המשקל ומידת העשייה.',
      es: 'Calcula temperatura de horno, tiempo exacto de asado y reposo según corte, peso y punto.',
      fr: 'Calculez température du four, durée exacte et temps de repos selon viande, poids et cuisson.',
      ar: 'احسب حرارة الفرن ومدة الشواء والراحة الدقيقة حسب نوع اللحم والوزن ودرجة النضج.',
      ru: 'Точное время запекания, температура духовки и отдых мяса по виду отруба, весу и прожарке.'
    },
    category: 'Daily Living',
    icon: 'timer',
    defaultHeight: 640
  },
  {
    id: 'severance-pay',
    slug: 'calculators/severance-pay',
    name: {
      en: 'Severance Pay & Tenure Calculator',
      he: 'מחשבון פיצויי פיטורים ותק שכר',
      es: 'Calculadora de Indemnización por Despido',
      fr: 'Calculateur d’Indemnité de Licenciement',
      ar: 'حاسبة مكافأة نهاية الخدمة',
      ru: 'Калькулятор выходного пособия'
    },
    description: {
      en: 'Estimate statutory severance compensation, Section 14 accrued funds, and tax-exempt thresholds by tenure.',
      he: 'חישוב פיצויי פיטורים מלאים, השלמת סעיף 14, תקרת פטור ממס והודעה מוקדמת לפי ותק.',
      es: 'Estima la indemnización legal por antigüedad, compensaciones y tramos exentos de impuestos.',
      fr: 'Estimez l’indemnité légale de départ selon l’ancienneté, le salaire et les seuils fiscaux.',
      ar: 'احسب مكافأة نهاية الخدمة المستحقة وفترة الإشعار والجزء المعفى من الضريبة حسب الأقدمية.',
      ru: 'Расчет выходного пособия и компенсации при увольнении с учетом стажа, оклада и льгот.'
    },
    category: 'Work / Taxes',
    icon: 'work_history',
    defaultHeight: 660
  },
  {
    id: 'auto-loan',
    slug: 'calculators/auto-loan',
    name: {
      en: 'Auto Loan Payment Calculator',
      he: 'מחשבון הלוואה לרכב ותשלום חודשי',
      es: 'Calculadora de Préstamo Automotriz',
      fr: 'Calculateur de Crédit Auto',
      ar: 'حاسبة قرض السيارة والدفعة الشهرية',
      ru: 'Калькулятор автокредита'
    },
    description: {
      en: 'Calculate monthly vehicle loan installments, down payment impact, trade-in value, and total interest.',
      he: 'חישוב החזר חודשי להלוואת רכב, השפעת מקדמה, טרייד-אין ועלות הריבית הכוללת.',
      es: 'Calcula cuotas mensuales de préstamo para vehículo, efecto del enganche e interés total.',
      fr: 'Calculez vos mensualités de crédit auto, l’effet de l’apport et le coût total du prêt.',
      ar: 'احسب القسط الشهري لقرض السيارة وتأثير الدفعة المقدمة وإجمالي الفائدة المدفوعة.',
      ru: 'Расчет ежемесячного платежа по автокредиту с учетом первоначального взноса и ставки.'
    },
    category: 'Auto / Finance',
    icon: 'directions_car',
    defaultHeight: 660
  },
  {
    id: 'roi',
    slug: 'calculators/roi',
    name: {
      en: 'ROI & Annualized Return Calculator',
      he: 'מחשבון תשואה על השקעה (ROI)',
      es: 'Calculadora de Retorno de Inversión (ROI)',
      fr: 'Calculateur de Retour sur Investissement (ROI)',
      ar: 'حاسبة العائد على الاستثمار (ROI)',
      ru: 'Калькулятор доходности инвестиций (ROI)'
    },
    description: {
      en: 'Measure net profit, Return on Investment percentage, and annualized CAGR across multi-year horizons.',
      he: 'חישוב רווח נקי, אחוז תשואה על ההשקעה ותשואה שנתית משוקללת (CAGR) לאורך שנים.',
      es: 'Mide beneficio neto, porcentaje de retorno ROI y tasa anualizada CAGR por período.',
      fr: 'Mesurez le gain net, le pourcentage de ROI et le rendement annualisé (TCAC) sur la durée.',
      ar: 'قس صافي الربح ونسبة العائد على الاستثمار والعائد السنوي المركب عبر عدة سنوات.',
      ru: 'Оценка чистой прибыли, процента ROI и среднегодовой доходности (CAGR) за период.'
    },
    category: 'Finance / Investing',
    icon: 'insights',
    defaultHeight: 640
  },
  {
    id: 'margin',
    slug: 'calculators/margin',
    name: {
      en: 'Gross Margin & Markup Calculator',
      he: 'מחשבון מרווח רווח ותמחור (Margin)',
      es: 'Calculadora de Margen Comercial y Recargo',
      fr: 'Calculateur de Marge Brute et Coefficient',
      ar: 'حاسبة هامش الربح ونسبة الزيادة',
      ru: 'Калькулятор маржинальности и наценки'
    },
    description: {
      en: 'Convert cost of goods and selling price into gross profit margin, markup percentage, and unit profit.',
      he: 'חישוב אחוז רווח גולמי, תוספת תמחור (Markup) ורווח ליחידה מתוך עלות ומחיר מכירה.',
      es: 'Convierte costo y precio de venta en margen bruto, porcentaje de recargo y ganancia neta.',
      fr: 'Calculez marge brute, taux de marque, coefficient multiplicateur et bénéfice unitaire.',
      ar: 'حوّل التكلفة وسعر البيع إلى هامش ربح إجمالي ونسبة زيادة وربح صافي للوحدة.',
      ru: 'Расчет валовой маржи, торговой наценки и прибыли с единицы товара по себестоимости и цене.'
    },
    category: 'Math & Commerce',
    icon: 'storefront',
    defaultHeight: 620
  },
  {
    id: 'cap-rate',
    slug: 'calculators/cap-rate',
    name: {
      en: 'Real Estate Cap Rate & NOI Calculator',
      he: 'מחשבון תשואת נדל״ן (Cap Rate) ו-NOI',
      es: 'Calculadora de Tasa de Capitalización (Cap Rate)',
      fr: 'Calculateur de Taux de Capitalisation (Cap Rate)',
      ar: 'حاسبة معدل الرسملة العقاري (Cap Rate)',
      ru: 'Калькулятор ставки капитализации (Cap Rate)'
    },
    description: {
      en: 'Evaluate rental property capitalization rate, Net Operating Income (NOI), and annual operating expense ratio.',
      he: 'בדיקת כדאיות נכס מניב: חישוב תשואת שכירות נטו (Cap Rate) ורווח תפעולי שנתי (NOI).',
      es: 'Evalúa la tasa de capitalización inmobiliaria, ingreso operativo neto (NOI) y gastos anuales.',
      fr: 'Évaluez le taux de capitalisation locatif, le revenu net d’exploitation (NOI) et les charges.',
      ar: 'قيّم معدل الرسملة للعقار وصافي الدخل التشغيلي (NOI) ونسبة المصروفات السنوية.',
      ru: 'Оценка доходности арендной недвижимости, чистого операционного дохода (NOI) и Cap Rate.'
    },
    category: 'Finance / Real Estate',
    icon: 'apartment',
    defaultHeight: 660
  },
  {
    id: 'freelance-net-income',
    slug: 'calculators/freelance-net-income',
    name: {
      en: 'Freelancer & Self-Employed Net Income',
      he: 'מחשבון הכנסה נטו לעצמאים ופרילנסרים',
      es: 'Calculadora de Ingreso Neto para Freelancers',
      fr: 'Calculateur de Revenu Net Freelance',
      ar: 'حاسبة صافي دخل المستقلين والأعمال الحرة',
      ru: 'Калькулятор чистого дохода фрилансера'
    },
    description: {
      en: 'Estimate take-home income after business expenses, income tax brackets, social security, and pension.',
      he: 'הערכת רווח נקי ביד לעוסק מורשה/פטור לאחר הוצאות מוכרות, מס הכנסה, ביטוח לאומי ופנסיה.',
      es: 'Estima el ingreso neto tras deducir gastos operativos, impuestos sobre la renta y aportes.',
      fr: 'Estimez votre revenu net disponible après frais professionnels, cotisations et impôts.',
      ar: 'قدّر الدخل الصافي بعد خصم مصروفات العمل وضريبة الدخل والتأمينات الاجتماعية.',
      ru: 'Расчет чистого дохода самозанятого или ИП после вычета расходов, налогов и взносов.'
    },
    category: 'Work / Taxes',
    icon: 'laptop_mac',
    defaultHeight: 680
  },
  {
    id: 'debt-snowball',
    slug: 'calculators/debt-snowball',
    name: {
      en: 'Debt Snowball Payoff Planner',
      he: 'מחשבון סילוק חובות (שיטת כדור השלג)',
      es: 'Planificador Bola de Nieve para Deudas',
      fr: 'Planificateur Boule de Neige pour Dettes',
      ar: 'مخطط سداد الديون (طريقة كرة الثلج)',
      ru: 'Калькулятор закрытия долгов (снежный ком)'
    },
    description: {
      en: 'Roll freed payments into remaining balances across multiple debts to accelerate freedom dates and cut interest.',
      he: 'איחוד וסילוק מדורג של מספר הלוואות במקביל בשיטת כדור השלג לקיצור משך החוב והריבית.',
      es: 'Acelera la eliminación de múltiples deudas reinvirtiendo cuotas liberadas para ahorrar intereses.',
      fr: 'Accélérez le remboursement de vos dettes en réallouant les mensualités libérées chaque mois.',
      ar: 'سرّع سداد الديون المتعددة عبر تدوير الدفعات المتحررة لتقليل إجمالي الفوائد وتقصير المدة.',
      ru: 'План ускоренного закрытия нескольких кредитов методом снежного кома со снижением переплаты.'
    },
    category: 'Finance / Budgeting',
    icon: 'ac_unit',
    defaultHeight: 700
  },
  {
    id: 'fuel-split',
    slug: 'calculators/fuel-split',
    name: {
      en: 'Road Trip Fuel & Cost Splitter',
      he: 'מחשבון עלות דלק והתחלקות בנסיעה',
      es: 'Calculadora de Combustible y Gastos de Viaje',
      fr: 'Calculateur de Carburant et Coût de Trajet',
      ar: 'حاسبة تكلفة الوقود وتقاسم الرحلة',
      ru: 'Калькулятор расхода топлива и цены поездки'
    },
    description: {
      en: 'Calculate total fuel cost by trip distance, MPG or L/100km economy, and per-passenger share.',
      he: 'חישוב עלות דלק לנסיעה לפי מרחק, צריכת רכב ממוצעת, מחיר לליטר וחלוקה שווה בין נוסעים.',
      es: 'Calcula costo total de gasolina por distancia, consumo y reparto equitativo entre pasajeros.',
      fr: 'Calculez le coût total du carburant selon distance, consommation et partage entre passagers.',
      ar: 'احسب تكلفة الوقود الإجمالية حسب المسافة واستهلاك السيارة وحصة كل راكب في الرحلة.',
      ru: 'Расчет стоимости бензина на поездку по расстоянию, расходу и деление трат между пассажирами.'
    },
    category: 'Daily Living',
    icon: 'local_gas_station',
    defaultHeight: 620
  },
  {
    id: 'goal-savings',
    slug: 'calculators/goal-savings',
    name: {
      en: 'Financial Goal Savings Calculator',
      he: 'מחשבון חיסכון ליעד כספי מוגדר',
      es: 'Calculadora de Ahorro para Metas',
      fr: 'Calculateur d’Épargne par Objectif',
      ar: 'حاسبة الادخار لتحقيق هدف مالي',
      ru: 'Калькулятор накопления на финансовую цель'
    },
    description: {
      en: 'Calculate the required monthly deposit or timeline to reach a target savings sum with compound interest.',
      he: 'חישוב ההפקדה החודשית הנדרשת או זמן ההגעה לסכום יעד כולל תשואת ריבית דריבית.',
      es: 'Calcula el depósito mensual necesario o plazo exacto para alcanzar tu meta con interés compuesto.',
      fr: 'Calculez l’épargne mensuelle requise ou la durée nécessaire pour atteindre votre objectif.',
      ar: 'احسب الإيداع الشهري المطلوب أو المدة الزمنية للوصول إلى هدف الادخار مع الفائدة المركبة.',
      ru: 'Расчет необходимого ежемесячного взноса или срока для достижения целевой суммы накоплений.'
    },
    category: 'Finance / Investing',
    icon: 'flag',
    defaultHeight: 660
  },
  {
    id: 'download-time',
    slug: 'calculators/download-time',
    name: {
      en: 'File Download & Transfer Time Calculator',
      he: 'מחשבון זמן הורדה והעברת קבצים',
      es: 'Calculadora de Tiempo de Descarga',
      fr: 'Calculateur de Temps de Téléchargement',
      ar: 'حاسبة وقت تنزيل ونقل الملفات',
      ru: 'Калькулятор времени загрузки файлов'
    },
    description: {
      en: 'Estimate transfer duration from file size (MB, GB, TB) and network bandwidth in Mbps or Gbps.',
      he: 'חישוב זמן הורדה או העלאה משוער לפי גודל קובץ ומהירות חיבור האינטרנט ב-Mbps או Gbps.',
      es: 'Estima la duración de descarga según el tamaño del archivo y velocidad de red en Mbps o Gbps.',
      fr: 'Estimez la durée de transfert selon la taille du fichier et le débit réseau en Mbps ou Gbps.',
      ar: 'احسب مدة تنزيل أو رفع الملفات بناءً على الحجم وسرعة الاتصال بالميجابت أو الجيجابت.',
      ru: 'Оценка времени скачивания и передачи файла по его объему и пропускной способности сети.'
    },
    category: 'Computer Science',
    icon: 'cloud_download',
    defaultHeight: 600
  },
  {
    id: 'peltier-cooling',
    slug: 'calculators/peltier-cooling',
    name: {
      en: 'Peltier Thermoelectric Cooling (TEC)',
      he: 'מחשבון קירור תרמו-אלקטרי פלטייר (TEC)',
      es: 'Calculadora de Enfriamiento Peltier (TEC)',
      fr: 'Calculateur Thermique Peltier (TEC)',
      ar: 'حاسبة التبريد الكهروحراري بلتيير (TEC)',
      ru: 'Калькулятор элемента Пельтье (TEC)'
    },
    description: {
      en: 'Compute TEC cooling capacity (Qc), electrical power input, heat rejection, and Coefficient of Performance.',
      he: 'חישוב תפוקת קירור (Qc), הספק חשמלי, פליטת חום ומקדם יעילות (COP) לרכיבי פלטייר.',
      es: 'Calcula capacidad frigorífica (Qc), potencia eléctrica, disipación térmica y COP en módulos TEC.',
      fr: 'Calculez capacité de refroidissement (Qc), puissance absorbée, rejet thermique et COP.',
      ar: 'احسب سعة التبريد (Qc) والطاقة الكهربائية وتبديد الحرارة ومعامل الأداء لوحدات بلتيير.',
      ru: 'Инженерный расчет холодопроизводительности (Qc), энергопотребления и КПД (COP) модулей Пельтье.'
    },
    category: 'Science & Engineering',
    icon: 'ac_unit',
    defaultHeight: 680
  },
  {
    id: 'rent-vs-buy',
    slug: 'calculators/rent-vs-buy',
    name: {
      en: 'Rent vs Buy Home Wealth Calculator',
      he: 'מחשבון השוואת שכירות מול רכישת דירה',
      es: 'Calculadora Alquilar vs Comprar Vivienda',
      fr: 'Calculateur Louer ou Acheter un Logement',
      ar: 'حاسبة مقارنة الإيجار مقابل شراء منزل',
      ru: 'Калькулятор: аренда или покупка жилья'
    },
    description: {
      en: 'Compare long-term net worth between renting and investing equity versus homeownership and mortgage build-up.',
      he: 'השוואת הון עצמי צבור לטווח ארוך בין מגורים בשכירות והשקעת ההון מול רכישה עם משכנתא.',
      es: 'Compara el patrimonio neto a largo plazo entre alquilar e invertir frente a comprar con hipoteca.',
      fr: 'Comparez le patrimoine net à long terme entre location investie et achat immobilier financé.',
      ar: 'قارن صافي الثروة طويل الأمد بين الاستئجار مع الاستثمار مقابل شراء عقار بالرهن.',
      ru: 'Сравнение долгосрочного капитала при аренде с инвестированием и покупке жилья в ипотеку.'
    },
    category: 'Finance / Real Estate',
    icon: 'compare_arrows',
    defaultHeight: 720
  },
  {
    id: 'stock-options-rsu',
    slug: 'calculators/stock-options-rsu',
    name: {
      en: 'Stock Options & RSU Equity Calculator',
      he: 'מחשבון אופציות, RSU ומס סעיף 102',
      es: 'Calculadora de Opciones sobre Acciones y RSU',
      fr: 'Calculateur de Stock-Options et RSU',
      ar: 'حاسبة خيارات الأسهم ووحدات RSU',
      ru: 'Калькулятор опционов и RSU с учетом налогов'
    },
    description: {
      en: 'Model 4-year vesting schedules, strike costs, dilution impact, Section 102 capital gains tax, and exit net.',
      he: 'סימולטור הבשלת אופציות ו-RSU ל-4 שנים, תוספת מימוש, דילול, מס סעיף 102 ונטו באקזיט.',
      es: 'Simula calendarios de vesting a 4 años, precio de ejercicio, dilución e impuesto de salida neta.',
      fr: 'Modélisez le calendrier de vesting sur 4 ans, dilution, fiscalité et gain net à la sortie.',
      ar: 'احسب جدول استحقاق الأسهم لـ 4 سنوات وسعر التنفيذ والتخفيف والضريبة وصافي الربح.',
      ru: 'Расчет 4-летнего графика вестинга опционов и RSU, цены страйка, размытия и налога при выходе.'
    },
    category: 'Work / Taxes',
    icon: 'candlestick_chart',
    defaultHeight: 740
  },
  {
    id: 'purchase-appreciation-tax',
    slug: 'calculators/purchase-appreciation-tax',
    name: {
      en: 'Property Purchase & Appreciation Tax',
      he: 'מחשבון מס רכישה ומס שבח מקרקעין',
      es: 'Calculadora de Impuesto de Compra y Plusvalía',
      fr: 'Calculateur Droits d’Achat et Plus-Value Immobilière',
      ar: 'حاسبة ضريبة شراء العقار والأرباح الرأسمالية',
      ru: 'Калькулятор налога на покупку и прирост стоимости'
    },
    description: {
      en: 'Compute tiered property purchase tax brackets (single vs additional home) and linear appreciation tax.',
      he: 'חישוב מדרגות מס רכישה (דירה יחידה או נוספת) ומס שבח ליניארי כולל ניכוי הוצאות מוכרות.',
      es: 'Calcula tramos progresivos de impuesto de compra y plusvalía inmobiliaria con gastos deducibles.',
      fr: 'Calculez les tranches de droits d’acquisition et l’impôt sur la plus-value avec frais déductibles.',
      ar: 'احسب شرائح ضريبة شراء العقار وضريبة التحسين الرأسمالي مع خصم النفقات المعترف بها.',
      ru: 'Расчет ступенчатых ставок налога на покупку недвижимости и налога на прирост капитала.'
    },
    category: 'Finance / Real Estate',
    icon: 'real_estate_agent',
    defaultHeight: 720
  },
  {
    id: 'employer-cost',
    slug: 'calculators/employer-cost',
    name: {
      en: 'Employer Total Cost vs Net Salary',
      he: 'מחשבון עלות מעסיק מלאה מול שכר נטו',
      es: 'Calculadora de Costo Patronal vs Salario Neto',
      fr: 'Calculateur Coût Employeur vs Salaire Net',
      ar: 'حاسبة تكلفة صاحب العمل مقابل صافي الراتب',
      ru: 'Калькулятор полной стоимости найма и зарплаты нетто'
    },
    description: {
      en: 'Break down gross salary, employer social contributions, pension, study fund, taxes, and employee net pay.',
      he: 'פירוט מלא של עלות המעסיק הכוללת (פנסיה, קרן השתלמות, פיצויים וביטוח לאומי) מול שכר נטו.',
      es: 'Desglosa salario bruto, aportes patronales, pensión, impuestos y salario neto del empleado.',
      fr: 'Détaillez salaire brut, cotisations patronales, retraite, impôts et salaire net perçu.',
      ar: 'تفصيل شامل لتكلفة صاحب العمل الإجمالية والمعاش والتأمينات والضرائب وصافي راتب الموظف.',
      ru: 'Подробный разбор брутто-оклада, взносов работодателя, пенсионных отчислений и суммы на руки.'
    },
    category: 'Work / Taxes',
    icon: 'badge',
    defaultHeight: 720
  },
  {
    id: 'pregnancy-calculator',
    slug: 'calculators/pregnancy-calculator',
    name: {
      en: 'Pregnancy Week & Due Date Calculator',
      he: 'מחשבון הריון, שבוע ותאריך לידה משוער',
      es: 'Calculadora de Embarazo y Fecha de Parto',
      fr: 'Calculateur de Grossesse et Date d’Accouchement',
      ar: 'حاسبة الحمل وأسابيع الجنين وموعد الولادة',
      ru: 'Калькулятор срока беременности и даты родов'
    },
    description: {
      en: 'Track gestational age, estimated due date (EDD), trimester progress, and prenatal scan milestones.',
      he: 'חישוב גיל ההריון המדויק, תאריך לידה משוער, שליש נוכחי ואבני דרך לבדיקות רפואיות.',
      es: 'Calcula edad gestacional, fecha probable de parto (FPP), trimestre y hitos prenatales clave.',
      fr: 'Suivez l’âge gestationnel, la date prévue d’accouchement, le trimestre et le suivi prénatal.',
      ar: 'احسب عمر الحمل وتاريخ الولادة المتوقع والثلث الحالي ومعالم المتابعة الطبية.',
      ru: 'Расчет акушерского срока беременности, ПДР, триместра и календаря пренатальных обследований.'
    },
    category: 'Health & Fitness',
    icon: 'pregnant_woman',
    defaultHeight: 700
  },
  {
    id: 'qr-poster-studio',
    slug: 'calculators/qr-poster-studio',
    name: {
      en: 'QR Poster & Wi-Fi Sign Studio',
      he: 'מחולל שלטי QR ו-Wi-Fi להדפסה',
      es: 'Estudio de Póster QR y Wi-Fi',
      fr: 'Studio Affiches QR & Wi-Fi',
      ar: 'استوديو ملصقات QR و Wi-Fi',
      ru: 'Конструктор QR-постеров и Wi-Fi'
    },
    description: {
      en: 'Create scannable Wi-Fi join signs, WhatsApp links, vCards, and A4 printable posters 100% locally.',
      he: 'יצירת שלט סריקה ל-Wi-Fi, קישורי וואטסאפ, כרטיסי ביקור ושלטים להדפסה בדפדפן.',
      es: 'Crea carteles Wi-Fi escaneables, enlaces WhatsApp, vCards y pósters A4 para imprimir.',
      fr: 'Générez affiches Wi-Fi scannables, liens WhatsApp, fiches vCard et posters A4.',
      ar: 'أنشئ لافتات Wi-Fi وروابط واتساب وبطاقات vCard وملصقات A4 للطباعة محلياً.',
      ru: 'Создавайте таблички Wi-Fi, ссылки WhatsApp, визитки vCard и плакаты A4 локально.'
    },
    category: 'Tech & Design',
    icon: 'qr_code_2',
    defaultHeight: 720
  },
  {
    id: 'tire-size-comparator',
    slug: 'calculators/tire-size-comparator',
    name: {
      en: 'Tire Size & Speedometer Comparator',
      he: 'מחשבון השוואת מידות צמיגים',
      es: 'Comparador de Neumáticos',
      fr: 'Comparateur de Pneus',
      ar: 'مقارن مقاسات الإطارات',
      ru: 'Шинный калькулятор'
    },
    description: {
      en: 'Compare outer tire diameter, sidewall, ground clearance, and actual speedometer error (±3% rule).',
      he: 'השוואת קוטר גלגל, גובה דופן, מרווח גחון וסטיית מד מהירות בין מידות צמיגים.',
      es: 'Compara diámetro total, perfil, altura al suelo y error de velocímetro con control ±3%.',
      fr: 'Comparez diamètre total, flanc, garde au sol et écart compteur avec tolérance ±3%.',
      ar: 'قارن القطر الخارجي للإطار والخلوص الأرضي وفرق قراءة عداد السرعة بدقة.',
      ru: 'Сравнение диаметра шин, профиля, клиренса и погрешности спидометра (±3%).'
    },
    category: 'Automotive & Everyday',
    icon: 'tire_repair',
    defaultHeight: 680
  },
  {
    id: 'air-fryer-converter',
    slug: 'calculators/air-fryer-converter',
    name: {
      en: 'Air Fryer ↔ Oven & Pan Converter',
      he: 'ממיר מתכונים לאייר פריי ותנור',
      es: 'Conversor Air Fryer ↔ Horno',
      fr: 'Convertisseur Air Fryer ↔ Four',
      ar: 'محول القلاية الهوائية والفرن',
      ru: 'Конвертер для аэрогриля и духовки'
    },
    description: {
      en: 'Convert oven recipes to Air Fryer temperatures and times instantly plus scale round cake pans.',
      he: 'המרת זמנים וטמפרטורות בין תנור ל-Air Fryer והכפלת תבניות אפייה לפי שטח.',
      es: 'Convierte temperatura y minutos entre horno y freidora de aire y escala moldes.',
      fr: 'Convertissez température et durée entre four et Air Fryer et adaptez vos moules.',
      ar: 'تحويل فوري لحرارة ووقت الوصفات بين الفرن والقلاية الهوائية وتكبير الصواني.',
      ru: 'Пересчет градусов и времени между духовкой и аэрогрилем и пересчет форм.'
    },
    category: 'Kitchen & Lifestyle',
    icon: 'cooking',
    defaultHeight: 620
  },
  {
    id: 'ac-btu-estimator',
    slug: 'calculators/ac-btu-estimator',
    name: {
      en: 'Room AC BTU & kWh Estimator',
      he: 'מחשבון תפוקת מזגן (BTU) לחדר',
      es: 'Calculadora BTU Aire Acondicionado',
      fr: 'Calculateur BTU Climatiseur',
      ar: 'حاسبة قدرة المكيف (BTU)',
      ru: 'Калькулятор мощности кондиционера BTU'
    },
    description: {
      en: 'Calculate optimal air conditioner BTU/h, tonnage, kW, and estimated monthly electricity bill.',
      he: 'חישוב תפוקת מיזוג מומלצת (BTU, כוח סוס וקילוואט) ועלות חשמל חודשית לחדר.',
      es: 'Estima frigorías, BTU/h, toneladas y gasto eléctrico mensual según el tamaño de la sala.',
      fr: 'Estimez la puissance de climatisation requise en BTU/h, kW et le coût mensuel.',
      ar: 'احسب سعة التبريد المطلوبة للغرفة بالـ BTU والطن والكيلوواط وتكلفة الكهرباء.',
      ru: 'Подбор мощности сплит-системы (BTU/кВт) и расчет ежемесячного расхода энергии.'
    },
    category: 'Home & Energy',
    icon: 'ac_unit',
    defaultHeight: 640
  },
  {
    id: 'sqlite-csv-explorer',
    slug: 'calculators/sqlite-csv-explorer',
    name: {
      en: 'Browser SQLite & CSV SQL Explorer',
      he: 'סייר SQLite וקבצי CSV בדפדפן',
      es: 'Explorador SQLite y CSV Local',
      fr: 'Explorateur SQLite & CSV Local',
      ar: 'مستكشف SQLite وملفات CSV',
      ru: 'SQLite и CSV-обозреватель'
    },
    description: {
      en: 'Query CSV, TSV, JSON, Excel, and SQLite databases directly in your browser with sql.js and safe exports.',
      he: 'הרצת שאילתות SQL על קבצי CSV, JSON, אקסל ו-SQLite ישירות בדפדפן בפרטיות מלאה.',
      es: 'Consulta archivos CSV, JSON, Excel y SQLite localmente en tu navegador con sql.js.',
      fr: 'Interrogez vos fichiers CSV, JSON, Excel et SQLite localement dans le navigateur.',
      ar: 'نفّذ استعلامات SQL على ملفات CSV وJSON وExcel وSQLite محلياً داخل المتصفح.',
      ru: 'SQL-запросы к CSV, TSV, JSON, Excel и SQLite прямо в браузере без отправки файлов.'
    },
    category: 'Tech & Data',
    icon: 'database',
    defaultHeight: 720
  },
  {
    id: 'data-recipe-studio',
    slug: 'calculators/data-recipe-studio',
    name: {
      en: 'Data Recipe Pipeline Studio',
      he: 'סטודיו צינור המרות מידע',
      es: 'Estudio de Recetas de Datos',
      fr: 'Studio de Recettes de Données',
      ar: 'استوديو وصفات البيانات',
      ru: 'Студия цепочек данных'
    },
    description: {
      en: 'Chain 39 encoding, format, text, hash, and inspection transforms with Auto-Bake and shareable links.',
      he: 'שרשרת מודולרית של 39 פעולות קידוד, פורמט, טקסט, Hash ובדיקה בדפדפן.',
      es: 'Encadena 39 operaciones de codificación, formato, texto, hash e inspección.',
      fr: 'Enchaînez 39 opérations d’encodage, format, texte, hash et inspection en local.',
      ar: 'اربط 39 عملية ترميز وتنسيق ونصوص وتجزئة وفحص داخل المتصفح.',
      ru: 'Цепочка из 39 локальных операций кодирования, форматов, текста и хэшей.'
    },
    category: 'Tech & Data',
    icon: 'tune',
    defaultHeight: 720
  },
  {
    id: 'jwt-decoder',
    slug: 'calculators/jwt-decoder',
    name: {
      en: 'JWT Token Decoder & Inspector',
      he: 'מפענח טוקן JWT מקומי',
      es: 'Decodificador JWT Local',
      fr: 'Décodeur JWT Hors Ligne',
      ar: 'مفكك رموز JWT المحلي',
      ru: 'Декодер JWT-токенов'
    },
    description: {
      en: 'Decode JWT headers, payloads, and iat/nbf/exp timestamps privately inside your browser.',
      he: 'פענוח כותרת ותוכן JWT ובדיקת תאריכי iat/nbf/exp בדפדפן ללא שליחה לשרת.',
      es: 'Decodifica cabeceras, payloads y marcas de tiempo JWT localmente en tu navegador.',
      fr: 'Décodez localement les en-têtes, payloads et dates d’expiration de vos jetons JWT.',
      ar: 'فك تشفير رأس ومحتوى JWT وفحص الصلاحية داخل المتصفح بأمان.',
      ru: 'Локальная расшифровка заголовка, payload и сроков действия токенов JWT.'
    },
    category: 'Tech & Data',
    icon: 'key',
    defaultHeight: 620
  },
  {
    id: 'hash-encoding-lab',
    slug: 'calculators/hash-encoding-lab',
    name: {
      en: 'Hash, HMAC & Encoding Lab',
      he: 'מעבדת Hash, HMAC וקידודים',
      es: 'Laboratorio Hash y Codificación',
      fr: 'Laboratoire Hash & Encodage',
      ar: 'مختبر Hash وHMAC والترميز',
      ru: 'Лаборатория хэшей и кодировок'
    },
    description: {
      en: 'Compute SHA-256/512/1, MD5, CRC-32, HMAC-SHA256, Base64/Hex/URL, and Shannon entropy offline.',
      he: 'חישוב מיידי של SHA-256/512/1, MD5, CRC-32, HMAC-SHA256, Base64/Hex/URL ואנטרופיה.',
      es: 'Calcula SHA-256/512/1, MD5, CRC-32, HMAC-SHA256, Base64/Hex/URL y entropía.',
      fr: 'Calculez SHA-256/512/1, MD5, CRC-32, HMAC-SHA256, Base64/Hex/URL et entropie.',
      ar: 'احسب SHA-256/512/1 وMD5 وCRC-32 وHMAC-SHA256 وBase64 وHex وURL محلياً.',
      ru: 'Вычисление SHA-256/512/1, MD5, CRC-32, HMAC-SHA256, Base64/Hex/URL и энтропии.'
    },
    category: 'Tech & Data',
    icon: 'fingerprint',
    defaultHeight: 640
  }
];

export interface ColorPreset {
  id: string;
  name: { en: string; he: string; es: string; fr: string; ar: string; ru: string };
  primary: string;
  accent: string;
  theme: 'light' | 'dark';
}

export const THEME_PALETTES: ColorPreset[] = [
  {
    id: 'emerald-pro',
    name: { en: 'Emerald Brand (Default)', he: 'ירוק אמרלד מותגי (ברירת מחדל)', es: 'Verde Esmeralda Pro', fr: 'Émeraude Pro', ar: 'زمردي احترافي', ru: 'Изумрудный бренд' },
    primary: '#006B5B',
    accent: '#10B981',
    theme: 'light'
  },
  {
    id: 'sapphire-blue',
    name: { en: 'Sapphire Modern Blue', he: 'כחול ספיר מודרני', es: 'Azul Zafiro Moderno', fr: 'Bleu Saphir Moderne', ar: 'أزرق ياقوتي حديث', ru: 'Сапфировый синий' },
    primary: '#1E40AF',
    accent: '#3B82F6',
    theme: 'light'
  },
  {
    id: 'indigo-violet',
    name: { en: 'Royal Indigo & Purple', he: 'אינדיגו וסגול מלכותי', es: 'Índigo Real', fr: 'Indigo Royal', ar: 'نيلي ملكي', ru: 'Королевский индиго' },
    primary: '#4F46E5',
    accent: '#8B5CF6',
    theme: 'light'
  },
  {
    id: 'sunset-amber',
    name: { en: 'Sunset Amber & Orange', he: 'כתום שקיעה חם', es: 'Ámbar Cálido', fr: 'Ambre Couchant', ar: 'عنبري دافئ', ru: 'Янтарный закат' },
    primary: '#C2410C',
    accent: '#F97316',
    theme: 'light'
  },
  {
    id: 'obsidian-dark',
    name: { en: 'Obsidian Night (Dark Mode)', he: 'שחור אובסידיאן (מצב כהה)', es: 'Obsidiana Oscuro', fr: 'Noir Obsidienne', ar: 'أوبسيديان ليلي', ru: 'Темный обсидиан' },
    primary: '#10B981',
    accent: '#059669',
    theme: 'dark'
  }
];

export interface EmbedOptions {
  widget: WidgetOption;
  widgetLang: string;
  uiLang?: string;
  width: string;
  height: number;
  theme: 'light' | 'dark';
  primaryColor?: string;
  accentColor?: string;
  borderRadius?: number;
  shadow?: 'none' | 'subtle' | 'elevated' | 'deep';
  fontFamily?: string;
  showBorder?: boolean;
  includeBacklink: boolean;
}

export function buildRelativeEmbedUrl(
  slug: string,
  lang: string,
  theme: 'light' | 'dark' = 'light',
  customization?: { primaryColor?: string; accentColor?: string; borderRadius?: number }
): string {
  const baseSlug = slug.startsWith('/') ? slug : `/${slug}`;
  let url = `${localizePath(lang, baseSlug)}?embed=true`;
  if (theme === 'dark') url += '&theme=dark';
  if (customization?.primaryColor) {
    url += `&primary=${encodeURIComponent(customization.primaryColor.replace('#', ''))}`;
  }
  if (customization?.borderRadius !== undefined) {
    url += `&radius=${customization.borderRadius}`;
  }
  return url;
}

export function buildEmbedUrl(
  slug: string,
  lang: string,
  theme: 'light' | 'dark' = 'light',
  customization?: { primaryColor?: string; accentColor?: string; borderRadius?: number }
): string {
  const baseSlug = slug.startsWith('/') ? slug : `/${slug}`;
  let url = `${buildFullCanonicalUrl(lang, baseSlug)}?embed=true`;
  if (theme === 'dark') url += '&theme=dark';
  if (customization?.primaryColor && customization.primaryColor !== '#006B5B') {
    url += `&primary=${encodeURIComponent(customization.primaryColor.replace('#', ''))}`;
  }
  if (customization?.borderRadius !== undefined && customization.borderRadius !== 16) {
    url += `&radius=${customization.borderRadius}`;
  }
  return url;
}

export function buildCanonicalUrl(slug: string, lang: string): string {
  const baseSlug = slug.startsWith('/') ? slug : `/${slug}`;
  return buildFullCanonicalUrl(lang, baseSlug);
}

export function getShadowCss(shadow: 'none' | 'subtle' | 'elevated' | 'deep' = 'elevated'): string {
  switch (shadow) {
    case 'none':
      return 'none';
    case 'subtle':
      return '0 2px 8px -1px rgba(0, 0, 0, 0.04)';
    case 'deep':
      return '0 20px 35px -5px rgba(0, 0, 0, 0.15), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
    case 'elevated':
    default:
      return '0 8px 24px -2px rgba(0, 0, 0, 0.08)';
  }
}

export function generateIframeCode(options: EmbedOptions): string {
  const {
    widget,
    widgetLang,
    uiLang = 'en',
    width,
    height,
    theme,
    primaryColor,
    accentColor,
    borderRadius = 16,
    shadow = 'elevated',
    showBorder = true,
    includeBacklink
  } = options;

  const embedUrl = buildEmbedUrl(widget.slug, widgetLang, theme, { primaryColor, accentColor, borderRadius });
  const canonicalUrl = buildCanonicalUrl(widget.slug, widgetLang);
  const widgetTitle = widget.name[uiLang as keyof typeof widget.name] || widget.name.en;
  const poweredByText =
    uiLang === 'he'
      ? 'מופעל ע״י'
      : uiLang === 'es'
      ? 'Desarrollado por'
      : uiLang === 'fr'
      ? 'Propulsé par'
      : uiLang === 'ar'
      ? 'مشغل بواسطة'
      : uiLang === 'ru'
      ? 'Работает на'
      : 'Powered by';

  const borderStyle = showBorder ? (theme === 'dark' ? 'border: 1px solid #334155;' : 'border: 1px solid #e5e7eb;') : 'border: none;';
  const shadowValue = getShadowCss(shadow);
  const linkColor = primaryColor || '#006B5B';

  return `<iframe 
  src="${embedUrl}" 
  width="${width}" 
  height="${height}" 
  frameborder="0" 
  loading="lazy" 
  title="${widgetTitle}" 
  style="${borderStyle} border-radius: ${borderRadius}px; width: ${width}; max-width: 100%; box-shadow: ${shadowValue};"
></iframe>${
    includeBacklink
      ? `\n<p style="font-size: 12px; color: ${theme === 'dark' ? '#94a3b8' : '#6b7280'}; margin-top: 8px; text-align: center; font-family: system-ui, sans-serif;">
  ${poweredByText} <a href="${canonicalUrl}" target="_blank" rel="noopener noreferrer" style="color: ${linkColor}; text-decoration: underline; font-weight: 600;">GlobalCalc Pro</a>
</p>`
      : ''
  }`;
}

export function generateReactCode(options: EmbedOptions): string {
  const {
    widget,
    widgetLang,
    uiLang = 'en',
    width,
    height,
    theme,
    primaryColor,
    accentColor,
    borderRadius = 16,
    shadow = 'elevated',
    showBorder = true,
    includeBacklink
  } = options;

  const embedUrl = buildEmbedUrl(widget.slug, widgetLang, theme, { primaryColor, accentColor, borderRadius });
  const canonicalUrl = buildCanonicalUrl(widget.slug, widgetLang);
  const componentName = widget.id.replace(/-/g, '').charAt(0).toUpperCase() + widget.id.replace(/-/g, '').slice(1) + 'Widget';
  const widgetTitle = widget.name[uiLang as keyof typeof widget.name] || widget.name.en;
  const poweredByText =
    uiLang === 'he'
      ? 'מופעל ע״י'
      : uiLang === 'es'
      ? 'Desarrollado por'
      : uiLang === 'fr'
      ? 'Propulsé par'
      : uiLang === 'ar'
      ? 'مشغل بواسطة'
      : uiLang === 'ru'
      ? 'Работает на'
      : 'Powered by';

  const shadowValue = getShadowCss(shadow);
  const borderColor = showBorder ? (theme === 'dark' ? '#334155' : '#e5e7eb') : 'transparent';
  const linkColor = primaryColor || '#006B5B';

  return `import React from 'react';

export function ${componentName}() {
  return (
    <div style={{ width: '${width}', maxWidth: '100%', margin: '0 auto' }}>
      <iframe
        src="${embedUrl}"
        width="100%"
        height="${height}"
        frameBorder="0"
        loading="lazy"
        title="${widgetTitle}"
        style={{
          border: '1px solid ${borderColor}',
          borderRadius: '${borderRadius}px',
          boxShadow: '${shadowValue}',
          width: '100%'
        }}
      />
      ${
        includeBacklink
          ? `<p style={{ fontSize: '12px', color: '${theme === 'dark' ? '#94a3b8' : '#6b7280'}', marginTop: '8px', textAlign: 'center' }}>
        ${poweredByText}{' '}
        <a href="${canonicalUrl}" target="_blank" rel="noopener noreferrer" style={{ color: '${linkColor}', fontWeight: 600 }}>
          GlobalCalc Pro
        </a>
      </p>`
          : ''
      }
    </div>
  );
}`;
}

export function generateWordPressCode(options: EmbedOptions): string {
  const iframe = generateIframeCode(options);
  return `<!-- WordPress Custom HTML Block: Paste the following directly -->\n${iframe}`;
}

export function generateWebComponentCode(options: EmbedOptions): string {
  const { widget, widgetLang, uiLang = 'en', width, height, theme, primaryColor, accentColor, borderRadius = 16, shadow = 'elevated', showBorder = true, includeBacklink } = options;
  const embedUrl = buildEmbedUrl(widget.slug, widgetLang, theme, { primaryColor, accentColor, borderRadius });
  const canonicalUrl = buildCanonicalUrl(widget.slug, widgetLang);
  const widgetTitle = widget.name[uiLang as keyof typeof widget.name] || widget.name.en;
  const shadowValue = getShadowCss(shadow);
  const borderColor = showBorder ? (theme === 'dark' ? '#334155' : '#e5e7eb') : 'transparent';
  const linkColor = primaryColor || '#006B5B';

  return `<!-- GlobalCalc Pro Interactive Widget Container -->
<div class="gcp-calc-widget" style="width: ${width}; max-width: 100%; margin: 0 auto;">
  <iframe 
    src="${embedUrl}" 
    width="100%" 
    height="${height}" 
    style="border: 1px solid ${borderColor}; border-radius: ${borderRadius}px; box-shadow: ${shadowValue}; width: 100%; display: block;" 
    frameborder="0" 
    loading="lazy" 
    title="${widgetTitle}">
  </iframe>
  ${includeBacklink ? `<div style="text-align: center; margin-top: 6px; font-size: 11px; font-family: sans-serif; color: #888;">Powered by <a href="${canonicalUrl}" target="_blank" rel="noopener noreferrer" style="color: ${linkColor}; text-decoration: none; font-weight: bold;">GlobalCalc Pro</a></div>` : ''}
</div>`;
}

