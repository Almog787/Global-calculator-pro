import { useUrlState } from '../../hooks/useUrlState';
import { useCallback, useEffect, useState } from 'react';
import { Coins, ArrowRightLeft, RefreshCw, TrendingUp, DollarSign } from 'lucide-react';
import { useI18n } from '../../contexts/i18n';
import ShareActions from '../../components/ShareActions';
import SEO from '../../components/SEO';
import FAQ from '../../components/FAQ';
import RelatedCalculators from '../../components/RelatedCalculators';
import Breadcrumbs from '../../components/Breadcrumbs';
import { localizePath } from '../../lib/seo/routesMetadata';
import { fetchExchangeRate, type RateSource } from '../../lib/exchangeRates';

export interface CurrencyDetails {
  code: string;
  symbol: string;
  flag: string;
  name: {
    en: string;
    he: string;
    es: string;
    fr: string;
    ar: string;
    ru: string;
  };
}

const CURRENCY_MAP: Record<string, CurrencyDetails> = {
  USD: { code: 'USD', symbol: '$', flag: '🇺🇸', name: { en: 'US Dollar', he: 'דולר אמריקאי', es: 'Dólar Estadounidense', fr: 'Dollar Américain', ar: 'دولار أمريكي', ru: 'Доллар США' } },
  EUR: { code: 'EUR', symbol: '€', flag: '🇪🇺', name: { en: 'Euro', he: 'אירו', es: 'Euro', fr: 'Euro', ar: 'يورو', ru: 'Евро' } },
  GBP: { code: 'GBP', symbol: '£', flag: '🇬🇧', name: { en: 'British Pound', he: 'לירה שטרלינג', es: 'Libra Esterlina', fr: 'Livre Sterling', ar: 'جنيه إسترليني', ru: 'Британский фунт' } },
  ILS: { code: 'ILS', symbol: '₪', flag: '🇮🇱', name: { en: 'Israeli Shekel', he: 'שקל חדש', es: 'Séquel Israelí', fr: 'Shekel Israélien', ar: 'شيكل إسرائيلي', ru: 'Израильский шекель' } },
  JPY: { code: 'JPY', symbol: '¥', flag: '🇯🇵', name: { en: 'Japanese Yen', he: 'יין יפני', es: 'Yen Japonés', fr: 'Yen Japonais', ar: 'ين ياباني', ru: 'Японская иена' } },
  AUD: { code: 'AUD', symbol: 'A$', flag: '🇦🇺', name: { en: 'Australian Dollar', he: 'דולר אוסטרלי', es: 'Dólar Australiano', fr: 'Dollar Australien', ar: 'دولار أسترالي', ru: 'Австралийский доллар' } },
  CAD: { code: 'CAD', symbol: 'C$', flag: '🇨🇦', name: { en: 'Canadian Dollar', he: 'דולר קנדי', es: 'Dólar Canadiense', fr: 'Dollar Canadien', ar: 'دولار كندي', ru: 'Канадский доллар' } },
  CHF: { code: 'CHF', symbol: 'Fr.', flag: '🇨🇭', name: { en: 'Swiss Franc', he: 'פרנק שוויצרי', es: 'Franco Suizo', fr: 'Franc Suisse', ar: 'فرنك سويسري', ru: 'Швейцарский франк' } },
  CNY: { code: 'CNY', symbol: '¥', flag: '🇨🇳', name: { en: 'Chinese Yuan', he: 'יואן סיני', es: 'Yuan Chino', fr: 'Yuan Chinois', ar: 'يوان صيني', ru: 'Китайский юань' } },
  INR: { code: 'INR', symbol: '₹', flag: '🇮🇳', name: { en: 'Indian Rupee', he: 'רופי הודי', es: 'Rupia India', fr: 'Roupie Indienne', ar: 'روبية هندية', ru: 'Индийская рупия' } },
  RUB: { code: 'RUB', symbol: '₽', flag: '🇷🇺', name: { en: 'Russian Ruble', he: 'רובל רוסי', es: 'Rublo Ruso', fr: 'Rouble Russe', ar: 'روبل روسي', ru: 'Российский рубль' } },
  SAR: { code: 'SAR', symbol: 'ر.ס', flag: '🇸🇦', name: { en: 'Saudi Riyal', he: 'ריאל סעודי', es: 'Riyal Saudí', fr: 'Riyal Saoudien', ar: 'ريال سعودي', ru: 'Саудовский риял' } },
  AED: { code: 'AED', symbol: 'د.إ', flag: '🇦🇪', name: { en: 'UAE Dirham', he: 'דירהם אמירתי', es: 'Dírhams de los EAU', fr: 'Dirham des EAU', ar: 'درهم إماراتي', ru: 'Дирхам ОАЭ' } },
  BRL: { code: 'BRL', symbol: 'R$', flag: '🇧🇷', name: { en: 'Brazilian Real', he: 'ריאל ברזילאי', es: 'Real Brasileño', fr: 'Réal Brésilien', ar: 'ريال برازيلي', ru: 'Бразильский реал' } },
  MXN: { code: 'MXN', symbol: 'Mex$', flag: '🇲🇽', name: { en: 'Mexican Peso', he: 'פסו מקסיקני', es: 'Peso Mexicano', fr: 'Peso Mexicain', ar: 'بيزو مكسيكي', ru: 'Мексиканское песо' } },
  TRY: { code: 'TRY', symbol: '₺', flag: '🇹🇷', name: { en: 'Turkish Lira', he: 'לירה טורקית', es: 'Lira Turca', fr: 'Livre Turque', ar: 'ليرة تركية', ru: 'Турецкая лира' } },
  SGD: { code: 'SGD', symbol: 'S$', flag: '🇸🇬', name: { en: 'Singapore Dollar', he: 'דולר סינגפורי', es: 'Dólar de Singapur', fr: 'Dollar de Singapour', ar: 'دولار سنغافوري', ru: 'Сингапурский доллар' } },
  BTC: { code: 'BTC', symbol: '₿', flag: '🪙', name: { en: 'Bitcoin', he: 'ביטקוין', es: 'Bitcoin', fr: 'Bitcoin', ar: 'بيتكوين', ru: 'Биткоин' } },
  ETH: { code: 'ETH', symbol: 'Ξ', flag: '💎', name: { en: 'Ethereum', he: 'אתריום', es: 'Ethereum', fr: 'Ethereum', ar: 'إيثريوم', ru: 'Эфириум' } },
  XAU: { code: 'XAU', symbol: 'Au', flag: '🥇', name: { en: 'Gold (oz)', he: 'זהב (אונקיה)', es: 'Oro (oz)', fr: 'Or (oz)', ar: 'ذهب (أونصة)', ru: 'Золото (унция)' } },
  XAG: { code: 'XAG', symbol: 'Ag', flag: '🥈', name: { en: 'Silver (oz)', he: 'כסף (אונקיה)', es: 'Plata (oz)', fr: 'Argent (oz)', ar: 'فضة (أونصة)', ru: 'Серебро (унция)' } },
};

const commonCurrencies = Object.keys(CURRENCY_MAP);

function getDefaultToCurrency(lang: string): string {
  if (typeof window !== 'undefined') {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz.includes('Singapore') || tz.includes('Asia/Singapore')) return 'SGD';
      const navLang = (navigator.language || '').toLowerCase();
      if (navLang.includes('-sg') || navLang.includes('sg')) return 'SGD';
    } catch {
      // fallback
    }
  }
  switch (lang) {
    case 'he': return 'ILS';
    case 'ru': return 'RUB';
    case 'ar': return 'SAR';
    case 'fr':
    case 'es': return 'EUR';
    default: return 'EUR';
  }
}

const sourceLabels: Record<string, Record<RateSource, string>> = {
  en: { cdn: 'Live CDN feed', 'pages-dev': 'Backup CDN feed', snapshot: 'Daily static snapshot', 'offline-fallback': 'Estimated offline rate' },
  he: { cdn: 'עדכון יומי (CDN ראשי)', 'pages-dev': 'עדכון יומי (CDN גיבוי)', snapshot: 'צילום יומי מקומי', 'offline-fallback': 'שער משוער (אופליין)' },
  es: { cdn: 'CDN principal en vivo', 'pages-dev': 'CDN de respaldo', snapshot: 'Instantánea diaria', 'offline-fallback': 'Tasa estimada sin conexión' },
  fr: { cdn: 'Flux CDN principal', 'pages-dev': 'Flux CDN de secours', snapshot: 'Instantané quotidien', 'offline-fallback': 'Taux estimé hors ligne' },
  ar: { cdn: 'تغذية CDN الرئيسية', 'pages-dev': 'تغذية CDN الاحتياطية', snapshot: 'لقطة يومية محفوظة', 'offline-fallback': 'سعر تقديري دون إنترنت' },
  ru: { cdn: 'Основной CDN', 'pages-dev': 'Резервный CDN', snapshot: 'Ежедневный снимок', 'offline-fallback': 'Офлайн-оценка' },
};

const localDict = {
  en: {
    seoTitle: 'Real-time Currency Converter - Live Exchange Rates',
    seoDesc: 'Live currency converter with daily exchange rates, supporting USD, EUR, ILS, GBP, RUB, SAR, Bitcoin, Ethereum, Gold, Silver, and major world currencies.',
    breadcrumb: 'Currency Converter',
    title: 'Real-Time Currency Converter',
    subtitle: 'Daily fiat, crypto, and precious metal rates with multi-tier offline fallback',
    refreshTitle: 'Refresh rates',
    refresh: 'Refresh',
    amountLabel: 'Amount to Convert',
    swapTitle: 'Swap currencies',
    resultLabel: 'Converted Result',
    liveRateLabel: 'Exchange Rate:',
    lastUpdatedPrefix: 'Rate date:',
    estimatedLocal: 'Estimated local rate',
    loadingRates: 'Loading rates...',
    popularPairsTitle: 'Popular Currency Pairs',
    q1: 'Where are the exchange rates sourced from?',
    a1: 'Rates are fetched from the open-source currency-api CDN (jsDelivr with Cloudflare Pages fallback), backed by a daily static snapshot stored with the site and an offline table.',
    q2: 'Can I use this currency converter offline?',
    a2: 'Yes! The site ships a daily static rates snapshot plus built-in fallback rates so conversions work even without an active internet connection.',
    q3: 'Does it support crypto and precious metals?',
    a3: 'Yes, alongside major world currencies you can convert Bitcoin (BTC), Ethereum (ETH), Gold (XAU), and Silver (XAG).',
  },
  he: {
    seoTitle: 'מחשבון המרת מט"ח בזמן אמת - שערי חליפין מעודכנים',
    seoDesc: 'מחשבון המרת מטבע חוץ, קריפטו ומתכות יקרות עם שערי חליפין יומיים (דולר, אירו, שקל, פאונד, ביטקוין, אתריום, זהב וכסף).',
    breadcrumb: 'מחשבון המרת מט"ח',
    title: 'מחשבון המרת מט"ח בזמן אמת',
    subtitle: 'שערי חליפין יומיים למט״ח, קריפטו ומתכות יקרות עם גיבוי מלא לאופליין',
    refreshTitle: 'רענן שערים',
    refresh: 'רענן',
    amountLabel: 'סכום להמרה',
    swapTitle: 'החלף בין המטבעות',
    resultLabel: 'תוצאה שהתקבלה',
    liveRateLabel: 'שער חליפין מעודכן:',
    lastUpdatedPrefix: 'תאריך השער:',
    estimatedLocal: 'שער מקומי משוער',
    loadingRates: 'טוען שערים...',
    popularPairsTitle: 'צמדי מטבעות נפוצים',
    q1: 'מאיפה נלקחים שערי החליפין המעודכנים?',
    a1: 'השערים נטענים מ-currency-api הפתוח דרך CDN ראשי (jsDelivr) עם fallback אוטומטי ל-Cloudflare Pages, צילום יומי סטטי וטבלת אופליין.',
    q2: 'האם ניתן להשתמש במחשבון המט"ח ללא חיבור לאינטרנט?',
    a2: 'כן! האתר שומר צילום יומי של השערים ומאפשר המרה מלאה גם ללא חיבור פעיל לרשת.',
    q3: 'האם יש תמיכה בקריפטו ובמתכות יקרות?',
    a3: 'כן, בנוסף למטבעות הפיאט המרכזיים ניתן להמיר ביטקוין (BTC), אתריום (ETH), זהב (XAU) וכסף (XAG).',
  },
  es: {
    seoTitle: 'Conversor de Divisas en Tiempo Real - Tipos de Cambio',
    seoDesc: 'Conversor de monedas, criptomonedas y metales preciosos en tiempo real con respaldo diario sin conexión.',
    breadcrumb: 'Conversor de Divisas',
    title: 'Conversor de Divisas en Tiempo Real',
    subtitle: 'Tipos diarios para fiat, cripto y metales con respaldo fuera de línea',
    refreshTitle: 'Actualizar tasas',
    refresh: 'Actualizar',
    amountLabel: 'Cantidad a Convertir',
    swapTitle: 'Intercambiar divisas',
    resultLabel: 'Resultado Convertido',
    liveRateLabel: 'Tipo de Cambio:',
    lastUpdatedPrefix: 'Fecha del tipo:',
    estimatedLocal: 'Tasa local estimada',
    loadingRates: 'Cargando tasas...',
    popularPairsTitle: 'Pares de Divisas Populares',
    q1: '¿De dónde provienen los tipos de cambio?',
    a1: 'Las tasas provienen de currency-api a través de jsDelivr con respaldo en Cloudflare Pages y una instantánea diaria estática.',
    q2: '¿Puedo usar este conversor sin conexión a internet?',
    a2: 'Sí, la herramienta incluye una instantánea diaria local para seguir calculando incluso sin conexión.',
    q3: '¿Admite criptomonedas y metales preciosos?',
    a3: 'Sí, incluye Bitcoin (BTC), Ethereum (ETH), Oro (XAU) y Plata (XAG).',
  },
  fr: {
    seoTitle: 'Convertisseur de Devises en Temps Réel - Taux de Change',
    seoDesc: 'Convertisseur de devises, cryptomonnaies et métaux précieux avec instantané quotidien hors ligne.',
    breadcrumb: 'Convertisseur de Devises',
    title: 'Convertisseur de Devises en Temps Réel',
    subtitle: 'Taux quotidiens pour devises, crypto et métaux avec repli hors ligne',
    refreshTitle: 'Actualiser les taux',
    refresh: 'Actualiser',
    amountLabel: 'Montant à Convertir',
    swapTitle: 'Inverser les devises',
    resultLabel: 'Montant Converti',
    liveRateLabel: 'Taux de Change :',
    lastUpdatedPrefix: 'Date du taux :',
    estimatedLocal: 'Taux local estimé',
    loadingRates: 'Chargement des taux...',
    popularPairsTitle: 'Paires de Devises Populaires',
    q1: 'D\'où proviennent les taux de change ?',
    a1: 'Les taux proviennent de currency-api via jsDelivr avec repli automatique Cloudflare Pages et un instantané quotidien statique.',
    q2: 'Puis-je utiliser ce convertisseur hors ligne ?',
    a2: 'Oui, un instantané quotidien et des taux de secours garantissent le fonctionnement hors ligne.',
    q3: 'Supporte-t-il les cryptomonnaies et les métaux ?',
    a3: 'Oui, Bitcoin (BTC), Ethereum (ETH), Or (XAU) et Argent (XAG) sont inclus.',
  },
  ar: {
    seoTitle: 'محول العملات المباشر - أسعار الصرف اليومية',
    seoDesc: 'محول عملات فوري يدعم العملات العالمية والرقمية والمعادن الثمينة مع نسخة يومية محلية.',
    breadcrumb: 'محول العملات',
    title: 'محول العملات بالوقت الفعلي',
    subtitle: 'أسعار صرف يومية للعملات والكريبتو والمعادن مع دعم عدم الاتصال',
    refreshTitle: 'تحديث الأسعار',
    refresh: 'تحديث',
    amountLabel: 'المبلغ المراد تحويله',
    swapTitle: 'تبديل العملات',
    resultLabel: 'النتيجة المحولة',
    liveRateLabel: 'سعر الصرف:',
    lastUpdatedPrefix: 'تاريخ السعر:',
    estimatedLocal: 'سعر محلي تقديري',
    loadingRates: 'جاري تحميل الأسعار...',
    popularPairsTitle: 'أزواج العملات الشائعة',
    q1: 'من أين يتم جلب أسعار الصرف؟',
    a1: 'من currency-api المفتوح عبر jsDelivr مع بديل Cloudflare Pages ونسخة يومية ثابتة.',
    q2: 'هل يمكنني استخدام محول العملات بدون اتصال بالإنترنت؟',
    a2: 'نعم، تتوفر نسخة يومية ثابتة وجدول احتياطي للعمل دون إنترنت.',
    q3: 'هل يدعم العملات الرقمية والمعادن الثمينة؟',
    a3: 'نعم، يدعم بيتكوين (BTC) وإيثريوم (ETH) والذهب (XAU) والفضة (XAG).',
  },
  ru: {
    seoTitle: 'Конвертер валют онлайн - Актуальные курсы обмена',
    seoDesc: 'Онлайн-конвертер фиатных валют, криптовалют и драгоценных металлов с ежедневным снимком курсов.',
    breadcrumb: 'Конвертер валют',
    title: 'Конвертер валют в реальном времени',
    subtitle: 'Ежедневные курсы валют, крипто и металлов с офлайн-резервом',
    refreshTitle: 'Обновить курсы',
    refresh: 'Обновить',
    amountLabel: 'Сумма для конвертации',
    swapTitle: 'Поменять валюты местами',
    resultLabel: 'Результат конвертации',
    liveRateLabel: 'Курс обмена:',
    lastUpdatedPrefix: 'Дата курса:',
    estimatedLocal: 'Оценочный локальный курс',
    loadingRates: 'Загрузка курсов...',
    popularPairsTitle: 'Популярные валютные пары',
    q1: 'Откуда берутся курсы валют?',
    a1: 'Курсы загружаются из открытого currency-api (jsDelivr с резервом Cloudflare Pages) и ежедневного статического снимка.',
    q2: 'Работает ли конвертер без интернета?',
    a2: 'Да, встроенный ежедневный снимок и резервная таблица позволяют выполнять расчёты офлайн.',
    q3: 'Поддерживаются ли криптовалюты и металлы?',
    a3: 'Да: доступны Bitcoin (BTC), Ethereum (ETH), золото (XAU) и серебро (XAG).',
  },
};

export default function CurrencyConverter() {
  const { lang, t } = useI18n();
  const lt = localDict[lang as keyof typeof localDict] || localDict.en;
  const activeSourceLabels = sourceLabels[lang] || sourceLabels.en;
  const defaultTo = getDefaultToCurrency(lang);

  const [amount, setAmount] = useUrlState<number>('amount', 100);
  const [fromCurrency, setFromCurrency] = useUrlState<string>('fromCurrency', 'USD');
  const [toCurrency, setToCurrency] = useUrlState<string>('toCurrency', defaultTo);

  const [exchangeRate, setExchangeRate] = useState<number | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [rateSource, setRateSource] = useState<RateSource>('cdn');
  const [loading, setLoading] = useState<boolean>(false);

  const loadRate = useCallback(async (forceRefresh: boolean = false) => {
    setLoading(true);
    try {
      const result = await fetchExchangeRate(fromCurrency, toCurrency, { forceRefresh });
      setExchangeRate(result.rate);
      setRateSource(result.source);
      setLastUpdated(result.date || lt.estimatedLocal);
    } finally {
      setLoading(false);
    }
  }, [fromCurrency, toCurrency, lt.estimatedLocal]);

  useEffect(() => {
    loadRate(false);
  }, [loadRate]);

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const safeAmount = Math.max(0, Number(amount) || 0);
  const convertedAmount = exchangeRate ? safeAmount * exchangeRate : 0;
  const fromInfo = CURRENCY_MAP[fromCurrency] || { symbol: '$', flag: '🌐', name: { en: fromCurrency, he: fromCurrency, es: fromCurrency, fr: fromCurrency, ar: fromCurrency, ru: fromCurrency } };
  const toInfo = CURRENCY_MAP[toCurrency] || { symbol: '€', flag: '🌐', name: { en: toCurrency, he: toCurrency, es: toCurrency, fr: toCurrency, ar: toCurrency, ru: toCurrency } };

  const formatNumber = (num: number, digits: number = 2) => {
    const locale = lang === 'he' ? 'he-IL' : lang === 'es' ? 'es-ES' : lang === 'fr' ? 'fr-FR' : lang === 'ar' ? 'ar-SA' : lang === 'ru' ? 'ru-RU' : 'en-US';
    const effectiveDigits = num > 0 && num < 0.01 ? 6 : digits;
    return num.toLocaleString(locale, {
      minimumFractionDigits: Math.min(2, effectiveDigits),
      maximumFractionDigits: effectiveDigits,
    });
  };

  const popularPairs = [
    { from: 'USD', to: 'ILS' },
    { from: 'EUR', to: 'ILS' },
    { from: 'USD', to: 'EUR' },
    { from: 'BTC', to: 'USD' },
    { from: 'XAU', to: 'USD' },
    { from: 'GBP', to: 'USD' },
  ];

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      <SEO
        title={lt.seoTitle}
        description={lt.seoDesc}
        canonicalUrl="/calculators/currency-converter"
        keywords={['currency converter', 'exchange rates', 'bitcoin converter', 'gold price', 'מחשבון המרת מטח', 'שערי חליפין', 'דולר לשקל', 'אירו לשקל']}
      />

      <Breadcrumbs
        items={[
          { label: t.catFinance || 'Finance', path: localizePath('/category/finance', lang) },
          { label: lt.breadcrumb },
        ]}
      />

      {/* Main Converter Card */}
      <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 shadow-sm border border-border-subtle">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-border-subtle">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary font-bold text-2xl">
              <Coins className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-on-surface">
                {lt.title}
              </h1>
              <p className="text-on-surface-variant mt-1 text-sm">
                {lt.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => loadRate(true)}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-surface-container-high hover:bg-surface-container-highest text-on-surface rounded-xl text-xs font-semibold transition-all border border-border-subtle cursor-pointer"
            title={lt.refreshTitle}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{lt.refresh}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-6 items-center mb-8">
          {/* From Currency Input */}
          <div className="bg-surface-container-low p-4 rounded-2xl border border-border-subtle space-y-2">
            <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              {lt.amountLabel}
            </label>
            <div className="flex items-center gap-3">
              <span className="text-xl font-bold text-primary w-8 text-center">{fromInfo.symbol}</span>
              <input
                type="number"
                min="0"
                step="any"
                value={amount || ''}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                className="w-full bg-transparent text-2xl font-bold text-on-surface focus:outline-none"
                placeholder="100"
                dir="ltr"
              />
              <select
                value={fromCurrency}
                onChange={(e) => setFromCurrency(e.target.value)}
                className="bg-surface-container-high font-bold text-on-surface rounded-xl px-3 py-2 border border-border-subtle cursor-pointer text-sm max-w-[140px]"
              >
                {commonCurrencies.map((code) => {
                  const info = CURRENCY_MAP[code];
                  const name = info ? (info.name[lang as keyof typeof info.name] || info.name.en) : code;
                  return (
                    <option key={`from-${code}`} value={code}>
                      {info?.flag} {code} ({info?.symbol}) - {name}
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="text-xs text-on-surface-variant/80 font-medium pt-1">
              {fromInfo.flag} {fromInfo.name[lang as keyof typeof fromInfo.name] || fromInfo.name.en}
            </div>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              className="p-4 bg-primary hover:bg-primary/90 text-on-primary rounded-full transition-all shadow-md hover:scale-105 active:scale-95 cursor-pointer"
              title={lt.swapTitle}
            >
              <ArrowRightLeft className="w-5 h-5" />
            </button>
          </div>

          {/* To Currency Display */}
          <div className="bg-primary/5 p-4 rounded-2xl border border-primary/20 space-y-2">
            <label className="block text-xs font-semibold text-primary uppercase tracking-wider">
              {lt.resultLabel}
            </label>
            <div className="flex items-center gap-3">
              <span className="text-xl font-bold text-primary w-8 text-center">{toInfo.symbol}</span>
              <div className="w-full text-2xl font-bold text-on-surface truncate" dir="ltr">
                {loading ? '...' : formatNumber(convertedAmount, 2)}
              </div>
              <select
                value={toCurrency}
                onChange={(e) => setToCurrency(e.target.value)}
                className="bg-surface-container-high font-bold text-on-surface rounded-xl px-3 py-2 border border-border-subtle cursor-pointer text-sm max-w-[140px]"
              >
                {commonCurrencies.map((code) => {
                  const info = CURRENCY_MAP[code];
                  const name = info ? (info.name[lang as keyof typeof info.name] || info.name.en) : code;
                  return (
                    <option key={`to-${code}`} value={code}>
                      {info?.flag} {code} ({info?.symbol}) - {name}
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="text-xs text-primary/80 font-medium pt-1">
              {toInfo.flag} {toInfo.name[lang as keyof typeof toInfo.name] || toInfo.name.en}
            </div>
          </div>
        </div>

        {/* Live Rate Summary Box */}
        <div className="bg-surface-container-low rounded-2xl p-6 border border-border-subtle text-center space-y-2">
          {exchangeRate !== null ? (
            <>
              <div className="flex items-center justify-center gap-2 text-sm text-on-surface-variant font-medium">
                <TrendingUp className="w-4 h-4 text-primary" />
                <span>{lt.liveRateLabel}</span>
              </div>
              <div className="text-3xl font-extrabold text-primary tracking-tight" dir="ltr">
                1 {fromCurrency} ({fromInfo.symbol}) = {formatNumber(exchangeRate, 4)} {toCurrency} ({toInfo.symbol})
              </div>
              <div className="text-xs text-on-surface-variant/80">
                {lt.lastUpdatedPrefix} <span dir="ltr">{lastUpdated}</span> · {activeSourceLabels[rateSource]}
              </div>
            </>
          ) : (
            <p className="text-on-surface-variant font-medium">{lt.loadingRates}</p>
          )}
        </div>
      </div>

      {/* Popular Currency Pairs Quick Reference */}
      <div className="bg-surface-container-lowest rounded-3xl p-6 border border-border-subtle">
        <h2 className="text-lg font-bold text-on-surface mb-4 flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-primary" />
          <span>{lt.popularPairsTitle}</span>
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {popularPairs.map((pair) => {
            const fInfo = CURRENCY_MAP[pair.from];
            const tInfo = CURRENCY_MAP[pair.to];
            const isActive = fromCurrency === pair.from && toCurrency === pair.to;
            return (
              <button
                key={`${pair.from}-${pair.to}`}
                type="button"
                onClick={() => {
                  setFromCurrency(pair.from);
                  setToCurrency(pair.to);
                }}
                className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                  isActive
                    ? 'bg-primary text-on-primary border-primary shadow-sm font-bold'
                    : 'bg-surface-container-low hover:bg-surface-container-high border-border-subtle text-on-surface font-semibold'
                }`}
              >
                <div className="text-xs opacity-90">{fInfo?.flag} {pair.from} → {tInfo?.flag} {pair.to}</div>
                <div className="text-sm font-extrabold mt-1" dir="ltr">{fInfo?.symbol} 1 = {tInfo?.symbol}</div>
              </button>
            );
          })}
        </div>
      </div>

      <ShareActions />

      <RelatedCalculators currentId="currency-converter" />

      <FAQ
        items={[
          { question: lt.q1, answer: lt.a1 },
          { question: lt.q2, answer: lt.a2 },
          { question: lt.q3, answer: lt.a3 },
        ]}
      />
    </div>
  );
}
