import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Link2,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  Wand2,
} from 'lucide-react';
import { useI18n } from '../../contexts/i18n';
import { dynamicTranslations } from '../../data/calculators';
import { localizePath } from '../../lib/seo/routesMetadata';
import {
  decodeHashInput,
  decodeRecipeFromQuery,
  encodeHashInput,
  encodeRecipeToQuery,
  getDefaultArgs,
  RECIPE_OP_MAP,
  RECIPE_OPERATIONS,
  runRecipePipeline,
  smartDetectFormat,
  type PipelineResult,
  type RecipeCategory,
  type RecipeStep,
} from '../../lib/cyberchef/recipeEngine';

const CATEGORY_LABELS: Record<string, Record<RecipeCategory | 'all', string>> = {
  en: { all: 'All (39)', encoding: 'Encoding', formats: 'Formats', text: 'Text & Regex', crypto: 'Hash & Crypto', inspect: 'Inspect & Time' },
  he: { all: 'הכל (39)', encoding: 'קידוד', formats: 'פורמטים', text: 'טקסט ו־Regex', crypto: 'גיבוב ואבטחה', inspect: 'בדיקה וזמן' },
  es: { all: 'Todo (39)', encoding: 'Codificación', formats: 'Formatos', text: 'Texto y Regex', crypto: 'Hash y Cripto', inspect: 'Inspección' },
  fr: { all: 'Tout (39)', encoding: 'Encodage', formats: 'Formats', text: 'Texte & Regex', crypto: 'Hash & Crypto', inspect: 'Analyse' },
  ar: { all: 'الكل (39)', encoding: 'الترميز', formats: 'التنسيقات', text: 'النص وRegex', crypto: 'التجزئة والأمان', inspect: 'الفحص والوقت' },
  ru: { all: 'Все (39)', encoding: 'Кодировки', formats: 'Форматы', text: 'Текст и Regex', crypto: 'Хеш и крипто', inspect: 'Анализ и время' },
};

const PRESETS: Array<{ id: string; label: string; sample: string; steps: Array<{ opId: string; args?: Record<string, string | boolean> }> }> = [
  {
    id: 'b64-json',
    label: 'Base64 → Pretty JSON',
    sample: 'eyJhcHAiOiJHbG9iYWxDYWxjIiwiZW5naW5lIjoiV2ViQ3J5cHRvIiwib3BzIjozOX0=',
    steps: [
      { opId: 'from_base64' },
      { opId: 'json_prettify', args: { indent: '2' } },
    ],
  },
  {
    id: 'url-qs',
    label: 'URL Query → JSON',
    sample: 'https://example.com/search?utm_source=email&lang=he&page=2&tag=sql&tag=csv',
    steps: [{ opId: 'query_to_json' }],
  },
  {
    id: 'clean-list',
    label: 'Trim + Unique + Sort',
    sample: '  banana  \napple\n\n  apple\ncherry\nBanana\ndate',
    steps: [
      { opId: 'trim_lines' },
      { opId: 'unique_lines', args: { ignoreCase: true } },
      { opId: 'sort_lines', args: { order: 'asc' } },
    ],
  },
  {
    id: 'sha256',
    label: 'SHA-256 Digest',
    sample: 'globalcalcpro.com',
    steps: [{ opId: 'sha256' }],
  },
];

const uiCopy: Record<
  string,
  {
    subtitle: string;
    privacy: string;
    opsHeading: string;
    searchPlaceholder: string;
    recipeHeading: string;
    emptyRecipe: string;
    reverseBtn: string;
    clearRecipe: string;
    inputHeading: string;
    outputHeading: string;
    swapBtn: string;
    copyOutput: string;
    copied: string;
    shareRecipe: string;
    shareWithHash: string;
    downloadBtn: string;
    detectHeading: string;
    attribution: string;
    jwtToolLink: string;
    hashToolLink: string;
    tabOps: string;
    tabRecipe: string;
    tabIo: string;
  }
> = {
  en: {
    subtitle: 'Chain encoding, decoding, Regex, JSON/CSV, hashing, and timestamp steps in real time.',
    privacy: '100% browser execution · Input stays local · Secrets use #hash fragment only',
    opsHeading: 'Operations',
    searchPlaceholder: 'Search operations (base64, sha256, regex…) ',
    recipeHeading: 'Recipe Pipeline',
    emptyRecipe: 'Click operations from the list to build a step-by-step recipe.',
    reverseBtn: 'Reverse',
    clearRecipe: 'Clear',
    inputHeading: 'Input',
    outputHeading: 'Output',
    swapBtn: 'Swap',
    copyOutput: 'Copy',
    copied: 'Copied!',
    shareRecipe: 'Share Recipe URL',
    shareWithHash: 'Share w/ #hash Input',
    downloadBtn: 'Download',
    detectHeading: 'Smart Detect',
    attribution: 'Modular client-side workflow inspired by gchq/CyberChef (Apache-2.0, Crown Copyright). Zero external bundle bloat.',
    jwtToolLink: 'JWT Decoder',
    hashToolLink: 'Hash & Encoding Lab',
    tabOps: 'Operations',
    tabRecipe: 'Recipe',
    tabIo: 'Input / Output',
  },
  he: {
    subtitle: 'שרשרו פעולות קידוד, פיענוח, Regex, JSON/CSV, גיבוב (Hash) וחותמות זמן בזמן אמת.',
    privacy: 'הרצה מקומית 100% בדפדפן · הקלט לא נשלח לשום שרת · שיתוף קלט רק דרך #hash מקומי',
    opsHeading: 'ספריית פעולות',
    searchPlaceholder: 'חפש פעולה (base64, sha256, regex…)',
    recipeHeading: 'שלבי המתכון (Pipeline)',
    emptyRecipe: 'לחצו על פעולות מהרשימה כדי לבנות צינור המרות שלב אחר שלב.',
    reverseBtn: 'הפוך שלבים',
    clearRecipe: 'נקה',
    inputHeading: 'קלט (Input)',
    outputHeading: 'פלט (Output)',
    swapBtn: 'החלף קלט/פלט',
    copyOutput: 'העתק',
    copied: 'הועתק!',
    shareRecipe: 'שתף קישור מתכון',
    shareWithHash: 'שתף עם קלט (#hash)',
    downloadBtn: 'הורד קובץ',
    detectHeading: 'זיהוי פורמט אוטומטי',
    attribution: 'בהשראת העיצוב והתפישה של gchq/CyberChef (רישיון Apache-2.0). מימוש עצמאי קל ומהיר בדפדפן.',
    jwtToolLink: 'מפענח JWT',
    hashToolLink: 'מעבדת Hash וקידוד',
    tabOps: 'פעולות',
    tabRecipe: 'מתכון',
    tabIo: 'קלט / פלט',
  },
  es: {
    subtitle: 'Encadena operaciones de codificación, Regex, JSON/CSV, hash y marcas de tiempo en tiempo real.',
    privacy: '100% local · Los datos no salen de tu navegador · Entradas sensibles solo en #hash',
    opsHeading: 'Operaciones',
    searchPlaceholder: 'Buscar operación (base64, sha256, regex…)',
    recipeHeading: 'Receta (Pipeline)',
    emptyRecipe: 'Haz clic en operaciones de la lista para armar tu receta.',
    reverseBtn: 'Invertir',
    clearRecipe: 'Limpiar',
    inputHeading: 'Entrada',
    outputHeading: 'Salida',
    swapBtn: 'Intercambiar',
    copyOutput: 'Copiar',
    copied: '¡Copiado!',
    shareRecipe: 'Compartir receta',
    shareWithHash: 'Compartir con #hash',
    downloadBtn: 'Descargar',
    detectHeading: 'Detección rápida',
    attribution: 'Flujo modular inspirado en gchq/CyberChef (Apache-2.0).',
    jwtToolLink: 'Decodificador JWT',
    hashToolLink: 'Lab Hash y Codificación',
    tabOps: 'Operaciones',
    tabRecipe: 'Receta',
    tabIo: 'Entrada / Salida',
  },
  fr: {
    subtitle: 'Enchaînez encodage, Regex, JSON/CSV, hachage et horodatages en temps réel.',
    privacy: '100% local · Aucune donnée envoyée · Entrée sensible via #hash uniquement',
    opsHeading: 'Opérations',
    searchPlaceholder: 'Rechercher (base64, sha256, regex…)',
    recipeHeading: 'Recette (Pipeline)',
    emptyRecipe: 'Cliquez sur des opérations pour construire votre pipeline.',
    reverseBtn: 'Inverser',
    clearRecipe: 'Effacer',
    inputHeading: 'Entrée',
    outputHeading: 'Sortie',
    swapBtn: 'Permuter',
    copyOutput: 'Copier',
    copied: 'Copié !',
    shareRecipe: 'Partager la recette',
    shareWithHash: 'Partager avec #hash',
    downloadBtn: 'Télécharger',
    detectHeading: 'Détection intelligente',
    attribution: 'Workflow modulaire inspiré par gchq/CyberChef (Apache-2.0).',
    jwtToolLink: 'Décodeur JWT',
    hashToolLink: 'Lab Hash & Encodage',
    tabOps: 'Opérations',
    tabRecipe: 'Recette',
    tabIo: 'Entrée / Sortie',
  },
  ar: {
    subtitle: 'اربط خطوات الترميز وفك الترميز وRegex وJSON/CSV والتجزئة والطوابع الزمنية فورياً.',
    privacy: '100% داخل المتصفح · لا يتم إرسال المدخلات للخادم · المشاركة عبر #hash محلياً',
    opsHeading: 'العمليات',
    searchPlaceholder: 'ابحث عن عملية (base64, sha256…)',
    recipeHeading: 'خطوات الوصفة',
    emptyRecipe: 'اضغط على أي عملية من القائمة لبناء سلسلة التحويل.',
    reverseBtn: 'عكس الخطوات',
    clearRecipe: 'مسح',
    inputHeading: 'المدخل',
    outputHeading: 'المخرج',
    swapBtn: 'تبديل',
    copyOutput: 'نسخ',
    copied: 'تم النسخ!',
    shareRecipe: 'مشاركة رابط الوصفة',
    shareWithHash: 'مشاركة مع المدخل (#hash)',
    downloadBtn: 'تنزيل',
    detectHeading: 'اكتشاف تلقائي',
    attribution: 'تصميم معياري مستوحى من gchq/CyberChef (ترخيص Apache-2.0).',
    jwtToolLink: 'فك تشفير JWT',
    hashToolLink: 'مختبر Hash والترميز',
    tabOps: 'العمليات',
    tabRecipe: 'الوصفة',
    tabIo: 'مدخل / مخرج',
  },
  ru: {
    subtitle: 'Объединяйте кодирование, Regex, JSON/CSV, хеширование и даты в цепочку в реальном времени.',
    privacy: '100% в браузере · Без отправки на сервер · Чувствительные данные только в #hash',
    opsHeading: 'Операции',
    searchPlaceholder: 'Поиск операций (base64, sha256…)',
    recipeHeading: 'Цепочка (Pipeline)',
    emptyRecipe: 'Нажимайте на операции в списке, чтобы собрать рецепт.',
    reverseBtn: 'Обратить',
    clearRecipe: 'Очистить',
    inputHeading: 'Ввод',
    outputHeading: 'Вывод',
    swapBtn: 'Поменять',
    copyOutput: 'Копировать',
    copied: 'Скопировано!',
    shareRecipe: 'Ссылка на рецепт',
    shareWithHash: 'Ссылка с #hash вводом',
    downloadBtn: 'Скачать',
    detectHeading: 'Автоопределение',
    attribution: 'Модульный подход по мотивам gchq/CyberChef (Apache-2.0).',
    jwtToolLink: 'Декодер JWT',
    hashToolLink: 'Лаб Hash и кодировок',
    tabOps: 'Операции',
    tabRecipe: 'Рецепт',
    tabIo: 'Ввод / Вывод',
  },
};

export default function DataRecipeStudio() {
  const { lang, t } = useI18n();
  const isRtl = t.dir === 'rtl';
  const ui = uiCopy[lang] || uiCopy.en;
  const catLabels = CATEGORY_LABELS[lang] || CATEGORY_LABELS.en;
  const location = useLocation();
  const uidCounter = useRef(1);

  const [input, setInput] = useState<string>(() => {
    const hashVal = typeof window !== 'undefined' ? decodeHashInput(window.location.hash) : null;
    return hashVal ?? PRESETS[0].sample;
  });

  const [steps, setSteps] = useState<RecipeStep[]>(() => {
    if (typeof window !== 'undefined') {
      const qs = new URLSearchParams(window.location.search).get('recipe');
      if (qs) {
        const parsed = decodeRecipeFromQuery(qs);
        if (parsed.length > 0) return parsed;
      }
    }
    return PRESETS[0].steps.map((s, idx) => ({
      uid: `init_${idx}_${s.opId}`,
      opId: s.opId,
      enabled: true,
      args: { ...getDefaultArgs(s.opId), ...(s.args || {}) },
    }));
  });

  const [opSearch, setOpSearch] = useState('');
  const [catFilter, setCatFilter] = useState<RecipeCategory | 'all'>('all');
  const [result, setResult] = useState<PipelineResult>({ output: '', trace: [] });
  const [copiedFlag, setCopiedFlag] = useState<'out' | 'recipe' | 'hash' | null>(null);
  const [mobileTab, setMobileTab] = useState<'ops' | 'recipe' | 'io'>('io');

  // Re-sync if navigating via links with ?recipe= or #input=
  useEffect(() => {
    const qs = new URLSearchParams(location.search).get('recipe');
    if (qs) {
      const parsed = decodeRecipeFromQuery(qs);
      if (parsed.length > 0) setSteps(parsed);
    }
    const hv = decodeHashInput(location.hash);
    if (hv !== null) setInput(hv);
  }, [location.search, location.hash]);

  // Debounced async Auto-Bake pipeline
  useEffect(() => {
    let active = true;
    const handle = setTimeout(async () => {
      const res = await runRecipePipeline(input, steps);
      if (active) setResult(res);
    }, 90);
    return () => {
      active = false;
      clearTimeout(handle);
    };
  }, [input, steps]);

  const filteredOps = useMemo(() => {
    const q = opSearch.trim().toLowerCase();
    return RECIPE_OPERATIONS.filter((op) => {
      if (catFilter !== 'all' && op.category !== catFilter) return false;
      if (!q) return true;
      return (
        op.name.toLowerCase().includes(q) ||
        op.description.toLowerCase().includes(q) ||
        op.id.toLowerCase().includes(q)
      );
    });
  }, [opSearch, catFilter]);

  const suggestions = useMemo(() => smartDetectFormat(input), [input]);

  const addStep = (opId: string, customArgs?: Record<string, string | boolean>) => {
    uidCounter.current += 1;
    setSteps((prev) => [
      ...prev,
      {
        uid: `st_${uidCounter.current}_${opId}`,
        opId,
        enabled: true,
        args: { ...getDefaultArgs(opId), ...(customArgs || {}) },
      },
    ]);
  };

  const applySteps = (newSteps: Array<{ opId: string; args?: Record<string, string | boolean> }>, sample?: string) => {
    if (sample !== undefined) setInput(sample);
    uidCounter.current += newSteps.length;
    setSteps(
      newSteps.map((s, idx) => ({
        uid: `preset_${uidCounter.current}_${idx}_${s.opId}`,
        opId: s.opId,
        enabled: true,
        args: { ...getDefaultArgs(s.opId), ...(s.args || {}) },
      }))
    );
  };

  const moveStep = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= steps.length) return;
    setSteps((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const reverseRecipe = () => {
    setSteps((prev) =>
      [...prev].reverse().map((s) => {
        const op = RECIPE_OP_MAP.get(s.opId);
        const revId = op?.reverseOpId;
        return revId ? { ...s, opId: revId, args: getDefaultArgs(revId) } : s;
      })
    );
  };

  const copyText = async (text: string, flag: 'out' | 'recipe' | 'hash') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedFlag(flag);
      setTimeout(() => setCopiedFlag(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const buildShareUrl = (includeHashInput: boolean) => {
    const base = `${window.location.origin}${window.location.pathname}?recipe=${encodeURIComponent(encodeRecipeToQuery(steps))}`;
    return includeHashInput ? `${base}#${encodeHashInput(input)}` : base;
  };

  const handleDownloadOutput = () => {
    const blob = new Blob([result.output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'recipe-output.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const failedTrace = result.failedStepUid
    ? result.trace.find((tr) => tr.uid === result.failedStepUid)
    : undefined;

  return (
    <div className="space-y-5">
      {/* Header strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border-subtle">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight flex items-center gap-2.5">
            <Wand2 className="w-6 h-6 text-secondary shrink-0" />
            <span>{dynamicTranslations['data-recipe-studio']?.[lang]?.title || dynamicTranslations['data-recipe-studio']?.en?.title}</span>
          </h1>
          <p className="text-sm sm:text-base text-on-surface-variant">{ui.subtitle}</p>
          <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{ui.privacy}</span>
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-bold shrink-0">
          <Link to={localizePath('/calculators/jwt-decoder', lang)} className="text-secondary hover:underline flex items-center gap-1">
            <span>{ui.jwtToolLink}</span>
            {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
          </Link>
          <Link to={localizePath('/calculators/hash-encoding-lab', lang)} className="text-secondary hover:underline flex items-center gap-1">
            <span>{ui.hashToolLink}</span>
            {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
          </Link>
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap items-center gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applySteps(p.steps, p.sample)}
            className="px-3 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-xs font-semibold text-on-surface hover:border-secondary hover:text-secondary transition-colors cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Mobile Tab Switcher */}
      <div className="flex lg:hidden p-1 bg-surface-container-low rounded-xl gap-1">
        {(['ops', 'recipe', 'io'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setMobileTab(tab)}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              mobileTab === tab ? 'bg-surface-container-lowest text-primary-container shadow-xs' : 'text-text-muted'
            }`}
          >
            {tab === 'ops' ? ui.tabOps : tab === 'recipe' ? `${ui.tabRecipe} (${steps.length})` : ui.tabIo}
          </button>
        ))}
      </div>

      {/* 3-Column Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Column 1: Operations Library */}
        <section
          className={`lg:col-span-3 rounded-2xl border border-border-subtle bg-surface-container-lowest p-3 space-y-3 ${
            mobileTab !== 'ops' ? 'hidden lg:block' : ''
          }`}
        >
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-on-surface px-1">
            {ui.opsHeading}
          </h2>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-text-muted absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
            <input
              type="text"
              value={opSearch}
              onChange={(e) => setOpSearch(e.target.value)}
              placeholder={ui.searchPlaceholder}
              className="w-full rounded-xl border border-border-subtle bg-surface ps-8 pe-3 py-2 text-xs text-on-surface focus:outline-none focus:border-secondary"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {(['all', 'encoding', 'formats', 'text', 'crypto', 'inspect'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  catFilter === cat
                    ? 'bg-secondary text-on-secondary'
                    : 'bg-surface text-text-muted hover:text-on-surface'
                }`}
              >
                {catLabels[cat]}
              </button>
            ))}
          </div>
          <div className="max-h-[460px] overflow-y-auto space-y-1 pe-1">
            {filteredOps.map((op) => (
              <button
                key={op.id}
                type="button"
                onClick={() => {
                  addStep(op.id);
                  setMobileTab('recipe');
                }}
                className="w-full text-start p-2.5 rounded-xl border border-transparent hover:border-border-subtle hover:bg-surface transition-all flex items-start justify-between gap-2 group cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-on-surface group-hover:text-secondary truncate">
                    {op.name}
                  </div>
                  <div className="text-[11px] text-text-muted line-clamp-1">{op.description}</div>
                </div>
                <Plus className="w-3.5 h-3.5 text-text-muted group-hover:text-secondary shrink-0 mt-0.5" />
              </button>
            ))}
          </div>
        </section>

        {/* Column 2: Recipe Pipeline */}
        <section
          className={`lg:col-span-4 rounded-2xl border border-border-subtle bg-surface-container-lowest p-3 space-y-3 ${
            mobileTab !== 'recipe' ? 'hidden lg:block' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2 px-1">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-on-surface">
              {ui.recipeHeading} ({steps.length})
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={steps.length === 0}
                onClick={reverseRecipe}
                className="text-[11px] font-bold text-secondary hover:underline disabled:opacity-40 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{ui.reverseBtn}</span>
              </button>
              <button
                type="button"
                disabled={steps.length === 0}
                onClick={() => setSteps([])}
                className="text-[11px] font-bold text-text-muted hover:text-rose-600 disabled:opacity-40 cursor-pointer"
              >
                {ui.clearRecipe}
              </button>
            </div>
          </div>

          {steps.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border-subtle p-6 text-center text-xs text-text-muted">
              {ui.emptyRecipe}
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[520px] overflow-y-auto pe-1">
              {steps.map((step, idx) => {
                const op = RECIPE_OP_MAP.get(step.opId);
                if (!op) return null;
                const trace = result.trace.find((tr) => tr.uid === step.uid);
                const isFailed = result.failedStepUid === step.uid;
                return (
                  <div
                    key={step.uid}
                    className={`rounded-xl border p-3 space-y-2 transition-colors ${
                      isFailed
                        ? 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/20'
                        : step.enabled
                          ? 'border-border-subtle bg-surface'
                          : 'border-border-subtle/50 bg-surface-container-low/50 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[11px] font-mono-num text-text-muted">{idx + 1}.</span>
                        <span className="text-xs font-bold text-on-surface truncate">{op.name}</span>
                        {trace && (
                          <span className="text-[10px] font-mono-num text-text-muted shrink-0">
                            {trace.durationMs}ms
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setSteps((prev) =>
                              prev.map((s) => (s.uid === step.uid ? { ...s, enabled: !s.enabled } : s))
                            )
                          }
                          className="p-1 text-text-muted hover:text-secondary cursor-pointer"
                          aria-label={step.enabled ? 'Disable step' : 'Enable step'}
                        >
                          {step.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveStep(idx, -1)}
                          className="p-1 text-text-muted hover:text-on-surface disabled:opacity-30 cursor-pointer"
                          aria-label="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === steps.length - 1}
                          onClick={() => moveStep(idx, 1)}
                          className="p-1 text-text-muted hover:text-on-surface disabled:opacity-30 cursor-pointer"
                          aria-label="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSteps((prev) => prev.filter((s) => s.uid !== step.uid))}
                          className="p-1 text-text-muted hover:text-rose-600 cursor-pointer"
                          aria-label="Remove step"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {op.args && op.args.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1.5 border-t border-border-subtle/60">
                        {op.args.map((arg) => (
                          <div key={arg.key} className="space-y-1">
                            {arg.type === 'checkbox' ? (
                              <label className="flex items-center gap-1.5 text-[11px] font-medium text-on-surface-variant cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={Boolean(step.args[arg.key])}
                                  onChange={(e) =>
                                    setSteps((prev) =>
                                      prev.map((s) =>
                                        s.uid === step.uid
                                          ? { ...s, args: { ...s.args, [arg.key]: e.target.checked } }
                                          : s
                                      )
                                    )
                                  }
                                  className="rounded border-border-subtle text-secondary focus:ring-secondary"
                                />
                                <span>{arg.label}</span>
                              </label>
                            ) : arg.type === 'select' ? (
                              <>
                                <label className="block text-[10px] font-bold uppercase text-text-muted">
                                  {arg.label}
                                </label>
                                <select
                                  value={String(step.args[arg.key] ?? arg.defaultValue)}
                                  onChange={(e) =>
                                    setSteps((prev) =>
                                      prev.map((s) =>
                                        s.uid === step.uid
                                          ? { ...s, args: { ...s.args, [arg.key]: e.target.value } }
                                          : s
                                      )
                                    )
                                  }
                                  className="w-full rounded-lg border border-border-subtle bg-surface-container-lowest px-2 py-1 text-xs text-on-surface focus:outline-none focus:border-secondary"
                                >
                                  {arg.options?.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>
                              </>
                            ) : (
                              <>
                                <label className="block text-[10px] font-bold uppercase text-text-muted">
                                  {arg.label}
                                </label>
                                <input
                                  dir="ltr"
                                  type="text"
                                  placeholder={arg.placeholder}
                                  value={String(step.args[arg.key] ?? '')}
                                  onChange={(e) =>
                                    setSteps((prev) =>
                                      prev.map((s) =>
                                        s.uid === step.uid
                                          ? { ...s, args: { ...s.args, [arg.key]: e.target.value } }
                                          : s
                                      )
                                    )
                                  }
                                  className="w-full rounded-lg border border-border-subtle bg-surface-container-lowest px-2 py-1 font-mono-num text-xs text-on-surface focus:outline-none focus:border-secondary"
                                />
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {isFailed && trace?.error && (
                      <div className="flex items-start gap-1.5 text-[11px] text-rose-700 dark:text-rose-300 pt-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span dir="ltr" className="font-mono-num break-words">{trace.error}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Privacy-safe Share buttons */}
          <div className="pt-2 border-t border-border-subtle flex flex-wrap gap-2">
            <button
              type="button"
              disabled={steps.length === 0}
              onClick={() => void copyText(buildShareUrl(false), 'recipe')}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-border-subtle bg-surface text-xs font-bold text-on-surface hover:border-secondary hover:text-secondary cursor-pointer disabled:opacity-40 whitespace-nowrap"
            >
              {copiedFlag === 'recipe' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Link2 className="w-3.5 h-3.5" />}
              <span>{copiedFlag === 'recipe' ? ui.copied : ui.shareRecipe}</span>
            </button>
            <button
              type="button"
              disabled={steps.length === 0}
              onClick={() => void copyText(buildShareUrl(true), 'hash')}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-border-subtle bg-surface text-xs font-bold text-on-surface hover:border-secondary hover:text-secondary cursor-pointer disabled:opacity-40 whitespace-nowrap"
            >
              {copiedFlag === 'hash' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <ShieldCheck className="w-3.5 h-3.5" />}
              <span>{copiedFlag === 'hash' ? ui.copied : ui.shareWithHash}</span>
            </button>
          </div>
        </section>

        {/* Column 3: Input / Output Panes */}
        <section
          className={`lg:col-span-5 space-y-4 ${mobileTab !== 'io' ? 'hidden lg:block' : ''}`}
        >
          {/* Input Pane */}
          <div className="rounded-2xl border border-border-subtle bg-surface-container-lowest p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-on-surface">
                {ui.inputHeading}
              </h2>
              <span className="text-[11px] font-mono-num text-text-muted">{input.length} chars</span>
            </div>
            <textarea
              dir="ltr"
              spellCheck={false}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={7}
              className="w-full rounded-xl border border-border-subtle bg-surface p-3 font-mono-num text-xs sm:text-sm text-on-surface focus:outline-none focus:border-secondary resize-y leading-relaxed"
            />
            {suggestions.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-secondary">
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>{ui.detectHeading}:</span>
                </span>
                {suggestions.map((sg) => (
                  <button
                    key={sg.id}
                    type="button"
                    onClick={() => applySteps(sg.steps)}
                    title={sg.description}
                    className="px-2 py-0.5 rounded-md border border-secondary/30 bg-secondary/10 text-[11px] font-bold text-secondary hover:bg-secondary/20 transition-colors cursor-pointer"
                  >
                    {sg.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Output Pane */}
          <div className="rounded-2xl border border-border-subtle bg-surface-container-lowest p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-on-surface">
                {ui.outputHeading}
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setInput(result.output)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border-subtle bg-surface text-[11px] font-bold text-on-surface hover:border-secondary cursor-pointer"
                >
                  <ArrowLeftRight className="w-3 h-3" />
                  <span>{ui.swapBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void copyText(result.output, 'out')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border-subtle bg-surface text-[11px] font-bold text-on-surface hover:border-secondary cursor-pointer"
                >
                  {copiedFlag === 'out' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedFlag === 'out' ? ui.copied : ui.copyOutput}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadOutput}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border-subtle bg-surface text-[11px] font-bold text-on-surface hover:border-secondary cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>{ui.downloadBtn}</span>
                </button>
              </div>
            </div>
            {failedTrace && (
              <div className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 px-3 py-2 text-xs text-rose-700 dark:text-rose-200 font-mono-num" dir="ltr">
                {failedTrace.name}: {failedTrace.error}
              </div>
            )}
            <textarea
              dir="ltr"
              readOnly
              value={result.output}
              rows={8}
              className="w-full rounded-xl border border-border-subtle bg-surface-container-low/60 p-3 font-mono-num text-xs sm:text-sm text-on-surface focus:outline-none resize-y leading-relaxed"
            />
            <div className="text-[11px] font-mono-num text-text-muted">
              {result.output.length} chars · {result.trace.length} steps run
            </div>
          </div>
        </section>
      </div>

      {/* Attribution */}
      <p className="text-[11px] text-text-muted pt-1">{ui.attribution}</p>
    </div>
  );
}
