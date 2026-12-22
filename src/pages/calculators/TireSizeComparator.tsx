import React, { useMemo } from 'react';
import { useI18n } from '../../contexts/i18n';
import { useUrlState } from '../../hooks/useUrlState';
import { trackCalculation } from '../../lib/analytics';
import { Disc, ArrowLeftRight, AlertTriangle, CheckCircle2 } from 'lucide-react';

const COPY = {
  en: {
    title: 'Tire Size Comparator & Speedometer Error Calculator',
    subtitle: 'Compare wheel diameter, sidewall height, ground clearance, and actual speedometer error (±3% fitment check).',
    tireA: 'Original Tire (Stock)',
    tireB: 'New Tire (Target)',
    width: 'Width (mm)',
    aspect: 'Aspect Ratio (%)',
    rim: 'Rim Diameter (in)',
    metricLabel: 'Metric Comparison',
    diameter: 'Overall Diameter',
    sidewall: 'Sidewall Height',
    circumference: 'Circumference',
    clearance: 'Ground Clearance Delta',
    revsKm: 'Revs per km',
    speedErr: 'Speedometer Difference',
    whenGaugeReads: 'When speedometer reads 100 km/h (or 60 mph)',
    actualSpeed: 'Actual Vehicle Speed',
    safeFit: 'Within recommended ±3% outer diameter tolerance',
    warnFit: 'Exceeds ±3% diameter difference — check fender/brake clearance',
    presetsTitle: 'Quick Popular Matchups',
  },
  he: {
    title: 'מחשבון השוואת מידות צמיגים וסטיית ספידומטר',
    subtitle: 'השווה קוטר חיצוני, גובה דופן, מרווח גחון וסטיית מד מהירות בין מידת צמיג מקורית למידה חדשה.',
    tireA: 'צמיג מקורי (Stock)',
    tireB: 'צמיג חלופי / חדש',
    width: 'רוחב סוליה (מ״מ)',
    aspect: 'חתך דופן (%)',
    rim: 'קוטר ג׳אנט (אינץ׳)',
    metricLabel: 'טבלת השוואת מידות',
    diameter: 'קוטר גלגל כולל',
    sidewall: 'גובה דופן',
    circumference: 'היקף גלגל',
    clearance: 'שינוי במרווח גחון',
    revsKm: 'סיבובים לק״מ',
    speedErr: 'סטיית מד מהירות',
    whenGaugeReads: 'כאשר הספידומטר מראה 100 קמ״ש (או 60 מייל/ש׳)',
    actualSpeed: 'מהירות נסיעה אמיתית',
    safeFit: 'בטווח הסטייה המומלץ (±3%) — התאמה תקינה',
    warnFit: 'חורג מסטיית ±3% — מומלץ לבדוק מרווח כנף ובלמים',
    presetsTitle: 'השוואות פופולריות לטעינה מהירה',
  },
  es: {
    title: 'Comparador de Neumáticos y Error de Velocímetro',
    subtitle: 'Compara diámetro total, altura de perfil, altura al suelo y error real de velocímetro (margen ±3%).',
    tireA: 'Neumático Original',
    tireB: 'Neumático Nuevo',
    width: 'Ancho (mm)',
    aspect: 'Perfil (%)',
    rim: 'Llanta (pulg.)',
    metricLabel: 'Comparativa Técnica',
    diameter: 'Diámetro Total',
    sidewall: 'Altura de Perfil',
    circumference: 'Circunferencia',
    clearance: 'Cambio Altura Libre',
    revsKm: 'Vueltas por km',
    speedErr: 'Error Velocímetro',
    whenGaugeReads: 'Cuando el marcador indica 100 km/h (o 60 mph)',
    actualSpeed: 'Velocidad Real',
    safeFit: 'Dentro de la tolerancia legal recomendada (±3%)',
    warnFit: 'Supera el ±3% recomendado — revisa paso de rueda',
    presetsTitle: 'Comparativas Populares',
  },
  fr: {
    title: 'Comparateur de Pneus & Écart Compteur Vitesse',
    subtitle: 'Comparez diamètre total, hauteur de flanc, garde au sol et écart réel de vitesse (tolérance ±3%).',
    tireA: 'Pneu d’Origine',
    tireB: 'Nouveau Pneu',
    width: 'Largeur (mm)',
    aspect: 'Hauteur (%)',
    rim: 'Jante (pouces)',
    metricLabel: 'Tableau Comparatif',
    diameter: 'Diamètre Total',
    sidewall: 'Hauteur de Flanc',
    circumference: 'Circonférence',
    clearance: 'Variation Garde au Sol',
    revsKm: 'Tours par km',
    speedErr: 'Écart Compteur',
    whenGaugeReads: 'Lorsque le compteur affiche 100 km/h',
    actualSpeed: 'Vitesse Réelle',
    safeFit: 'Dans la tolérance recommandée de ±3%',
    warnFit: 'Dépasse la tolérance ±3% — vérifiez l’espace de roue',
    presetsTitle: 'Comparaisons Populaires',
  },
  ar: {
    title: 'مقارن مقاسات الإطارات ونسبة خطأ عداد السرعة',
    subtitle: 'قارن القطر الخارجي وارتفاع الجدار الجانبي والخلوص الأرضي وفرق قراءة العداد ضمن حد ±3%.',
    tireA: 'الإطار الأصلي',
    tireB: 'الإطار الجديد',
    width: 'العرض (مم)',
    aspect: 'نسبة الارتفاع (%)',
    rim: 'مقاس الجنط (بوصة)',
    metricLabel: 'المقارنة الهندسية',
    diameter: 'القطر الكلي',
    sidewall: 'ارتفاع الجدار',
    circumference: 'المحيط',
    clearance: 'تغير الخلوص الأرضي',
    revsKm: 'دورات لكل كم',
    speedErr: 'فرق عداد السرعة',
    whenGaugeReads: 'عند قراءة العداد 100 كم/ساعة',
    actualSpeed: 'السرعة الفعلية',
    safeFit: 'ضمن حد التسامح الموصى به (±3%)',
    warnFit: 'يتجاوز ±3% — تحقق من مسافة الرفرف والفرامل',
    presetsTitle: 'مقارنات شائعة سريعة',
  },
  ru: {
    title: 'Шинный калькулятор и погрешность спидометра',
    subtitle: 'Сравнение внешнего диаметра, высоты профиля, клиренса и точности спидометра (допуск ±3%).',
    tireA: 'Штатная шина',
    tireB: 'Новая шина',
    width: 'Ширина (мм)',
    aspect: 'Профиль (%)',
    rim: 'Диск (дюймы)',
    metricLabel: 'Сравнение параметров',
    diameter: 'Внешний диаметр',
    sidewall: 'Высота профиля',
    circumference: 'Длина окружности',
    clearance: 'Изменение клиренса',
    revsKm: 'Оборотов на 1 км',
    speedErr: 'Ошибка спидометра',
    whenGaugeReads: 'Когда на спидометре 100 км/ч',
    actualSpeed: 'Реальная скорость',
    safeFit: 'В пределах безопасного допуска (±3%)',
    warnFit: 'Превышает допуск ±3% — проверьте зазор в арках',
    presetsTitle: 'Популярные замены шин',
  },
};

function calcTireMetrics(widthMm: number, aspectPct: number, rimIn: number) {
  const safeW = Number.isFinite(widthMm) ? Math.max(0, widthMm) : 0;
  const safeA = Number.isFinite(aspectPct) ? Math.max(0, aspectPct) : 0;
  const safeR = Number.isFinite(rimIn) ? Math.max(0, rimIn) : 0;
  const sidewallMm = (safeW * safeA) / 100;
  const rimMm = safeR * 25.4;
  const diameterMm = rimMm + 2 * sidewallMm;
  const circumferenceMm = Math.PI * diameterMm;
  const revsPerKm = circumferenceMm > 0 ? 1_000_000 / circumferenceMm : 0;
  return { sidewallMm, rimMm, diameterMm, circumferenceMm, revsPerKm };
}

const PRESETS = [
  { label: '205/55R16 vs 225/45R17', a: [205, 55, 16], b: [225, 45, 17] },
  { label: '195/65R15 vs 205/55R16', a: [195, 65, 15], b: [205, 55, 16] },
  { label: '215/55R17 vs 225/50R17', a: [215, 55, 17], b: [225, 50, 17] },
  { label: '225/45R17 vs 225/40R18', a: [225, 45, 17], b: [225, 40, 18] },
  { label: '265/65R17 vs 265/70R17', a: [265, 65, 17], b: [265, 70, 17] },
];

export default function TireSizeComparator() {
  const { lang } = useI18n();
  const c = COPY[lang as keyof typeof COPY] || COPY.en;

  const [w1, setW1] = useUrlState('w1', 205);
  const [a1, setA1] = useUrlState('a1', 55);
  const [r1, setR1] = useUrlState('r1', 16);

  const [w2, setW2] = useUrlState('w2', 225);
  const [a2, setA2] = useUrlState('a2', 45);
  const [r2, setR2] = useUrlState('r2', 17);

  const t1 = useMemo(() => calcTireMetrics(w1, a1, r1), [w1, a1, r1]);
  const t2 = useMemo(() => calcTireMetrics(w2, a2, r2), [w2, a2, r2]);

  const diaDiffPct = ((t2.diameterMm - t1.diameterMm) / t1.diameterMm) * 100;
  const clearanceDeltaMm = (t2.diameterMm - t1.diameterMm) / 2;
  const actualAt100 = 100 * (t2.diameterMm / t1.diameterMm);
  const isSafe = Math.abs(diaDiffPct) <= 3;

  const applyPreset = (p: (typeof PRESETS)[number]) => {
    setW1(p.a[0]);
    setA1(p.a[1]);
    setR1(p.a[2]);
    setW2(p.b[0]);
    setA2(p.b[1]);
    setR2(p.b[2]);
    trackCalculation('tire-size-comparator', { preset: p.label });
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-slate-800 text-white flex items-center justify-center shrink-0">
            <Disc className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
              {c.title}
            </h1>
            <p className="text-sm sm:text-base text-on-surface-variant">{c.subtitle}</p>
          </div>
        </div>
      </header>

      {/* Quick Presets */}
      <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
        <div className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2.5">{c.presetsTitle}</div>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyPreset(p)}
              className="px-3 py-1.5 rounded-lg bg-surface border border-border-subtle hover:border-secondary text-xs font-bold text-on-surface cursor-pointer transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-border-subtle pb-3">
            <h2 className="font-bold text-base text-on-surface">{c.tireA}</h2>
            <span className="font-mono font-extrabold text-sm text-secondary">
              {w1}/{a1}R{r1}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.width}</label>
              <input
                type="number"
                min={125}
                max={355}
                step={5}
                value={w1}
                onChange={(e) => setW1(Number(e.target.value) || 205)}
                className="w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.aspect}</label>
              <input
                type="number"
                min={25}
                max={85}
                step={5}
                value={a1}
                onChange={(e) => setA1(Number(e.target.value) || 55)}
                className="w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.rim}</label>
              <input
                type="number"
                min={13}
                max={24}
                step={1}
                value={r1}
                onChange={(e) => setR1(Number(e.target.value) || 16)}
                className="w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-border-subtle pb-3">
            <h2 className="font-bold text-base text-on-surface">{c.tireB}</h2>
            <span className="font-mono font-extrabold text-sm text-primary">
              {w2}/{a2}R{r2}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.width}</label>
              <input
                type="number"
                min={125}
                max={355}
                step={5}
                value={w2}
                onChange={(e) => setW2(Number(e.target.value) || 225)}
                className="w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.aspect}</label>
              <input
                type="number"
                min={25}
                max={85}
                step={5}
                value={a2}
                onChange={(e) => setA2(Number(e.target.value) || 45)}
                className="w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.rim}</label>
              <input
                type="number"
                min={13}
                max={24}
                step={1}
                value={r2}
                onChange={(e) => setR2(Number(e.target.value) || 17)}
                className="w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Summary Banner */}
      <div
        className={`rounded-2xl p-4 sm:p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          isSafe
            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
            : 'bg-amber-50/80 border-amber-200 text-amber-950'
        }`}
      >
        <div className="flex items-start gap-3">
          {isSafe ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          )}
          <div>
            <div className="font-bold text-sm sm:text-base">{isSafe ? c.safeFit : c.warnFit}</div>
            <div className="text-xs sm:text-sm opacity-85 mt-0.5">
              {c.whenGaugeReads}: <strong>{actualAt100.toFixed(1)} km/h</strong> ({(actualAt100 * 0.6).toFixed(1)} mph)
            </div>
          </div>
        </div>
        <div className="text-end shrink-0">
          <div className="text-xs uppercase font-bold opacity-75">{c.speedErr}</div>
          <div className="text-2xl font-extrabold font-mono">
            {diaDiffPct >= 0 ? '+' : ''}
            {diaDiffPct.toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Visual SVG Side-by-Side Comparison + Metrics Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-surface-container-lowest border border-border-subtle rounded-2xl p-5 sm:p-6">
        <div className="lg:col-span-5 flex items-center justify-around py-4">
          {[
            { label: `${w1}/${a1}R${r1}`, dia: t1.diameterMm, rim: t1.rimMm, color: '#0f766e' },
            { label: `${w2}/${a2}R${r2}`, dia: t2.diameterMm, rim: t2.rimMm, color: '#2563eb' },
          ].map((item, idx) => {
            const maxDia = Math.max(t1.diameterMm, t2.diameterMm, 700);
            const outerR = Math.max(24, (item.dia / maxDia) * 62);
            const innerR = Math.max(12, (item.rim / maxDia) * 62);
            return (
              <div key={idx} className="text-center space-y-2">
                <svg width="140" height="140" viewBox="0 0 140 140" className="mx-auto">
                  <circle cx="70" cy="70" r={outerR} fill="#1c1917" stroke={item.color} strokeWidth="3" />
                  <circle cx="70" cy="70" r={innerR} fill="#e7e5e4" stroke="#57534e" strokeWidth="2" />
                  <circle cx="70" cy="70" r="5" fill="#57534e" />
                </svg>
                <div className="text-xs font-mono font-bold text-on-surface">{item.label}</div>
                <div className="text-xs text-text-muted">{item.dia.toFixed(1)} mm</div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-7 overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-border-subtle text-text-muted text-xs">
                <th className="py-2 text-start font-bold">{c.metricLabel}</th>
                <th className="py-2 text-end font-bold">{w1}/{a1}R{r1}</th>
                <th className="py-2 text-end font-bold">{w2}/{a2}R{r2}</th>
                <th className="py-2 text-end font-bold">Delta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/60 font-mono text-xs sm:text-sm">
              <tr>
                <td className="py-2.5 font-sans font-semibold text-on-surface">{c.diameter}</td>
                <td className="py-2.5 text-end">{t1.diameterMm.toFixed(1)} mm</td>
                <td className="py-2.5 text-end">{t2.diameterMm.toFixed(1)} mm</td>
                <td className="py-2.5 text-end font-bold">
                  {(t2.diameterMm - t1.diameterMm >= 0 ? '+' : '')}
                  {(t2.diameterMm - t1.diameterMm).toFixed(1)} mm
                </td>
              </tr>
              <tr>
                <td className="py-2.5 font-sans font-semibold text-on-surface">{c.sidewall}</td>
                <td className="py-2.5 text-end">{t1.sidewallMm.toFixed(1)} mm</td>
                <td className="py-2.5 text-end">{t2.sidewallMm.toFixed(1)} mm</td>
                <td className="py-2.5 text-end font-bold">
                  {(t2.sidewallMm - t1.sidewallMm >= 0 ? '+' : '')}
                  {(t2.sidewallMm - t1.sidewallMm).toFixed(1)} mm
                </td>
              </tr>
              <tr>
                <td className="py-2.5 font-sans font-semibold text-on-surface">{c.circumference}</td>
                <td className="py-2.5 text-end">{t1.circumferenceMm.toFixed(0)} mm</td>
                <td className="py-2.5 text-end">{t2.circumferenceMm.toFixed(0)} mm</td>
                <td className="py-2.5 text-end font-bold">{diaDiffPct.toFixed(2)}%</td>
              </tr>
              <tr>
                <td className="py-2.5 font-sans font-semibold text-on-surface">{c.clearance}</td>
                <td className="py-2.5 text-end">—</td>
                <td className="py-2.5 text-end">—</td>
                <td className="py-2.5 text-end font-bold text-secondary">
                  <span className="inline-flex items-center gap-1">
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    {clearanceDeltaMm >= 0 ? '+' : ''}
                    {clearanceDeltaMm.toFixed(1)} mm
                  </span>
                </td>
              </tr>
              <tr>
                <td className="py-2.5 font-sans font-semibold text-on-surface">{c.revsKm}</td>
                <td className="py-2.5 text-end">{Math.round(t1.revsPerKm)}</td>
                <td className="py-2.5 text-end">{Math.round(t2.revsPerKm)}</td>
                <td className="py-2.5 text-end">{Math.round(t2.revsPerKm - t1.revsPerKm)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
