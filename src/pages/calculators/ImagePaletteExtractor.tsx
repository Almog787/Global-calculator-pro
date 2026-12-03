import React, { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../contexts/i18n';
import { useUrlState } from '../../hooks/useUrlState';
import { extractDominantPaletteKMeans, PaletteColor } from '../../lib/algorithms/mediaAudio';
import { trackCalculation } from '../../lib/analytics';
import { Palette, Upload, Copy, Check } from 'lucide-react';

const dict = {
  en: {
    title: 'Color Palette Extractor from Image (K-Means++)',
    subtitle: 'Cluster Millions of Pixels into 5–8 Dominant Brand Colors with HEX, RGB, HSL & WCAG Contrast Ratios',
    meta: 'HTML5 Canvas Pixel Sampling · K-Means++ Clustering · Zero Server Image Upload',
    uploadBtn: 'Upload Image (PNG / JPG / WebP)',
    demoBtn: 'Generate Demo Artwork',
    colorsCount: 'Palette Size (K)',
    copyCss: 'Copy CSS Variables',
    copied: 'Copied!',
    coverage: 'Coverage',
    wcagWhite: 'vs White',
    wcagBlack: 'vs Black',
  },
  he: {
    title: 'מחולל פלטת צבעים מתמונה (K-Means Clustering)',
    subtitle: 'דגימת פיקסלים בתוך אלמנט Canvas וחילוץ הצבעים הדומיננטיים עם קודי HEX, RGB וניגודיות WCAG',
    meta: 'אלגוריתם K-Means++ בדפדפן · יחס ניגודיות נגישות · ללא העלאת תמונות לענן',
    uploadBtn: 'בחר תמונה מהמכשיר',
    demoBtn: 'צור גרפיקת דוגמה',
    colorsCount: 'מספר צבעים (K)',
    copyCss: 'העתק משתני CSS',
    copied: 'הועתק!',
    coverage: 'דומיננטיות',
    wcagWhite: 'מול לבן',
    wcagBlack: 'מול שחור',
  },
  es: {
    title: 'Extractor de Paleta de Colores por Imagen (K-Means++)',
    subtitle: 'Agrupa píxeles de cualquier imagen en colores dominantes HEX, RGB, HSL y contraste WCAG',
    meta: 'Muestreo HTML5 Canvas · Algoritmo K-Means++ · Privacidad local',
    uploadBtn: 'Subir imagen',
    demoBtn: 'Generar muestra',
    colorsCount: 'Colores (K)',
    copyCss: 'Copiar CSS',
    copied: '¡Copiado!',
    coverage: 'Cobertura',
    wcagWhite: 'vs Blanco',
    wcagBlack: 'vs Negro',
  },
  fr: {
    title: 'Extracteur de Palette de Couleurs par Image (K-Means++)',
    subtitle: 'Extrayez les couleurs dominantes d’une photo en HEX, RGB, HSL avec ratios de contraste WCAG',
    meta: 'Échantillonnage Canvas · K-Means++ local · Zéro transfert serveur',
    uploadBtn: 'Importer une image',
    demoBtn: 'Générer visuel démo',
    colorsCount: 'Nombre de couleurs (K)',
    copyCss: 'Copier variables CSS',
    copied: 'Copié !',
    coverage: 'Part',
    wcagWhite: 'sur Blanc',
    wcagBlack: 'sur Noir',
  },
  ar: {
    title: 'مستخرج لوحة الألوان من الصور (K-Means++)',
    subtitle: 'تحليل بكسلات أي صورة واستخراج أبرز الألوان السائدة مع أكواد HEX وتباين WCAG',
    meta: 'معالجة Canvas محلية · تجميع K-Means++ · خصوصية كاملة بدون خادم',
    uploadBtn: 'اختر صورة',
    demoBtn: 'توليد لوحة تجريبية',
    colorsCount: 'عدد الألوان (K)',
    copyCss: 'نسخ متغيرات CSS',
    copied: 'تم النسخ!',
    coverage: 'النسبة',
    wcagWhite: 'مع الأبيض',
    wcagBlack: 'مع الأسود',
  },
  ru: {
    title: 'Генератор цветовой палитры из изображения (K-Means++)',
    subtitle: 'Кластеризация пикселей картинки в доминантные цвета с HEX, RGB, HSL и контрастом WCAG',
    meta: 'Анализ через Canvas API · Алгоритм K-Means++ · Без загрузки на сервер',
    uploadBtn: 'Загрузить фото',
    demoBtn: 'Создать демо-холст',
    colorsCount: 'Цветов (K)',
    copyCss: 'Копировать CSS',
    copied: 'Скопировано!',
    coverage: 'Доля',
    wcagWhite: 'на белом',
    wcagBlack: 'на чёрном',
  },
};

export default function ImagePaletteExtractor() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [k, setK] = useUrlState('k', 5);
  const [palette, setPalette] = useState<PaletteColor[]>([]);
  const [copiedCss, setCopiedCss] = useState(false);

  const runExtraction = (targetK: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const extracted = extractDominantPaletteKMeans(imgData.data, targetK);
    setPalette(extracted);
  };

  const drawDemoArtwork = (targetK: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = 480;
    canvas.height = 280;

    const grad = ctx.createLinearGradient(0, 0, 480, 280);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.55, '#1d4ed8');
    grad.addColorStop(1, '#0d9488');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 480, 280);

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(360, 100, 68, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(42, 168, 180, 76);

    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.arc(140, 96, 48, 0, Math.PI * 2);
    ctx.fill();

    runExtraction(targetK);
  };

  useEffect(() => {
    drawDemoArtwork(k);
  }, []);

  useEffect(() => {
    runExtraction(k);
  }, [k]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const maxDim = 480;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        runExtraction(k);
        trackCalculation('image-palette-extractor', { k });
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const handleCopyCss = async () => {
    const css = `:root {\n${palette
      .map((p, idx) => `  --palette-${idx + 1}: ${p.hex};`)
      .join('\n')}\n}`;
    await navigator.clipboard?.writeText(css);
    setCopiedCss(true);
    setTimeout(() => setCopiedCss(false), 1800);
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-rose-600 text-white flex items-center justify-center shrink-0">
              <Palette className="w-5 h-5" />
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
            onClick={handleCopyCss}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold whitespace-nowrap"
          >
            {copiedCss ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedCss ? c.copied : c.copyCss}</span>
          </button>
        </div>
        <p className="text-xs font-medium text-on-surface-variant">{c.meta}</p>
      </header>

      <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-container-low border border-border-subtle text-xs sm:text-sm font-semibold text-on-surface cursor-pointer hover:border-rose-500">
              <Upload className="w-4 h-4 text-rose-600" />
              <span>{c.uploadBtn}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
            <button
              type="button"
              onClick={() => drawDemoArtwork(k)}
              className="px-3.5 py-2 rounded-xl border border-border-subtle text-xs sm:text-sm font-semibold text-on-surface hover:bg-surface-container-low"
            >
              {c.demoBtn}
            </button>
          </div>

          <label className="flex items-center gap-3 text-xs font-semibold text-on-surface">
            <span>{c.colorsCount}:</span>
            <input
              type="range"
              min={3}
              max={8}
              value={k}
              onChange={(e) => setK(Number(e.target.value))}
              className="accent-rose-600"
            />
            <span className="font-mono tabular-nums text-rose-600 w-4">{k}</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          <div className="border border-border-subtle rounded-xl bg-stone-100 dark:bg-slate-900 p-2 flex items-center justify-center">
            <canvas ref={canvasRef} className="max-w-full h-auto rounded-lg block" />
          </div>

          <div className="space-y-2.5">
            {palette.map((color, idx) => (
              <div
                key={`${color.hex}-${idx}`}
                className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low border border-border-subtle"
              >
                <div
                  className="w-11 h-11 rounded-lg border border-black/10 shrink-0"
                  style={{ backgroundColor: color.hex }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-sm text-on-surface">{color.hex}</span>
                    <span className="font-mono text-xs font-bold text-rose-600 tabular-nums">
                      {color.percentage}%
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-on-surface-variant truncate">
                    rgb({color.rgb.join(', ')}) · hsl({color.hsl[0]}°, {color.hsl[1]}%, {color.hsl[2]}%)
                  </div>
                  <div className="text-[11px] font-mono text-on-surface-variant">
                    {c.wcagWhite}: {color.contrastWhite}:1 · {c.wcagBlack}: {color.contrastBlack}:1
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
