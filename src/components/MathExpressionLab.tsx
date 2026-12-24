import { useState } from 'react';
import { Calculator, LineChart, Sigma } from 'lucide-react';
import { useI18n } from '../contexts/i18n';
import { evaluateMathExpression, type MathEvalResult } from '../lib/math/mathjsEngine';
import InteractivePlot from './InteractivePlot';

const labelsByLang = {
  en: {
    heading: 'Symbolic Math & Function Plot Lab',
    sub: 'Evaluate expressions, exact fractions, symbolic derivatives, and interactive zoomable graphs.',
    exprLabel: 'Expression (use x for plotting)',
    xLabel: 'Evaluate at x =',
    runBtn: 'Evaluate & Plot',
    running: 'Computing...',
    result: 'Result',
    fraction: 'Fraction',
    simplified: 'Simplified',
    derivative: "Derivative f'(x)",
    plotTitle: 'Interactive Graph (zoom & pan)',
  },
  he: {
    heading: 'מעבדת חישוב סמלי וגרפים אינטראקטיביים',
    sub: 'חישוב ביטויים בדיוק גבוה, שברים מדויקים, נגזרות סמליות וגרף אינטראקטיבי עם זום והזזה.',
    exprLabel: 'ביטוי מתמטי (השתמשו ב־x לשרטוט גרף)',
    xLabel: 'ערך x להצבה',
    runBtn: 'חשב ושרטט',
    running: 'מחשב...',
    result: 'תוצאה',
    fraction: 'שבר מדויק',
    simplified: 'צורה מפושטת',
    derivative: "נגזרת f'(x)",
    plotTitle: 'גרף אינטראקטיבי (זום והזזה)',
  },
  es: {
    heading: 'Laboratorio de Álgebra y Gráficas Interactivas',
    sub: 'Evalúa expresiones, fracciones exactas, derivadas simbólicas y gráficas con zoom.',
    exprLabel: 'Expresión (usa x para graficar)',
    xLabel: 'Evaluar en x =',
    runBtn: 'Evaluar y Graficar',
    running: 'Calculando...',
    result: 'Resultado',
    fraction: 'Fracción',
    simplified: 'Simplificada',
    derivative: "Derivada f'(x)",
    plotTitle: 'Gráfica interactiva (zoom y arrastre)',
  },
  fr: {
    heading: 'Laboratoire Symbolique et Traceur Interactif',
    sub: 'Évaluez des expressions, fractions exactes, dérivées symboliques et graphes zoomables.',
    exprLabel: 'Expression (utilisez x pour tracer)',
    xLabel: 'Évaluer pour x =',
    runBtn: 'Calculer et Tracer',
    running: 'Calcul...',
    result: 'Résultat',
    fraction: 'Fraction',
    simplified: 'Simplifiée',
    derivative: "Dérivée f'(x)",
    plotTitle: 'Graphe interactif (zoom et déplacement)',
  },
  ar: {
    heading: 'مختبر الرياضيات الرمزية والرسوم التفاعلية',
    sub: 'احسب التعبيرات والكسور الدقيقة والمشتقات الرمزية مع رسم بياني تفاعلي قابل للتكبير.',
    exprLabel: 'التعبير الرياضي (استخدم x للرسم)',
    xLabel: 'احسب عند x =',
    runBtn: 'احسب وارسم',
    running: 'جاري الحساب...',
    result: 'النتيجة',
    fraction: 'الكسر',
    simplified: 'الصيغة المبسطة',
    derivative: "المشتقة f'(x)",
    plotTitle: 'رسم بياني تفاعلي (تكبير وتحريك)',
  },
  ru: {
    heading: 'Лаборатория символьной математики и графиков',
    sub: 'Вычисление выражений, точных дробей, производных и интерактивные графики с масштабированием.',
    exprLabel: 'Выражение (используйте x для графика)',
    xLabel: 'Значение x =',
    runBtn: 'Вычислить и построить',
    running: 'Вычисление...',
    result: 'Результат',
    fraction: 'Дробь',
    simplified: 'Упрощено',
    derivative: "Производная f'(x)",
    plotTitle: 'Интерактивный график (масштаб и сдвиг)',
  },
};

const PRESETS = ['x^3 - 3*x', 'sin(x) * x', 'x^2 - 5*x + 6', '(3/4) + (1/8)'];

export default function MathExpressionLab() {
  const { lang } = useI18n();
  const labels = labelsByLang[lang as keyof typeof labelsByLang] || labelsByLang.en;

  const [expr, setExpr] = useState<string>('x^3 - 3*x');
  const [xVal, setXVal] = useState<number>(2);
  const [output, setOutput] = useState<MathEvalResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const runEval = async (targetExpr: string = expr, targetX: number = xVal) => {
    setLoading(true);
    try {
      const res = await evaluateMathExpression(targetExpr, { x: targetX });
      setOutput(res);
    } finally {
      setLoading(false);
    }
  };

  const activePlotExpr = output?.expression || expr;
  const shouldPlot = /\bx\b/i.test(activePlotExpr) && !output?.error;

  return (
    <section className="p-6 rounded-3xl bg-surface-container-lowest border border-border-subtle space-y-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-on-surface flex items-center gap-2">
            <Sigma className="w-5 h-5 text-primary" />
            <span>{labels.heading}</span>
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-1">{labels.sub}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setExpr(preset);
                void runEval(preset, xVal);
              }}
              className="px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-surface-container-high border border-border-subtle text-[11px] font-mono font-semibold text-on-surface cursor-pointer"
              dir="ltr"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_140px_auto] gap-3 items-end">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
            {labels.exprLabel}
          </label>
          <input
            type="text"
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void runEval();
            }}
            className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-border-subtle font-mono text-sm font-bold text-on-surface focus:outline-none focus:border-primary"
            dir="ltr"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
            {labels.xLabel}
          </label>
          <input
            type="number"
            value={xVal}
            onChange={(e) => setXVal(Number(e.target.value))}
            className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-border-subtle font-mono text-sm font-bold text-on-surface focus:outline-none focus:border-primary"
            dir="ltr"
          />
        </div>
        <button
          type="button"
          onClick={() => void runEval()}
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-on-primary text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Calculator className="w-4 h-4" />
          <span>{loading ? labels.running : labels.runBtn}</span>
        </button>
      </div>

      {output && output.error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800" dir="ltr">
          {output.error}
        </div>
      )}

      {output && !output.error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-primary/10 border border-primary/20">
            <div className="text-[11px] font-bold uppercase tracking-wider text-primary">{labels.result}</div>
            <div className="mt-1 font-mono text-lg font-black text-on-surface truncate" dir="ltr">{output.result}</div>
          </div>
          {output.fraction && (
            <div className="p-3.5 rounded-2xl bg-surface-container-low border border-border-subtle">
              <div className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">{labels.fraction}</div>
              <div className="mt-1 font-mono text-lg font-bold text-on-surface truncate" dir="ltr">{output.fraction}</div>
            </div>
          )}
          {output.simplified && (
            <div className="p-3.5 rounded-2xl bg-surface-container-low border border-border-subtle">
              <div className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">{labels.simplified}</div>
              <div className="mt-1 font-mono text-sm font-bold text-on-surface truncate" dir="ltr">{output.simplified}</div>
            </div>
          )}
          {output.derivative && (
            <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200">
              <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">{labels.derivative}</div>
              <div className="mt-1 font-mono text-sm font-bold text-blue-950 truncate" dir="ltr">{output.derivative}</div>
            </div>
          )}
        </div>
      )}

      {shouldPlot && output && (
        <div className="pt-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-on-surface-variant mb-2">
            <LineChart className="w-4 h-4 text-primary" />
            <span>{labels.plotTitle}</span>
          </div>
          <InteractivePlot
            expression={output.expression}
            derivativeExpression={output.derivative}
            xDomain={[-6, 6]}
            height={280}
            title={labels.plotTitle}
          />
        </div>
      )}
    </section>
  );
}
