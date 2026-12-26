import { useState } from 'react';
import Colorizr, { apcaContrast, compare, isValidColor, readableColor, scale } from 'colorizr';
import { Palette, CheckCircle2, XCircle, Copy, Check } from 'lucide-react';
import { useI18n } from '../../contexts/i18n';
import { localizePath } from '../../lib/seo/routesMetadata';
import SEO from '../../components/SEO';
import Breadcrumbs from '../../components/Breadcrumbs';
import ShareActions from '../../components/ShareActions';
import RelatedCalculators from '../../components/RelatedCalculators';

const dict = {
  en: {
    cat: 'Tech',
    title: 'Color Contrast Checker (WCAG 2.x / APCA) & OKLCH Converter',
    subtitle: 'Convert HEX, RGB, HSL, OKLAB, and OKLCH, check WCAG AA/AAA & APCA readability, and generate 50–950 tonal scales.',
    desc: 'Free browser-based color converter and accessibility contrast checker with WCAG 2.1 AA/AAA, APCA (WCAG 3.0) Lc score, auto readable text color, and OKLCH tonal scales.',
    fgLabel: 'Foreground / Text Color',
    bgLabel: 'Background Color',
    previewText: 'The quick brown fox jumps over the lazy dog — 123456',
    wcagRatio: 'WCAG 2.x Contrast Ratio',
    apcaScore: 'APCA (WCAG 3.0) Lc Score',
    autoReadable: 'Best Readable Text on BG',
    formats: 'Converted Color Formats (Click to Copy)',
    scaleTitle: 'Perceptual 50–950 Tonal Scale (OKLCH)',
    normalAA: 'Normal Text AA (4.5:1)',
    normalAAA: 'Normal Text AAA (7:1)',
    largeAA: 'Large Text AA (3:1)',
    largeAAA: 'Large Text AAA (4.5:1)',
    pass: 'PASS',
    fail: 'FAIL',
    copied: 'Copied',
  },
  he: {
    cat: 'טכנולוגיה ומחשבים',
    title: 'מחשבון ניגודיות צבעים (WCAG 2.x / APCA) וממיר HEX ל-OKLCH',
    subtitle: 'המרה בין HEX, RGB, HSL, OKLAB ו-OKLCH, בדיקת נגישות AA/AAA ויצירת פלטת גוונים 50–950.',
    desc: 'כלי צבעים ונגישות למעצבים ומפתחים: בדיקת ניגודיות WCAG 2.x ו-APCA (WCAG 3.0), המרה מדויקת ל-OKLCH והפקת סקאלת צבעים 50–950.',
    fgLabel: 'צבע טקסט (קדמה)',
    bgLabel: 'צבע רקע',
    previewText: 'תצוגה מקדימה של טקסט קריא על הרקע שנבחר — 123456',
    wcagRatio: 'יחס ניגודיות WCAG 2.x',
    apcaScore: 'ציון APCA (WCAG 3.0)',
    autoReadable: 'צבע טקסט מומלץ אוטומטית',
    formats: 'פורמטי צבע מומרים (לחץ להעתקה)',
    scaleTitle: 'סקאלת גוונים תפיסתית 50–950 (OKLCH)',
    normalAA: 'טקסט רגיל AA (4.5:1)',
    normalAAA: 'טקסט רגיל AAA (7:1)',
    largeAA: 'טקסט גדול AA (3:1)',
    largeAAA: 'טקסט גדול AAA (4.5:1)',
    pass: 'עובר',
    fail: 'נכשל',
    copied: 'הועתק',
  },
  es: {
    cat: 'Tecnología',
    title: 'Verificador de Contraste (WCAG / APCA) y Conversor OKLCH',
    subtitle: 'Convierte HEX, RGB, HSL, OKLAB y OKLCH, valida WCAG AA/AAA y crea escalas 50–950.',
    desc: 'Herramienta gratuita de color y accesibilidad con contraste WCAG 2.x, APCA (WCAG 3.0), conversión OKLCH y escalas tonales.',
    fgLabel: 'Color de texto',
    bgLabel: 'Color de fondo',
    previewText: 'Vista previa de contraste y legibilidad — 123456',
    wcagRatio: 'Contraste WCAG 2.x',
    apcaScore: 'Puntuación APCA Lc',
    autoReadable: 'Texto más legible',
    formats: 'Formatos convertidos (clic para copiar)',
    scaleTitle: 'Escala tonal perceptual 50–950 (OKLCH)',
    normalAA: 'Texto normal AA (4.5:1)',
    normalAAA: 'Texto normal AAA (7:1)',
    largeAA: 'Texto grande AA (3:1)',
    largeAAA: 'Texto grande AAA (4.5:1)',
    pass: 'PASA',
    fail: 'FALLA',
    copied: 'Copiado',
  },
  fr: {
    cat: 'Technologie',
    title: 'Vérificateur de Contraste (WCAG / APCA) & Convertisseur OKLCH',
    subtitle: 'Convertissez HEX, RGB, HSL, OKLAB et OKLCH et testez la lisibilité WCAG AA/AAA & APCA.',
    desc: 'Outil gratuit de conversion couleur et de vérification de contraste WCAG 2.x, APCA (WCAG 3.0) et palette 50–950.',
    fgLabel: 'Couleur du texte',
    bgLabel: 'Couleur de fond',
    previewText: 'Aperçu de lisibilité et de contraste — 123456',
    wcagRatio: 'Contraste WCAG 2.x',
    apcaScore: 'Score APCA Lc',
    autoReadable: 'Texte optimal',
    formats: 'Formats convertis (cliquer pour copier)',
    scaleTitle: 'Échelle tonale 50–950 (OKLCH)',
    normalAA: 'Texte normal AA (4.5:1)',
    normalAAA: 'Texte normal AAA (7:1)',
    largeAA: 'Grand texte AA (3:1)',
    largeAAA: 'Grand texte AAA (4.5:1)',
    pass: 'OK',
    fail: 'ÉCHEC',
    copied: 'Copié',
  },
  ar: {
    cat: 'التكنولوجيا والتقنية',
    title: 'فاحص تباين الألوان (WCAG / APCA) ومحول OKLCH',
    subtitle: 'حوّل بين HEX وRGB وHSL وOKLAB وOKLCH وتحقق من إمكانية الوصول AA/AAA وأنشئ تدرجات 50–950.',
    desc: 'أداة مجانية لتحويل الألوان وفحص التباين وفق WCAG 2.x وAPCA مع اختيار لون نص مقروء وتوليد لوحة ألوان OKLCH.',
    fgLabel: 'لون النص',
    bgLabel: 'لون الخلفية',
    previewText: 'معاينة وضوح النص والتباين اللوني — 123456',
    wcagRatio: 'نسبة التباين WCAG 2.x',
    apcaScore: 'درجة APCA Lc',
    autoReadable: 'أفضل لون نص للخلفية',
    formats: 'الصيغ المحولة (انقر للنسخ)',
    scaleTitle: 'تدرج لوني 50–950 (OKLCH)',
    normalAA: 'نص عادي AA (4.5:1)',
    normalAAA: 'نص عادي AAA (7:1)',
    largeAA: 'نص كبير AA (3:1)',
    largeAAA: 'نص كبير AAA (4.5:1)',
    pass: 'ناجح',
    fail: 'راسب',
    copied: 'تم النسخ',
  },
  ru: {
    cat: 'Технологии',
    title: 'Проверка контраста (WCAG / APCA) и конвертер OKLCH',
    subtitle: 'Конвертируйте HEX, RGB, HSL, OKLAB и OKLCH, проверяйте WCAG AA/AAA и создавайте шкалы 50–950.',
    desc: 'Бесплатный конвертер цветов и анализатор доступности с WCAG 2.x, APCA (WCAG 3.0) и генерацией тональной шкалы OKLCH.',
    fgLabel: 'Цвет текста',
    bgLabel: 'Цвет фона',
    previewText: 'Проверка читаемости текста и контраста — 123456',
    wcagRatio: 'Контраст WCAG 2.x',
    apcaScore: 'Оценка APCA Lc',
    autoReadable: 'Лучший цвет текста',
    formats: 'Форматы цвета (клик для копирования)',
    scaleTitle: 'Тональная шкала 50–950 (OKLCH)',
    normalAA: 'Обычный текст AA (4.5:1)',
    normalAAA: 'Обычный текст AAA (7:1)',
    largeAA: 'Крупный текст AA (3:1)',
    largeAAA: 'Крупный текст AAA (4.5:1)',
    pass: 'OK',
    fail: 'НЕТ',
    copied: 'Скопировано',
  },
};

export default function ColorContrast() {
  const { lang } = useI18n();
  const t = dict[lang as keyof typeof dict] || dict.en;

  const [fg, setFg] = useState<string>('#ffffff');
  const [bg, setBg] = useState<string>('#1d4ed8');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const validFg = isValidColor(fg) ? fg : '#000000';
  const validBg = isValidColor(bg) ? bg : '#ffffff';

  const analysis = compare(validBg, validFg);
  const apca = apcaContrast(validBg, validFg);
  const bestText = readableColor(validBg, { method: 'apca' });
  const bgObj = new Colorizr(validBg);
  const tonalScale = scale(validBg, { format: 'hex' });

  const formatRows = [
    { key: 'HEX', value: bgObj.format('hex') },
    { key: 'RGB', value: bgObj.format('rgb') },
    { key: 'HSL', value: bgObj.format('hsl') },
    { key: 'OKLAB', value: bgObj.format('oklab', 4) },
    { key: 'OKLCH', value: bgObj.format('oklch', 4) },
  ];

  const handleCopy = (key: string, val: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1400);
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      <SEO
        title={t.title}
        description={t.desc}
        canonicalUrl={localizePath('/calculators/color-contrast', lang)}
        applicationCategory="DeveloperApplication"
      />
      <Breadcrumbs
        items={[
          { label: t.cat, path: localizePath('/category/tech', lang) },
          { label: t.title },
        ]}
      />

      <div className="bg-surface-container-lowest border border-border-subtle rounded-3xl p-6 sm:p-8 shadow-sm flex items-center gap-4">
        <div className="w-14 h-14 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
          <Palette className="w-7 h-7" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-on-surface">{t.title}</h1>
          <p className="text-on-surface-variant mt-1 text-sm sm:text-base">{t.subtitle}</p>
        </div>
      </div>

      {/* Live Preview + Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-surface-container-lowest border border-border-subtle rounded-3xl p-6 space-y-4 shadow-sm">
          <div>
            <label htmlFor="color-fg-input" className="block text-xs font-semibold text-on-surface-variant mb-1.5">{t.fgLabel}</label>
            <div className="flex items-center gap-2.5">
              <input type="color" value={bgObj && isValidColor(fg, 'hex') ? fg : '#ffffff'} onChange={(e) => setFg(e.target.value)} className="w-12 h-11 rounded-xl border border-border-subtle cursor-pointer bg-transparent" />
              <input id="color-fg-input" type="text" dir="ltr" value={fg} onChange={(e) => setFg(e.target.value)} className="flex-1 bg-surface-container-low border border-border-subtle rounded-xl px-3.5 py-2.5 font-mono text-sm font-bold text-on-surface" />
            </div>
          </div>

          <div>
            <label htmlFor="color-bg-input" className="block text-xs font-semibold text-on-surface-variant mb-1.5">{t.bgLabel}</label>
            <div className="flex items-center gap-2.5">
              <input type="color" value={isValidColor(bg, 'hex') ? bg : '#1d4ed8'} onChange={(e) => setBg(e.target.value)} className="w-12 h-11 rounded-xl border border-border-subtle cursor-pointer bg-transparent" />
              <input id="color-bg-input" type="text" dir="ltr" value={bg} onChange={(e) => setBg(e.target.value)} className="flex-1 bg-surface-container-low border border-border-subtle rounded-xl px-3.5 py-2.5 font-mono text-sm font-bold text-on-surface" />
            </div>
          </div>

          <div className="pt-2 space-y-2">
            <div className="text-xs font-semibold text-on-surface-variant">{t.formats}</div>
            {formatRows.map((row) => (
              <button
                key={row.key}
                type="button"
                onClick={() => handleCopy(row.key, row.value)}
                className="w-full flex items-center justify-between gap-2 bg-surface-container-low hover:bg-surface-container-high border border-border-subtle rounded-xl px-3 py-2 text-xs font-mono transition-colors cursor-pointer"
              >
                <span className="font-bold text-indigo-600 dark:text-indigo-400">{row.key}</span>
                <span className="text-on-surface truncate" dir="ltr">{row.value}</span>
                {copiedKey === row.key ? <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> : <Copy className="w-3.5 h-3.5 text-on-surface-variant shrink-0" />}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div
            className="rounded-3xl p-8 border border-border-subtle shadow-sm min-h-[140px] flex flex-col justify-center"
            style={{ backgroundColor: validBg, color: validFg }}
          >
            <div className="text-2xl sm:text-3xl font-bold">{t.previewText}</div>
            <div className="text-sm opacity-90 mt-2">{t.previewText}</div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
              <div className="text-xs text-on-surface-variant">{t.wcagRatio}</div>
              <div className="text-3xl font-bold font-mono text-on-surface mt-1">{analysis.contrast.toFixed(2)}:1</div>
            </div>
            <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
              <div className="text-xs text-on-surface-variant">{t.apcaScore}</div>
              <div className="text-3xl font-bold font-mono text-on-surface mt-1">Lc {apca.toFixed(1)}</div>
            </div>
            <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
              <div className="text-xs text-on-surface-variant">{t.autoReadable}</div>
              <div className="flex items-center gap-2 mt-2">
                <span className="w-6 h-6 rounded-lg border border-border-subtle" style={{ backgroundColor: bestText }} />
                <span className="font-mono font-bold text-sm text-on-surface" dir="ltr">{bestText}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { label: t.normalAA, ok: analysis.normalAA },
              { label: t.normalAAA, ok: analysis.normalAAA },
              { label: t.largeAA, ok: analysis.largeAA },
              { label: t.largeAAA, ok: analysis.largeAAA },
            ].map((b) => (
              <div
                key={b.label}
                className={`rounded-2xl p-3 border text-xs font-semibold flex flex-col gap-1 ${b.ok ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300' : 'bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'}`}
              >
                <span className="flex items-center gap-1">
                  {b.ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                  {b.ok ? t.pass : t.fail}
                </span>
                <span className="text-[11px] opacity-90">{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 50-950 Tonal Scale */}
      <div className="bg-surface-container-lowest border border-border-subtle rounded-3xl p-6 space-y-4 shadow-sm">
        <h2 className="text-lg font-bold text-on-surface">{t.scaleTitle}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11 gap-2">
          {Object.entries(tonalScale).map(([step, hex]) => {
            const txt = readableColor(hex, { method: 'apca' });
            return (
              <button
                key={step}
                type="button"
                onClick={() => handleCopy(`scale-${step}`, hex)}
                className="rounded-2xl p-3 h-20 flex flex-col justify-between text-left border border-border-subtle/50 transition-transform hover:scale-105 cursor-pointer"
                style={{ backgroundColor: hex, color: txt }}
                title={`${step}: ${hex}`}
              >
                <span className="text-[11px] font-bold">{step}</span>
                <span className="text-[10px] font-mono" dir="ltr">
                  {copiedKey === `scale-${step}` ? t.copied : hex}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <ShareActions calculatorTitle={t.title} calculatorPath="/calculators/color-contrast" />
      <RelatedCalculators currentId="/calculators/color-contrast" />
    </div>
  );
}
