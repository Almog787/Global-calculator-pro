import { useState } from 'react';
import { CAGR, CAPM, IAR, IRR, NPV, PI, PP, R72, WACC, XIRR } from '@founderpath/financets';
import { TrendingUp, Plus, Trash2, BarChart3, Percent } from 'lucide-react';
import { useI18n } from '../../contexts/i18n';
import { localizePath } from '../../lib/seo/routesMetadata';
import SEO from '../../components/SEO';
import Breadcrumbs from '../../components/Breadcrumbs';
import ShareActions from '../../components/ShareActions';
import RelatedCalculators from '../../components/RelatedCalculators';
import { exportTableReportToPdf } from '../../lib/export/pdfExport';

type TabMode = 'cashflow' | 'valuation' | 'growth';

interface DatedCashFlow {
  id: string;
  date: string;
  amount: number;
}

const dict = {
  en: {
    cat: 'Finance',
    title: 'Investment Metrics Calculator (NPV, IRR, XIRR, WACC & CAGR)',
    subtitle: 'Institutional-grade capital budgeting and portfolio analysis running locally in your browser.',
    desc: 'Calculate NPV, IRR, XIRR for irregular dates, CAGR, WACC, CAPM, Payback Period, Profitability Index, Rule of 72, and inflation-adjusted real return.',
    tabs: { cashflow: 'NPV / IRR / XIRR', valuation: 'WACC & CAPM', growth: 'CAGR & Real Return' },
    discountRate: 'Discount Rate (%)',
    addRow: 'Add Cash Flow',
    date: 'Date',
    amount: 'Cash Flow',
    npv: 'Net Present Value (NPV)',
    irr: 'Internal Rate of Return (IRR)',
    xirr: 'XIRR (Dated Cash Flows)',
    pi: 'Profitability Index (PI)',
    payback: 'Simple Payback (Periods)',
    equity: 'Market Value of Equity',
    debt: 'Market Value of Debt',
    costEquity: 'Cost of Equity (%)',
    costDebt: 'Cost of Debt (%)',
    taxRate: 'Corporate Tax Rate (%)',
    wacc: 'WACC (Weighted Avg Cost of Capital)',
    rf: 'Risk-Free Rate (%)',
    beta: 'Asset Beta (β)',
    emr: 'Expected Market Return (%)',
    capm: 'CAPM Expected Return',
    startVal: 'Beginning Value',
    endVal: 'Ending Value',
    years: 'Years / Periods',
    cagr: 'CAGR (Annualized Growth)',
    rule72: 'Rule of 72 (Years to Double)',
    nominalRet: 'Nominal Annual Return (%)',
    inflationRate: 'Annual Inflation (%)',
    realRet: 'Inflation-Adjusted Real Return',
    na: 'N/A',
    hint: 'Use negative values for investments (e.g., -100000) and positive values for inflows.',
    periods: 'periods',
    yrs: 'years',
  },
  he: {
    cat: 'פיננסים',
    title: 'מחשבון מדדי השקעה (NPV, IRR, XIRR, WACC ו-CAGR)',
    subtitle: 'ניתוח תזרימי מזומנים והערכת כדאיות השקעות ברמת אנליסטים — ישירות בדפדפן ללא שרת.',
    desc: 'חשב NPV, IRR, XIRR לתאריכים לא סדירים, CAGR, WACC, CAPM, תקופת החזר, מדד רווחיות (PI), כלל 72 ותשואה ריאלית מתואמת אינפלציה.',
    tabs: { cashflow: 'NPV / IRR / XIRR', valuation: 'WACC ו-CAPM', growth: 'CAGR ותשואה ריאלית' },
    discountRate: 'שיעור היוון (%)',
    addRow: 'הוסף תזרים',
    date: 'תאריך',
    amount: 'סכום תזרים',
    npv: 'ערך נוכחי נקי (NPV)',
    irr: 'שיעור תשואה פנימי (IRR)',
    xirr: 'XIRR (לפי תאריכים מדויקים)',
    pi: 'מדד רווחיות (PI)',
    payback: 'תקופת החזר השקעה (Payback)',
    equity: 'שווי שוק של הון עצמי',
    debt: 'שווי שוק של חוב',
    costEquity: 'עלות הון עצמי (%)',
    costDebt: 'עלות חוב (%)',
    taxRate: 'שיעור מס חברות (%)',
    wacc: 'עלות הון ממוצעת משוקללת (WACC)',
    rf: 'ריבית חסרת סיכון (%)',
    beta: 'בטא (β)',
    emr: 'תשואת שוק צפויה (%)',
    capm: 'תשואה צפויה לפי CAPM',
    startVal: 'שווי התחלתי',
    endVal: 'שווי סופי',
    years: 'מספר שנים / תקופות',
    cagr: 'צמיחה שנתית מורכבת (CAGR)',
    rule72: 'כלל 72 (שנים להכפלת הכסף)',
    nominalRet: 'תשואה נומינלית שנתית (%)',
    inflationRate: 'אינפלציה שנתית (%)',
    realRet: 'תשואה ריאלית אחרי אינפלציה',
    na: 'לא זמין',
    hint: 'הזן ערכים שליליים להשקעה ראשונית (למשל -100000) וחיוביים לתקבולים.',
    periods: 'תקופות',
    yrs: 'שנים',
  },
  es: {
    cat: 'Finanzas',
    title: 'Calculadora de Inversión (NPV, IRR, XIRR, WACC y CAGR)',
    subtitle: 'Análisis de flujos de caja y valoración financiera 100% en tu navegador.',
    desc: 'Calcula VAN (NPV), TIR (IRR), XIRR con fechas exactas, CAGR, WACC, CAPM, periodo de recuperación, Regla del 72 y rentabilidad real.',
    tabs: { cashflow: 'NPV / IRR / XIRR', valuation: 'WACC y CAPM', growth: 'CAGR y Retorno Real' },
    discountRate: 'Tasa de descuento (%)',
    addRow: 'Añadir flujo',
    date: 'Fecha',
    amount: 'Flujo de caja',
    npv: 'Valor Actual Neto (NPV)',
    irr: 'Tasa Interna de Retorno (IRR)',
    xirr: 'XIRR (fechas irregulares)',
    pi: 'Índice de Rentabilidad (PI)',
    payback: 'Periodo de Recuperación',
    equity: 'Valor de mercado del capital',
    debt: 'Valor de mercado de la deuda',
    costEquity: 'Coste del capital (%)',
    costDebt: 'Coste de la deuda (%)',
    taxRate: 'Tasa de impuesto (%)',
    wacc: 'WACC (Coste medio ponderado)',
    rf: 'Tasa libre de riesgo (%)',
    beta: 'Beta del activo (β)',
    emr: 'Retorno esperado del mercado (%)',
    capm: 'Retorno esperado CAPM',
    startVal: 'Valor inicial',
    endVal: 'Valor final',
    years: 'Años / Periodos',
    cagr: 'CAGR (Crecimiento anual)',
    rule72: 'Regla del 72 (Años para duplicar)',
    nominalRet: 'Retorno nominal anual (%)',
    inflationRate: 'Inflación anual (%)',
    realRet: 'Retorno real ajustado',
    na: 'N/D',
    hint: 'Usa valores negativos para inversiones iniciales y positivos para ingresos.',
    periods: 'periodos',
    yrs: 'años',
  },
  fr: {
    cat: 'Finances',
    title: 'Calculateur d’Investissement (VAN, TRI, XIRR, CMPC & CAGR)',
    subtitle: 'Analyse de flux de trésorerie et valorisation financière directement dans votre navigateur.',
    desc: 'Calculez VAN (NPV), TRI (IRR), XIRR, CAGR, WACC (CMPC), CAPM, délai de récupération, règle des 72 et rendement réel.',
    tabs: { cashflow: 'NPV / IRR / XIRR', valuation: 'WACC & CAPM', growth: 'CAGR & Réel' },
    discountRate: 'Taux d’actualisation (%)',
    addRow: 'Ajouter un flux',
    date: 'Date',
    amount: 'Flux',
    npv: 'Valeur Actuelle Nette (NPV)',
    irr: 'Taux de Rendement Interne (IRR)',
    xirr: 'XIRR (dates irrégulières)',
    pi: 'Indice de Profitabilité (PI)',
    payback: 'Délai de Récupération',
    equity: 'Valeur des capitaux propres',
    debt: 'Valeur de la dette',
    costEquity: 'Coût des fonds propres (%)',
    costDebt: 'Coût de la dette (%)',
    taxRate: 'Taux d’impôt (%)',
    wacc: 'WACC / CMPC',
    rf: 'Taux sans risque (%)',
    beta: 'Bêta (β)',
    emr: 'Rendement marché attendu (%)',
    capm: 'Rendement attendu CAPM',
    startVal: 'Valeur initiale',
    endVal: 'Valeur finale',
    years: 'Années',
    cagr: 'CAGR (Croissance annuelle)',
    rule72: 'Règle des 72 (Doublement)',
    nominalRet: 'Rendement nominal (%)',
    inflationRate: 'Inflation annuelle (%)',
    realRet: 'Rendement réel',
    na: 'N/D',
    hint: 'Utilisez des montants négatifs pour les sorties de fonds initiales.',
    periods: 'périodes',
    yrs: 'ans',
  },
  ar: {
    cat: 'المالية',
    title: 'حاسبة مؤشرات الاستثمار (NPV, IRR, XIRR, WACC, CAGR)',
    subtitle: 'تحليل التدفقات النقدية وتقييم المشاريع والاستثمارات بدقة عالية داخل المتصفح.',
    desc: 'احسب صافي القيمة الحالية NPV ومعدل العائد الداخلي IRR وXIRR ومعدل النمو CAGR وتكلفة رأس المال WACC وCAPM والعائد الحقيقي.',
    tabs: { cashflow: 'NPV / IRR / XIRR', valuation: 'WACC و CAPM', growth: 'CAGR والعائد الحقيقي' },
    discountRate: 'معدل الخصم (%)',
    addRow: 'إضافة تدفق نقدي',
    date: 'التاريخ',
    amount: 'المبلغ',
    npv: 'صافي القيمة الحالية (NPV)',
    irr: 'معدل العائد الداخلي (IRR)',
    xirr: 'معدل XIRR (تواريخ غير منتظمة)',
    pi: 'مؤشر الربحية (PI)',
    payback: 'فترة الاسترداد',
    equity: 'القيمة السوقية لحقوق الملكية',
    debt: 'القيمة السوقية للديون',
    costEquity: 'تكلفة حقوق الملكية (%)',
    costDebt: 'تكلفة الدين (%)',
    taxRate: 'معدل الضريبة (%)',
    wacc: 'متوسط تكلفة رأس المال (WACC)',
    rf: 'المعدل الخالي من المخاطر (%)',
    beta: 'بيتا (β)',
    emr: 'عائد السوق المتوقع (%)',
    capm: 'العائد المتوقع (CAPM)',
    startVal: 'القيمة الابتدائية',
    endVal: 'القيمة النهائية',
    years: 'عدد السنوات',
    cagr: 'معدل النمو السنوي المركب (CAGR)',
    rule72: 'قاعدة 72 (سنوات المضاعفة)',
    nominalRet: 'العائد الاسمي (%)',
    inflationRate: 'معدل التضخم (%)',
    realRet: 'العائد الحقيقي بعد التضخم',
    na: 'غير متاح',
    hint: 'استخدم أرقاماً سالبة للاستثمار الأولي وموجبة للتدفقات الداخلة.',
    periods: 'فترات',
    yrs: 'سنوات',
  },
  ru: {
    cat: 'Финансы',
    title: 'Калькулятор инвестиций (NPV, IRR, XIRR, WACC и CAGR)',
    subtitle: 'Профессиональный анализ денежных потоков и доходности прямо в браузере.',
    desc: 'Рассчитывайте NPV, IRR, XIRR для нерегулярных дат, CAGR, WACC, CAPM, срок окупаемости, индекс рентабельности, правило 72 и реальную доходность.',
    tabs: { cashflow: 'NPV / IRR / XIRR', valuation: 'WACC и CAPM', growth: 'CAGR и реальная' },
    discountRate: 'Ставка дисконтирования (%)',
    addRow: 'Добавить поток',
    date: 'Дата',
    amount: 'Сумма потока',
    npv: 'Чистая приведённая стоимость (NPV)',
    irr: 'Внутренняя норма доходности (IRR)',
    xirr: 'XIRR (по точным датам)',
    pi: 'Индекс рентабельности (PI)',
    payback: 'Срок окупаемости',
    equity: 'Рыночная стоимость капитала',
    debt: 'Рыночная стоимость долга',
    costEquity: 'Стоимость капитала (%)',
    costDebt: 'Стоимость долга (%)',
    taxRate: 'Ставка налога (%)',
    wacc: 'WACC (средневзвешенная стоимость)',
    rf: 'Безрисковая ставка (%)',
    beta: 'Бета-коэффициент (β)',
    emr: 'Ожидаемая доходность рынка (%)',
    capm: 'Ожидаемая доходность CAPM',
    startVal: 'Начальная стоимость',
    endVal: 'Конечная стоимость',
    years: 'Лет / периодов',
    cagr: 'CAGR (среднегодовой рост)',
    rule72: 'Правило 72 (лет до удвоения)',
    nominalRet: 'Номинальная доходность (%)',
    inflationRate: 'Годовая инфляция (%)',
    realRet: 'Реальная доходность',
    na: 'Н/Д',
    hint: 'Используйте отрицательные значения для вложений и положительные для поступлений.',
    periods: 'периодов',
    yrs: 'лет',
  },
};

function safeNum(fn: () => number | null | undefined): number | null {
  try {
    const val = fn();
    if (typeof val !== 'number' || !Number.isFinite(val)) return null;
    return val;
  } catch {
    return null;
  }
}

export default function InvestmentMetrics() {
  const { lang } = useI18n();
  const t = dict[lang as keyof typeof dict] || dict.en;

  const [tab, setTab] = useState<TabMode>('cashflow');
  const [discountRate, setDiscountRate] = useState<number>(10);
  const [cashFlows, setCashFlows] = useState<DatedCashFlow[]>([
    { id: '1', date: '2026-01-01', amount: -100000 },
    { id: '2', date: '2027-01-01', amount: 30000 },
    { id: '3', date: '2028-01-01', amount: 42000 },
    { id: '4', date: '2029-01-01', amount: 48000 },
  ]);

  const [equity, setEquity] = useState<number>(600000);
  const [debt, setDebt] = useState<number>(400000);
  const [costEquity, setCostEquity] = useState<number>(11);
  const [costDebt, setCostDebt] = useState<number>(5.5);
  const [taxRate, setTaxRate] = useState<number>(23);
  const [rf, setRf] = useState<number>(4.2);
  const [beta, setBeta] = useState<number>(1.15);
  const [emr, setEmr] = useState<number>(9.5);

  const [startVal, setStartVal] = useState<number>(25000);
  const [endVal, setEndVal] = useState<number>(62000);
  const [years, setYears] = useState<number>(5);
  const [nominalRet, setNominalRet] = useState<number>(10);
  const [inflationRate, setInflationRate] = useState<number>(3.1);

  const amounts = cashFlows.map((cf) => Number(cf.amount) || 0);
  const dates = cashFlows.map((cf) => new Date(`${cf.date || '2026-01-01'}T00:00:00Z`));

  const npvVal = safeNum(() => NPV(discountRate, amounts));
  const irrVal = safeNum(() => IRR(amounts));
  const xirrVal = safeNum(() => XIRR(amounts, dates));
  const piVal = safeNum(() => PI(discountRate, amounts));
  const ppVal = safeNum(() => PP(0, amounts));

  const waccVal = safeNum(() =>
    WACC({
      marketValueOfEquity: Math.max(0, equity),
      marketValueOfDebt: Math.max(0, debt),
      costOfEquity: costEquity,
      costOfDebt: costDebt,
      taxRate,
    })
  );
  const capmVal = safeNum(() => CAPM(rf, beta, emr));
  const capmPct = capmVal !== null ? capmVal * 100 : null;

  const cagrVal = startVal > 0 && endVal > 0 && years > 0 ? safeNum(() => CAGR(startVal, endVal, years)) : null;
  const r72Val = nominalRet > 0 ? safeNum(() => R72(nominalRet)) : null;
  const realRetVal = safeNum(() => IAR(nominalRet / 100, inflationRate / 100));

  const addFlow = () => {
    const last = cashFlows[cashFlows.length - 1];
    const nextYear = last ? Number(last.date.slice(0, 4)) + 1 : 2026;
    setCashFlows((prev) => [
      ...prev,
      { id: String(Date.now()), date: `${nextYear}-01-01`, amount: 25000 },
    ]);
  };

  const handleExportPdf = async () => {
    await exportTableReportToPdf({
      filename: 'investment-metrics-report.pdf',
      title: 'Investment Metrics Report (NPV / IRR / XIRR / WACC / CAGR)',
      subtitle: 'Generated locally by GlobalCalc Pro',
      summaryRows: [
        { label: 'NPV', value: npvVal !== null ? npvVal.toLocaleString('en-US', { maximumFractionDigits: 2 }) : 'N/A' },
        { label: 'IRR', value: irrVal !== null ? `${irrVal.toFixed(2)}%` : 'N/A' },
        { label: 'XIRR', value: xirrVal !== null ? `${xirrVal.toFixed(2)}%` : 'N/A' },
        { label: 'WACC', value: waccVal !== null ? `${waccVal.toFixed(2)}%` : 'N/A' },
        { label: 'CAGR', value: cagrVal !== null ? `${cagrVal.toFixed(2)}%` : 'N/A' },
        { label: 'Real Return', value: realRetVal !== null ? `${realRetVal.toFixed(2)}%` : 'N/A' },
      ],
      tableHead: ['Date', 'Cash Flow'],
      tableRows: cashFlows.map((cf) => [cf.date, cf.amount.toLocaleString('en-US')]),
    });
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      <SEO
        title={t.title}
        description={t.desc}
        canonicalUrl={localizePath('/calculators/investment-metrics', lang)}
        applicationCategory="FinanceApplication"
      />

      <Breadcrumbs
        items={[
          { label: t.cat, path: localizePath('/category/finance', lang) },
          { label: t.title },
        ]}
      />

      <div className="bg-surface-container-lowest border border-border-subtle rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <TrendingUp className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-on-surface">{t.title}</h1>
            <p className="text-on-surface-variant mt-1 text-sm sm:text-base">{t.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2 bg-surface-container-low p-1.5 rounded-2xl border border-border-subtle">
        {([
          { id: 'cashflow', icon: BarChart3, label: t.tabs.cashflow },
          { id: 'valuation', icon: Percent, label: t.tabs.valuation },
          { id: 'growth', icon: TrendingUp, label: t.tabs.growth },
        ] as const).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${active ? 'bg-emerald-600 text-white shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {tab === 'cashflow' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-surface-container-lowest border border-border-subtle rounded-3xl p-6 space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <label htmlFor="inv-discount" className="block text-sm font-semibold text-on-surface mb-1">{t.discountRate}</label>
                <input
                  id="inv-discount"
                  type="number"
                  step="0.5"
                  value={discountRate}
                  onChange={(e) => setDiscountRate(Number(e.target.value))}
                  className="w-32 bg-surface-container-low border border-border-subtle rounded-xl px-3 py-2 text-base font-bold text-on-surface"
                />
              </div>
              <button
                type="button"
                onClick={addFlow}
                className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs sm:text-sm font-bold hover:bg-emerald-700 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t.addRow}</span>
              </button>
            </div>
            <p className="text-xs text-on-surface-variant">{t.hint}</p>

            <div className="space-y-2.5">
              {cashFlows.map((cf, idx) => (
                <div key={cf.id} className="flex items-center gap-2.5 bg-surface-container-low p-2.5 rounded-2xl border border-border-subtle">
                  <span className="text-xs font-mono text-on-surface-variant w-8 text-center">T{idx}</span>
                  <input
                    type="date"
                    value={cf.date}
                    onChange={(e) => setCashFlows((prev) => prev.map((x) => (x.id === cf.id ? { ...x, date: e.target.value } : x)))}
                    className="bg-surface-container-lowest border border-border-subtle rounded-xl px-2.5 py-2 text-xs sm:text-sm text-on-surface"
                  />
                  <input
                    type="number"
                    value={cf.amount}
                    onChange={(e) => setCashFlows((prev) => prev.map((x) => (x.id === cf.id ? { ...x, amount: Number(e.target.value) } : x)))}
                    className="flex-1 bg-surface-container-lowest border border-border-subtle rounded-xl px-3 py-2 text-sm font-bold text-on-surface"
                  />
                  <button
                    type="button"
                    disabled={cashFlows.length <= 2}
                    onClick={() => setCashFlows((prev) => prev.filter((x) => x.id !== cf.id))}
                    className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl disabled:opacity-30"
                    aria-label="Remove cash flow"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 gap-3 content-start">
            {[
              { label: t.npv, val: npvVal !== null ? npvVal.toLocaleString(undefined, { maximumFractionDigits: 2 }) : t.na, highlight: true },
              { label: t.irr, val: irrVal !== null ? `${irrVal.toFixed(2)}%` : t.na },
              { label: t.xirr, val: xirrVal !== null ? `${xirrVal.toFixed(2)}%` : t.na },
              { label: t.pi, val: piVal !== null ? piVal.toFixed(3) : t.na },
              { label: t.payback, val: ppVal !== null && ppVal > 0 ? `${ppVal.toFixed(2)} ${t.periods}` : t.na },
            ].map((card) => (
              <div
                key={card.label}
                className={`rounded-2xl p-4 border ${card.highlight ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800' : 'bg-surface-container-lowest border-border-subtle'}`}
              >
                <div className="text-xs font-medium text-on-surface-variant">{card.label}</div>
                <div className={`text-2xl font-bold mt-1 font-mono ${card.highlight ? 'text-emerald-700 dark:text-emerald-300' : 'text-on-surface'}`}>
                  {card.val}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'valuation' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-surface-container-lowest border border-border-subtle rounded-3xl p-6 space-y-4 shadow-sm">
            <h2 className="text-lg font-bold text-on-surface">{t.wacc}</h2>
            {[
              { label: t.equity, val: equity, set: setEquity },
              { label: t.debt, val: debt, set: setDebt },
              { label: t.costEquity, val: costEquity, set: setCostEquity },
              { label: t.costDebt, val: costDebt, set: setCostDebt },
              { label: t.taxRate, val: taxRate, set: setTaxRate },
            ].map((f) => (
              <div key={f.label}>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">{f.label}</label>
                <input
                  type="number"
                  step="0.1"
                  value={f.val}
                  onChange={(e) => f.set(Number(e.target.value))}
                  className="w-full bg-surface-container-low border border-border-subtle rounded-xl px-3.5 py-2 text-base font-bold text-on-surface"
                />
              </div>
            ))}
            <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-4">
              <div className="text-xs text-on-surface-variant">{t.wacc}</div>
              <div className="text-3xl font-bold font-mono text-emerald-700 dark:text-emerald-300 mt-1">
                {waccVal !== null ? `${waccVal.toFixed(2)}%` : t.na}
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-3xl p-6 space-y-4 shadow-sm">
            <h2 className="text-lg font-bold text-on-surface">{t.capm}</h2>
            {[
              { label: t.rf, val: rf, set: setRf },
              { label: t.beta, val: beta, set: setBeta },
              { label: t.emr, val: emr, set: setEmr },
            ].map((f) => (
              <div key={f.label}>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">{f.label}</label>
                <input
                  type="number"
                  step="0.05"
                  value={f.val}
                  onChange={(e) => f.set(Number(e.target.value))}
                  className="w-full bg-surface-container-low border border-border-subtle rounded-xl px-3.5 py-2 text-base font-bold text-on-surface"
                />
              </div>
            ))}
            <div className="bg-sky-50 dark:bg-sky-900/20 border border-sky-200 dark:border-sky-800 rounded-2xl p-4">
              <div className="text-xs text-on-surface-variant">{t.capm}</div>
              <div className="text-3xl font-bold font-mono text-sky-700 dark:text-sky-300 mt-1">
                {capmPct !== null ? `${capmPct.toFixed(2)}%` : t.na}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'growth' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-surface-container-lowest border border-border-subtle rounded-3xl p-6 space-y-4 shadow-sm">
            <h2 className="text-lg font-bold text-on-surface">{t.cagr}</h2>
            {[
              { label: t.startVal, val: startVal, set: setStartVal },
              { label: t.endVal, val: endVal, set: setEndVal },
              { label: t.years, val: years, set: setYears },
            ].map((f) => (
              <div key={f.label}>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">{f.label}</label>
                <input
                  type="number"
                  step="0.5"
                  value={f.val}
                  onChange={(e) => f.set(Number(e.target.value))}
                  className="w-full bg-surface-container-low border border-border-subtle rounded-xl px-3.5 py-2 text-base font-bold text-on-surface"
                />
              </div>
            ))}
            <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-4">
              <div className="text-xs text-on-surface-variant">{t.cagr}</div>
              <div className="text-3xl font-bold font-mono text-emerald-700 dark:text-emerald-300 mt-1">
                {cagrVal !== null ? `${cagrVal.toFixed(2)}%` : t.na}
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-3xl p-6 space-y-4 shadow-sm">
            <h2 className="text-lg font-bold text-on-surface">{t.realRet}</h2>
            {[
              { label: t.nominalRet, val: nominalRet, set: setNominalRet },
              { label: t.inflationRate, val: inflationRate, set: setInflationRate },
            ].map((f) => (
              <div key={f.label}>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">{f.label}</label>
                <input
                  type="number"
                  step="0.1"
                  value={f.val}
                  onChange={(e) => f.set(Number(e.target.value))}
                  className="w-full bg-surface-container-low border border-border-subtle rounded-xl px-3.5 py-2 text-base font-bold text-on-surface"
                />
              </div>
            ))}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-sky-50 dark:bg-sky-900/20 border border-sky-200 dark:border-sky-800 rounded-2xl p-4">
                <div className="text-xs text-on-surface-variant">{t.realRet}</div>
                <div className="text-2xl font-bold font-mono text-sky-700 dark:text-sky-300 mt-1">
                  {realRetVal !== null ? `${realRetVal.toFixed(2)}%` : t.na}
                </div>
              </div>
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4">
                <div className="text-xs text-on-surface-variant">{t.rule72}</div>
                <div className="text-2xl font-bold font-mono text-amber-700 dark:text-amber-300 mt-1">
                  {r72Val !== null ? `${r72Val.toFixed(1)} ${t.yrs}` : t.na}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <ShareActions calculatorTitle={t.title} calculatorPath="/calculators/investment-metrics" onExportPdf={handleExportPdf} />
      <RelatedCalculators currentId="/calculators/investment-metrics" />
    </div>
  );
}
