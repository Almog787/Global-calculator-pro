import React, { useMemo, useState } from 'react';
import { useI18n } from '../../contexts/i18n';
import { useUrlState } from '../../hooks/useUrlState';
import {
  solve1DCuttingStock,
  solve2DSheetPacking,
  Part1D,
  Part2D,
} from '../../lib/algorithms/packing';
import { exportTableToExcel } from '../../lib/export/excelExport';
import { trackCalculation } from '../../lib/analytics';
import {
  Scissors,
  Plus,
  Trash2,
  Download,
  RotateCcw,
  AlertTriangle,
  Layers,
} from 'lucide-react';

const dict = {
  en: {
    title: 'Material Cutting Stock & Panel Optimizer',
    subtitle: '1D Linear Bars/Pipes & 2D Carpentry/Glass/Fabric Guillotine Nesting with Kerf & Grain Control',
    meta: 'Client-side Guillotine BSSF · Saw Kerf · Grain Lock · Offline Ready',
    mode1d: '1D Linear (Pipes / Cables / Profiles)',
    mode2d: '2D Sheet (Plywood / Glass / Acrylic)',
    presetCarpentry: 'Cabinet Wardrobe Preset',
    presetMetal: 'Aluminum Frame Preset',
    stockLength: 'Stock Bar Length (mm)',
    sheetW: 'Sheet Width (mm)',
    sheetH: 'Sheet Height (mm)',
    kerf: 'Saw Kerf (mm)',
    trim: 'Edge Trim (mm)',
    partLabel: 'Label',
    width: 'Width (mm)',
    height: 'Height (mm)',
    length: 'Length (mm)',
    qty: 'Qty',
    rotate: 'Can Rotate',
    addPart: 'Add Part',
    exportXlsx: 'Export Cut List (.xlsx)',
    reset: 'Reset',
    barsNeeded: 'Stock Bars Needed',
    sheetsNeeded: 'Stock Sheets Needed',
    wastePct: 'Material Waste',
    usedArea: 'Net Cut Used',
    edgeBanding: 'Total Perimeter (Edge Banding)',
    unplacedWarn: 'Oversized parts that exceed usable stock dimensions:',
    blueprintTitle: 'Interactive Cut Blueprint',
    sheetPrefix: 'Sheet #',
    barPrefix: 'Bar #',
    rotatedTag: '(90°)',
  },
  he: {
    title: 'מחשבון חיתוך חומרים ולוחות (Cutting Stock)',
    subtitle: 'אופטימיזציית חיתוך 1D (פרופילים/צנרת/כבלים) ו-2D (נגרות/זכוכית/בדים) במינימום פחת',
    meta: 'חישוב מקומי בדפדפן · התחשבות בעובי להב (Kerf) · שמירת כיוון סיבים',
    mode1d: 'חיתוך קווי 1D (צנרת / פרופילים / כבלים)',
    mode2d: 'חיתוך לוחות 2D (עץ / זכוכית / בד)',
    presetCarpentry: 'תבנית ארון נגרות',
    presetMetal: 'תבנית פרופילי אלומיניום',
    stockLength: 'אורך מוט גלם (מ״מ)',
    sheetW: 'רוחב לוח גלם (מ״מ)',
    sheetH: 'גובה לוח גלם (מ״מ)',
    kerf: 'עובי מסור Kerf (מ״מ)',
    trim: 'יישור שוליים Trim (מ״מ)',
    partLabel: 'שם החלק',
    width: 'רוחב (מ״מ)',
    height: 'גובה (מ״מ)',
    length: 'אורך (מ״מ)',
    qty: 'כמות',
    rotate: 'סיבוב 90°',
    addPart: 'הוסף חלק',
    exportXlsx: 'ייצוא תכנית חיתוך (.xlsx)',
    reset: 'איפוס',
    barsNeeded: 'מוטות נדרשים',
    sheetsNeeded: 'פלטות נדרשות',
    wastePct: 'אחוז פחת',
    usedArea: 'חומר מנוצל נטו',
    edgeBanding: 'סה״כ היקף (קנטים)',
    unplacedWarn: 'חלקים שחורגים ממידות השמישות של חומר הגלם:',
    blueprintTitle: 'שרטוט חיתוך אינטראקטיבי',
    sheetPrefix: 'לוח #',
    barPrefix: 'מוט #',
    rotatedTag: '(סובב 90°)',
  },
  es: {
    title: 'Optimizador de Corte de Materiales 1D y 2D',
    subtitle: 'Optimiza tableros, vidrio, perfiles y tubos con control de sierra (kerf) y veta',
    meta: '100% en navegador · Cortes guillotina BSSF · Bloqueo de veta',
    mode1d: 'Lineal 1D (Tubos / Perfiles)',
    mode2d: 'Tablero 2D (Madera / Vidrio)',
    presetCarpentry: 'Mueble Carpintería',
    presetMetal: 'Perfiles Aluminio',
    stockLength: 'Largo de barra (mm)',
    sheetW: 'Ancho tablero (mm)',
    sheetH: 'Alto tablero (mm)',
    kerf: 'Grosor corte Kerf (mm)',
    trim: 'Recorte borde (mm)',
    partLabel: 'Etiqueta',
    width: 'Ancho (mm)',
    height: 'Alto (mm)',
    length: 'Largo (mm)',
    qty: 'Cant.',
    rotate: 'Rotar 90°',
    addPart: 'Añadir pieza',
    exportXlsx: 'Exportar Excel (.xlsx)',
    reset: 'Restablecer',
    barsNeeded: 'Barras necesarias',
    sheetsNeeded: 'Tableros necesarios',
    wastePct: 'Desperdicio',
    usedArea: 'Uso neto',
    edgeBanding: 'Perímetro total (Canto)',
    unplacedWarn: 'Piezas que superan las dimensiones útiles:',
    blueprintTitle: 'Plano de corte interactivo',
    sheetPrefix: 'Tablero #',
    barPrefix: 'Barra #',
    rotatedTag: '(90°)',
  },
  fr: {
    title: 'Optimiseur de Découpe 1D et 2D (Cutting Stock)',
    subtitle: 'Plan de découpe optimal pour bois, verre, profilés avec trait de scie et sens du fil',
    meta: 'Traitement local · Trait de scie (Kerf) · Verrouillage du fil',
    mode1d: 'Linéaire 1D (Tubes / Profilés)',
    mode2d: 'Panneau 2D (Bois / Verre)',
    presetCarpentry: 'Caisson Menuiserie',
    presetMetal: 'Profilés Aluminium',
    stockLength: 'Longueur barre (mm)',
    sheetW: 'Largeur panneau (mm)',
    sheetH: 'Hauteur panneau (mm)',
    kerf: 'Trait de scie (mm)',
    trim: 'Délignage bord (mm)',
    partLabel: 'Libellé',
    width: 'Largeur (mm)',
    height: 'Hauteur (mm)',
    length: 'Longueur (mm)',
    qty: 'Qté',
    rotate: 'Pivoter 90°',
    addPart: 'Ajouter pièce',
    exportXlsx: 'Exporter Excel (.xlsx)',
    reset: 'Réinitialiser',
    barsNeeded: 'Barres requises',
    sheetsNeeded: 'Panneaux requis',
    wastePct: 'Chutes (%)',
    usedArea: 'Surface nette',
    edgeBanding: 'Périmètre (Chants)',
    unplacedWarn: 'Pièces dépassant les dimensions utiles :',
    blueprintTitle: 'Plan de découpe interactif',
    sheetPrefix: 'Panneau #',
    barPrefix: 'Barre #',
    rotatedTag: '(90°)',
  },
  ar: {
    title: 'مُحسِّن قص المواد والألواح (1D و 2D)',
    subtitle: 'مخطط قص احترافي للخشب والزجاج والأنابيب مع حساب سمك المنشار واتجاه الألياف',
    meta: 'يعمل في المتصفح · سمك المنشار Kerf · قفل اتجاه الألياف',
    mode1d: 'خطي 1D (أنابيب / مقاطع)',
    mode2d: 'ألواح 2D (خشب / زجاج / قماش)',
    presetCarpentry: 'نموذج خزانة نجارة',
    presetMetal: 'نموذج مقاطع ألمنيوم',
    stockLength: 'طول القضيب (مم)',
    sheetW: 'عرض اللوح (مم)',
    sheetH: 'ارتفاع اللوح (مم)',
    kerf: 'سمك المنشار (مم)',
    trim: 'تهذيب الحافة (مم)',
    partLabel: 'التسمية',
    width: 'العرض (مم)',
    height: 'الارتفاع (مم)',
    length: 'الطول (مم)',
    qty: 'الكمية',
    rotate: 'تدوير 90°',
    addPart: 'إضافة قطعة',
    exportXlsx: 'تصدير Excel (.xlsx)',
    reset: 'إعادة تعيين',
    barsNeeded: 'القضبان المطلوبة',
    sheetsNeeded: 'الألواح المطلوبة',
    wastePct: 'نسبة الهدر',
    usedArea: 'الاستخدام الصافي',
    edgeBanding: 'إجمالي المحيط (شريط حافة)',
    unplacedWarn: 'قطع تتجاوز الأبعاد القابلة للاستخدام:',
    blueprintTitle: 'مخطط القص التفاعلي',
    sheetPrefix: 'لوح #',
    barPrefix: 'قضيب #',
    rotatedTag: '(90°)',
  },
  ru: {
    title: 'Оптимизатор раскроя материалов 1D и 2D',
    subtitle: 'Карта раскроя фанеры, стекла, ткани и профилей с учётом пропила и направления волокон',
    meta: 'Локально в браузере · Ширина пропила · Контроль текстуры',
    mode1d: 'Линейный 1D (Трубы / Профили)',
    mode2d: 'Листовой 2D (ЛДСП / Стекло)',
    presetCarpentry: 'Шкаф (Столярка)',
    presetMetal: 'Алюминиевый профиль',
    stockLength: 'Длина хлыста (мм)',
    sheetW: 'Ширина листа (мм)',
    sheetH: 'Высота листа (мм)',
    kerf: 'Ширина реза (мм)',
    trim: 'Обрезка края (мм)',
    partLabel: 'Деталь',
    width: 'Ширина (мм)',
    height: 'Высота (мм)',
    length: 'Длина (мм)',
    qty: 'Кол-во',
    rotate: 'Поворот 90°',
    addPart: 'Добавить',
    exportXlsx: 'Экспорт Excel (.xlsx)',
    reset: 'Сброс',
    barsNeeded: 'Хлыстов нужно',
    sheetsNeeded: 'Листов нужно',
    wastePct: 'Отходы',
    usedArea: 'Полезный расход',
    edgeBanding: 'Периметр (Кромка)',
    unplacedWarn: 'Детали превышают полезный размер заготовки:',
    blueprintTitle: 'Интерактивная карта раскроя',
    sheetPrefix: 'Лист #',
    barPrefix: 'Хлыст #',
    rotatedTag: '(90°)',
  },
};

const PALETTE_COLORS = ['#2563eb', '#0d9488', '#d97706', '#7c3aed', '#e11d48', '#0284c7', '#059669'];

const INITIAL_2D: Part2D[] = [
  { id: '1', label: 'Side Panel', width: 2100, height: 580, qty: 2, canRotate: false },
  { id: '2', label: 'Shelf', width: 764, height: 540, qty: 4, canRotate: true },
  { id: '3', label: 'Door', width: 1050, height: 396, qty: 2, canRotate: false },
  { id: '4', label: 'Plinth', width: 764, height: 100, qty: 2, canRotate: true },
];

const INITIAL_1D: Part1D[] = [
  { id: '1', label: 'Vertical Frame', length: 2150, qty: 4 },
  { id: '2', label: 'Crossbar', length: 1180, qty: 6 },
  { id: '3', label: 'Brace', length: 640, qty: 5 },
];

export default function MaterialCuttingOptimizer() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;

  const [mode, setMode] = useUrlState<'2d' | '1d'>('mode', '2d');
  const [kerf, setKerf] = useUrlState('kerf', 4);
  const [trimMargin, setTrimMargin] = useUrlState('trim', 10);

  // 2D state
  const [sheetW, setSheetW] = useUrlState('sheetW', 2440);
  const [sheetH, setSheetH] = useUrlState('sheetH', 1220);
  const [parts2D, setParts2D] = useState<Part2D[]>(INITIAL_2D);

  // 1D state
  const [stockLength, setStockLength] = useUrlState('stockLength', 6000);
  const [parts1D, setParts1D] = useState<Part1D[]>(INITIAL_1D);

  const result2D = useMemo(
    () => solve2DSheetPacking(sheetW, sheetH, kerf, trimMargin, parts2D, true),
    [sheetW, sheetH, kerf, trimMargin, parts2D]
  );

  const result1D = useMemo(
    () => solve1DCuttingStock(stockLength, kerf, parts1D, trimMargin),
    [stockLength, kerf, parts1D, trimMargin]
  );

  const handleExport = () => {
    trackCalculation('material-cutting-optimizer', { mode });
    if (mode === '2d') {
      const headers = ['Sheet #', 'Part', 'X (mm)', 'Y (mm)', 'Width (mm)', 'Height (mm)', 'Rotated'];
      const rows = result2D.sheets.flatMap((sh) =>
        sh.placements.map((p) => [sh.sheetIndex, p.label, p.x, p.y, p.width, p.height, p.rotated ? 'Yes' : 'No'])
      );
      exportTableToExcel(headers, rows, `cutting-plan-2d-${sheetW}x${sheetH}`, '2D Cut List');
    } else {
      const headers = ['Bar #', 'Part', 'Start (mm)', 'Length (mm)'];
      const rows = result1D.bars.flatMap((bar) =>
        bar.segments.map((s) => [bar.barIndex, s.label, s.start, s.length])
      );
      exportTableToExcel(headers, rows, `cutting-plan-1d-${stockLength}`, '1D Cut List');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
                {c.title}
              </h1>
              <p className="text-sm text-on-surface-variant">{c.subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold whitespace-nowrap transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{c.exportXlsx}</span>
            </button>
          </div>
        </div>
        <p className="text-xs font-medium text-on-surface-variant">{c.meta}</p>
      </header>

      {/* Mode Switch & Presets */}
      <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <div className="flex flex-wrap sm:inline-flex rounded-xl bg-surface-container-low p-1 border border-border-subtle max-w-full">
            <button
              type="button"
              onClick={() => setMode('2d')}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold sm:whitespace-nowrap transition-colors ${
                mode === '2d'
                  ? 'bg-blue-600 text-white'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {c.mode2d}
            </button>
            <button
              type="button"
              onClick={() => setMode('1d')}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold sm:whitespace-nowrap transition-colors ${
                mode === '1d'
                  ? 'bg-blue-600 text-white'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {c.mode1d}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('2d');
                setSheetW(2440);
                setSheetH(1220);
                setKerf(4);
                setTrimMargin(10);
                setParts2D(INITIAL_2D);
              }}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low whitespace-nowrap"
            >
              {c.presetCarpentry}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('1d');
                setStockLength(6000);
                setKerf(3);
                setTrimMargin(15);
                setParts1D(INITIAL_1D);
              }}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low whitespace-nowrap"
            >
              {c.presetMetal}
            </button>
            <button
              type="button"
              onClick={() => (mode === '2d' ? setParts2D(INITIAL_2D) : setParts1D(INITIAL_1D))}
              className="p-2 rounded-lg border border-border-subtle text-on-surface-variant hover:text-on-surface"
              title={c.reset}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Stock Parameters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {mode === '2d' ? (
            <>
              <label className="space-y-1 text-xs font-semibold text-on-surface-variant">
                <span>{c.sheetW}</span>
                <input
                  type="number"
                  min={100}
                  value={sheetW}
                  onChange={(e) => setSheetW(Math.max(50, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low text-on-surface font-mono text-sm"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold text-on-surface-variant">
                <span>{c.sheetH}</span>
                <input
                  type="number"
                  min={100}
                  value={sheetH}
                  onChange={(e) => setSheetH(Math.max(50, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low text-on-surface font-mono text-sm"
                />
              </label>
            </>
          ) : (
            <label className="col-span-2 space-y-1 text-xs font-semibold text-on-surface-variant">
              <span>{c.stockLength}</span>
              <input
                type="number"
                min={100}
                value={stockLength}
                onChange={(e) => setStockLength(Math.max(50, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low text-on-surface font-mono text-sm"
              />
            </label>
          )}
          <label className="space-y-1 text-xs font-semibold text-on-surface-variant">
            <span>{c.kerf}</span>
            <input
              type="number"
              min={0}
              max={50}
              step={0.5}
              value={kerf}
              onChange={(e) => setKerf(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low text-on-surface font-mono text-sm"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-on-surface-variant">
            <span>{c.trim}</span>
            <input
              type="number"
              min={0}
              max={100}
              value={trimMargin}
              onChange={(e) => setTrimMargin(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low text-on-surface font-mono text-sm"
            />
          </label>
        </div>

        {/* Parts List */}
        {mode === '2d' ? (
          <div className="space-y-2">
            {parts2D.map((part, idx) => (
              <div
                key={part.id}
                className="grid grid-cols-12 gap-2 items-center bg-surface-container-low p-2.5 rounded-xl border border-border-subtle/70"
              >
                <input
                  type="text"
                  value={part.label}
                  aria-label={c.partLabel}
                  onChange={(e) => {
                    const copy = [...parts2D];
                    copy[idx] = { ...part, label: e.target.value };
                    setParts2D(copy);
                  }}
                  className="col-span-12 sm:col-span-4 px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-sm text-on-surface"
                />
                <input
                  type="number"
                  min={1}
                  value={part.width}
                  aria-label={c.width}
                  onChange={(e) => {
                    const copy = [...parts2D];
                    copy[idx] = { ...part, width: Math.max(1, Number(e.target.value) || 0) };
                    setParts2D(copy);
                  }}
                  className="col-span-4 sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-sm font-mono text-on-surface"
                />
                <input
                  type="number"
                  min={1}
                  value={part.height}
                  aria-label={c.height}
                  onChange={(e) => {
                    const copy = [...parts2D];
                    copy[idx] = { ...part, height: Math.max(1, Number(e.target.value) || 0) };
                    setParts2D(copy);
                  }}
                  className="col-span-4 sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-sm font-mono text-on-surface"
                />
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={part.qty}
                  aria-label={c.qty}
                  onChange={(e) => {
                    const copy = [...parts2D];
                    copy[idx] = { ...part, qty: Math.max(1, Number(e.target.value) || 1) };
                    setParts2D(copy);
                  }}
                  className="col-span-4 sm:col-span-1 px-2 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-sm font-mono text-on-surface"
                />
                <label className="col-span-8 sm:col-span-2 flex items-center gap-1.5 text-xs font-medium text-on-surface cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={part.canRotate}
                    onChange={(e) => {
                      const copy = [...parts2D];
                      copy[idx] = { ...part, canRotate: e.target.checked };
                      setParts2D(copy);
                    }}
                    className="rounded border-border-subtle text-blue-600"
                  />
                  <span className="truncate">{c.rotate}</span>
                </label>
                <button
                  type="button"
                  onClick={() => setParts2D(parts2D.filter((_, i) => i !== idx))}
                  className="col-span-4 sm:col-span-1 p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg justify-self-end"
                  aria-label="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setParts2D([
                  ...parts2D,
                  { id: String(Date.now()), label: `Panel ${parts2D.length + 1}`, width: 500, height: 400, qty: 1, canRotate: true },
                ])
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-dashed border-border-subtle text-xs font-semibold text-blue-600 hover:bg-blue-50/50 dark:hover:bg-blue-950/20"
            >
              <Plus className="w-4 h-4" />
              <span>{c.addPart}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {parts1D.map((part, idx) => (
              <div
                key={part.id}
                className="grid grid-cols-12 gap-2 items-center bg-surface-container-low p-2.5 rounded-xl border border-border-subtle/70"
              >
                <input
                  type="text"
                  value={part.label}
                  aria-label={c.partLabel}
                  onChange={(e) => {
                    const copy = [...parts1D];
                    copy[idx] = { ...part, label: e.target.value };
                    setParts1D(copy);
                  }}
                  className="col-span-6 px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-sm text-on-surface"
                />
                <input
                  type="number"
                  min={1}
                  value={part.length}
                  aria-label={c.length}
                  onChange={(e) => {
                    const copy = [...parts1D];
                    copy[idx] = { ...part, length: Math.max(1, Number(e.target.value) || 1) };
                    setParts1D(copy);
                  }}
                  className="col-span-3 px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-sm font-mono text-on-surface"
                />
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={part.qty}
                  aria-label={c.qty}
                  onChange={(e) => {
                    const copy = [...parts1D];
                    copy[idx] = { ...part, qty: Math.max(1, Number(e.target.value) || 1) };
                    setParts1D(copy);
                  }}
                  className="col-span-2 px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-sm font-mono text-on-surface"
                />
                <button
                  type="button"
                  onClick={() => setParts1D(parts1D.filter((_, i) => i !== idx))}
                  className="col-span-1 p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg justify-self-end"
                  aria-label="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setParts1D([
                  ...parts1D,
                  { id: String(Date.now()), label: `Segment ${parts1D.length + 1}`, length: 900, qty: 2 },
                ])
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-dashed border-border-subtle text-xs font-semibold text-blue-600 hover:bg-blue-50/50 dark:hover:bg-blue-950/20"
            >
              <Plus className="w-4 h-4" />
              <span>{c.addPart}</span>
            </button>
          </div>
        )}
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs font-medium text-on-surface-variant">
            {mode === '2d' ? c.sheetsNeeded : c.barsNeeded}
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-on-surface mt-1">
            {mode === '2d' ? result2D.sheets.length : result1D.bars.length}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs font-medium text-on-surface-variant">{c.wastePct}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-amber-600 mt-1">
            {mode === '2d' ? result2D.wastePercent : result1D.wastePercent}%
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs font-medium text-on-surface-variant">{c.usedArea}</div>
          <div className="text-xl font-extrabold font-mono tabular-nums text-emerald-600 mt-1">
            {mode === '2d'
              ? `${(result2D.usedArea / 1_000_000).toFixed(2)} m²`
              : `${(result1D.totalUsedLength / 1000).toFixed(2)} m`}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs font-medium text-on-surface-variant">{c.edgeBanding}</div>
          <div className="text-xl font-extrabold font-mono tabular-nums text-blue-600 mt-1">
            {mode === '2d'
              ? `${(result2D.edgeBandingLength / 1000).toFixed(2)} m`
              : `${(result1D.totalStockLength / 1000).toFixed(2)} m`}
          </div>
        </div>
      </div>

      {/* Unplaced Warning */}
      {((mode === '2d' && result2D.unplaced.length > 0) ||
        (mode === '1d' && result1D.unplaced.length > 0)) && (
        <div className="p-4 rounded-2xl bg-red-50/80 dark:bg-red-950/30 border border-red-200 dark:border-red-900 flex items-start gap-3 text-sm text-red-900 dark:text-red-200">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
          <div>
            <p className="font-bold">{c.unplacedWarn}</p>
            <ul className="list-disc list-inside text-xs mt-1 space-y-0.5 font-mono">
              {mode === '2d'
                ? result2D.unplaced.map((u, idx) => (
                    <li key={idx}>
                      {u.label} ({u.width}×{u.height} mm)
                    </li>
                  ))
                : result1D.unplaced.map((u, idx) => <li key={idx}>{u.label}</li>)}
            </ul>
          </div>
        </div>
      )}

      {/* Interactive SVG Blueprint */}
      <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-bold text-on-surface">{c.blueprintTitle}</h2>
        </div>

        {mode === '2d' ? (
          <div className="space-y-6">
            {result2D.sheets.map((sheet) => (
              <div key={sheet.sheetIndex} className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant">
                  <span>
                    {c.sheetPrefix}
                    {sheet.sheetIndex} ({sheet.width} × {sheet.height} mm)
                  </span>
                  <span className="font-mono tabular-nums">{sheet.utilizationPercent}%</span>
                </div>
                <div className="w-full overflow-x-auto border border-border-subtle rounded-xl bg-stone-50 dark:bg-slate-900/60 p-2">
                  <svg
                    viewBox={`0 0 ${sheet.width} ${sheet.height}`}
                    className="w-full h-auto max-h-[380px] block"
                    role="img"
                    aria-label={`${c.sheetPrefix}${sheet.sheetIndex}`}
                  >
                    <rect
                      x={0}
                      y={0}
                      width={sheet.width}
                      height={sheet.height}
                      fill="#e7e5e4"
                      stroke="#78716c"
                      strokeWidth={Math.max(4, sheet.width / 300)}
                    />
                    {sheet.placements.map((p, idx) => {
                      const color = PALETTE_COLORS[idx % PALETTE_COLORS.length];
                      const fontSize = Math.max(24, Math.min(p.width, p.height) * 0.16);
                      return (
                        <g key={`${p.id}-${idx}`}>
                          <rect
                            x={p.x}
                            y={p.y}
                            width={p.width}
                            height={p.height}
                            fill={color}
                            fillOpacity={0.84}
                            stroke="#ffffff"
                            strokeWidth={Math.max(3, sheet.width / 400)}
                          />
                          {p.width > 120 && p.height > 80 && (
                            <text
                              x={p.x + p.width / 2}
                              y={p.y + p.height / 2}
                              textAnchor="middle"
                              dominantBaseline="middle"
                              fill="#ffffff"
                              fontSize={fontSize}
                              fontWeight="700"
                              fontFamily="monospace"
                            >
                              {p.label} ({Math.round(p.width)}×{Math.round(p.height)})
                              {p.rotated ? ` ${c.rotatedTag}` : ''}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {result1D.bars.map((bar) => (
              <div key={bar.barIndex} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-on-surface-variant">
                  <span>
                    {c.barPrefix}
                    {bar.barIndex} ({bar.stockLength} mm)
                  </span>
                  <span className="font-mono tabular-nums">
                    {Math.round((bar.usedLength / bar.stockLength) * 100)}%
                  </span>
                </div>
                <div className="w-full h-11 rounded-xl border border-border-subtle bg-stone-100 dark:bg-slate-900 flex overflow-hidden">
                  {bar.segments.map((seg, idx) => {
                    const widthPct = (seg.length / bar.stockLength) * 100;
                    const color = PALETTE_COLORS[idx % PALETTE_COLORS.length];
                    return (
                      <div
                        key={`${seg.id}-${idx}`}
                        style={{ width: `${widthPct}%`, backgroundColor: color }}
                        className="h-full border-e border-white/80 flex items-center justify-center px-1 text-[11px] font-mono font-bold text-white truncate"
                        title={`${seg.label}: ${seg.length} mm`}
                      >
                        {widthPct > 8 ? `${seg.label} (${seg.length})` : seg.length}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
