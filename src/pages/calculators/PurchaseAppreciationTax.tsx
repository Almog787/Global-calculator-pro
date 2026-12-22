import React from 'react';
import { useUrlState } from '../../hooks/useUrlState';
import { useI18n } from '../../contexts/i18n';
import { calculatePurchaseTax, calculateAppreciationTax } from '../../lib/math/finance';
import { trackCalculation } from '../../lib/analytics';
import {
  Building2,
  Home,
  Receipt,
  Percent,
  TrendingUp,
  HelpCircle,
  CheckCircle2,
  Coins
} from 'lucide-react';

const localDict = {
  en: {
    title: 'Real Estate Purchase & Appreciation Tax Calculator',
    subtitle: 'Israel & Global Property Taxes: Tiered Purchase Tax & Linear Appreciation Tax',
    description: 'Calculate official Israel real estate purchase tax brackets (single home vs additional investor home) and linear property appreciation tax with deductible expenses and exemptions.',
    tabPurchaseTax: 'Purchase Tax',
    tabAppreciationTax: 'Appreciation Tax',
    purchaseSectionTitle: 'Purchase Details & Buyer Status',
    propertyPrice: 'Property Purchase Price (₪)',
    buyerType: 'Buyer Status / Category',
    singleHome: 'Single Home (Israeli Resident)',
    singleHomeDesc: '0% bracket up to ₪1,978,745',
    additionalHome: 'Additional Home / Real Estate Investor',
    additionalHomeDesc: '8% from first shekel up to ₪6.05M',
    foreignResident: 'Foreign Resident',
    foreignResidentDesc: '8% and 10% progressive tiers',
    commercial: 'Commercial Property / Land (6%)',
    commercialDesc: 'Flat 6% rate',
    olehDisabled: 'New Immigrant / Entitled Disabled',
    olehDisabledDesc: '0.5% first tier rate',
    totalTaxDue: 'Total Purchase Tax Due',
    effectiveRate: 'Effective Tax Rate',
    summaryPropertyPrice: 'Property Price',
    summaryTotalCost: 'Total Cost (Property + Tax)',
    bracketBreakdown: 'Marginal Tax Brackets Breakdown',
    bracketSubtitle: 'Exact calculation breakdown across progressive purchase tax tiers.',
    tier: 'Tier / Bracket',
    tierLabel: 'Tier',
    aboveLabel: 'Above',
    taxableInTier: 'Taxable in Tier',
    range: 'Price Range',
    rate: 'Tax Rate',
    taxInTier: 'Tax in Tier',
    // Appreciation tab
    appreciationSectionTitle: 'Sale Transaction & Capital Gain Details',
    purchasePrice: 'Original Purchase Price (₪)',
    sellingPrice: 'Current Selling Price (₪)',
    purchaseYear: 'Year of Purchase',
    pre2014Hint: 'Purchases before 2014 qualify for linear tax benefit',
    sellingYear: 'Year of Sale',
    singleHomeExempt: 'Eligible for Single Home Tax Exemption (Section 49b(2))',
    singleHomeExemptDesc: 'Full exemption on qualifying single residence up to ~₪4,846,000 value ceiling',
    deductibleExpensesTitle: 'Recognized Deductible Expenses',
    renovationExpenses: 'Renovation & Property Improvement (₪)',
    lawyerAndAgentFees: 'Legal & Real Estate Broker Fees (₪)',
    purchaseTaxPaid: 'Original Purchase Tax Paid (₪)',
    mortgageRealInterest: 'Real Mortgage Interest Incurred (₪)',
    improvementLevy: 'Municipal Improvement Levy (₪)',
    grossAppreciation: 'Gross Capital Gain / Appreciation',
    totalDeductions: 'Total Recognized Deductions',
    netAppreciation: 'Net Taxable Appreciation',
    appreciationTaxDue: 'Appreciation Tax (25% Linear)',
    netProfitAfterTax: 'Net Profit in Hand After Tax',
    exemptionGranted: 'Full Tax Exemption Granted',
    exemptionReasonText: 'Full exemption for qualifying single residential property (Section 49b(2))',
    linearPost2014Share: 'Taxable Linear Share (Post-2014)',
    faqTitle: 'Frequently Asked Questions & Real Estate Tax Guide',
    q1: 'How is Israel Purchase Tax calculated?',
    a1: 'Purchase tax is progressive (tiered). For a single residential home up to ~1,978,745 NIS, the tax rate is 0%. Above that, progressive marginal brackets apply at 3.5%, 5%, 8%, and 10%. Second homes are taxed at 8% from the first shekel up to ~6.05M NIS and 10% above.',
    q2: 'What is the Linear Appreciation Tax?',
    a2: 'Following the 2014 tax reform, real appreciation is split linearly based on holding period. The portion of appreciation attributable to the period prior to January 1, 2014 is 100% tax-exempt, and only the portion generated after 2014 is taxed at 25%.',
    q3: 'Which expenses are deductible from appreciation tax?',
    a3: 'You can deduct brokerage fees (up to 2%), lawyer fees, certified renovations, municipal improvement levies, real mortgage interest, and original purchase taxes paid.'
  },
  he: {
    title: 'מחשבון מס רכישה ומס שבח מדורג (נדל"ן)',
    subtitle: 'מדרגות מס רכישה רשמיות 2026 | מס שבח ליניארי מוטב וניכוי הוצאות',
    description: 'מחשבון מס רכישה ומס שבח עדכני: חישוב אוטומטי לפי מדרגות רשות המיסים לדירה יחידה, דירה שנייה למשקיע, תושב חוץ ומס שבח ליניארי מנוכה הוצאות.',
    tabPurchaseTax: 'מחשבון מס רכישה מדורג',
    tabAppreciationTax: 'מחשבון מס שבח והיטל השבחה',
    purchaseSectionTitle: 'נתוני הרכישה ומעמד הרוכש',
    propertyPrice: 'מחיר רכישת הנכס (₪)',
    buyerType: 'מעמד הרוכש וסוג הנכס',
    singleHome: 'דירה יחידה (תושב ישראל)',
    singleHomeDesc: 'מדרגות פטור 0% עד 1,978,745 ₪',
    additionalHome: 'דירה נוספת / משקיע (דירה שנייה ומעלה)',
    additionalHomeDesc: '8% מהשקל הראשון עד 6.05M ₪',
    foreignResident: 'תושב חוץ',
    foreignResidentDesc: '8% ו-10% לפי המדרגות',
    commercial: 'קרקע / נכס מסחרי / חנות (6%)',
    commercialDesc: '6% אחיד',
    olehDisabled: 'עולה חדש / נכה / זכאי',
    olehDisabledDesc: '0.5% מדרגה ראשונה',
    totalTaxDue: 'סך מס רכישה לתשלום',
    effectiveRate: 'שיעור מס אפקטיבי',
    summaryPropertyPrice: 'מחיר הנכס',
    summaryTotalCost: 'סך עלות כוללת (נכס + מס)',
    bracketBreakdown: 'פירוט שכבות ומדרגות המס',
    bracketSubtitle: 'פירוט מדויק של חישוב המס בכל שכבת מחיר לפי הוראות ביצוע מיסוי מקרקעין.',
    tier: 'מדרגה',
    tierLabel: 'מדרגה',
    aboveLabel: 'מעל',
    taxableInTier: 'סכום החייב במדרגה',
    range: 'טווח מחיר',
    rate: 'אחוז מס',
    taxInTier: 'מס במדרגה',
    // Appreciation tab
    appreciationSectionTitle: 'נתוני עסקת המכירה והשבח',
    purchasePrice: 'מחיר רכישה מקורי בעבר (₪)',
    sellingPrice: 'מחיר מכירה נוכחי / צפוי (₪)',
    purchaseYear: 'שנת הרכישה המקורית',
    pre2014Hint: 'רכישות לפני 2014 זכאיות לחישוב ליניארי מוטב',
    sellingYear: 'שנת המכירה',
    singleHomeExempt: 'זכאות לפטור דירה יחידה מזכה (סעיף 49ב(2))',
    singleHomeExemptDesc: 'פטור מלא ממס שבח במכירת דירת מגורים יחידה עד תקרת שווי של כ-4,846,000 ₪',
    deductibleExpensesTitle: 'הוצאות מוכרות לניכוי ממס שבח',
    renovationExpenses: 'הוצאות שיפוץ והשבחת הנכס (₪)',
    lawyerAndAgentFees: 'שכר טרחת עו"ד ותיווך (קנייה ומכירה) (₪)',
    purchaseTaxPaid: 'מס רכישה ששולם בעת הקנייה (₪)',
    mortgageRealInterest: 'ריבית ריאלית על המשכנתא (₪)',
    improvementLevy: 'היטל השבחה ששולם לעירייה (₪)',
    grossAppreciation: 'שבח גולמי (רווח עליית ערך)',
    totalDeductions: 'סך הוצאות מוכרות לניכוי',
    netAppreciation: 'שבח נטו לאחר ניכויים',
    appreciationTaxDue: 'סך מס שבח לתשלום (ליניארי 25%)',
    netProfitAfterTax: 'רווח נקי בכיס לאחר כל המיסים',
    exemptionGranted: 'פטור מלא מתשלום מס שבח',
    exemptionReasonText: 'פטור מלא לדירת מגורים יחידה מזכה (סעיף 49ב(2) לחוק מיסוי מקרקעין)',
    linearPost2014Share: 'חלק חייב מ-2014 (ליניארי)',
    faqTitle: 'שאלות נפוצות, מדרגות רשות המיסים וזכויות פטור',
    q1: 'כיצד מחושב מס רכישה מדורג בישראל?',
    a1: 'מס רכישה הוא מס פרוגרסיבי המחושב במדרגות. בדירה יחידה יש פטור מלא (0% מס) עד לסכום של 1,978,745 ₪. מעל סכום זה משלמים 3.5%, 5%, 8% ו-10% לפי המדרגות הרשמיות. בדירה שנייה ומעלה המס מתחיל מ-8% מהשקל הראשון עד כ-6.05 מיליון ₪ ומעל זה 10%.',
    q2: 'מהו חישוב מס שבח ליניארי מוטב?',
    a2: 'רפורמת מס שבח שנכנסה לתוקף ב-1.1.2014 קובעת שרווח השבח מחולק באופן יחסי (ליניארי) על פני שנות ההחזקה. החלק בשבח שנצבר עד סוף 2013 פטור לחלוטין ממס, ורק החלק היחסי משנת 2014 ואילך מחויב במס שבח בשיעור 25%.',
    q3: 'אילו הוצאות מותר לנכות ממס שבח?',
    a3: 'ניתן לנכות הוצאות תיווך (עד 2% + מע"מ), שכר טרחת עורך דין בקנייה ובמכירה, הוצאות שיפוץ והשבחה עם חשבוניות, היטל השבחה לוועדה המקומית, מס רכישה ששולם במקור, וריבית ריאלית על הלוואת המשכנתא.'
  },
  es: {
    title: 'Calculadora de Impuestos Inmobiliarios (Compra y Plusvalía)',
    subtitle: 'Tramos Fiscales Progresivos de Compra y Ganancias Patrimoniales',
    description: 'Calcula el impuesto de transmisiones/compra inmobiliaria por tramos y el impuesto sobre el incremento de valor/plusvalía con deducciones de gastos.',
    tabPurchaseTax: 'Impuesto de Compra / Transmisiones',
    tabAppreciationTax: 'Impuesto sobre Plusvalía / Ganancia',
    purchaseSectionTitle: 'Datos de Compra y Tipo de Comprador',
    propertyPrice: 'Precio de Compra del Inmueble (₪)',
    buyerType: 'Tipo de Comprador',
    singleHome: 'Vivienda Habitual Única',
    singleHomeDesc: 'Tramo exento 0% hasta ₪1.978.745',
    additionalHome: 'Segunda Residencia / Inversor',
    additionalHomeDesc: '8% desde el inicio hasta ₪6,05M',
    foreignResident: 'No Residente',
    foreignResidentDesc: 'Tramos del 8% y 10%',
    commercial: 'Local Comercial / Terreno (6%)',
    commercialDesc: 'Tasa fija del 6%',
    olehDisabled: 'Nuevo Residente / Discapacidad',
    olehDisabledDesc: 'Primer tramo al 0,5%',
    totalTaxDue: 'Total Impuesto a Pagar',
    effectiveRate: 'Tipo Impositivo Efectivo',
    summaryPropertyPrice: 'Precio del Inmueble',
    summaryTotalCost: 'Coste Total (Inmueble + Impuesto)',
    bracketBreakdown: 'Desglose por Tramos Fiscales',
    bracketSubtitle: 'Cálculo progresivo detallado según cada tramo de valor.',
    tier: 'Tramo',
    tierLabel: 'Tramo',
    aboveLabel: 'Más de',
    taxableInTier: 'Base Imponible',
    range: 'Rango de Precio',
    rate: 'Tipo (%)',
    taxInTier: 'Impuesto en Tramo',
    appreciationSectionTitle: 'Datos de Venta y Ganancia Patrimonial',
    purchasePrice: 'Precio de Compra Original (₪)',
    sellingPrice: 'Precio de Venta Actual (₪)',
    purchaseYear: 'Año de Compra',
    pre2014Hint: 'Compras anteriores a 2014 aplican cálculo lineal bonificado',
    sellingYear: 'Año de Venta',
    singleHomeExempt: 'Exención por Vivienda Habitual',
    singleHomeExemptDesc: 'Exención total hasta el límite legal de ~₪4.846.000',
    deductibleExpensesTitle: 'Gastos Deducibles Reconocidos',
    renovationExpenses: 'Gastos de Reformas y Mejoras (₪)',
    lawyerAndAgentFees: 'Gastos de Notaría, Abogado y Agencia (₪)',
    purchaseTaxPaid: 'Impuesto de Compra Pagado en su día (₪)',
    mortgageRealInterest: 'Intereses Reales de Hipoteca (₪)',
    improvementLevy: 'Tasas Municipales de Plusvalía (₪)',
    grossAppreciation: 'Plusvalía Bruta',
    totalDeductions: 'Total Deducciones Aplicables',
    netAppreciation: 'Plusvalía Neta Sujeta a Impuesto',
    appreciationTaxDue: 'Impuesto sobre Ganancia Patrimonial',
    netProfitAfterTax: 'Beneficio Neto Tras Impuestos',
    exemptionGranted: 'Exención Total de Impuesto',
    exemptionReasonText: 'Exención completa por vivienda habitual única (Art. 49b(2))',
    linearPost2014Share: 'Proporción Gravada (Desde 2014)',
    faqTitle: 'Preguntas Frecuentes sobre Fiscalidad Inmobiliaria',
    q1: '¿Cómo funciona el cálculo progresivo?',
    a1: 'Cada tramo de precio tributa a su porcentaje específico, permitiendo un tipo impositivo medio inferior al tipo marginal superior.',
    q2: '¿Qué gastos se pueden deducir?',
    a2: 'Reformas justificadas, honorarios de abogados y agencias, impuestos abonados en la compra e intereses hipotecarios.',
    q3: '¿Cuándo aplica la exención por vivienda habitual?',
    a3: 'Cuando se cumplen los requisitos legales de titularidad y residencia continuada bajo los límites de precio fijados por la normativa.'
  },
  fr: {
    title: 'Calculateur de Droits de Mutation & Plus-Value Immobilière',
    subtitle: 'Barème Progressif d\'Acquisition & Fiscalité des Plus-Values',
    description: 'Calculez les droits d\'enregistrement par tranches progressives et l\'impôt sur la plus-value immobilière avec déduction des frais et abattements légaux.',
    tabPurchaseTax: 'Droits d\'Acquisition / Achat',
    tabAppreciationTax: 'Impôt sur la Plus-Value',
    purchaseSectionTitle: 'Données d\'Achat et Statut',
    propertyPrice: 'Prix d\'Achat du Bien (₪)',
    buyerType: 'Statut de l\'Acquéreur',
    singleHome: 'Résidence Principale Unique',
    singleHomeDesc: 'Tranche exonérée 0% jusqu\'à ₪1 978 745',
    additionalHome: 'Investisseur / Résidence Secondaire',
    additionalHomeDesc: '8% dès le premier shekel jusqu\'à ₪6,05M',
    foreignResident: 'Non-Résident',
    foreignResidentDesc: 'Tranches de 8% et 10%',
    commercial: 'Local Commercial / Terrain (6%)',
    commercialDesc: 'Taux fixe de 6%',
    olehDisabled: 'Nouvel Arrivant / Situation Spécifique',
    olehDisabledDesc: 'Première tranche à 0,5%',
    totalTaxDue: 'Total Droits de Mutation Dus',
    effectiveRate: 'Taux Moyen Effectif',
    summaryPropertyPrice: 'Prix du Bien',
    summaryTotalCost: 'Coût Total (Bien + Taxes)',
    bracketBreakdown: 'Détail par Tranche d\'Imposition',
    bracketSubtitle: 'Calcul progressif détaillé par tranche selon le barème fiscal.',
    tier: 'Tranche',
    tierLabel: 'Tranche',
    aboveLabel: 'Au-delà de',
    taxableInTier: 'Assiette Taxable',
    range: 'Fourchette de Prix',
    rate: 'Taux (%)',
    taxInTier: 'Impôt de la Tranche',
    appreciationSectionTitle: 'Données de Vente et Plus-Value',
    purchasePrice: 'Prix d\'Achat Initial (₪)',
    sellingPrice: 'Prix de Vente Actuel (₪)',
    purchaseYear: 'Année d\'Achat',
    pre2014Hint: 'Les achats avant 2014 bénéficient du calcul linéaire exonéré',
    sellingYear: 'Année de Vente',
    singleHomeExempt: 'Exonération Résidence Principale',
    singleHomeExemptDesc: 'Exonération complète jusqu\'au plafond de ~₪4 846 000',
    deductibleExpensesTitle: 'Frais Déductibles Reconnus',
    renovationExpenses: 'Travaux de Rénovation et Améliorations (₪)',
    lawyerAndAgentFees: 'Frais d\'Agence et Honoraires Juridiques (₪)',
    purchaseTaxPaid: 'Droits de Mutation Déjà Payés (₪)',
    mortgageRealInterest: 'Intérêts d\'Emprunt Réels (₪)',
    improvementLevy: 'Taxes d\'Urbanisme et d\'Aménagement (₪)',
    grossAppreciation: 'Plus-Value Brute',
    totalDeductions: 'Total des Frais Déductibles',
    netAppreciation: 'Plus-Value Nette Imposable',
    appreciationTaxDue: 'Impôt sur la Plus-Value (25% Linéaire)',
    netProfitAfterTax: 'Gain Net Réalisé Après Impôt',
    exemptionGranted: 'Exonération Totale Accordée',
    exemptionReasonText: 'Exonération complète pour résidence principale unique (Art. 49b(2))',
    linearPost2014Share: 'Part Imposable (Post-2014)',
    faqTitle: 'Guide et Questions Fréquentes sur la Fiscalité Immobilière',
    q1: 'Comment fonctionnent les droits d\'enregistrement ?',
    a1: 'L\'impôt est calculé de façon progressive par tranches de valeur du bien.',
    q2: 'Quels frais sont déductibles de la plus-value ?',
    a2: 'Les factures de travaux, frais de notaire et d\'agence, taxes d\'aménagement et intérêts de crédit.',
    q3: 'Quand bénéficie-t-on d\'une exonération ?',
    a3: 'La résidence principale unique bénéficie d\'une exonération sous condition de détention et sous réserve des plafonds légaux.'
  },
  ar: {
    title: 'حاسبة ضريبة الشراء وضريبة الأرباح العقارية (المسقفات والشبح)',
    subtitle: 'شرائح ضريبة الشراء المتدرجة وضريبة الأرباح الرأسمالية مع خصم المصروفات',
    description: 'احسب ضريبة الشراء العقارية المتدرجة للشقة الأولى وشقق الاستثمار وضريبة تحسين العقار (الشبح) مع احتساب كافة الخصومات والإعفاءات الرسمية.',
    tabPurchaseTax: 'ضريبة الشراء المتدرجة',
    tabAppreciationTax: 'ضريبة الأرباح الرأسمالية (الشبح)',
    purchaseSectionTitle: 'بيانات الشراء وصفة المشتري',
    propertyPrice: 'سعر شراء العقار (₪)',
    buyerType: 'صفة المشتري ونوع العقار',
    singleHome: 'شقة سكنية وحيدة (مقيم)',
    singleHomeDesc: 'شريحة معفاة 0% حتى 1,978,745 ₪',
    additionalHome: 'شقة إضافية / مستثمر عقاري',
    additionalHomeDesc: '8% من الشيكل الأول حتى 6.05M ₪',
    foreignResident: 'مقيم أجنبي',
    foreignResidentDesc: 'شرائح 8% و 10%',
    commercial: 'عقار تجاري / أرض (6%)',
    commercialDesc: 'نسبة موحدة 6%',
    olehDisabled: 'قادم جديد / مستحق إعفاء',
    olehDisabledDesc: 'شريحة أولى 0.5%',
    totalTaxDue: 'إجمالي ضريبة الشراء المستحقة',
    effectiveRate: 'النسبة الضريبية الفعلية',
    summaryPropertyPrice: 'سعر العقار',
    summaryTotalCost: 'التكلفة الإجمالية (العقار + الضريبة)',
    bracketBreakdown: 'تفصيل الشرائح الضريبية',
    bracketSubtitle: 'تفصيل حساب الضريبة لكل شريحة سعرية وفق اللوائح المعتمدة.',
    tier: 'الشريحة',
    tierLabel: 'شريحة',
    aboveLabel: 'أعلى من',
    taxableInTier: 'المبلغ الخاضع بالضريبة',
    range: 'نطاق السعر',
    rate: 'نسبة الضريبة',
    taxInTier: 'الضريبة بالشريحة',
    appreciationSectionTitle: 'بيانات البيع والأرباح الرأسمالية',
    purchasePrice: 'سعر الشراء الأصلي (₪)',
    sellingPrice: 'سعر البيع الحالي (₪)',
    purchaseYear: 'سنة الشراء',
    pre2014Hint: 'عمليات الشراء قبل 2014 تحظى باحتساب خطي مخفف',
    sellingYear: 'سنة البيع',
    singleHomeExempt: 'مستحق لإعفاء الشقة السكنية الوحيدة',
    singleHomeExemptDesc: 'إعفاء كامل للشقة السكنية الوحيدة حتى سقف ~4,846,000 ₪',
    deductibleExpensesTitle: 'المصروفات المعترف بها للخصم',
    renovationExpenses: 'تكاليف الترميم والتحسينات (₪)',
    lawyerAndAgentFees: 'أتعاب المحامي والوسيط العقاري (₪)',
    purchaseTaxPaid: 'ضريبة الشراء المدفوعة سابقاً (₪)',
    mortgageRealInterest: 'الفوائد الفعلية على الرهن العقاري (₪)',
    improvementLevy: 'رسوم التحسين البلدية (₪)',
    grossAppreciation: 'الربح الرأسمالي الإجمالي',
    totalDeductions: 'إجمالي المصروفات القابلة للخصم',
    netAppreciation: 'صافي الربح الخاضع للضريبة',
    appreciationTaxDue: 'ضريبة الأرباح المستحقة (25%)',
    netProfitAfterTax: 'صافي الربح المتبقي في اليد',
    exemptionGranted: 'إعفاء ضريبي كامل',
    exemptionReasonText: 'إعفاء كامل للشقة السكنية الوحيدة المؤهلة (بند 49ب(2))',
    linearPost2014Share: 'النسبة الخاضعة بعد 2014 (خطي)',
    faqTitle: 'الأسئلة الشائعة حول الضرائب العقارية',
    q1: 'كيف تُحسب ضريبة الشراء؟',
    a1: 'ضريبة الشراء تصاعدية؛ الشقة الأولى معفاة حتى ~1.97 مليون شيكل وتتدرج النسب للأعلى، بينما الشقة الإضافية تبدأ من 8%.',
    q2: 'ما هي المصروفات القابلة للخصم من ضريبة الأرباح؟',
    a2: 'أتعاب الوساطة والمحاماة، فواتير الترميم، رسوم التحسين والفوائد البنكية.',
    q3: 'متى يحصل البائع على إعفاء كامل؟',
    a3: 'عند بيع شقة سكنية وحيدة مؤهلة للإعفاء وفق الشروط والأسقف السعرية القانونية.'
  },
  ru: {
    title: 'Калькулятор налога на покупку и прирост стоимости недвижимости',
    subtitle: 'Прогрессивные ставки налога на покупку и линейный налог на прирост капитала',
    description: 'Рассчитайте прогрессивный налог на покупку недвижимости (единственное и второе жилье) и налог на прирост стоимости (мас шевах) с учетом налоговых вычетов.',
    tabPurchaseTax: 'Налог на покупку',
    tabAppreciationTax: 'Налог на прирост стоимости',
    purchaseSectionTitle: 'Данные сделки и статус покупателя',
    propertyPrice: 'Стоимость покупки недвижимости (₪)',
    buyerType: 'Статус покупателя / категория',
    singleHome: 'Единственное жилье (резидент)',
    singleHomeDesc: '0% до ₪1 978 745',
    additionalHome: 'Дополнительное жилье / инвестор',
    additionalHomeDesc: '8% с первого шекеля до ₪6,05M',
    foreignResident: 'Иностранный резидент',
    foreignResidentDesc: 'Ступени 8% и 10%',
    commercial: 'Коммерческая недвижимость / земля (6%)',
    commercialDesc: 'Фиксированная ставка 6%',
    olehDisabled: 'Новый репатриант / льготная категория',
    olehDisabledDesc: 'Первая ступень 0,5%',
    totalTaxDue: 'Итого налог к уплате',
    effectiveRate: 'Эффективная ставка',
    summaryPropertyPrice: 'Цена объекта',
    summaryTotalCost: 'Итоговые затраты (цена + налог)',
    bracketBreakdown: 'Разбивка по налоговым ступеням',
    bracketSubtitle: 'Точный расчет налога на каждом ценовом уровне.',
    tier: 'Ступень',
    tierLabel: 'Ступень',
    aboveLabel: 'Свыше',
    taxableInTier: 'Налогооблагаемая база',
    range: 'Диапазон цен',
    rate: 'Ставка',
    taxInTier: 'Налог в ступени',
    appreciationSectionTitle: 'Данные продажи и прироста капитала',
    purchasePrice: 'Исходная цена покупки (₪)',
    sellingPrice: 'Текущая цена продажи (₪)',
    purchaseYear: 'Год покупки',
    pre2014Hint: 'Покупки до 2014 года дают льготный линейный расчет',
    sellingYear: 'Год продажи',
    singleHomeExempt: 'Освобождение для единственного жилья (разд. 49b(2))',
    singleHomeExemptDesc: 'Полное освобождение до потолка стоимости ~₪4 846 000',
    deductibleExpensesTitle: 'Учитываемые расходы для вычета',
    renovationExpenses: 'Расходы на ремонт и улучшение (₪)',
    lawyerAndAgentFees: 'Услуги адвоката и риелтора (₪)',
    purchaseTaxPaid: 'Ранее уплаченный налог на покупку (₪)',
    mortgageRealInterest: 'Реальные проценты по ипотеке (₪)',
    improvementLevy: 'Муниципальный сбор за улучшение (₪)',
    grossAppreciation: 'Валовый прирост стоимости',
    totalDeductions: 'Итого налоговые вычеты',
    netAppreciation: 'Чистый налогооблагаемый прирост',
    appreciationTaxDue: 'Налог на прирост стоимости (25%)',
    netProfitAfterTax: 'Чистая прибыль после налогов',
    exemptionGranted: 'Полное освобождение от налога',
    exemptionReasonText: 'Полное освобождение для единственного жилья (раздел 49b(2))',
    linearPost2014Share: 'Налогооблагаемая доля после 2014 г.',
    faqTitle: 'Частые вопросы о налогах на недвижимость',
    q1: 'Как рассчитывается прогрессивный налог на покупку?',
    a1: 'Ставка растет по ценовым ступеням: для единственного жилья первый порог не облагается налогом, а затем действуют ставки 3,5%, 5%, 8% и 10%.',
    q2: 'Что такое линейный налог на прирост стоимости?',
    a2: 'Доля прироста за период владения до 2014 года освобождена от налога, а часть после 2014 года облагается по ставке 25%.',
    q3: 'Какие расходы можно вычесть из прироста стоимости?',
    a3: 'Комиссию риелторов, гонорары адвокатов, подтвержденный ремонт, муниципальные сборы, ранее уплаченный налог и реальные проценты по ипотеке.'
  }
};

export default function PurchaseAppreciationTax() {
  const { lang } = useI18n();
  const t = localDict[lang as keyof typeof localDict] || localDict.en;

  const [activeTab, setActiveTab] = useUrlState<'purchase' | 'appreciation'>('tab', 'purchase');

  // Purchase Tax Inputs
  const [propertyPrice, setPropertyPrice] = useUrlState<number>('price', 2800000);
  const [buyerType, setBuyerType] = useUrlState<'single_home' | 'additional_home' | 'foreign_resident' | 'commercial' | 'oleh_disabled'>('buyer', 'single_home');

  // Appreciation Tax Inputs
  const [origPurchasePrice, setOrigPurchasePrice] = useUrlState<number>('origPrice', 1400000);
  const [sellingPrice, setSellingPrice] = useUrlState<number>('sellPrice', 3100000);
  const [purchaseYear, setPurchaseYear] = useUrlState<number>('buyYear', 2012);
  const [sellingYear, setSellingYear] = useUrlState<number>('sellYear', 2026);
  const [isSingleHomeExempt, setIsSingleHomeExempt] = useUrlState<boolean>('exempt', false);
  const [renovationExpenses, setRenovationExpenses] = useUrlState<number>('renov', 120000);
  const [lawyerAndAgentFees, setLawyerAndAgentFees] = useUrlState<number>('legalFees', 55000);
  const [purchaseTaxPaid, setPurchaseTaxPaid] = useUrlState<number>('prevTax', 0);
  const [mortgageRealInterest, setMortgageRealInterest] = useUrlState<number>('mortgageInt', 35000);
  const [improvementLevy, setImprovementLevy] = useUrlState<number>('levy', 40000);

  // Results calculations
  const purchaseResult = calculatePurchaseTax(Math.max(0, propertyPrice || 0), buyerType);
  const appreciationResult = calculateAppreciationTax({
    purchasePrice: Math.max(0, origPurchasePrice || 0),
    sellingPrice: Math.max(0, sellingPrice || 0),
    purchaseYear,
    sellingYear,
    isSingleHomeExempt,
    renovationExpenses: Math.max(0, renovationExpenses || 0),
    lawyerAndAgentFees: Math.max(0, lawyerAndAgentFees || 0),
    purchaseTaxPaid: Math.max(0, purchaseTaxPaid || 0),
    mortgageRealInterest: Math.max(0, mortgageRealInterest || 0),
    improvementLevy: Math.max(0, improvementLevy || 0)
  });

  const locale = lang === 'he' ? 'he-IL' : lang === 'es' ? 'es-ES' : lang === 'fr' ? 'fr-FR' : lang === 'ar' ? 'ar-SA' : lang === 'ru' ? 'ru-RU' : 'en-US';
  const currencyFormat = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'ILS',
    maximumFractionDigits: 0
  });

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8" id="purchase-appreciation-tax-calc">
{/* Header */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl p-6 sm:p-8 border border-stone-200 dark:border-stone-800 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-white tracking-tight">
                  {t.title}
                </h1>
                <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                  {t.subtitle}
                </p>
              </div>
            </div>
            <p className="text-stone-600 dark:text-stone-300 text-sm max-w-2xl leading-relaxed mt-2">
              {t.description}
            </p>
          </div>

          {/* Tab Selector */}
          <div className="flex flex-wrap gap-1 bg-stone-100 dark:bg-stone-800 p-1.5 rounded-2xl self-start md:self-auto border border-stone-200 dark:border-stone-700">
            <button
              id="tab-purchase-tax-btn"
              onClick={() => {
                setActiveTab('purchase');
                trackCalculation('purchase_tax_tab_selected');
              }}
              className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                activeTab === 'purchase'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              <Receipt className="w-4 h-4" />
              {t.tabPurchaseTax}
            </button>
            <button
              id="tab-appreciation-tax-btn"
              onClick={() => {
                setActiveTab('appreciation');
                trackCalculation('appreciation_tax_tab_selected');
              }}
              className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                activeTab === 'appreciation'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              {t.tabAppreciationTax}
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: PURCHASE TAX */}
      {/* ========================================================================= */}
      {activeTab === 'purchase' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Input Controls */}
            <div className="lg:col-span-7 bg-white dark:bg-stone-900 rounded-3xl p-6 sm:p-8 border border-stone-200 dark:border-stone-800 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-stone-900 dark:text-white flex items-center gap-2">
                <Home className="w-5 h-5 text-emerald-600" />
                {t.purchaseSectionTitle}
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2">
                    {t.propertyPrice}
                  </label>
                  <input
                    id="purchase-price-input"
                    type="number"
                    min="0"
                    step="50000"
                    value={propertyPrice || ''}
                    onChange={(e) => setPropertyPrice(Math.max(0, Number(e.target.value)))}
                    className="w-full px-4 py-3.5 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl font-black text-xl text-stone-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                  <div className="flex flex-wrap gap-2 mt-2">
                    {[1800000, 2500000, 3500000, 5000000].map((preset) => (
                      <button
                        key={preset}
                        onClick={() => setPropertyPrice(preset)}
                        className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950/50"
                      >
                        {currencyFormat.format(preset)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2">
                    {t.buyerType}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { key: 'single_home', label: t.singleHome, desc: t.singleHomeDesc },
                      { key: 'additional_home', label: t.additionalHome, desc: t.additionalHomeDesc },
                      { key: 'foreign_resident', label: t.foreignResident, desc: t.foreignResidentDesc },
                      { key: 'commercial', label: t.commercial, desc: t.commercialDesc },
                      { key: 'oleh_disabled', label: t.olehDisabled, desc: t.olehDisabledDesc }
                    ].map((opt) => (
                      <button
                        key={opt.key}
                        onClick={() => setBuyerType(opt.key as any)}
                        className={`p-3.5 rounded-2xl text-start transition-all border ${
                          buyerType === opt.key
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold shadow-sm'
                            : 'bg-stone-50 dark:bg-stone-800/60 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100'
                        }`}
                      >
                        <div className="font-bold text-xs">{opt.label}</div>
                        <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">{opt.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Live Sticky Summary */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
              <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800 space-y-6">
                <div>
                  <span className="text-xs uppercase font-bold tracking-wider text-stone-400 block mb-1">
                    {t.totalTaxDue}
                  </span>
                  <div className="text-3xl sm:text-4xl font-black text-emerald-400" dir="ltr">
                    {currencyFormat.format(purchaseResult.totalTax)}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-stone-300">
                      {t.effectiveRate}:
                    </span>
                    <span className="text-sm font-black text-white px-2.5 py-0.5 rounded-md bg-emerald-600/80">
                      {purchaseResult.effectiveTaxRate}%
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-stone-800/80 border border-stone-700/60 text-xs space-y-2">
                  <div className="flex justify-between text-stone-300">
                    <span>{t.summaryPropertyPrice}</span>
                    <span className="font-bold text-white" dir="ltr">{currencyFormat.format(purchaseResult.propertyPrice)}</span>
                  </div>
                  <div className="flex justify-between text-stone-300">
                    <span>{t.summaryTotalCost}</span>
                    <span className="font-bold text-emerald-400" dir="ltr">
                      {currencyFormat.format(purchaseResult.propertyPrice + purchaseResult.totalTax)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Brackets Breakdown Table */}
          <div className="bg-white dark:bg-stone-900 rounded-3xl p-6 sm:p-8 border border-stone-200 dark:border-stone-800 shadow-sm overflow-x-auto">
            <h3 className="text-lg font-bold text-stone-900 dark:text-white mb-2 flex items-center gap-2">
              <Percent className="w-5 h-5 text-emerald-600" />
              {t.bracketBreakdown}
            </h3>
            <p className="text-xs text-stone-500 mb-6">{t.bracketSubtitle}</p>

            <table className="w-full text-start text-xs border-collapse">
              <thead>
                <tr className="border-b border-stone-200 dark:border-stone-700 text-stone-500 font-bold uppercase">
                  <th className="py-3 px-4">{t.tier}</th>
                  <th className="py-3 px-4">{t.range}</th>
                  <th className="py-3 px-4">{t.rate}</th>
                  <th className="py-3 px-4">{t.taxableInTier}</th>
                  <th className="py-3 px-4 text-end">{t.taxInTier}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {purchaseResult.brackets.map((b, idx) => (
                  <tr key={idx} className="hover:bg-stone-50 dark:hover:bg-stone-800/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-stone-900 dark:text-white">{t.tierLabel} {idx + 1}</td>
                    <td className="py-3 px-4 text-stone-600 dark:text-stone-300" dir="ltr">
                      {b.to === -1 ? `${t.aboveLabel} ${currencyFormat.format(b.from)}` : `${currencyFormat.format(b.from)} - ${currencyFormat.format(b.to)}`}
                    </td>
                    <td className="py-3 px-4 font-bold text-emerald-600 dark:text-emerald-400">{b.rate}%</td>
                    <td className="py-3 px-4 text-stone-600 dark:text-stone-300" dir="ltr">{currencyFormat.format(b.taxableInBracket)}</td>
                    <td className="py-3 px-4 text-end font-black text-stone-900 dark:text-white" dir="ltr">
                      {currencyFormat.format(b.taxInBracket)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: APPRECIATION TAX */}
      {/* ========================================================================= */}
      {activeTab === 'appreciation' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Input Form */}
            <div className="lg:col-span-7 bg-white dark:bg-stone-900 rounded-3xl p-6 sm:p-8 border border-stone-200 dark:border-stone-800 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-stone-900 dark:text-white flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-600" />
                {t.appreciationSectionTitle}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2">
                    {t.purchasePrice}
                  </label>
                  <input
                    id="orig-purchase-price-input"
                    type="number"
                    min="0"
                    step="50000"
                    value={origPurchasePrice || ''}
                    onChange={(e) => setOrigPurchasePrice(Math.max(0, Number(e.target.value)))}
                    className="w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl font-bold text-stone-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2">
                    {t.sellingPrice}
                  </label>
                  <input
                    id="selling-price-input"
                    type="number"
                    min="0"
                    step="50000"
                    value={sellingPrice || ''}
                    onChange={(e) => setSellingPrice(Math.max(0, Number(e.target.value)))}
                    className="w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl font-bold text-stone-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-500 dark:text-stone-400 mb-1">
                    {t.purchaseYear}
                  </label>
                  <input
                    id="purchase-year-input"
                    type="number"
                    min="1970"
                    max={2026}
                    value={purchaseYear}
                    onChange={(e) => setPurchaseYear(Number(e.target.value))}
                    className="w-full px-3 py-2.5 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl font-bold text-stone-900 dark:text-white"
                  />
                  <p className="text-[11px] text-stone-400 mt-1">{t.pre2014Hint}</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-500 dark:text-stone-400 mb-1">
                    {t.sellingYear}
                  </label>
                  <input
                    id="selling-year-input"
                    type="number"
                    min={purchaseYear}
                    max={2035}
                    value={sellingYear}
                    onChange={(e) => setSellingYear(Number(e.target.value))}
                    className="w-full px-3 py-2.5 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl font-bold text-stone-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Single Home Exemption Checkbox */}
              <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    id="single-home-exempt-checkbox"
                    type="checkbox"
                    checked={isSingleHomeExempt}
                    onChange={(e) => setIsSingleHomeExempt(e.target.checked)}
                    className="w-5 h-5 accent-emerald-600 rounded"
                  />
                  <div>
                    <span className="font-bold text-xs text-stone-900 dark:text-white block">
                      {t.singleHomeExempt}
                    </span>
                    <span className="text-[11px] text-stone-500 dark:text-stone-400 block">
                      {t.singleHomeExemptDesc}
                    </span>
                  </div>
                </label>
              </div>

              {/* Deductible Expenses Section */}
              <div className="pt-4 border-t border-stone-100 dark:border-stone-800 space-y-4">
                <h3 className="text-sm font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <Coins className="w-4 h-4 text-emerald-600" />
                  {t.deductibleExpensesTitle}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-stone-500 dark:text-stone-400 mb-1">
                      {t.renovationExpenses}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={renovationExpenses || ''}
                      onChange={(e) => setRenovationExpenses(Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-stone-500 dark:text-stone-400 mb-1">
                      {t.lawyerAndAgentFees}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={lawyerAndAgentFees || ''}
                      onChange={(e) => setLawyerAndAgentFees(Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-stone-500 dark:text-stone-400 mb-1">
                      {t.improvementLevy}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={improvementLevy || ''}
                      onChange={(e) => setImprovementLevy(Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-stone-500 dark:text-stone-400 mb-1">
                      {t.mortgageRealInterest}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={mortgageRealInterest || ''}
                      onChange={(e) => setMortgageRealInterest(Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-stone-500 dark:text-stone-400 mb-1">
                      {t.purchaseTaxPaid}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={purchaseTaxPaid || ''}
                      onChange={(e) => setPurchaseTaxPaid(Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs font-bold"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Appreciation Summary Card */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
              <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800 space-y-6">
                <div>
                  <span className="text-xs uppercase font-bold tracking-wider text-stone-400 block mb-1">
                    {t.appreciationTaxDue}
                  </span>
                  {appreciationResult.isExempt ? (
                    <div className="p-4 rounded-2xl bg-emerald-950/70 border border-emerald-600/50">
                      <div className="flex items-center gap-2 text-emerald-400 font-black text-xl mb-1">
                        <CheckCircle2 className="w-6 h-6" />
                        {t.exemptionGranted}
                      </div>
                      <p className="text-xs text-emerald-200">{t.exemptionReasonText}</p>
                    </div>
                  ) : (
                    <div>
                      <div className="text-3xl sm:text-4xl font-black text-rose-400" dir="ltr">
                        {currencyFormat.format(appreciationResult.totalTax)}
                      </div>
                      <div className="text-xs text-stone-400 mt-1">
                        {t.effectiveRate}: <span className="font-bold text-white">{appreciationResult.effectiveTaxRate}%</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Net Profit */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/80 to-stone-900 border border-emerald-900/50">
                  <span className="text-xs uppercase font-bold tracking-wider text-emerald-400 block mb-1">
                    {t.netProfitAfterTax}
                  </span>
                  <div className="text-3xl font-black text-white" dir="ltr">
                    {currencyFormat.format(appreciationResult.netProfit)}
                  </div>
                </div>

                <div className="space-y-2.5 text-xs text-stone-300 pt-2 border-t border-stone-800">
                  <div className="flex justify-between">
                    <span>{t.grossAppreciation}</span>
                    <span className="font-bold text-white" dir="ltr">{currencyFormat.format(appreciationResult.totalAppreciationGross)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t.totalDeductions}</span>
                    <span className="font-bold text-emerald-400" dir="ltr">-{currencyFormat.format(appreciationResult.totalDeductions)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t.netAppreciation}</span>
                    <span className="font-bold text-white" dir="ltr">{currencyFormat.format(appreciationResult.netAppreciation)}</span>
                  </div>
                  {!appreciationResult.isExempt && purchaseYear < 2014 && (
                    <div className="flex justify-between text-stone-400 pt-1 border-t border-stone-800">
                      <span>{t.linearPost2014Share}</span>
                      <span className="font-bold text-white">{(appreciationResult.linearAfter2014Fraction * 100).toFixed(0)}%</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FAQ & Real Estate Tax Guide */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl p-6 sm:p-10 border border-stone-200 dark:border-stone-800 shadow-sm space-y-6">
        <h2 className="text-xl font-black text-stone-900 dark:text-white flex items-center gap-3">
          <HelpCircle className="w-6 h-6 text-emerald-600" />
          {t.faqTitle}
        </h2>

        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-100 dark:border-stone-800">
            <h3 className="font-bold text-sm text-stone-900 dark:text-white mb-1.5">{t.q1}</h3>
            <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">{t.a1}</p>
          </div>

          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-100 dark:border-stone-800">
            <h3 className="font-bold text-sm text-stone-900 dark:text-white mb-1.5">{t.q2}</h3>
            <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">{t.a2}</p>
          </div>

          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-100 dark:border-stone-800">
            <h3 className="font-bold text-sm text-stone-900 dark:text-white mb-1.5">{t.q3}</h3>
            <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">{t.a3}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
