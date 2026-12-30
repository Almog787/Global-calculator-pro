import React, { useMemo, useRef, useState } from 'react';
import { useI18n } from '../../contexts/i18n';
import { extractReceiptData } from '../../lib/ocr/receiptParser';
import { downloadZipBundle } from '../../lib/export/zipBundle';
import { ScanText, Upload, Copy, Check, FileArchive, Loader2, ShieldCheck } from 'lucide-react';

const LANG_OPTIONS = [
  { code: 'eng', label: 'English (eng)' },
  { code: 'heb', label: 'עברית (heb)' },
  { code: 'eng+heb', label: 'English + עברית' },
  { code: 'spa', label: 'Español (spa)' },
  { code: 'fra', label: 'Français (fra)' },
  { code: 'ara', label: 'العربية (ara)' },
  { code: 'rus', label: 'Русский (rus)' },
];

const dict = {
  en: {
    title: 'Private Image-to-Text OCR Reader & Receipt Extractor',
    subtitle: 'Extract text, invoice amounts, dates, and emails from photos and screenshots locally inside a browser Web Worker.',
    privacyNote: 'Images never leave your device. The Tesseract LSTM language model is loaded once on demand when you click Run OCR.',
    uploadBtn: 'Select Image (PNG / JPG / WebP)',
    langLabel: 'OCR Language Model',
    runBtn: 'Extract Text (OCR)',
    running: 'Running OCR locally...',
    outputLabel: 'Extracted Text',
    copyBtn: 'Copy Text',
    copied: 'Copied',
    downloadZip: 'Download OCR Pack (.zip)',
    confidence: 'Confidence',
    amountsTitle: 'Detected Monetary Amounts',
    maxAmount: 'Largest Amount',
    sumAmounts: 'Sum of Detected Amounts',
    datesTitle: 'Detected Dates',
    emailsTitle: 'Detected Emails',
    noneFound: 'None detected yet.',
    loadError: 'OCR worker could not initialize (check internet access for first-time language model download).',
  },
  he: {
    title: 'סורק טקסט מתמונות (OCR) ומחלץ סכומים מקבלות בפרטיות מלאה',
    subtitle: 'חילוץ טקסט בעברית, אנגלית ושפות נוספות מצילומי מסך, חשבוניות ומסמכים ישירות בדפדפן באמצעות WebAssembly.',
    privacyNote: 'התמונה לעולם לא עוזבת את המכשיר שלך. מודל השפה נטען ישירות לדפדפן רק בלחיצה על "חלץ טקסט".',
    uploadBtn: 'בחר תמונה (PNG / JPG / WebP)',
    langLabel: 'שפת זיהוי OCR',
    runBtn: 'חלץ טקסט (OCR)',
    running: 'מפענח טקסט מקומית...',
    outputLabel: 'טקסט שחולץ',
    copyBtn: 'העתק טקסט',
    copied: 'הועתק',
    downloadZip: 'הורד חבילת OCR (.zip)',
    confidence: 'רמת ביטחון',
    amountsTitle: 'סכומים כספיים שזוהו',
    maxAmount: 'הסכום הגבוה ביותר (סה״כ משוער)',
    sumAmounts: 'סכום כל המספרים שזוהו',
    datesTitle: 'תאריכים שזוהו',
    emailsTitle: 'כתובות דוא״ל',
    noneFound: 'לא נמצאו עדיין.',
    loadError: 'לא ניתן היה לטעון את מנוע ה-OCR (בהרצה ראשונה נדרש חיבור להורדת מודל השפה).',
  },
  es: {
    title: 'Lector OCR Privado de Imagen a Texto y Extractor de Recibos',
    subtitle: 'Extrae texto, importes, fechas y correos de facturas o capturas directamente en el navegador.',
    privacyNote: 'Tus imágenes nunca salen de tu equipo. El modelo de idioma se carga bajo demanda solo al pulsar Extraer texto.',
    uploadBtn: 'Seleccionar imagen',
    langLabel: 'Idioma OCR',
    runBtn: 'Extraer texto (OCR)',
    running: 'Procesando OCR en local...',
    outputLabel: 'Texto extraído',
    copyBtn: 'Copiar texto',
    copied: 'Copiado',
    downloadZip: 'Descargar paquete OCR (.zip)',
    confidence: 'Confianza',
    amountsTitle: 'Importes detectados',
    maxAmount: 'Importe mayor',
    sumAmounts: 'Suma detectada',
    datesTitle: 'Fechas detectadas',
    emailsTitle: 'Correos detectados',
    noneFound: 'Ninguno detectado.',
    loadError: 'No se pudo iniciar OCR (se requiere conexión la primera vez para descargar el modelo).',
  },
  fr: {
    title: 'Lecteur OCR Privé Image vers Texte & Extracteur de Reçus',
    subtitle: 'Extrayez texte, montants, dates et e-mails de vos photos et captures localement dans le navigateur.',
    privacyNote: 'Vos images ne quittent jamais votre appareil. Le modèle linguistique se télécharge à la demande au clic.',
    uploadBtn: 'Choisir une image',
    langLabel: 'Langue OCR',
    runBtn: 'Extraire le texte (OCR)',
    running: 'Analyse OCR locale...',
    outputLabel: 'Texte extrait',
    copyBtn: 'Copier',
    copied: 'Copié',
    downloadZip: 'Télécharger le pack (.zip)',
    confidence: 'Confiance',
    amountsTitle: 'Montants détectés',
    maxAmount: 'Montant max',
    sumAmounts: 'Somme détectée',
    datesTitle: 'Dates détectées',
    emailsTitle: 'E-mails détectés',
    noneFound: 'Aucun élément détecté.',
    loadError: 'Impossible d’initialiser le moteur OCR (connexion requise lors du premier chargement du modèle).',
  },
  ar: {
    title: 'قارئ النصوص من الصور (OCR) ومستخرج مبالغ الفواتير بخصوصية تامة',
    subtitle: 'استخرج النصوص والمبالغ والتواريخ والبريد الإلكتروني من الصور ولقطات الشاشة محلياً داخل المتصفح.',
    privacyNote: 'لا تغادر صورك جهازك أبداً. يتم تحميل نموذج اللغة عند الطلب فقط عند الضغط على استخراج النص.',
    uploadBtn: 'اختر صورة',
    langLabel: 'لغة التعرف (OCR)',
    runBtn: 'استخراج النص (OCR)',
    running: 'جارٍ قراءة النص محلياً...',
    outputLabel: 'النص المستخرج',
    copyBtn: 'نسخ النص',
    copied: 'تم النسخ',
    downloadZip: 'تنزيل حزمة OCR (.zip)',
    confidence: 'الدقة',
    amountsTitle: 'المبالغ المالية المكتشفة',
    maxAmount: 'أعلى مبلغ',
    sumAmounts: 'مجموع المبالغ',
    datesTitle: 'التواريخ المكتشفة',
    emailsTitle: 'البريد الإلكتروني',
    noneFound: 'لا توجد نتائج بعد.',
    loadError: 'تعذر تشغيل محرك OCR (يتطلب اتصالاً بالإنترنت لتحميل نموذج اللغة أول مرة).',
  },
  ru: {
    title: 'Приватное распознавание текста с фото (OCR) и чеков',
    subtitle: 'Извлекайте текст, суммы, даты и email со скриншотов и квитанций прямо в браузере без отправки на сервер.',
    privacyNote: 'Изображения не покидают устройство. Языковая модель загружается по запросу при нажатии кнопки запуска.',
    uploadBtn: 'Выбрать изображение',
    langLabel: 'Язык OCR',
    runBtn: 'Распознать текст (OCR)',
    running: 'Распознавание локально...',
    outputLabel: 'Извлеченный текст',
    copyBtn: 'Копировать',
    copied: 'Скопировано',
    downloadZip: 'Скачать пакет OCR (.zip)',
    confidence: 'Точность',
    amountsTitle: 'Найденные суммы',
    maxAmount: 'Макс. сумма',
    sumAmounts: 'Сумма чисел',
    datesTitle: 'Найденные даты',
    emailsTitle: 'Найденные email',
    noneFound: 'Пока не найдено.',
    loadError: 'Не удалось запустить OCR (для первой загрузки языковой модели нужен доступ в интернет).',
  },
};

export default function ImageOcrReader() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [ocrLang, setOcrLang] = useState(lang === 'he' ? 'eng+heb' : 'eng');
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rawText, setRawText] = useState('');
  const [confidence, setConfidence] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const extracted = useMemo(() => extractReceiptData(rawText), [rawText]);

  const handleSelectFile = (file: File | null) => {
    if (!file || !file.type.startsWith('image/')) return;
    setError(null);
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageFile(file);
    setImageUrl(URL.createObjectURL(file));
    setProgress(0);
    setConfidence(null);
  };

  const handleRunOcr = async () => {
    if (!imageFile) return;
    setBusy(true);
    setError(null);
    setProgress(5);
    try {
      const tesseract = await import('tesseract.js');
      const worker = await tesseract.createWorker(ocrLang, undefined, {
        logger: (m: { status?: string; progress?: number }) => {
          if (typeof m.progress === 'number') {
            setProgress(Math.round(m.progress * 100));
          }
        },
      });
      const res = await worker.recognize(imageFile);
      setRawText(res.data.text || '');
      setConfidence(Math.round(res.data.confidence || 0));
      await worker.terminate();
      setProgress(100);
    } catch {
      setError(c.loadError);
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(rawText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadZip = async () => {
    if (!rawText.trim()) return;
    await downloadZipBundle('ocr-export-globalcalcpro.zip', [
      { filename: 'extracted-text.txt', content: rawText },
      {
        filename: 'extracted-receipt-fields.json',
        content: JSON.stringify({ confidence, ...extracted }, null, 2),
      },
    ]);
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-700 text-white flex items-center justify-center shrink-0">
            <ScanText className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
              {c.title}
            </h1>
            <p className="text-sm text-on-surface-variant mt-1">{c.subtitle}</p>
          </div>
        </div>
        <p className="inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>{c.privacyNote}</span>
        </p>
      </header>

      <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleSelectFile(e.target.files?.[0] || null)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border-subtle bg-surface-container-low hover:bg-surface-container text-sm font-semibold text-on-surface cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>{c.uploadBtn}</span>
            </button>
          </div>

          <label className="space-y-1">
            <span className="text-xs font-bold text-on-surface-variant block">{c.langLabel}</span>
            <select
              value={ocrLang}
              onChange={(e) => setOcrLang(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-border-subtle bg-surface-container-low text-sm text-on-surface"
            >
              {LANG_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={handleRunOcr}
            disabled={!imageFile || busy}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ScanText className="w-4 h-4" />}
            <span>{busy ? `${c.running} (${progress}%)` : c.runBtn}</span>
          </button>
        </div>

        {busy && (
          <div className="h-2 rounded-full bg-surface-container-low overflow-hidden">
            <div
              className="h-full bg-indigo-600 transition-all duration-200"
              style={{ width: `${Math.max(5, progress)}%` }}
            />
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl border border-border-subtle bg-surface-container-low min-h-[220px] flex items-center justify-center p-3 overflow-hidden">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="OCR preview"
                className="max-h-80 w-auto rounded-lg object-contain"
              />
            ) : (
              <p className="text-xs text-on-surface-variant">{c.uploadBtn}</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-on-surface-variant">
                {c.outputLabel}
                {confidence !== null ? ` · ${c.confidence}: ${confidence}%` : ''}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!rawText}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface disabled:opacity-40 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? c.copied : c.copyBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadZip}
                  disabled={!rawText}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
                >
                  <FileArchive className="w-3.5 h-3.5" />
                  <span>{c.downloadZip}</span>
                </button>
              </div>
            </div>
            <textarea
              rows={10}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="w-full p-3 rounded-xl border border-border-subtle bg-surface-container-low font-mono text-xs text-on-surface focus:outline-none focus:border-indigo-600"
            />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-surface-container-lowest border border-border-subtle space-y-1.5">
          <div className="text-xs font-bold text-on-surface-variant">{c.amountsTitle}</div>
          <div className="text-sm text-on-surface">
            {c.maxAmount}:{' '}
            <strong className="font-mono">{extracted.maxAmount ?? '—'}</strong>
          </div>
          <div className="text-xs text-on-surface-variant">
            {c.sumAmounts}: <span className="font-mono">{extracted.sumAmounts}</span>
          </div>
          <div className="text-xs font-mono text-on-surface pt-1">
            {extracted.amounts.length > 0 ? extracted.amounts.join(' · ') : c.noneFound}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-surface-container-lowest border border-border-subtle space-y-1.5">
          <div className="text-xs font-bold text-on-surface-variant">{c.datesTitle}</div>
          <div className="text-xs font-mono text-on-surface">
            {extracted.dates.length > 0 ? extracted.dates.join(' · ') : c.noneFound}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-surface-container-lowest border border-border-subtle space-y-1.5">
          <div className="text-xs font-bold text-on-surface-variant">{c.emailsTitle}</div>
          <div className="text-xs font-mono text-on-surface break-all">
            {extracted.emails.length > 0 ? extracted.emails.join(' · ') : c.noneFound}
          </div>
        </div>
      </section>
    </div>
  );
}
