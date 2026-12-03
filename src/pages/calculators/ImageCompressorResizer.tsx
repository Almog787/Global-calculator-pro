import React, { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../contexts/i18n';
import { useUrlState } from '../../hooks/useUrlState';
import { trackCalculation } from '../../lib/analytics';
import { ImageDown, Upload, Download } from 'lucide-react';

const dict = {
  en: {
    title: 'Private Browser Image Compressor & Resizer',
    subtitle: 'Shrink & Convert Photos to WebP, JPEG or PNG Directly on Your Device with Safari WebP Fallback',
    meta: 'HTML5 Canvas Resampling · Zero Server Upload · Built-In Safari WebP MIME Protection',
    uploadBtn: 'Select Photo (PNG / JPG / WebP)',
    demoBtn: 'Generate Sample Image',
    format: 'Output Format',
    quality: 'Compression Quality',
    maxWidth: 'Max Width (px)',
    origSize: 'Original Canvas Size',
    compSize: 'Compressed Output',
    saved: 'Size Reduction',
    downloadBtn: 'Download Optimized Image',
    safariFallback: 'Browser returned PNG instead of WebP (Safari Canvas fallback); automatically switched to JPEG compression for smaller file size.',
  },
  he: {
    title: 'כלי כיווץ ושינוי גודל תמונות בפרטיות מלאה (WebP / JPEG)',
    subtitle: 'הקטנת משקל ורזולוציית תמונות ישירות בדפדפן עם מנגנון הגנה לתאימות WebP בספארי — ללא העלאה לענן',
    meta: 'עיבוד Canvas מקומי · המרת WebP / JPEG · מנגנון Fallback חכם לספארי',
    uploadBtn: 'בחר תמונה מהמכשיר',
    demoBtn: 'צור תמונת הדגמה',
    format: 'פורמט יעד',
    quality: 'איכות דחיסה',
    maxWidth: 'רוחב מרבי (פיקסלים)',
    origSize: 'משקל גולמי (PNG)',
    compSize: 'משקל לאחר כיווץ',
    saved: 'חיסכון במשקל',
    downloadBtn: 'הורד תמונה מכווצת',
    safariFallback: 'הדפדפן לא תמך בייצוא WebP ישיר ב-Canvas (באג ידוע בספארי); בוצע מעבר אוטומטי ל-JPEG לחיסכון בנפח.',
  },
  es: {
    title: 'Compresor y Redimensionador de Imágenes Privado (WebP/JPEG)',
    subtitle: 'Optimiza imágenes localmente en tu navegador con respaldo automático para WebP en Safari',
    meta: 'Procesamiento HTML5 Canvas · Sin subir archivos · Compresión WebP/JPEG',
    uploadBtn: 'Seleccionar imagen',
    demoBtn: 'Generar imagen demo',
    format: 'Formato',
    quality: 'Calidad',
    maxWidth: 'Ancho máx. (px)',
    origSize: 'Tamaño base',
    compSize: 'Tamaño optimizado',
    saved: 'Ahorro',
    downloadBtn: 'Descargar optimizada',
    safariFallback: 'El navegador no soporta WebP en Canvas; convertido a JPEG automáticamente.',
  },
  fr: {
    title: 'Compresseur & Redimensionneur d’Images Privé (WebP/JPEG)',
    subtitle: 'Compressez et redimensionnez vos images en local avec repli automatique Safari WebP → JPEG',
    meta: 'Redimensionnement Canvas · 100% hors ligne · Zéro envoi serveur',
    uploadBtn: 'Choisir une image',
    demoBtn: 'Générer image démo',
    format: 'Format',
    quality: 'Qualité',
    maxWidth: 'Largeur max (px)',
    origSize: 'Poids initial',
    compSize: 'Poids compressé',
    saved: 'Réduction',
    downloadBtn: 'Télécharger l’image',
    safariFallback: 'Le navigateur a basculé de WebP vers PNG ; conversion JPEG automatique appliquée.',
  },
  ar: {
    title: 'أداة ضغط وتغيير حجم الصور بخصوصية تامة (WebP / JPEG)',
    subtitle: 'ضغط الصور وتغيير أبعادها محلياً داخل المتصفح مع حماية تلقائية لتوافق Safari',
    meta: 'معالجة Canvas محلية · ضغط WebP/JPEG · بدون رفع للإنترنت',
    uploadBtn: 'اختر صورة',
    demoBtn: 'توليد صورة تجريبية',
    format: 'الصيغة',
    quality: 'جودة الضغط',
    maxWidth: 'أقصى عرض (بكسل)',
    origSize: 'الحجم الأصلي',
    compSize: 'الحجم بعد الضغط',
    saved: 'نسبة التوفير',
    downloadBtn: 'تحميل الصورة المضغوطة',
    safariFallback: 'المتصفح لم يدعم تصدير WebP عبر Canvas؛ تم التحويل إلى JPEG تلقائياً.',
  },
  ru: {
    title: 'Приватное сжатие и ресайз изображений в браузере (WebP/JPEG)',
    subtitle: 'Оптимизация веса и размера фото локально в браузере с защитой от бага Safari WebP',
    meta: 'Ресайз через Canvas · Без загрузки на сервер · Авто-фоллбэк Safari',
    uploadBtn: 'Выбрать фото',
    demoBtn: 'Создать тестовое фото',
    format: 'Формат',
    quality: 'Качество',
    maxWidth: 'Макс. ширина (px)',
    origSize: 'Исходный вес',
    compSize: 'После сжатия',
    saved: 'Экономия',
    downloadBtn: 'Скачать оптимизированное',
    safariFallback: 'Браузер не поддержал WebP в Canvas; применён авто-переход на JPEG.',
  },
};

export default function ImageCompressorResizer() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [format, setFormat] = useUrlState<'image/webp' | 'image/jpeg' | 'image/png'>('format', 'image/webp');
  const [quality, setQuality] = useUrlState('quality', 0.8);
  const [maxWidth, setMaxWidth] = useUrlState('maxWidth', 1280);
  const [origBytes, setOrigBytes] = useState(0);
  const [compBytes, setCompBytes] = useState(0);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [actualMime, setActualMime] = useState<string>('image/webp');
  const [safariFallbackUsed, setSafariFallbackUsed] = useState(false);

  const [sourceCanvas, setSourceCanvas] = useState<{ w: number; h: number }>({ w: 800, h: 500 });

  const compressCurrentCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(
      (rawBlob) => {
        if (!rawBlob) return;
        // Safari silent WebP -> PNG fallback check
        if (format === 'image/webp' && rawBlob.type !== 'image/webp') {
          setSafariFallbackUsed(true);
          canvas.toBlob(
            (jpgBlob) => {
              if (!jpgBlob) return;
              setActualMime('image/jpeg');
              setCompBytes(jpgBlob.size);
              setOutputUrl((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return URL.createObjectURL(jpgBlob);
              });
            },
            'image/jpeg',
            quality
          );
          return;
        }
        setSafariFallbackUsed(false);
        setActualMime(rawBlob.type || format);
        setCompBytes(rawBlob.size);
        setOutputUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(rawBlob);
        });
      },
      format,
      quality
    );
  };

  const renderDemo = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = Math.min(800, maxWidth);
    canvas.height = Math.round((canvas.width * 5) / 8);
    setSourceCanvas({ w: canvas.width, h: canvas.height });
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    g.addColorStop(0, '#1e293b');
    g.addColorStop(0.5, '#0284c7');
    g.addColorStop(1, '#10b981');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(80 + i * 110, 140 + (i % 2) * 90, 65, 0, Math.PI * 2);
      ctx.fill();
    }
    canvas.toBlob((b) => {
      if (b) setOrigBytes(b.size);
      compressCurrentCanvas();
    }, 'image/png');
  };

  useEffect(() => {
    renderDemo();
    return () => {
      if (outputUrl) URL.revokeObjectURL(outputUrl);
    };
  }, []);

  useEffect(() => {
    compressCurrentCanvas();
  }, [format, quality]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOrigBytes(file.size);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const scale = Math.min(1, maxWidth / img.width);
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      setSourceCanvas({ w: canvas.width, h: canvas.height });
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        compressCurrentCanvas();
        trackCalculation('image-compressor-resizer', { format, quality });
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const savedPercent = origBytes > 0 ? Math.max(0, Math.round((1 - compBytes / origBytes) * 100)) : 0;
  const ext = actualMime.includes('webp') ? 'webp' : actualMime.includes('png') ? 'png' : 'jpg';

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-cyan-600 text-white flex items-center justify-center shrink-0">
              <ImageDown className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
                {c.title}
              </h1>
              <p className="text-sm text-on-surface-variant">{c.subtitle}</p>
            </div>
          </div>
          {outputUrl && (
            <a
              href={outputUrl}
              download={`optimized-image.${ext}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-semibold whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>{c.downloadBtn}</span>
            </a>
          )}
        </div>
        <p className="text-xs font-medium text-on-surface-variant">{c.meta}</p>
      </header>

      <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-container-low border border-border-subtle text-xs sm:text-sm font-semibold text-on-surface cursor-pointer hover:border-cyan-500">
            <Upload className="w-4 h-4 text-cyan-600" />
            <span>{c.uploadBtn}</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
          </label>
          <button
            type="button"
            onClick={renderDemo}
            className="px-3.5 py-2 rounded-xl border border-border-subtle text-xs sm:text-sm font-semibold text-on-surface hover:bg-surface-container-low"
          >
            {c.demoBtn}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="space-y-1 text-xs font-semibold text-on-surface-variant">
            <span>{c.format}</span>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as 'image/webp' | 'image/jpeg' | 'image/png')}
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low text-on-surface text-sm"
            >
              <option value="image/webp">WebP (Smallest Web)</option>
              <option value="image/jpeg">JPEG (Universal)</option>
              <option value="image/png">PNG (Lossless)</option>
            </select>
          </label>

          <label className="space-y-1 text-xs font-semibold text-on-surface-variant">
            <span>
              {c.quality}: <span className="font-mono text-cyan-600">{Math.round(quality * 100)}%</span>
            </span>
            <input
              type="range"
              min={0.2}
              max={0.98}
              step={0.02}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-cyan-600 mt-2"
            />
          </label>

          <label className="space-y-1 text-xs font-semibold text-on-surface-variant">
            <span>{c.maxWidth}</span>
            <input
              type="number"
              min={100}
              max={4096}
              value={maxWidth}
              onChange={(e) => setMaxWidth(Math.max(100, Number(e.target.value) || 800))}
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-container-low text-on-surface font-mono text-sm"
            />
          </label>
        </div>

        {safariFallbackUsed && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
            {c.safariFallback}
          </div>
        )}
      </div>

      {/* Size Reduction Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.origSize}</div>
          <div className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-on-surface mt-1">
            {(origBytes / 1024).toFixed(1)} KB
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.compSize}</div>
          <div className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-cyan-600 mt-1">
            {(compBytes / 1024).toFixed(1)} KB
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.saved}</div>
          <div className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-emerald-600 mt-1">
            {savedPercent}% ({sourceCanvas.w}×{sourceCanvas.h})
          </div>
        </div>
      </div>

      <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 flex justify-center">
        <canvas ref={canvasRef} className="max-w-full h-auto max-h-80 rounded-xl border border-border-subtle" />
      </div>
    </div>
  );
}
