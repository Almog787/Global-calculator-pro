import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useI18n } from '../../contexts/i18n';
import { MAJOR_AIRPORTS, calculateFlightRoute } from '../../lib/geo/airports';
import { buildCompressedShareUrl, decodeCompressedState } from '../../lib/urlCompression';
import { downloadZipBundle } from '../../lib/export/zipBundle';
import { Plane, ArrowLeftRight, Share2, Check, FileArchive } from 'lucide-react';

const POPULAR_ROUTES: Array<[string, string]> = [
  ['TLV', 'JFK'],
  ['TLV', 'LHR'],
  ['LHR', 'DXB'],
  ['JFK', 'LAX'],
  ['CDG', 'HND'],
  ['SIN', 'SYD'],
];

const dict = {
  en: {
    title: 'Flight Distance, Duration & Airport Timezone Calculator',
    subtitle: 'Calculate great-circle distance (km, miles, nautical miles), jetstream-adjusted flight time, timezone shift, and estimated CO₂ between global airports.',
    meta: '48 Major International Hubs (IATA/ICAO) · @turf/distance Geodesic Arc · DST-Aware Time Difference · ZIP Trip Pack',
    origin: 'Origin Airport',
    destination: 'Destination Airport',
    speed: 'Cruise Speed (km/h)',
    dateLabel: 'Flight Date (for DST)',
    swap: 'Swap',
    shareBtn: 'Copy Route Link',
    copied: 'Copied',
    downloadZip: 'Download Route Pack (.zip)',
    distKm: 'Distance (km)',
    distMi: 'Distance (miles)',
    distNm: 'Nautical Miles (NM)',
    estDuration: 'Est. Flight Duration',
    tzDiff: 'Timezone Difference',
    co2: 'Est. CO₂ (Economy)',
    bearing: 'Initial Bearing',
    jetstreamEast: 'Tailwind assist (eastbound)',
    jetstreamWest: 'Headwind drag (westbound)',
    jetstreamNeutral: 'Minimal jetstream bias',
    popular: 'Popular Routes',
    elevLabel: 'Elevation',
  },
  he: {
    title: 'מחשבון מרחק טיסה, זמן טיסה והפרש שעות בין שדות תעופה',
    subtitle: 'חישוב מרחק אווירי גאודזי (ק״מ, מיילים ומייל ימי), זמן טיסה משוער כולל התאמת זרמי סילון, הפרש שעות מודע שעון קיץ ופליטת CO₂.',
    meta: '48 שדות תעופה מרכזיים בעולם (IATA/ICAO) · חישוב @turf/distance · ייצוא ZIP · ללא שרת',
    origin: 'שדה מוצא',
    destination: 'שדה יעד',
    speed: 'מהירות שיוט (קמ״ש)',
    dateLabel: 'תאריך טיסה (לחישוב שעון קיץ)',
    swap: 'החלף',
    shareBtn: 'העתק קישור מסלול',
    copied: 'הועתק',
    downloadZip: 'הורד חבילת מסלול (.zip)',
    distKm: 'מרחק (ק״מ)',
    distMi: 'מרחק (מיילים)',
    distNm: 'מייל ימי (NM)',
    estDuration: 'זמן טיסה משוער',
    tzDiff: 'הפרש שעות',
    co2: 'פליטת CO₂ משוערת',
    bearing: 'כיוון מצפני התחלתי',
    jetstreamEast: 'רוח גב מזרחה (קיצור קל)',
    jetstreamWest: 'רוח פנים מערבה (התארכות קלה)',
    jetstreamNeutral: 'השפעת רוחות מינימלית',
    popular: 'קווים פופולריים',
    elevLabel: 'גובה מסלול',
  },
  es: {
    title: 'Calculadora de Distancia de Vuelo, Duración y Husos Horarios',
    subtitle: 'Calcula distancia ortodrómica (km, millas, NM), duración estimada con corriente en chorro, cambio horario DST y CO₂ por pasajero.',
    meta: '48 aeropuertos internacionales (IATA/ICAO) · @turf/distance · Exportación ZIP',
    origin: 'Aeropuerto de origen',
    destination: 'Aeropuerto de destino',
    speed: 'Velocidad crucero (km/h)',
    dateLabel: 'Fecha de vuelo (DST)',
    swap: 'Invertir',
    shareBtn: 'Copiar enlace',
    copied: 'Copiado',
    downloadZip: 'Descargar paquete (.zip)',
    distKm: 'Distancia (km)',
    distMi: 'Distancia (millas)',
    distNm: 'Millas náuticas (NM)',
    estDuration: 'Duración estimada',
    tzDiff: 'Diferencia horaria',
    co2: 'CO₂ estimado (Turista)',
    bearing: 'Rumbo inicial',
    jetstreamEast: 'Viento a favor (hacia el este)',
    jetstreamWest: 'Viento en contra (hacia el oeste)',
    jetstreamNeutral: 'Sesgo de viento mínimo',
    popular: 'Rutas populares',
    elevLabel: 'Elevación',
  },
  fr: {
    title: 'Calculateur de Distance de Vol, Durée & Décalage Horaire',
    subtitle: 'Calculez la distance orthodromique (km, miles, NM), la durée estimée, le décalage DST et le CO₂ entre grands aéroports mondiaux.',
    meta: '48 hubs internationaux (IATA/ICAO) · @turf/distance · Export ZIP',
    origin: 'Aéroport de départ',
    destination: 'Aéroport d’arrivée',
    speed: 'Vitesse de croisière (km/h)',
    dateLabel: 'Date du vol (DST)',
    swap: 'Inverser',
    shareBtn: 'Copier le lien',
    copied: 'Copié',
    downloadZip: 'Télécharger le pack (.zip)',
    distKm: 'Distance (km)',
    distMi: 'Distance (miles)',
    distNm: 'Milles nautiques (NM)',
    estDuration: 'Durée estimée',
    tzDiff: 'Décalage horaire',
    co2: 'CO₂ estimé (Éco)',
    bearing: 'Cap initial',
    jetstreamEast: 'Vent arrière (vers l’est)',
    jetstreamWest: 'Vent de face (vers l’ouest)',
    jetstreamNeutral: 'Effet de vent limité',
    popular: 'Lignes populaires',
    elevLabel: 'Altitude',
  },
  ar: {
    title: 'حاسبة مسافة الطيران والمدة وفارق التوقيت بين المطارات',
    subtitle: 'احسب المسافة الجوية (كم، ميل، ميل بحري) ومدة الرحلة التقديرية وفارق التوقيت الصيفي وانبعاثات CO₂ بين المطارات العالمية.',
    meta: '48 مطاراً دولياً رئيسياً (IATA/ICAO) · حساب @turf/distance · تصدير ZIP',
    origin: 'مطار المغادرة',
    destination: 'مطار الوصول',
    speed: 'سرعة الطيران (كم/س)',
    dateLabel: 'تاريخ الرحلة (للتوقيت الصيفي)',
    swap: 'تبديل',
    shareBtn: 'نسخ الرابط',
    copied: 'تم النسخ',
    downloadZip: 'تنزيل الحزمة (.zip)',
    distKm: 'المسافة (كم)',
    distMi: 'المسافة (ميل)',
    distNm: 'ميل بحري (NM)',
    estDuration: 'المدة التقديرية',
    tzDiff: 'فارق التوقيت',
    co2: 'انبعاثات CO₂ التقديرية',
    bearing: 'الاتجاه الأولي',
    jetstreamEast: 'رياح مساعدة شرقاً',
    jetstreamWest: 'رياح معاكسة غرباً',
    jetstreamNeutral: 'تأثير رياح منخفض',
    popular: 'مسارات شائعة',
    elevLabel: 'الارتفاع',
  },
  ru: {
    title: 'Калькулятор расстояния перелета, времени и разницы часовых поясов',
    subtitle: 'Ортодромическое расстояние (км, мили, морские мили), оценка времени полета с учетом ветров, разница DST и выбросы CO₂.',
    meta: '48 крупных аэропортов мира (IATA/ICAO) · @turf/distance · Экспорт ZIP',
    origin: 'Аэропорт вылета',
    destination: 'Аэропорт прилета',
    speed: 'Крейсерская скорость (км/ч)',
    dateLabel: 'Дата вылета (для DST)',
    swap: 'Поменять',
    shareBtn: 'Копировать ссылку',
    copied: 'Скопировано',
    downloadZip: 'Скачать пакет (.zip)',
    distKm: 'Расстояние (км)',
    distMi: 'Расстояние (мили)',
    distNm: 'Морские мили (NM)',
    estDuration: 'Время в пути',
    tzDiff: 'Разница во времени',
    co2: 'Оценка CO₂ (Эконом)',
    bearing: 'Начальный курс',
    jetstreamEast: 'Попутный ветер (на восток)',
    jetstreamWest: 'Встречный ветер (на запад)',
    jetstreamNeutral: 'Минимальное влияние ветра',
    popular: 'Популярные маршруты',
    elevLabel: 'Высота',
  },
};

export default function FlightDistanceCalculator() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;
  const [searchParams] = useSearchParams();

  const initial = useMemo(
    () =>
      decodeCompressedState<{ from?: string; to?: string; speed?: number; date?: string }>(
        searchParams.get('z')
      ),
    [searchParams]
  );

  const [fromIata, setFromIata] = useState(initial?.from || 'TLV');
  const [toIata, setToIata] = useState(initial?.to || 'JFK');
  const [cruiseSpeed, setCruiseSpeed] = useState(initial?.speed || 880);
  const [dateIso, setDateIso] = useState(
    initial?.date || new Date().toISOString().slice(0, 10)
  );
  const [copied, setCopied] = useState(false);

  const route = useMemo(
    () => calculateFlightRoute(fromIata, toIata, cruiseSpeed, dateIso),
    [fromIata, toIata, cruiseSpeed, dateIso]
  );

  const handleShare = () => {
    const url = buildCompressedShareUrl(window.location.href, {
      from: fromIata,
      to: toIata,
      speed: cruiseSpeed,
      date: dateIso,
    });
    navigator.clipboard.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadZip = async () => {
    if (!route) return;
    const summaryText = [
      `Route: ${route.origin.iata} (${route.origin.city}) -> ${route.destination.iata} (${route.destination.city})`,
      `Distance: ${route.distanceKm} km | ${route.distanceMiles} mi | ${route.distanceNm} NM`,
      `Estimated Duration: ${route.formattedDuration} (${cruiseSpeed} km/h)`,
      `Timezone Difference: ${route.timezoneDiffHours >= 0 ? '+' : ''}${route.timezoneDiffHours} h`,
      `Initial Bearing: ${route.bearingDeg}°`,
      `Estimated CO2 (Economy): ${route.co2KgPerPassenger} kg`,
    ].join('\n');
    await downloadZipBundle(`flight-${route.origin.iata}-${route.destination.iata}.zip`, [
      { filename: 'route-summary.txt', content: summaryText },
      { filename: 'route-data.json', content: JSON.stringify(route, null, 2) },
    ]);
  };

  const windNote =
    route?.directionHint === 'eastbound'
      ? c.jetstreamEast
      : route?.directionHint === 'westbound'
      ? c.jetstreamWest
      : c.jetstreamNeutral;

  // Map lat/lng into equirectangular SVG coordinates (360x160)
  const mapPoint = (lat: number, lng: number) => ({
    x: ((lng + 180) / 360) * 360,
    y: ((90 - lat) / 180) * 160,
  });

  const p1 = route ? mapPoint(route.origin.lat, route.origin.lng) : null;
  const p2 = route ? mapPoint(route.destination.lat, route.destination.lng) : null;
  const midX = p1 && p2 ? (p1.x + p2.x) / 2 : 180;
  const midY = p1 && p2 ? Math.max(8, Math.min(p1.y, p2.y) - Math.abs(p1.x - p2.x) * 0.16) : 50;

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-700 text-white flex items-center justify-center shrink-0">
            <Plane className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
              {c.title}
            </h1>
            <p className="text-sm text-on-surface-variant mt-1">{c.subtitle}</p>
          </div>
        </div>
        <p className="text-xs text-on-surface-variant">{c.meta}</p>
      </header>

      <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-on-surface-variant">{c.popular}:</span>
            {POPULAR_ROUTES.map(([a, b]) => (
              <button
                key={`${a}-${b}`}
                type="button"
                onClick={() => {
                  setFromIata(a);
                  setToIata(b);
                }}
                className="px-2.5 py-1 rounded-lg border border-border-subtle text-xs font-mono font-bold text-on-surface hover:bg-surface-container-low cursor-pointer"
              >
                {a}–{b}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copied ? c.copied : c.shareBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadZip}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold cursor-pointer"
            >
              <FileArchive className="w-3.5 h-3.5" />
              <span>{c.downloadZip}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <label className="md:col-span-4 space-y-1">
            <span className="text-xs font-bold text-on-surface-variant">{c.origin}</span>
            <select
              value={fromIata}
              onChange={(e) => setFromIata(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-border-subtle bg-surface-container-low text-sm text-on-surface"
            >
              {MAJOR_AIRPORTS.map((a) => (
                <option key={a.iata} value={a.iata}>
                  {a.iata} — {a.city} ({a.country})
                </option>
              ))}
            </select>
          </label>
          <div className="md:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={() => {
                const prev = fromIata;
                setFromIata(toIata);
                setToIata(prev);
              }}
              className="p-2.5 rounded-xl border border-border-subtle hover:bg-surface-container-low text-on-surface cursor-pointer"
              title={c.swap}
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>
          <label className="md:col-span-4 space-y-1">
            <span className="text-xs font-bold text-on-surface-variant">{c.destination}</span>
            <select
              value={toIata}
              onChange={(e) => setToIata(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-border-subtle bg-surface-container-low text-sm text-on-surface"
            >
              {MAJOR_AIRPORTS.map((a) => (
                <option key={a.iata} value={a.iata}>
                  {a.iata} — {a.city} ({a.country})
                </option>
              ))}
            </select>
          </label>
          <label className="md:col-span-3 space-y-1">
            <span className="text-xs font-bold text-on-surface-variant">{c.dateLabel}</span>
            <input
              type="date"
              value={dateIso}
              onChange={(e) => setDateIso(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-border-subtle bg-surface-container-low text-sm text-on-surface"
            />
          </label>
        </div>

        <label className="block max-w-xs space-y-1">
          <span className="text-xs font-bold text-on-surface-variant">{c.speed}</span>
          <input
            type="number"
            min={250}
            max={2200}
            value={cruiseSpeed}
            onChange={(e) => setCruiseSpeed(Math.max(250, Math.min(2200, Number(e.target.value) || 880)))}
            className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low font-mono text-sm text-on-surface"
          />
        </label>
      </section>

      {route && (
        <section className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: c.distKm, value: `${route.distanceKm.toLocaleString()} km` },
              { label: c.distMi, value: `${route.distanceMiles.toLocaleString()} mi` },
              { label: c.distNm, value: `${route.distanceNm.toLocaleString()} NM` },
              { label: c.estDuration, value: route.formattedDuration },
              {
                label: c.tzDiff,
                value: `${route.timezoneDiffHours >= 0 ? '+' : ''}${route.timezoneDiffHours} h`,
              },
              { label: c.co2, value: `${route.co2KgPerPassenger.toLocaleString()} kg` },
            ].map((item) => (
              <div
                key={item.label}
                className="p-4 rounded-2xl bg-surface-container-lowest border border-border-subtle"
              >
                <div className="text-xs text-on-surface-variant">{item.label}</div>
                <div className="text-lg font-extrabold font-mono tabular-nums text-on-surface mt-1">
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap justify-between gap-2 text-xs text-on-surface-variant">
              <span>
                {route.origin.iata} / {route.origin.icao} · {route.origin.name} ({c.elevLabel}: {route.origin.elevFt} ft)
              </span>
              <span>
                {route.destination.iata} / {route.destination.icao} · {route.destination.name} ({c.elevLabel}: {route.destination.elevFt} ft)
              </span>
            </div>

            <div className="rounded-xl bg-slate-900 p-3 overflow-hidden">
              <svg viewBox="0 0 360 160" className="w-full h-44 sm:h-52">
                {[40, 80, 120].map((y) => (
                  <line key={`h-${y}`} x1="0" y1={y} x2="360" y2={y} stroke="rgba(148,163,184,0.18)" strokeWidth="0.6" />
                ))}
                {[60, 120, 180, 240, 300].map((x) => (
                  <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="160" stroke="rgba(148,163,184,0.18)" strokeWidth="0.6" />
                ))}
                {p1 && p2 && (
                  <>
                    <path
                      d={`M ${p1.x} ${p1.y} Q ${midX} ${midY} ${p2.x} ${p2.y}`}
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                    />
                    <circle cx={p1.x} cy={p1.y} r="4" fill="#10b981" />
                    <text x={Math.min(340, p1.x + 5)} y={Math.max(12, p1.y - 4)} fill="#e2e8f0" fontSize="9" fontFamily="monospace">
                      {route.origin.iata}
                    </text>
                    <circle cx={p2.x} cy={p2.y} r="4" fill="#f59e0b" />
                    <text x={Math.min(340, p2.x + 5)} y={Math.max(12, p2.y - 4)} fill="#e2e8f0" fontSize="9" fontFamily="monospace">
                      {route.destination.iata}
                    </text>
                  </>
                )}
              </svg>
            </div>

            <div className="flex flex-wrap gap-3 text-xs text-on-surface-variant">
              <span>{c.bearing}: <strong className="font-mono text-on-surface">{route.bearingDeg}°</strong></span>
              <span aria-hidden="true">·</span>
              <span>{windNote}</span>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
