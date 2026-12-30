import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useI18n } from '../../contexts/i18n';
import {
  analyzePolygonCoords,
  parseCoordLines,
} from '../../lib/geo/turfEngine';
import { buildCompressedShareUrl, decodeCompressedState } from '../../lib/urlCompression';
import { downloadZipBundle } from '../../lib/export/zipBundle';
import { MapPin, Download, Share2, Check, FileArchive, Trash2 } from 'lucide-react';

const PRESETS = {
  telAvivPlot: `32.0853, 34.7818\n32.0853, 34.7830\n32.0862, 34.7830\n32.0862, 34.7818`,
  centralPark: `40.7644, -73.9730\n40.7681, -73.9819\n40.8006, -73.9582\n40.7968, -73.9493`,
  farmField: `52.5200, 13.4000\n52.5200, 13.4060\n52.5235, 13.4060\n52.5235, 13.4015\n52.5220, 13.4000`,
};

const dict = {
  en: {
    title: 'Land, Roof & Polygon Area Calculator (GIS / Turf.js)',
    subtitle: 'Compute geodesic polygon area, perimeter, edge lengths, centroid, and safety buffers directly from GPS coordinates or GeoJSON.',
    meta: 'Modular @turf/* Engine · Dunam, m², Acres, Hectares & sq ft · GeoJSON & ZIP Export · 100% Client-Side',
    coordsLabel: 'Polygon Vertices (lat, lng — one per line)',
    bufferLabel: 'Buffer Radius (meters)',
    presetPlot: 'Urban Lot Sample',
    presetPark: 'Central Park Sample',
    presetField: 'Farm Field Sample',
    clearBtn: 'Clear',
    shareBtn: 'Copy Share Link',
    copied: 'Copied',
    downloadZip: 'Download GIS Pack (.zip)',
    downloadGeo: 'Download GeoJSON',
    areaM2: 'Square Meters (m²)',
    areaDunam: 'Dunam (1,000 m²)',
    areaAcres: 'Acres',
    areaHectares: 'Hectares',
    areaSqFt: 'Square Feet (sq ft)',
    perimeterLabel: 'Perimeter',
    centroidLabel: 'Centroid (lat, lng)',
    bufferAreaLabel: 'Buffered Area (km²)',
    edgeLengths: 'Edge Segment Lengths',
    needThree: 'Enter at least 3 valid latitude, longitude pairs to calculate area.',
    previewHeading: 'Geodesic Polygon Preview',
  },
  he: {
    title: 'מחשבון שטח מגרש, גג ושדה לפי נקודות GPS (GIS)',
    subtitle: 'חישוב שטח מדויק במ״ר, דונם, אקר והקטר, היקף, אורכי צלעות, מרכז כובד ורדיוס ביטחון (Buffer) ישירות בדפדפן.',
    meta: 'מנוע @turf/* מודולרי · המרת דונם/מ״ר/אקר · ייצוא GeoJSON ו־ZIP · ללא העלאה לשרת',
    coordsLabel: 'קואורדינטות קודקודי הפוליגון (קו רוחב, קו אורך — שורה לכל נקודה)',
    bufferLabel: 'מעטפת רדיוס / Buffer (מטרים)',
    presetPlot: 'דוגמת מגרש עירוני',
    presetPark: 'דוגמת סנטרל פארק',
    presetField: 'דוגמת שדה חקלאי',
    clearBtn: 'נקה',
    shareBtn: 'העתק קישור שיתוף',
    copied: 'הועתק',
    downloadZip: 'הורד חבילת GIS (.zip)',
    downloadGeo: 'הורד GeoJSON',
    areaM2: 'שטח במ״ר (m²)',
    areaDunam: 'דונם (1,000 מ״ר)',
    areaAcres: 'אקר (Acres)',
    areaHectares: 'הקטר (Hectares)',
    areaSqFt: 'רגל רבוע (sq ft)',
    perimeterLabel: 'היקף כולל',
    centroidLabel: 'מרכז גאוגרפי',
    bufferAreaLabel: 'שטח כולל עם מעטפת (קמ״ר)',
    edgeLengths: 'אורך כל צלע (מטרים)',
    needThree: 'יש להזין לפחות 3 זוגות קואורדינטות תקינים (קו רוחב, קו אורך).',
    previewHeading: 'תצוגת הפוליגון',
  },
  es: {
    title: 'Calculadora de Área de Terrenos, Techos y Polígonos (GIS)',
    subtitle: 'Calcula el área geodésica, perímetro, lados, centroide y área de influencia (buffer) desde coordenadas GPS.',
    meta: 'Motor modular @turf/* · m², hectáreas, acres y pies² · Exportación GeoJSON y ZIP',
    coordsLabel: 'Vértices del polígono (lat, lng — uno por línea)',
    bufferLabel: 'Radio de Buffer (metros)',
    presetPlot: 'Parcela urbana',
    presetPark: 'Central Park',
    presetField: 'Campo agrícola',
    clearBtn: 'Limpiar',
    shareBtn: 'Copiar enlace',
    copied: 'Copiado',
    downloadZip: 'Descargar paquete GIS (.zip)',
    downloadGeo: 'Descargar GeoJSON',
    areaM2: 'Metros cuadrados (m²)',
    areaDunam: 'Dunam (1.000 m²)',
    areaAcres: 'Acres',
    areaHectares: 'Hectáreas',
    areaSqFt: 'Pies cuadrados (sq ft)',
    perimeterLabel: 'Perímetro',
    centroidLabel: 'Centroide',
    bufferAreaLabel: 'Área con buffer (km²)',
    edgeLengths: 'Longitud de lados',
    needThree: 'Ingresa al menos 3 coordenadas lat, lng válidas.',
    previewHeading: 'Vista previa del polígono',
  },
  fr: {
    title: 'Calculateur de Surface de Terrain, Toiture & Polygone (SIG)',
    subtitle: 'Calculez la surface géodésique, le périmètre, les côtés, le centroïde et une zone tampon depuis des coordonnées GPS.',
    meta: 'Moteur modulaire @turf/* · m², hectares, acres, sq ft · Export GeoJSON & ZIP',
    coordsLabel: 'Sommets du polygone (lat, lng — un par ligne)',
    bufferLabel: 'Rayon de buffer (mètres)',
    presetPlot: 'Parcelle urbaine',
    presetPark: 'Central Park',
    presetField: 'Champ agricole',
    clearBtn: 'Effacer',
    shareBtn: 'Copier le lien',
    copied: 'Copié',
    downloadZip: 'Télécharger le pack SIG (.zip)',
    downloadGeo: 'Télécharger GeoJSON',
    areaM2: 'Mètres carrés (m²)',
    areaDunam: 'Dunam (1 000 m²)',
    areaAcres: 'Acres',
    areaHectares: 'Hectares',
    areaSqFt: 'Pieds carrés (sq ft)',
    perimeterLabel: 'Périmètre',
    centroidLabel: 'Centroïde',
    bufferAreaLabel: 'Surface tampon (km²)',
    edgeLengths: 'Longueur des côtés',
    needThree: 'Saisissez au moins 3 paires lat, lng valides.',
    previewHeading: 'Aperçu du polygone',
  },
  ar: {
    title: 'حاسبة مساحة الأراضي والأسطح والمضلعات (GIS / Turf.js)',
    subtitle: 'احسب المساحة الجيوديسية والمحيط وأطوال الأضلاع والمركز الهندسي ونطاق الأمان من إحداثيات GPS مباشرة.',
    meta: 'محرك @turf/* · متر مربع، دونم، فدان وهكتار · تصدير GeoJSON وZIP محلياً',
    coordsLabel: 'رؤوس المضلع (خط العرض، خط الطول — نقطة في كل سطر)',
    bufferLabel: 'نصف قطر النطاق (متر)',
    presetPlot: 'قطعة أرض حضرية',
    presetPark: 'سنترال بارك',
    presetField: 'حقل زراعي',
    clearBtn: 'مسح',
    shareBtn: 'نسخ الرابط',
    copied: 'تم النسخ',
    downloadZip: 'تنزيل حزمة GIS (.zip)',
    downloadGeo: 'تنزيل GeoJSON',
    areaM2: 'متر مربع (m²)',
    areaDunam: 'دونم (1,000 م²)',
    areaAcres: 'أيكر (Acres)',
    areaHectares: 'هكتار (Hectares)',
    areaSqFt: 'قدم مربع (sq ft)',
    perimeterLabel: 'المحيط',
    centroidLabel: 'المركز الهندسي',
    bufferAreaLabel: 'المساحة مع النطاق (كم²)',
    edgeLengths: 'أطوال الأضلاع (متر)',
    needThree: 'أدخل 3 إحداثيات صالحة على الأقل لحساب المساحة.',
    previewHeading: 'معاينة المضلع',
  },
  ru: {
    title: 'Калькулятор площади участка, крыши и полигона (ГИС / Turf.js)',
    subtitle: 'Расчет геодезической площади, периметра, длин сторон, центроида и буферной зоны по GPS-координатам.',
    meta: 'Модульный @turf/* · м², гектары, акры, дунамы · Экспорт GeoJSON и ZIP в браузере',
    coordsLabel: 'Вершины полигона (широта, долгота — по одной на строку)',
    bufferLabel: 'Радиус буфера (метры)',
    presetPlot: 'Городской участок',
    presetPark: 'Центральный парк',
    presetField: 'Поле',
    clearBtn: 'Очистить',
    shareBtn: 'Копировать ссылку',
    copied: 'Скопировано',
    downloadZip: 'Скачать пакет ГИС (.zip)',
    downloadGeo: 'Скачать GeoJSON',
    areaM2: 'Квадратные метры (m²)',
    areaDunam: 'Дунамы (1 000 м²)',
    areaAcres: 'Акры (Acres)',
    areaHectares: 'Гектары (Hectares)',
    areaSqFt: 'Кв. футы (sq ft)',
    perimeterLabel: 'Периметр',
    centroidLabel: 'Центроид',
    bufferAreaLabel: 'Площадь с буфером (км²)',
    edgeLengths: 'Длины сторон (м)',
    needThree: 'Введите минимум 3 корректные пары координат lat, lng.',
    previewHeading: 'Схема полигона',
  },
};

export default function GeoAreaDistance() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;
  const [searchParams] = useSearchParams();

  const initial = useMemo(() => {
    return decodeCompressedState<{ coordsText?: string; bufferM?: number }>(searchParams.get('z'));
  }, [searchParams]);

  const [coordsText, setCoordsText] = useState(initial?.coordsText || PRESETS.telAvivPlot);
  const [bufferM, setBufferM] = useState(
    typeof initial?.bufferM === 'number' ? initial.bufferM : 25
  );
  const [copied, setCopied] = useState(false);

  const coords = useMemo(() => parseCoordLines(coordsText), [coordsText]);
  const analysis = useMemo(() => analyzePolygonCoords(coords, bufferM), [coords, bufferM]);

  const handleShare = () => {
    const url = buildCompressedShareUrl(window.location.href, { coordsText, bufferM });
    navigator.clipboard.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadGeoJson = () => {
    if (!analysis.geojson) return;
    const blob = new Blob([analysis.geojson], { type: 'application/geo+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'polygon-globalcalcpro.geojson';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadZip = async () => {
    if (!analysis.valid) return;
    const csvRows = [
      'edge,length_meters',
      ...analysis.edgeLengthsMeters.map((len, idx) => `${idx + 1},${len}`),
    ].join('\n');
    await downloadZipBundle('gis-area-report-globalcalcpro.zip', [
      { filename: 'polygon.geojson', content: analysis.geojson },
      ...(analysis.bufferedGeojson
        ? [{ filename: 'buffer.geojson', content: analysis.bufferedGeojson }]
        : []),
      { filename: 'edges.csv', content: csvRows },
      {
        filename: 'summary.json',
        content: JSON.stringify(
          {
            areaM2: analysis.areaM2,
            areaDunam: analysis.areaDunam,
            areaHectares: analysis.areaHectares,
            areaAcres: analysis.areaAcres,
            areaSqFt: analysis.areaSqFt,
            perimeterMeters: analysis.perimeterMeters,
            centroid: analysis.centroid,
            bufferMeters: bufferM,
            bufferAreaKm2: analysis.bufferAreaKm2,
          },
          null,
          2
        ),
      },
    ]);
  };

  const svgPathPoints = analysis.normalizedPoints.map((pt) => `${pt.x},${pt.y}`).join(' ');

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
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
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCoordsText(PRESETS.telAvivPlot)}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              {c.presetPlot}
            </button>
            <button
              type="button"
              onClick={() => setCoordsText(PRESETS.centralPark)}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              {c.presetPark}
            </button>
            <button
              type="button"
              onClick={() => setCoordsText(PRESETS.farmField)}
              className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              {c.presetField}
            </button>
            <button
              type="button"
              onClick={() => setCoordsText('')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface-variant hover:text-on-surface cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{c.clearBtn}</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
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
              onClick={handleDownloadGeoJson}
              disabled={!analysis.valid}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low disabled:opacity-40 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{c.downloadGeo}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={!analysis.valid}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              <FileArchive className="w-3.5 h-3.5" />
              <span>{c.downloadZip}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <div className="lg:col-span-3 space-y-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-on-surface-variant">{c.coordsLabel}</span>
              <textarea
                dir="ltr"
                rows={7}
                value={coordsText}
                onChange={(e) => setCoordsText(e.target.value)}
                className="w-full p-3 rounded-xl border border-border-subtle bg-surface-container-low font-mono text-sm text-on-surface focus:outline-none focus:border-emerald-600"
              />
            </label>
            <label className="block max-w-xs space-y-1">
              <span className="text-xs font-bold text-on-surface-variant">{c.bufferLabel}</span>
              <input
                type="number"
                min={0}
                max={10000}
                value={bufferM}
                onChange={(e) => setBufferM(Math.max(0, Math.min(10000, Number(e.target.value) || 0)))}
                className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low font-mono text-sm text-on-surface"
              />
            </label>
          </div>

          <div className="lg:col-span-2 space-y-2">
            <div className="text-xs font-bold text-on-surface-variant">{c.previewHeading}</div>
            <div className="aspect-square rounded-2xl border border-border-subtle bg-stone-50 dark:bg-slate-900 flex items-center justify-center p-3">
              {analysis.valid ? (
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <polygon
                    points={svgPathPoints}
                    fill="rgba(5, 150, 105, 0.2)"
                    stroke="#047857"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  {analysis.normalizedPoints.map((pt, i) => (
                    <g key={i}>
                      <circle cx={pt.x} cy={pt.y} r="2.2" fill="#064e3b" />
                      <text
                        x={Math.min(93, pt.x + 2.5)}
                        y={Math.max(8, pt.y - 2)}
                        fontSize="4.5"
                        fill="#334155"
                        fontFamily="monospace"
                      >
                        P{i + 1}
                      </text>
                    </g>
                  ))}
                </svg>
              ) : (
                <p className="text-xs text-center text-on-surface-variant px-4">{c.needThree}</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {analysis.valid && (
        <section className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: c.areaM2, value: analysis.areaM2.toLocaleString() },
              { label: c.areaDunam, value: analysis.areaDunam.toLocaleString() },
              { label: c.areaHectares, value: analysis.areaHectares.toLocaleString() },
              { label: c.areaAcres, value: analysis.areaAcres.toLocaleString() },
              { label: c.areaSqFt, value: analysis.areaSqFt.toLocaleString() },
              { label: c.perimeterLabel, value: `${analysis.perimeterMeters.toLocaleString()} m` },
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

          <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h2 className="text-sm font-bold text-on-surface">{c.edgeLengths}</h2>
              <div className="divide-y divide-border-subtle/70 text-xs font-mono">
                {analysis.edgeLengthsMeters.map((len, idx) => (
                  <div key={idx} className="flex justify-between py-2">
                    <span className="text-on-surface-variant">
                      P{idx + 1} → P{((idx + 1) % coords.length) + 1}
                    </span>
                    <span className="font-bold text-on-surface tabular-nums">{len.toLocaleString()} m</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <div className="text-xs text-on-surface-variant">{c.centroidLabel}</div>
                <div className="font-mono font-bold text-on-surface mt-0.5" dir="ltr">
                  {analysis.centroid?.lat}, {analysis.centroid?.lng}
                </div>
              </div>
              {analysis.bufferAreaKm2 !== null && (
                <div>
                  <div className="text-xs text-on-surface-variant">{c.bufferAreaLabel}</div>
                  <div className="font-mono font-bold text-emerald-700 mt-0.5">
                    {analysis.bufferAreaKm2.toLocaleString()} km² (+{bufferM}m)
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
