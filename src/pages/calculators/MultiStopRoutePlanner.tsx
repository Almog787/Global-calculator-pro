import React, { useMemo, useState } from 'react';
import { useI18n } from '../../contexts/i18n';
import { useUrlState } from '../../hooks/useUrlState';
import { optimizeTspRoute, RouteStop } from '../../lib/algorithms/graphs';
import { exportTableToExcel } from '../../lib/export/excelExport';
import { trackCalculation } from '../../lib/analytics';
import { Route, Plus, Trash2, Download, Search, Loader2 } from 'lucide-react';

const dict = {
  en: {
    title: 'Multi-Stop Route & TSP Courier Optimizer',
    subtitle: 'Find the Shortest Order for Couriers, Field Technicians & Road Trips Using Nearest-Neighbor + 2-Opt',
    meta: 'Haversine Geodesic Distance · 2-Opt Local Search · Offline City Database + Coordinate Entry',
    presetIsrael: 'Israel Tech Delivery Loop',
    presetEurope: 'European Capitals Tour',
    roundTrip: 'Return to Starting Stop (Round-Trip)',
    stopName: 'Stop Name',
    lat: 'Latitude',
    lng: 'Longitude',
    geocodeBtn: 'Lookup Coordinates (Nominatim)',
    addStop: 'Add Stop',
    exportXlsx: 'Export Route (.xlsx)',
    origDist: 'Unoptimized Distance',
    optDist: 'Optimized Distance',
    saved: 'Distance Saved',
    orderTitle: 'Optimal Stop Sequence & SVG Route Projection',
    legLabel: 'Leg Distance',
    startTag: 'Start / Depot',
    rateNotice: 'Public Nominatim geocoding is strictly throttled to 1 request/sec. Offline built-in cities and manual coordinates always run instantaneously.',
  },
  he: {
    title: 'מתכנן מסלול מרובה עצירות (אופטימיזציית שליחויות וטיולים)',
    subtitle: 'מציאת סדר הנסיעה הקצר ביותר לשליחים, טכנאים ומסלולי טיול (אלגוריתם הסוכן הנוסע + 2-Opt)',
    meta: 'חישוב מרחק Haversine מדויק · שיפור מקומי 2-Opt · עובד אופליין עם מאגר ערים מובנה',
    presetIsrael: 'מסלול הפצה בישראל',
    presetEurope: 'מסלול בירות אירופה',
    roundTrip: 'חזור לנקודת המוצא (מסלול מעגלי)',
    stopName: 'שם תחנה / כתובת',
    lat: 'קו רוחב (Lat)',
    lng: 'קו אורך (Lng)',
    geocodeBtn: 'איתור קואורדינטות (Nominatim)',
    addStop: 'הוסף תחנה',
    exportXlsx: 'ייצוא סדר עצירות (.xlsx)',
    origDist: 'מרחק לפני אופטימיזציה',
    optDist: 'מרחק במסלול המקוצר',
    saved: 'חיסכון במרחק',
    orderTitle: 'סדר עצירות מומלץ ומפת מסלול וקטורית',
    legLabel: 'מקטע נסיעה',
    startTag: 'נקודת מוצא',
    rateNotice: 'שירות Nominatim הציבורי מוגבל לבקשה אחת בשנייה. מאגר הערים המובנה והזנת קואורדינטות פועלים מיידית וללא אינטרנט.',
  },
  es: {
    title: 'Planificador de Rutas Multi-Parada (TSP + 2-Opt)',
    subtitle: 'Orden más corto para repartidores, técnicos y viajes con distancia geodésica Haversine',
    meta: 'Vecino más cercano + 2-Opt · Sin servidor · Coordenadas manuales u offline',
    presetIsrael: 'Ruta Israel',
    presetEurope: 'Tour Europa',
    roundTrip: 'Regresar al origen (Ida y vuelta)',
    stopName: 'Nombre de parada',
    lat: 'Latitud',
    lng: 'Longitud',
    geocodeBtn: 'Buscar (Nominatim)',
    addStop: 'Añadir parada',
    exportXlsx: 'Exportar Ruta (.xlsx)',
    origDist: 'Distancia original',
    optDist: 'Distancia optimizada',
    saved: 'Ahorro total',
    orderTitle: 'Secuencia óptima y mapa del recorrido',
    legLabel: 'Tramo',
    startTag: 'Inicio',
    rateNotice: 'Nominatim limita a 1 petición/segundo; el modo por coordenadas funciona 100% offline.',
  },
  fr: {
    title: 'Optimiseur de Tournée Multi-Étapes (TSP & 2-Opt)',
    subtitle: 'Calculez l’ordre le plus court pour livreurs, techniciens et road-trips',
    meta: 'Distance Haversine · Recherche locale 2-Opt · Fonctionne hors ligne',
    presetIsrael: 'Tournée Israël',
    presetEurope: 'Circuit Europe',
    roundTrip: 'Boucle retour au point de départ',
    stopName: 'Étape / Ville',
    lat: 'Latitude',
    lng: 'Longitude',
    geocodeBtn: 'Chercher (Nominatim)',
    addStop: 'Ajouter étape',
    exportXlsx: 'Exporter Excel (.xlsx)',
    origDist: 'Distance initiale',
    optDist: 'Distance optimisée',
    saved: 'Distance économisée',
    orderTitle: 'Ordre optimal et tracé du parcours',
    legLabel: 'Étape',
    startTag: 'Départ',
    rateNotice: 'Nominatim est limité à 1 requête/sec ; les presets et coordonnées fonctionnent hors ligne.',
  },
  ar: {
    title: 'مخطط المسار متعدد المحطات (TSP & 2-Opt)',
    subtitle: 'ترتيب المحطات بأقصر مسافة لمندوبي التوصيل والفنيين والرحلات السياحية داخل المتصفح',
    meta: 'مسافة هافرسين الجيوديسية · خوارزمية 2-Opt · يعمل بدون إنترنت بالإحداثيات',
    presetIsrael: 'مسار مدن محلي',
    presetEurope: 'جولة عواصم أوروبية',
    roundTrip: 'العودة لنقطة الانطلاق',
    stopName: 'اسم المحطة',
    lat: 'خط العرض',
    lng: 'خط الطول',
    geocodeBtn: 'بحث الإحداثيات (Nominatim)',
    addStop: 'إضافة محطة',
    exportXlsx: 'تصدير المسار (.xlsx)',
    origDist: 'المسافة الأولية',
    optDist: 'المسافة المحسّنة',
    saved: 'المسافة الموفرة',
    orderTitle: 'التسلسل الأمثل ورسم المسار',
    legLabel: 'المسافة',
    startTag: 'نقطة البداية',
    rateNotice: 'خدمة Nominatim محدودة بطلب واحد في الثانية؛ الإحداثيات تعمل فوراً دون اتصال.',
  },
  ru: {
    title: 'Оптимизатор маршрута с несколькими точками (TSP + 2-Opt)',
    subtitle: 'Кратчайший порядок объезда для курьеров, выездных инженеров и путешествий',
    meta: 'Расстояние Гаверсина · Эвристика 2-Opt · Офлайн-база координат',
    presetIsrael: 'Маршрут (Израиль)',
    presetEurope: 'Тур по Европе',
    roundTrip: 'Вернуться в стартовую точку',
    stopName: 'Название точки',
    lat: 'Широта (Lat)',
    lng: 'Долгота (Lng)',
    geocodeBtn: 'Найти (Nominatim)',
    addStop: 'Добавить точку',
    exportXlsx: 'Экспорт Excel (.xlsx)',
    origDist: 'Исходный путь',
    optDist: 'Оптимальный путь',
    saved: 'Экономия пробега',
    orderTitle: 'Оптимальная последовательность и схема маршрута',
    legLabel: 'Участок',
    startTag: 'Старт',
    rateNotice: 'Nominatim ограничен 1 запросом/сек; координаты и пресеты работают полностью офлайн.',
  },
};

const PRESET_IL: RouteStop[] = [
  { id: '1', name: 'Tel Aviv (Depot)', lat: 32.0853, lng: 34.7818 },
  { id: '2', name: 'Beer Sheva', lat: 31.253, lng: 34.7915 },
  { id: '3', name: 'Haifa', lat: 32.794, lng: 34.9896 },
  { id: '4', name: 'Jerusalem', lat: 31.7683, lng: 35.2137 },
  { id: '5', name: 'Netanya', lat: 32.3215, lng: 34.8532 },
];

const PRESET_EU: RouteStop[] = [
  { id: '1', name: 'London', lat: 51.5072, lng: -0.1276 },
  { id: '2', name: 'Rome', lat: 41.9028, lng: 12.4964 },
  { id: '3', name: 'Amsterdam', lat: 52.3676, lng: 4.9041 },
  { id: '4', name: 'Madrid', lat: 40.4168, lng: -3.7038 },
  { id: '5', name: 'Paris', lat: 48.8566, lng: 2.3522 },
  { id: '6', name: 'Berlin', lat: 52.52, lng: 13.405 },
];

export default function MultiStopRoutePlanner() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;

  const [stops, setStops] = useState<RouteStop[]>(PRESET_IL);
  const [roundTrip, setRoundTrip] = useUrlState('roundTrip', true);
  const [lookingUpIdx, setLookingUpIdx] = useState<number | null>(null);
  const lastLookupRef = React.useRef<number>(0);

  const result = useMemo(() => optimizeTspRoute(stops, roundTrip), [stops, roundTrip]);

  const handleGeocode = async (idx: number) => {
    const query = stops[idx]?.name?.trim();
    if (!query || lookingUpIdx !== null) return;
    const now = Date.now();
    if (now - lastLookupRef.current < 1100) return;
    lastLookupRef.current = now;
    setLookingUpIdx(idx);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`
      );
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data[0]?.lat && data[0]?.lon) {
          const next = [...stops];
          next[idx] = {
            ...next[idx],
            lat: Number(Number(data[0].lat).toFixed(4)),
            lng: Number(Number(data[0].lon).toFixed(4)),
          };
          setStops(next);
        }
      }
    } catch {
      // Offline mode gracefully keeps manual coordinates
    } finally {
      setLookingUpIdx(null);
    }
  };

  // Normalize lat/lng to 400x260 SVG canvas
  const svgPoints = useMemo(() => {
    const list = result.orderedStops;
    if (list.length === 0) return [];
    const lats = list.map((s) => s.lat);
    const lngs = list.map((s) => s.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const spanLat = Math.max(0.01, maxLat - minLat);
    const spanLng = Math.max(0.01, maxLng - minLng);

    return list.map((s) => ({
      ...s,
      x: 40 + ((s.lng - minLng) / spanLng) * 320,
      y: 225 - ((s.lat - minLat) / spanLat) * 190,
    }));
  }, [result.orderedStops]);

  const handleExport = () => {
    trackCalculation('multi-stop-route-planner', { stops: stops.length, savedKm: result.savedKm });
    const headers = ['Sequence', 'Stop', 'Lat', 'Lng', 'Leg Distance (km)'];
    const rows = result.orderedStops.map((s, idx) => [
      idx + 1,
      s.name,
      s.lat,
      s.lng,
      result.legsKm[idx] ?? 0,
    ]);
    exportTableToExcel(headers, rows, 'optimized-multi-stop-route', 'Route Sequence');
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Route className="w-5 h-5" />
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
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{c.exportXlsx}</span>
          </button>
        </div>
        <p className="text-xs font-medium text-on-surface-variant">{c.meta}</p>
      </header>

      <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setStops(PRESET_IL)}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low"
            >
              {c.presetIsrael}
            </button>
            <button
              type="button"
              onClick={() => setStops(PRESET_EU)}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low"
            >
              {c.presetEurope}
            </button>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-on-surface cursor-pointer">
            <input
              type="checkbox"
              checked={roundTrip}
              onChange={(e) => setRoundTrip(e.target.checked)}
            />
            <span>{c.roundTrip}</span>
          </label>
        </div>

        <div className="space-y-2">
          {stops.map((stop, idx) => (
            <div
              key={stop.id}
              className="grid grid-cols-12 gap-2 items-center bg-surface-container-low p-2.5 rounded-xl border border-border-subtle/70"
            >
              <input
                type="text"
                value={stop.name}
                aria-label={c.stopName}
                onChange={(e) => {
                  const next = [...stops];
                  next[idx] = { ...stop, name: e.target.value };
                  setStops(next);
                }}
                className="col-span-12 sm:col-span-5 px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-sm text-on-surface"
              />
              <input
                type="number"
                step={0.001}
                value={stop.lat}
                aria-label={c.lat}
                onChange={(e) => {
                  const next = [...stops];
                  next[idx] = { ...stop, lat: Number(e.target.value) || 0 };
                  setStops(next);
                }}
                className="col-span-5 sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-xs font-mono text-on-surface"
              />
              <input
                type="number"
                step={0.001}
                value={stop.lng}
                aria-label={c.lng}
                onChange={(e) => {
                  const next = [...stops];
                  next[idx] = { ...stop, lng: Number(e.target.value) || 0 };
                  setStops(next);
                }}
                className="col-span-5 sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-xs font-mono text-on-surface"
              />
              <button
                type="button"
                onClick={() => handleGeocode(idx)}
                disabled={lookingUpIdx !== null}
                title={c.geocodeBtn}
                className="col-span-1 sm:col-span-2 px-2 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-blue-600 hover:bg-blue-50/50 inline-flex items-center justify-center gap-1"
              >
                {lookingUpIdx === idx ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Search className="w-3.5 h-3.5" />
                )}
                <span className="hidden sm:inline">GPS</span>
              </button>
              <button
                type="button"
                onClick={() => stops.length > 2 && setStops(stops.filter((_, i) => i !== idx))}
                className="col-span-1 p-1.5 text-red-600 rounded-lg justify-self-end"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setStops([
                ...stops,
                { id: String(Date.now()), name: `Stop ${stops.length + 1}`, lat: 32.1, lng: 34.9 },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-dashed border-border-subtle text-xs font-semibold text-blue-600"
          >
            <Plus className="w-4 h-4" />
            <span>{c.addStop}</span>
          </button>
        </div>
        <p className="text-[11px] text-on-surface-variant">{c.rateNotice}</p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.origDist}</div>
          <div className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-on-surface-variant mt-1">
            {result.baselineDistanceKm} km
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.optDist}</div>
          <div className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-blue-600 mt-1">
            {result.optimizedDistanceKm} km
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.saved}</div>
          <div className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-emerald-600 mt-1">
            {result.savedKm} km ({result.savedPercent}%)
          </div>
        </div>
      </div>

      {/* Optimized Order & Vector Graph */}
      <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-6 space-y-4">
        <h2 className="text-lg font-bold text-on-surface">{c.orderTitle}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
          <ol className="space-y-2">
            {result.orderedStops.map((s, idx) => (
              <li
                key={s.id}
                className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-border-subtle text-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-mono font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="font-semibold text-on-surface truncate">
                    {s.name} {idx === 0 ? `(${c.startTag})` : ''}
                  </span>
                </div>
                {result.legsKm[idx] !== undefined && (
                  <span className="text-xs font-mono tabular-nums text-on-surface-variant shrink-0 ms-2">
                    → {result.legsKm[idx]} km
                  </span>
                )}
              </li>
            ))}
          </ol>

          <div className="border border-border-subtle rounded-xl bg-stone-50 dark:bg-slate-900/60 p-3">
            <svg viewBox="0 0 400 260" className="w-full h-auto block" role="img" aria-label={c.orderTitle}>
              {svgPoints.length > 1 && (
                <polyline
                  points={svgPoints.map((p) => `${p.x},${p.y}`).join(' ') + (roundTrip ? ` ${svgPoints[0].x},${svgPoints[0].y}` : '')}
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                />
              )}
              {svgPoints.map((p, idx) => (
                <g key={p.id}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={idx === 0 ? 7 : 5.5}
                    fill={idx === 0 ? '#059669' : '#2563eb'}
                    stroke="#ffffff"
                    strokeWidth={1.5}
                  />
                  <text
                    x={p.x}
                    y={p.y - 10}
                    textAnchor="middle"
                    fontSize={10}
                    fontWeight="700"
                    fill="#334155"
                  >
                    {idx + 1}. {p.name.slice(0, 14)}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </section>
    </div>
  );
}
