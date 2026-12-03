import React, { useMemo, useState } from 'react';
import { useI18n } from '../../contexts/i18n';
import { useUrlState } from '../../hooks/useUrlState';
import { solvePrintSheetLayout, LabelSpec } from '../../lib/algorithms/packing';
import { trackCalculation } from '../../lib/analytics';
import { Printer, Plus, Trash2, FileText } from 'lucide-react';

const dict = {
  en: {
    title: 'Print Label, Sticker & Card Sheet Layout Generator',
    subtitle: 'Pack Custom Labels, Product Stickers or Name Cards onto A4 / A3 / US Letter with Zero Paper Waste',
    meta: 'Exact Millimeter Print Scale · Bleed/Gap Control · Print-to-PDF Ready',
    paperSize: 'Page Standard',
    margin: 'Page Margin (mm)',
    gap: 'Gap Between Labels (mm)',
    allowRotate: 'Allow 90° Rotation',
    printBtn: 'Print / Save PDF Sheet',
    addLabel: 'Add Label Size',
    pagesNeeded: 'Sheets Required',
    totalLabels: 'Total Labels Placed',
    efficiency: 'Sheet Utilization',
    waste: 'Paper Waste',
    preview: 'Printable Sheet Blueprint (Exact Millimeter Scale)',
  },
  he: {
    title: 'מחולל פריסת דפי הדפסה, מדבקות וכרטיסים (PDF)',
    subtitle: 'סידור אופטימלי של מדבקות, תוויות משלוח וכרטיסי ביקור על דפי A4 / A3 / Letter לחיסכון בנייר',
    meta: 'קנה מידה מילימטרי מדויק · מרווח חיתוך (Gap) · הדפסה נקייה ל-PDF בדפדפן',
    paperSize: 'גודל דף',
    margin: 'שולי דף (מ״מ)',
    gap: 'רווח בין מדבקות (מ״מ)',
    allowRotate: 'אפשר סיבוב 90°',
    printBtn: 'הדפס / שמור דף PDF',
    addLabel: 'הוסף גודל מדבקה',
    pagesNeeded: 'דפים להדפסה',
    totalLabels: 'מדבקות מסודרות',
    efficiency: 'ניצול דף',
    waste: 'פחת נייר',
    preview: 'תצוגת דף להדפסה (קנה מידה מ״מ)',
  },
  es: {
    title: 'Generador de Hojas de Etiquetas y Tarjetas para Imprimir',
    subtitle: 'Organiza etiquetas, adhesivos y tarjetas en A4 / A3 / Carta optimizando el papel',
    meta: 'Escala milimétrica · Control de márgenes · Exportación directa a PDF',
    paperSize: 'Tamaño de papel',
    margin: 'Margen (mm)',
    gap: 'Separación (mm)',
    allowRotate: 'Permitir giro 90°',
    printBtn: 'Imprimir / Guardar PDF',
    addLabel: 'Añadir etiqueta',
    pagesNeeded: 'Hojas necesarias',
    totalLabels: 'Etiquetas colocadas',
    efficiency: 'Uso de hoja',
    waste: 'Desperdicio',
    preview: 'Vista previa de impresión',
  },
  fr: {
    title: 'Générateur de Planches d’Étiquettes et Cartes (PDF / A4)',
    subtitle: 'Mise en page optimale de stickers et étiquettes sur A4, A3 ou Letter sans gaspillage',
    meta: 'Échelle millimétrique · Espacement inter-étiquettes · Impression PDF',
    paperSize: 'Format papier',
    margin: 'Marge page (mm)',
    gap: 'Espace (mm)',
    allowRotate: 'Rotation 90°',
    printBtn: 'Imprimer / Exporter PDF',
    addLabel: 'Ajouter étiquette',
    pagesNeeded: 'Feuilles requises',
    totalLabels: 'Étiquettes placées',
    efficiency: 'Utilisation feuille',
    waste: 'Perte papier',
    preview: 'Aperçu de la planche à imprimer',
  },
  ar: {
    title: 'مولد تنسيق صفحات الطباعة والملصقات (A4 / PDF)',
    subtitle: 'ترتيب تلقائي للملصقات والبطاقات على ورق A4 / A3 لتوفير الورق والحبر',
    meta: 'مقياس مليمتر دقيق · هوامش قص قابلة للتعديل · طباعة PDF فورية',
    paperSize: 'حجم الورق',
    margin: 'الهامش (مم)',
    gap: 'الفراغ بين الملصقات (مم)',
    allowRotate: 'السماح بالتدوير 90°',
    printBtn: 'طباعة / حفظ كـ PDF',
    addLabel: 'إضافة ملصق',
    pagesNeeded: 'الأوراق المطلوبة',
    totalLabels: 'إجمالي الملصقات',
    efficiency: 'استغلال الورقة',
    waste: 'هدر الورق',
    preview: 'معاينة صفحة الطباعة',
  },
  ru: {
    title: 'Генератор раскладки наклеек, этикеток и карточек на А4/PDF',
    subtitle: 'Автоматическое размещение стикеров и визиток на листах А4 / А3 с минимумом отходов',
    meta: 'Точный миллиметровый масштаб · Отступы под резку · Печать в PDF',
    paperSize: 'Формат листа',
    margin: 'Поля (мм)',
    gap: 'Зазор (мм)',
    allowRotate: 'Поворот 90°',
    printBtn: 'Печать / Сохранить PDF',
    addLabel: 'Добавить макет',
    pagesNeeded: 'Листов нужно',
    totalLabels: 'Размещено меток',
    efficiency: 'Использование',
    waste: 'Обрезки бумаги',
    preview: 'Макет листа для печати',
  },
};

const PAPER_SIZES: Record<string, { w: number; h: number; label: string }> = {
  A4: { w: 210, h: 297, label: 'A4 (210 × 297 mm)' },
  A3: { w: 297, h: 420, label: 'A3 (297 × 420 mm)' },
  LETTER: { w: 216, h: 279, label: 'US Letter (216 × 279 mm)' },
};

const INITIAL_LABELS: LabelSpec[] = [
  { id: '1', label: 'Shipping SKU', widthMm: 85, heightMm: 50, qty: 8 },
  { id: '2', label: 'QR Seal', widthMm: 45, heightMm: 45, qty: 10 },
];

export default function PrintLabelLayout() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;

  const [paper, setPaper] = useUrlState<'A4' | 'A3' | 'LETTER'>('paper', 'A4');
  const [marginMm, setMarginMm] = useUrlState('marginMm', 8);
  const [gapMm, setGapMm] = useUrlState('gapMm', 4);
  const [allowRotate, setAllowRotate] = useUrlState('rotate', true);
  const [labels, setLabels] = useState<LabelSpec[]>(INITIAL_LABELS);

  const dims = PAPER_SIZES[paper];
  const result = useMemo(
    () => solvePrintSheetLayout(dims.w, dims.h, marginMm, gapMm, labels, allowRotate),
    [dims, marginMm, gapMm, labels, allowRotate]
  );

  const totalPlaced = result.sheets.reduce((s, sh) => s + sh.placements.length, 0);

  const handlePrint = () => {
    trackCalculation('print-label-layout', { paper, pages: result.sheets.length });
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-teal-600 text-white flex items-center justify-center shrink-0">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
                {c.title}
              </h1>
              <p className="text-sm text-on-surface-variant">{c.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>{c.printBtn}</span>
          </button>
        </div>
        <p className="text-xs font-medium text-on-surface-variant">{c.meta}</p>
      </header>

      <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-4 print:hidden">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <label className="space-y-1 text-xs font-semibold text-on-surface-variant">
            <span>{c.paperSize}</span>
            <select
              value={paper}
              onChange={(e) => setPaper(e.target.value as 'A4' | 'A3' | 'LETTER')}
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low text-on-surface text-sm"
            >
              {Object.entries(PAPER_SIZES).map(([key, val]) => (
                <option key={key} value={key}>
                  {val.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs font-semibold text-on-surface-variant">
            <span>{c.margin}</span>
            <input
              type="number"
              min={0}
              max={40}
              value={marginMm}
              onChange={(e) => setMarginMm(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low text-on-surface font-mono text-sm"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-on-surface-variant">
            <span>{c.gap}</span>
            <input
              type="number"
              min={0}
              max={30}
              value={gapMm}
              onChange={(e) => setGapMm(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low text-on-surface font-mono text-sm"
            />
          </label>
          <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low text-xs font-semibold text-on-surface cursor-pointer">
            <input
              type="checkbox"
              checked={allowRotate}
              onChange={(e) => setAllowRotate(e.target.checked)}
            />
            <span>{c.allowRotate}</span>
          </label>
        </div>

        <div className="space-y-2">
          {labels.map((lbl, idx) => (
            <div
              key={lbl.id}
              className="grid grid-cols-12 gap-2 items-center bg-surface-container-low p-2.5 rounded-xl border border-border-subtle/70"
            >
              <input
                type="text"
                value={lbl.label}
                onChange={(e) => {
                  const next = [...labels];
                  next[idx] = { ...lbl, label: e.target.value };
                  setLabels(next);
                }}
                className="col-span-5 px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-sm text-on-surface"
              />
              <input
                type="number"
                min={5}
                value={lbl.widthMm}
                onChange={(e) => {
                  const next = [...labels];
                  next[idx] = { ...lbl, widthMm: Math.max(5, Number(e.target.value) || 5) };
                  setLabels(next);
                }}
                className="col-span-2 px-2 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-sm font-mono text-on-surface"
              />
              <input
                type="number"
                min={5}
                value={lbl.heightMm}
                onChange={(e) => {
                  const next = [...labels];
                  next[idx] = { ...lbl, heightMm: Math.max(5, Number(e.target.value) || 5) };
                  setLabels(next);
                }}
                className="col-span-2 px-2 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-sm font-mono text-on-surface"
              />
              <input
                type="number"
                min={1}
                value={lbl.qty}
                onChange={(e) => {
                  const next = [...labels];
                  next[idx] = { ...lbl, qty: Math.max(1, Number(e.target.value) || 1) };
                  setLabels(next);
                }}
                className="col-span-2 px-2 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-sm font-mono text-on-surface"
              />
              <button
                type="button"
                onClick={() => setLabels(labels.filter((_, i) => i !== idx))}
                className="col-span-1 p-1.5 text-red-600 rounded-lg justify-self-end"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setLabels([
                ...labels,
                { id: String(Date.now()), label: `Tag ${labels.length + 1}`, widthMm: 55, heightMm: 35, qty: 6 },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-dashed border-border-subtle text-xs font-semibold text-teal-600"
          >
            <Plus className="w-4 h-4" />
            <span>{c.addLabel}</span>
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 print:hidden">
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.pagesNeeded}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-teal-600 mt-1">
            {result.sheets.length}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.totalLabels}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-on-surface mt-1">
            {totalPlaced}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.efficiency}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-emerald-600 mt-1">
            {(100 - result.wastePercent).toFixed(1)}%
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.waste}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-amber-600 mt-1">
            {result.wastePercent}%
          </div>
        </div>
      </div>

      {/* Printable Blueprint */}
      <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 print:hidden">
          <FileText className="w-5 h-5 text-teal-600" />
          <h2 className="text-lg font-bold text-on-surface">{c.preview}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {result.sheets.map((sheet) => (
            <div key={sheet.sheetIndex} className="space-y-2">
              <div className="flex justify-between text-xs font-mono text-on-surface-variant print:hidden">
                <span>
                  Page {sheet.sheetIndex} — {dims.label}
                </span>
                <span>{sheet.utilizationPercent}%</span>
              </div>
              <div className="border border-border-subtle rounded-xl bg-white p-2 shadow-xs">
                <svg
                  viewBox={`0 0 ${sheet.width} ${sheet.height}`}
                  className="w-full h-auto block"
                  role="img"
                  aria-label={`Printable Sheet ${sheet.sheetIndex}`}
                >
                  <rect
                    x={0}
                    y={0}
                    width={sheet.width}
                    height={sheet.height}
                    fill="#ffffff"
                    stroke="#cbd5e1"
                    strokeWidth={0.8}
                  />
                  <rect
                    x={marginMm}
                    y={marginMm}
                    width={Math.max(0, sheet.width - marginMm * 2)}
                    height={Math.max(0, sheet.height - marginMm * 2)}
                    fill="none"
                    stroke="#e2e8f0"
                    strokeDasharray="2 2"
                    strokeWidth={0.6}
                  />
                  {sheet.placements.map((p, i) => (
                    <g key={`${p.id}-${i}`}>
                      <rect
                        x={p.x}
                        y={p.y}
                        width={p.width}
                        height={p.height}
                        fill="#f0fdfa"
                        stroke="#0d9488"
                        strokeDasharray="2 1"
                        strokeWidth={0.7}
                        rx={1}
                      />
                      <text
                        x={p.x + p.width / 2}
                        y={p.y + p.height / 2}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#134e4a"
                        fontSize={Math.max(4, Math.min(p.width, p.height) * 0.17)}
                        fontFamily="sans-serif"
                        fontWeight="600"
                      >
                        {p.label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
