import React, { useMemo, useState } from 'react';
import { useI18n } from '../../contexts/i18n';
import { useUrlState } from '../../hooks/useUrlState';
import { solve3DBinPacking, Item3D } from '../../lib/algorithms/packing';
import { exportTableToExcel } from '../../lib/export/excelExport';
import { trackCalculation } from '../../lib/analytics';
import { Box, Plus, Trash2, Download, AlertTriangle, Package } from 'lucide-react';

const dict = {
  en: {
    title: '3D Suitcase, Trunk & Container Packing Planner',
    subtitle: 'Extreme-Points 3D Bin Packing with Fragile Upright Rules & Weight Limits',
    meta: '3D Extreme Points Heuristic · Weight Balancing · Isometric SVG View',
    presetCarryOn: 'Carry-On Trolley (55×40×20)',
    presetTrunk: 'SUV Trunk (105×95×55)',
    presetContainer: 'Pallet Box (120×100×120)',
    contL: 'Length X (cm)',
    contW: 'Width Y (cm)',
    contH: 'Height Z (cm)',
    maxW: 'Max Weight (kg)',
    itemLabel: 'Item',
    l: 'L (cm)',
    w: 'W (cm)',
    h: 'H (cm)',
    wt: 'kg',
    qty: 'Qty',
    upright: 'Upright Only',
    addItem: 'Add Box / Item',
    exportXlsx: 'Export Manifest (.xlsx)',
    placedCount: 'Items Packed',
    volumeUtil: 'Volume Utilization',
    totalWeight: 'Loaded Weight',
    unplacedCount: 'Unplaced Items',
    unplacedMsg: 'Could not fit or exceeded weight limit:',
    vizTitle: '3D Isometric Packing Preview',
  },
  he: {
    title: 'מתכנן אריזה תלת-ממדית: מזוודה, תא מטען ומכולה',
    subtitle: 'סידור תלת-ממדי חכם (3D Bin Packing) עם שמירה על חפצים שבירים ומגבלת משקל',
    meta: 'אלגוריתם Extreme-Points תלת-ממדי · איזון משקל · תצוגה איזומטרית',
    presetCarryOn: 'טרולי עלייה למטוס (55×40×20)',
    presetTrunk: 'תא מטען משפחתי (105×95×55)',
    presetContainer: 'משטח לוגיסטי (120×100×120)',
    contL: 'אורך X (ס״מ)',
    contW: 'רוחב Y (ס״מ)',
    contH: 'גובה Z (ס״מ)',
    maxW: 'משקל מרבי (ק״ג)',
    itemLabel: 'פריט / ארגז',
    l: 'אורך',
    w: 'רוחב',
    h: 'גובה',
    wt: 'ק״ג',
    qty: 'כמות',
    upright: 'עומד בלבד (שביר)',
    addItem: 'הוסף פריט',
    exportXlsx: 'ייצוא מניפסט אריזה (.xlsx)',
    placedCount: 'פריטים שנארזו',
    volumeUtil: 'ניצול נפח',
    totalWeight: 'משקל כולל',
    unplacedCount: 'פריטים שלא נכנסו',
    unplacedMsg: 'פריטים שחרגו מהנפח או ממגבלת המשקל:',
    vizTitle: 'תצוגת אריזה איזומטרית 3D',
  },
  es: {
    title: 'Planificador de Empaque 3D: Maleta, Maletero y Contenedor',
    subtitle: 'Empaquetado 3D Extreme-Points con reglas de orientación vertical y límite de peso',
    meta: 'Heurística Extreme-Points 3D · Límite de peso · Vista isométrica',
    presetCarryOn: 'Equipaje de Mano (55×40×20)',
    presetTrunk: 'Maletero SUV (105×95×55)',
    presetContainer: 'Palé Euro (120×100×120)',
    contL: 'Largo X (cm)',
    contW: 'Ancho Y (cm)',
    contH: 'Alto Z (cm)',
    maxW: 'Peso Máx (kg)',
    itemLabel: 'Artículo',
    l: 'L',
    w: 'A',
    h: 'Al',
    wt: 'kg',
    qty: 'Cant.',
    upright: 'Solo vertical',
    addItem: 'Añadir caja',
    exportXlsx: 'Exportar Excel (.xlsx)',
    placedCount: 'Empacados',
    volumeUtil: 'Uso de Volumen',
    totalWeight: 'Peso Cargado',
    unplacedCount: 'Sin espacio',
    unplacedMsg: 'No cupieron o superaron el peso máximo:',
    vizTitle: 'Vista Isométrica 3D',
  },
  fr: {
    title: 'Planificateur de Chargement 3D (Valise, Coffre, Conteneur)',
    subtitle: 'Optimisation 3D Extreme-Points avec gestion du poids et sens vertical fragile',
    meta: 'Algorithme 3D Extreme-Points · Poids max · Rendu isométrique',
    presetCarryOn: 'Valise Cabine (55×40×20)',
    presetTrunk: 'Coffre Voiture (105×95×55)',
    presetContainer: 'Palette Cargo (120×100×120)',
    contL: 'Longueur X (cm)',
    contW: 'Largeur Y (cm)',
    contH: 'Hauteur Z (cm)',
    maxW: 'Poids Max (kg)',
    itemLabel: 'Objet',
    l: 'L',
    w: 'l',
    h: 'H',
    wt: 'kg',
    qty: 'Qté',
    upright: 'Haut uniquement',
    addItem: 'Ajouter colis',
    exportXlsx: 'Exporter Excel (.xlsx)',
    placedCount: 'Colis placés',
    volumeUtil: 'Taux remplissage',
    totalWeight: 'Poids total',
    unplacedCount: 'Non placés',
    unplacedMsg: 'Colis non chargés (volume ou poids dépassé) :',
    vizTitle: 'Aperçu Isométrique 3D',
  },
  ar: {
    title: 'مخطط التعبئة ثلاثية الأبعاد 3D (حقيبة، صندوق، حاوية)',
    subtitle: 'ترتيب ثلاثي الأبعاد ذكي مع قواعد العناصر القابلة للكسر والوزن الأقصى',
    meta: 'خوارزمية 3D Extreme-Points · توازن الوزن · معاينة ثلاثية الأبعاد',
    presetCarryOn: 'حقيبة سفر (55×40×20)',
    presetTrunk: 'صندوق سيارة (105×95×55)',
    presetContainer: 'منصة شحن (120×100×120)',
    contL: 'الطول X (سم)',
    contW: 'العرض Y (سم)',
    contH: 'الارتفاع Z (سم)',
    maxW: 'الوزن الأقصى (كجم)',
    itemLabel: 'الغرض',
    l: 'ط',
    w: 'ع',
    h: 'ا',
    wt: 'كجم',
    qty: 'الكمية',
    upright: 'عمودي فقط',
    addItem: 'إضافة عنصر',
    exportXlsx: 'تصدير Excel (.xlsx)',
    placedCount: 'عناصر معبأة',
    volumeUtil: 'استغلال الحجم',
    totalWeight: 'الوزن الكلي',
    unplacedCount: 'لم تتسع',
    unplacedMsg: 'عناصر لم تتسع أو تجاوزت الحد الأقصى للوزن:',
    vizTitle: 'معاينة ثلاثية الأبعاد 3D',
  },
  ru: {
    title: '3D-планировщик упаковки багажа, багажника и контейнера',
    subtitle: 'Трёхмерная упаковка (3D Bin Packing) с контролем хрупкого груза и предельного веса',
    meta: 'Алгоритм Extreme-Points 3D · Контроль веса · Изометрическая проекция',
    presetCarryOn: 'Ручная кладь (55×40×20)',
    presetTrunk: 'Багажник авто (105×95×55)',
    presetContainer: 'Паллета (120×100×120)',
    contL: 'Длина X (см)',
    contW: 'Ширина Y (см)',
    contH: 'Высота Z (см)',
    maxW: 'Макс. вес (кг)',
    itemLabel: 'Предмет',
    l: 'Д',
    w: 'Ш',
    h: 'В',
    wt: 'кг',
    qty: 'Кол-во',
    upright: 'Не переворачивать',
    addItem: 'Добавить груз',
    exportXlsx: 'Экспорт Excel (.xlsx)',
    placedCount: 'Упаковано',
    volumeUtil: 'Заполнение',
    totalWeight: 'Общий вес',
    unplacedCount: 'Не поместилось',
    unplacedMsg: 'Не поместились или превысили лимит веса:',
    vizTitle: '3D Изометрическая схема укладки',
  },
};

const COLORS = ['#2563eb', '#0d9488', '#f59e0b', '#8b5cf6', '#ec4899', '#10b981', '#0284c7'];

const INITIAL_ITEMS: Item3D[] = [
  { id: '1', label: 'Packing Cube L', length: 38, width: 28, height: 12, weight: 3.5, qty: 2 },
  { id: '2', label: 'Shoe Box', length: 32, width: 20, height: 12, weight: 1.4, qty: 2 },
  { id: '3', label: 'Camera Bag', length: 24, width: 18, height: 15, weight: 2.2, qty: 1, fragileUprightOnly: true },
  { id: '4', label: 'Toiletry Kit', length: 22, width: 14, height: 10, weight: 0.9, qty: 1, fragileUprightOnly: true },
];

export default function Packing3dPlanner() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;

  const [container, setContainer] = useUrlState({ length: 75, width: 48, height: 30, maxWeight: 23 });
  const [items, setItems] = useState<Item3D[]>(INITIAL_ITEMS);

  const result = useMemo(() => solve3DBinPacking(container, items), [container, items]);

  // Isometric projection helper (scale relative to container size)
  const isoProject = (x: number, y: number, z: number) => {
    const scale = 2.6;
    const ox = 240;
    const oy = 270;
    const px = ox + (x - y) * 0.866 * scale;
    const py = oy + (x + y) * 0.5 * scale - z * scale;
    return [px, py];
  };

  const handleExport = () => {
    trackCalculation('packing-3d-planner', { packed: result.placed.length });
    const headers = ['Item', 'X', 'Y', 'Z', 'Length', 'Width', 'Height', 'Weight (kg)'];
    const rows = result.placed.map((p) => [p.label, p.x, p.y, p.z, p.dx, p.dy, p.dz, p.weight]);
    exportTableToExcel(headers, rows, '3d-packing-manifest', '3D Manifest');
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Box className="w-5 h-5" />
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
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{c.exportXlsx}</span>
          </button>
        </div>
        <p className="text-xs font-medium text-on-surface-variant">{c.meta}</p>
      </header>

      <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setContainer({ length: 55, width: 40, height: 20, maxWeight: 10 })}
            className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low"
          >
            {c.presetCarryOn}
          </button>
          <button
            type="button"
            onClick={() => setContainer({ length: 105, width: 95, height: 55, maxWeight: 180 })}
            className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low"
          >
            {c.presetTrunk}
          </button>
          <button
            type="button"
            onClick={() => setContainer({ length: 120, width: 100, height: 120, maxWeight: 800 })}
            className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low"
          >
            {c.presetContainer}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(
            [
              ['length', c.contL],
              ['width', c.contW],
              ['height', c.contH],
              ['maxWeight', c.maxW],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="space-y-1 text-xs font-semibold text-on-surface-variant">
              <span>{label}</span>
              <input
                type="number"
                min={1}
                value={container[key]}
                onChange={(e) =>
                  setContainer({ ...container, [key]: Math.max(1, Number(e.target.value) || 1) })
                }
                className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low text-on-surface font-mono text-sm"
              />
            </label>
          ))}
        </div>

        <div className="space-y-2 pt-2">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="grid grid-cols-12 gap-2 items-center bg-surface-container-low p-2.5 rounded-xl border border-border-subtle/70"
            >
              <input
                type="text"
                value={item.label}
                aria-label={c.itemLabel}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, label: e.target.value };
                  setItems(next);
                }}
                className="col-span-12 sm:col-span-3 px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-sm text-on-surface"
              />
              {(['length', 'width', 'height', 'weight'] as const).map((field) => (
                <input
                  key={field}
                  type="number"
                  min={0.1}
                  step={field === 'weight' ? 0.1 : 1}
                  value={item[field]}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, [field]: Math.max(0.1, Number(e.target.value) || 0.1) };
                    setItems(next);
                  }}
                  className="col-span-3 sm:col-span-1 px-2 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-sm font-mono text-on-surface"
                />
              ))}
              <input
                type="number"
                min={1}
                value={item.qty}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, qty: Math.max(1, Number(e.target.value) || 1) };
                  setItems(next);
                }}
                className="col-span-4 sm:col-span-1 px-2 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-sm font-mono text-on-surface"
              />
              <label className="col-span-6 sm:col-span-3 flex items-center gap-1.5 text-xs font-medium text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(item.fragileUprightOnly)}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, fragileUprightOnly: e.target.checked };
                    setItems(next);
                  }}
                />
                <span className="truncate">{c.upright}</span>
              </label>
              <button
                type="button"
                onClick={() => setItems(items.filter((_, i) => i !== idx))}
                className="col-span-2 sm:col-span-1 p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg justify-self-end"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setItems([
                ...items,
                { id: String(Date.now()), label: `Box ${items.length + 1}`, length: 24, width: 16, height: 12, weight: 1.5, qty: 1 },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-dashed border-border-subtle text-xs font-semibold text-indigo-600"
          >
            <Plus className="w-4 h-4" />
            <span>{c.addItem}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.placedCount}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-emerald-600 mt-1">
            {result.placed.length}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.volumeUtil}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-indigo-600 mt-1">
            {result.volumeUtilizationPercent}%
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.totalWeight}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-on-surface mt-1">
            {result.totalWeight} / {container.maxWeight} kg
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.unplacedCount}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-amber-600 mt-1">
            {result.unplaced.length}
          </div>
        </div>
      </div>

      {result.unplaced.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 flex items-start gap-3 text-sm text-amber-950 dark:text-amber-200">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
          <div>
            <p className="font-bold">{c.unplacedMsg}</p>
            <p className="text-xs mt-1 font-mono">
              {result.unplaced.map((u) => `${u.label} (${u.reason})`).join(' · ')}
            </p>
          </div>
        </div>
      )}

      {/* Isometric 3D SVG Diagram */}
      <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-on-surface">{c.vizTitle}</h2>
        </div>

        <div className="w-full overflow-x-auto bg-stone-50 dark:bg-slate-900/60 border border-border-subtle rounded-xl p-3">
          <svg viewBox="0 0 560 400" className="w-full max-w-2xl mx-auto h-auto block" role="img" aria-label={c.vizTitle}>
            {/* Container outer wireframe back floor */}
            {(() => {
              const p000 = isoProject(0, 0, 0);
              const pL00 = isoProject(container.length, 0, 0);
              const p0W0 = isoProject(0, container.width, 0);
              const pLW0 = isoProject(container.length, container.width, 0);
              const p00H = isoProject(0, 0, container.height);
              const pL0H = isoProject(container.length, 0, container.height);
              const p0WH = isoProject(0, container.width, container.height);
              return (
                <g stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 4" fill="none">
                  <polygon points={`${p000} ${pL00} ${pLW0} ${p0W0}`} fill="#cbd5e1" fillOpacity="0.15" />
                  <line x1={p000[0]} y1={p000[1]} x2={p00H[0]} y2={p00H[1]} />
                  <line x1={pL00[0]} y1={pL00[1]} x2={pL0H[0]} y2={pL0H[1]} />
                  <line x1={p0W0[0]} y1={p0W0[1]} x2={p0WH[0]} y2={p0WH[1]} />
                  <line x1={p00H[0]} y1={p00H[1]} x2={pL0H[0]} y2={pL0H[1]} />
                  <line x1={p00H[0]} y1={p00H[1]} x2={p0WH[0]} y2={p0WH[1]} />
                </g>
              );
            })()}

            {/* Painter's algorithm sort: back-to-front by x + y + z */}
            {[...result.placed]
              .sort((a, b) => a.x + a.y + a.z - (b.x + b.y + b.z))
              .map((box, idx) => {
                const color = COLORS[idx % COLORS.length];
                const top1 = isoProject(box.x, box.y, box.z + box.dz);
                const top2 = isoProject(box.x + box.dx, box.y, box.z + box.dz);
                const top3 = isoProject(box.x + box.dx, box.y + box.dy, box.z + box.dz);
                const top4 = isoProject(box.x, box.y + box.dy, box.z + box.dz);

                const bot2 = isoProject(box.x + box.dx, box.y, box.z);
                const bot3 = isoProject(box.x + box.dx, box.y + box.dy, box.z);
                const bot4 = isoProject(box.x, box.y + box.dy, box.z);

                return (
                  <g key={`${box.id}-${idx}`} stroke="#ffffff" strokeWidth="1">
                    {/* Right face (dx fixed) */}
                    <polygon
                      points={`${top2} ${top3} ${bot3} ${bot2}`}
                      fill={color}
                      fillOpacity={0.78}
                    />
                    {/* Left/Front face (dy fixed) */}
                    <polygon
                      points={`${top4} ${top3} ${bot3} ${bot4}`}
                      fill={color}
                      fillOpacity={0.92}
                    />
                    {/* Top face */}
                    <polygon
                      points={`${top1} ${top2} ${top3} ${top4}`}
                      fill={color}
                      fillOpacity={0.65}
                    />
                  </g>
                );
              })}
          </svg>
        </div>
      </section>
    </div>
  );
}
