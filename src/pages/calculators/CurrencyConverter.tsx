import { useUrlState } from '../../hooks/useUrlState';
import React, { useEffect, useState } from 'react';
import { Coins, ArrowRightLeft, RefreshCw, TrendingUp, DollarSign } from 'lucide-react';
import { useI18n } from '../../contexts/i18n';
import ShareActions from '../../components/ShareActions';
import SEO from '../../components/SEO';
import FAQ from '../../components/FAQ';
import RelatedCalculators from '../../components/RelatedCalculators';
import Breadcrumbs from '../../components/Breadcrumbs';
import { localizePath } from '../../utils/localePath';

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
};

const commonCurrencies = Object.keys(CURRENCY_MAP);

// Fallback rates relative to USD (1.0)
const localFallbackRates: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.78,
  ILS: 3.65,
  JPY: 155.0,
  AUD: 1.52,
  CAD: 1.38,
  CHF: 0.90,
  CNY: 7.25,
  INR: 83.5,
  RUB: 97.0,
  SAR: 3.75,
  AED: 3.67,
  BRL: 5.70,
  MXN: 20.2,
  TRY: 34.2,
  SGD: 1.35,
};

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

const localDict = {
  en: {
    seoTitle: 'Real-time Currency Converter - Live Exchange Rates',
    seoDesc: 'Live currency converter with real-time exchange rates, supporting USD, EUR, ILS, GBP, RUB, SAR and major world currencies with instant local symbol formatting.',
    breadcrumb: 'Currency Converter',
    title: 'Real-Time Currency Converter',
    subtitle: 'Live exchange rates with localized currency symbol formatting',
    refreshTitle: 'Refresh rates',
    refresh: 'Refresh',
    amountLabel: 'Amount to Convert',
    swapTitle: 'Swap currencies',
    resultLabel: 'Converted Result',
    liveRateLabel: 'Live Market Exchange Rate:',
    lastUpdatedPrefix: 'Last updated:',
    estimatedLocal: 'Estimated local rate',
    loadingRates: 'Loading rates...',
    popularPairsTitle: 'Popular Currency Pairs',
    q1: 'Where are the live exchange rates sourced from?',
    a1: 'Rates are dynamically retrieved from international foreign exchange feeds and the European Central Bank (ECB), with instant fallback calculations for complete offline reliability.',
    q2: 'Can I use this currency converter offline?',
    a2: 'Yes! The calculator includes local fallback exchange rates and works even without an active internet connection.',
    q3: 'How is local currency detection applied?',
    a3: 'The calculator automatically adapts to your active locale/language, selecting relevant default local currencies (USD $, EUR €, ILS ₪, GBP £, RUB ₽, etc.).',
  },
  he: {
    seoTitle: 'מחשבון המרת מט"ח בזמן אמת - שערי חליפין מעודכנים',
    seoDesc: 'מחשבון המרת מטבע חוץ בזמן אמת עם שערי חליפין מעודכנים, תמיכה בכל המטבעות המובילים (דולר, אירו, שקל, פאונד, רובל, ריאל) וייצוג מקומי מדויק.',
    breadcrumb: 'מחשבון המרת מט"ח',
    title: 'מחשבון המרת מט"ח בזמן אמת',
    subtitle: 'שערי חליפין מעודכנים בזמן אמת עם ייצוג מטבע מקומי',
    refreshTitle: 'רענן שערים',
    refresh: 'רענן',
    amountLabel: 'סכום להמרה',
    swapTitle: 'החלף בין המטבעות',
    resultLabel: 'תוצאה שהתקבלה',
    liveRateLabel: 'שער חליפין ייצוגי מעודכן:',
    lastUpdatedPrefix: 'עודכן לאחרונה:',
    estimatedLocal: 'שער מקומי משוער',
    loadingRates: 'טוען שערים...',
    popularPairsTitle: 'צמדי מטבעות נפוצים',
    q1: 'מאיפה נלקחים שערי החליפין המעודכנים?',
    a1: 'שערי החליפין מתעדכנים בזמן אמת ממקורות פיננסיים בינלאומיים רשמיים ומהבנק המרכזי האירופי (ECB), עם גיבוי של חישוב מקומי לזמינות מלאה גם במצב אופליין.',
    q2: 'האם ניתן להשתמש במחשבון המט"ח ללא חיבור לאינטרנט?',
    a2: 'כן! המערכת שומרת טבלאות המרה מקומיות ומאפשרת חישוב והמרה מלאים גם ללא גישה לרשת.',
    q3: 'איך מחושב שער המטבע המקומי?',
    a3: 'המחשבון מזהה את שפת הממשק ומיקום הדפדפן ומציג באופן אוטומטי את המטבע המקומי הרלוונטי (שקל ₪ בישראל, אירו € באירופה, רובל ₽, ריאל סעודי ועוד).',
  },
  es: {
    seoTitle: 'Conversor de Divisas en Tiempo Real - Tipos de Cambio',
    seoDesc: 'Conversor de monedas en tiempo real compatible con USD, EUR, ILS, GBP, RUB, SAR y las principales divisas mundiales.',
    breadcrumb: 'Conversor de Divisas',
    title: 'Conversor de Divisas en Tiempo Real',
    subtitle: 'Tipos de cambio actualizados con formato local de moneda',
    refreshTitle: 'Actualizar tasas',
    refresh: 'Actualizar',
    amountLabel: 'Cantidad a Convertir',
    swapTitle: 'Intercambiar divisas',
    resultLabel: 'Resultado Convertido',
    liveRateLabel: 'Tipo de Cambio de Mercado:',
    lastUpdatedPrefix: 'Última actualización:',
    estimatedLocal: 'Tasa local estimada',
    loadingRates: 'Cargando tasas...',
    popularPairsTitle: 'Pares de Divisas Populares',
    q1: '¿De dónde provienen los tipos de cambio en vivo?',
    a1: 'Las tasas se obtienen de fuentes cambiarias internacionales y del Banco Central Europeo (BCE), con respaldo local sin conexión.',
    q2: '¿Puedo usar este conversor sin conexión a internet?',
    a2: 'Sí, la herramienta incluye tablas de referencia locales para seguir calculando incluso sin conexión.',
    q3: '¿Cómo se selecciona la moneda predeterminada?',
    a3: 'El conversor detecta automáticamente el idioma activo para sugerir las divisas más habituales.',
  },
  fr: {
    seoTitle: 'Convertisseur de Devises en Temps Réel - Taux de Change',
    seoDesc: 'Convertisseur de devises en direct prenant en charge USD, EUR, ILS, GBP, RUB, SAR et les principales monnaies mondiales.',
    breadcrumb: 'Convertisseur de Devises',
    title: 'Convertisseur de Devises en Temps Réel',
    subtitle: 'Taux de change actualisés avec formatage local',
    refreshTitle: 'Actualiser les taux',
    refresh: 'Actualiser',
    amountLabel: 'Montant à Convertir',
    swapTitle: 'Inverser les devises',
    resultLabel: 'Montant Converti',
    liveRateLabel: 'Taux de Change du Marché :',
    lastUpdatedPrefix: 'Dernière mise à jour :',
    estimatedLocal: 'Taux local estimé',
    loadingRates: 'Chargement des taux...',
    popularPairsTitle: 'Paires de Devises Populaires',
    q1: 'D\'où proviennent les taux de change ?',
    a1: 'Les taux sont récupérés depuis des flux financiers internationaux et la Banque Centrale Européenne (BCE), avec repli hors ligne.',
    q2: 'Puis-je utiliser ce convertisseur hors ligne ?',
    a2: 'Oui, des taux de référence locaux garantissent le bon fonctionnement même sans connexion.',
    q3: 'Comment la devise par défaut est-elle choisie ?',
    a3: 'La langue active et le fuseau horaire orientent automatiquement la sélection des devises.',
  },
  ar: {
    seoTitle: 'محول العملات المباشر - أسعار الصرف اليومية',
    seoDesc: 'محول عملات فوري يدعم الدولار واليورو والشيكل والريال السعودي والدرهم والجنيه الإسترليني وأبرز العملات العالمية.',
    breadcrumb: 'محول العملات',
    title: 'محول العملات بالوقت الفعلي',
    subtitle: 'أسعار صرف محدثة مع تنسيق محلي للرموز المالية',
    refreshTitle: 'تحديث الأسعار',
    refresh: 'تحديث',
    amountLabel: 'المبلغ المراد تحويله',
    swapTitle: 'تبديل العملات',
    resultLabel: 'النتيجة المحولة',
    liveRateLabel: 'سعر الصرف الفعلي:',
    lastUpdatedPrefix: 'آخر تحديث:',
    estimatedLocal: 'سعر محلي تقديري',
    loadingRates: 'جاري تحميل الأسعار...',
    popularPairsTitle: 'أزواج العملات الشائعة',
    q1: 'من أين يتم جلب أسعار الصرف المباشرة؟',
    a1: 'يتم جلب الأسعار من مزودي بيانات الصرف الأجنبي العالميين والبنك المركزي الأوروبي مع توفر جدول احتياطي محلي للعمل دون إنترنت.',
    q2: 'هل يمكنني استخدام محول العملات بدون اتصال بالإنترنت؟',
    a2: 'نعم، يوفر المحول أسعاراً محلية احتياطية تضمن عمل الحسابات في وضع عدم الاتصال.',
    q3: 'كيف يتم اختيار العملة الافتراضية؟',
    a3: 'يتكيف المحول تلقائياً مع لغة الواجهة والمنطقة لعرض العملة المناسبة.',
  },
  ru: {
    seoTitle: 'Конвертер валют онлайн - Актуальные курсы обмена',
    seoDesc: 'Онлайн-конвертер валют с актуальными курсами обмена для USD, EUR, RUB, ILS, GBP, SAR и других мировых валют.',
    breadcrumb: 'Конвертер валют',
    title: 'Конвертер валют в реальном времени',
    subtitle: 'Актуальные обменные курсы с локальным форматированием',
    refreshTitle: 'Обновить курсы',
    refresh: 'Обновить',
    amountLabel: 'Сумма для конвертации',
    swapTitle: 'Поменять валюты местами',
    resultLabel: 'Результат конвертации',
    liveRateLabel: 'Текущий рыночный курс:',
    lastUpdatedPrefix: 'Последнее обновление:',
    estimatedLocal: 'Оценочный локальный курс',
    loadingRates: 'Загрузка курсов...',
    popularPairsTitle: 'Популярные валютные пары',
    q1: 'Откуда берутся актуальные курсы валют?',
    a1: 'Курсы загружаются из международных финансовых лент и Европейского центрального банка (ЕЦБ) с резервной локальной таблицей.',
    q2: 'Работает ли конвертер без интернета?',
    a2: 'Да, встроенная резервная таблица позволяет выполнять расчеты даже в офлайн-режиме.',
    q3: 'Как определяется валюта по умолчанию?',
    a3: 'Калькулятор автоматически подбирает подходящую валюту в зависимости от выбранного языка интерфейса.',
  },
};

export default function CurrencyConverter() {
  const { lang, t } = useI18n();
  const lt = localDict[lang as keyof typeof localDict] || localDict.en;
  const defaultTo = getDefaultToCurrency(lang);

  const [amount, setAmount] = useUrlState<number>('amount', 100);
  const [fromCurrency, setFromCurrency] = useUrlState<string>('fromCurrency', 'USD');
  const [toCurrency, setToCurrency] = useUrlState<string>('toCurrency', defaultTo);

  const [exchangeRate, setExchangeRate] = useState<number | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRate = async () => {
    if (fromCurrency === toCurrency) {
      setExchangeRate(1);
      setLastUpdated(new Date().toISOString().split('T')[0]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      // 1. Primary CORS-friendly feed (covers USD, EUR, ILS, RUB, SAR, AED, etc.)
      const altRes = await fetch(`https://open.er-api.com/v6/latest/${fromCurrency}`);
      if (altRes.ok) {
        const altData = await altRes.json();
        if (altData && altData.rates && altData.rates[toCurrency]) {
          setExchangeRate(altData.rates[toCurrency]);
          setLastUpdated(altData.time_last_update_utc ? new Date(altData.time_last_update_utc).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);
          setLoading(false);
          return;
        }
      }

      // 2. Fallback to Frankfurter v1 API (CORS-enabled)
      const response = await fetch(`https://api.frankfurter.dev/v1/latest?base=${fromCurrency}&symbols=${toCurrency}`);
      if (response.ok) {
        const data = await response.json();
        if (data && data.rates && data.rates[toCurrency]) {
          setExchangeRate(data.rates[toCurrency]);
          setLastUpdated(data.date);
          setLoading(false);
          return;
        }
      }

      throw new Error('APIs unavailable');
    } catch {
      // 3. Fallback to updated in-memory table
      const fromBase = localFallbackRates[fromCurrency] || 1;
      const toBase = localFallbackRates[toCurrency] || 1;
      const fallbackRate = toBase / fromBase;
      setExchangeRate(Math.round(fallbackRate * 10000) / 10000);
      setLastUpdated(lt.estimatedLocal);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRate();
  }, [fromCurrency, toCurrency, lang]);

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
    return num.toLocaleString(locale, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  };

  const popularPairs = [
    { from: 'USD', to: 'ILS' },
    { from: 'EUR', to: 'ILS' },
    { from: 'USD', to: 'EUR' },
    { from: 'GBP', to: 'USD' },
    { from: 'USD', to: 'SAR' },
    { from: 'USD', to: 'RUB' },
  ];

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      <SEO
        title={lt.seoTitle}
        description={lt.seoDesc}
        canonicalUrl={localizePath(lang, '/calculators/currency-converter')}
        keywords={['currency converter', 'exchange rates', 'מחשבון המרת מטח', 'שערי חליפין', 'דולר לשקל', 'אירו לשקל', 'forex converter']}
      />

      <Breadcrumbs
        items={[
          { label: t.catFinance || 'Finance', path: localizePath(lang, '/category/finance') },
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
            onClick={fetchRate}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-surface-container-high hover:bg-surface-container-highest text-on-surface rounded-xl text-xs font-semibold transition-all border border-border-subtle"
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
              onClick={handleSwap}
              className="p-4 bg-primary hover:bg-primary/90 text-on-primary rounded-full transition-all shadow-md hover:scale-105 active:scale-95"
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
          {error ? (
            <p className="text-error font-medium">{error}</p>
          ) : exchangeRate !== null ? (
            <>
              <div className="flex items-center justify-center gap-2 text-sm text-on-surface-variant font-medium">
                <TrendingUp className="w-4 h-4 text-primary" />
                <span>{lt.liveRateLabel}</span>
              </div>
              <div className="text-3xl font-extrabold text-primary tracking-tight" dir="ltr">
                1 {fromCurrency} ({fromInfo.symbol}) = {formatNumber(exchangeRate, 4)} {toCurrency} ({toInfo.symbol})
              </div>
              <div className="text-xs text-on-surface-variant/70">
                {lt.lastUpdatedPrefix} {lastUpdated}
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
                onClick={() => {
                  setFromCurrency(pair.from);
                  setToCurrency(pair.to);
                }}
                className={`p-3 rounded-2xl border text-center transition-all ${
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

