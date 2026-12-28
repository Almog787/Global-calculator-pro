import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FilePlus2,
  FileText,
  FolderOpen,
  Layers,
  Loader2,
  RotateCw,
  Scissors,
  ShieldCheck,
  Stamp,
  Tag,
  Trash2,
} from 'lucide-react';
import { useI18n } from '../../contexts/i18n';
import { trackCalculation } from '../../lib/analytics';
import { formatBytes, isWinAnsiSafe, parsePageRange, safePdfBaseName } from '../../lib/pdfToolkitHelpers';

type ToolTab = 'merge' | 'split' | 'rotate' | 'watermark' | 'metadata';

interface PdfItem {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  bytes: Uint8Array;
}

const COPY = {
  en: {
    title: 'PDF Toolkit — Merge, Split, Rotate, Watermark & Metadata',
    subtitle: 'Edit, combine, extract pages, rotate, watermark, and update PDF metadata 100% locally in your browser.',
    privacy: 'Zero server uploads · Files never leave your device · Powered by pdf-lib (MIT)',
    tabMerge: 'Merge PDFs',
    tabSplit: 'Split / Extract',
    tabRotate: 'Rotate Pages',
    tabWatermark: 'Watermark',
    tabMetadata: 'Metadata',
    uploadMergeBtn: 'Add PDF Files',
    uploadSingleBtn: 'Load PDF File',
    dropHint: 'Select one or more local .pdf files (up to browser memory limits).',
    noFiles: 'No PDF files loaded yet. Add files to get started.',
    pagesWord: 'pages',
    mergeAction: 'Merge & Download PDF',
    clearAll: 'Clear All',
    moveUp: 'Move up',
    moveDown: 'Move down',
    remove: 'Remove',
    rangeLabel: 'Page Ranges (e.g. 1-3, 5, 7-9)',
    rangeHint: 'Leave empty to include all pages. Separate ranges with commas.',
    selectedPages: 'Pages selected',
    extractAction: 'Extract & Download PDF',
    rotationLabel: 'Rotation Angle',
    rotationApplyLabel: 'Pages to Rotate',
    rotateAction: 'Rotate & Download PDF',
    wmTextLabel: 'Watermark Text',
    wmSizeLabel: 'Font Size',
    wmOpacityLabel: 'Opacity',
    wmColorLabel: 'Color',
    wmNote: 'Note: Built-in standard PDF Helvetica font supports Latin, digits, and ASCII symbols. For Hebrew/Arabic/Cyrillic watermarks, a custom embedded TTF font is required.',
    wmWarnNonAscii: 'Non-ASCII characters detected. Built-in Helvetica can only render English/Latin letters, digits, and basic punctuation.',
    wmAction: 'Apply Watermark & Download',
    metaTitle: 'Title',
    metaAuthor: 'Author',
    metaSubject: 'Subject',
    metaKeywords: 'Keywords (comma-separated)',
    metaAction: 'Save Metadata & Download',
    processing: 'Processing locally…',
    doneMerged: 'Merged PDF downloaded.',
    doneExtracted: 'Extracted PDF downloaded.',
    doneRotated: 'Rotated PDF downloaded.',
    doneWatermark: 'Watermarked PDF downloaded.',
    doneMeta: 'Updated PDF metadata downloaded.',
    invalidRange: 'No valid pages matched that range.',
    encryptedError: 'Could not read PDF (file may be encrypted or corrupted).',
    needTwoPdfs: 'Add at least 2 PDF files to merge.',
    activeFileLabel: 'Active PDF',
  },
  he: {
    title: 'ערכת כלי PDF — מיזוג, פיצול, סיבוב, חותמת מים ומטא-דאטה',
    subtitle: 'מזגו קבצים, חלצו עמודים, סובבו דפים, הוסיפו חותמת מים וערכו מטא-דאטה ישירות בדפדפן בפרטיות מלאה.',
    privacy: 'ללא העלאה לשרת · הקבצים נשארים במחשב שלך · מופעל ע״י pdf-lib (MIT)',
    tabMerge: 'מיזוג PDF',
    tabSplit: 'פיצול וחילוץ',
    tabRotate: 'סיבוב עמודים',
    tabWatermark: 'חותמת מים',
    tabMetadata: 'מטא-דאטה',
    uploadMergeBtn: 'הוסף קובצי PDF',
    uploadSingleBtn: 'טען קובץ PDF',
    dropHint: 'בחרו קובץ .pdf אחד או יותר מהמכשיר שלכם.',
    noFiles: 'עדיין לא נטענו קובצי PDF. הוסיפו קובץ כדי להתחיל.',
    pagesWord: 'עמודים',
    mergeAction: 'מזג והורד PDF',
    clearAll: 'נקה הכל',
    moveUp: 'העבר למעלה',
    moveDown: 'העבר למטה',
    remove: 'הסר',
    rangeLabel: 'טווח עמודים (למשל 1-3, 5, 7-9)',
    rangeHint: 'השאירו ריק כדי לכלול את כל העמודים. הפרידו טווחים בפסיקים.',
    selectedPages: 'עמודים שנבחרו',
    extractAction: 'חלץ והורד PDF',
    rotationLabel: 'זווית סיבוב',
    rotationApplyLabel: 'עמודים לסיבוב',
    rotateAction: 'סובב והורד PDF',
    wmTextLabel: 'טקסט חותמת מים',
    wmSizeLabel: 'גודל גופן',
    wmOpacityLabel: 'שקיפות',
    wmColorLabel: 'צבע',
    wmNote: 'הערה כנה: גופן ברירת המחדל של PDF (Helvetica) תומך באותיות לטיניות, ספרות ותווי ASCII בלבד. להטמעת טקסט עברי/ערבי/קירילי נדרש גופן TTF מותאם.',
    wmWarnNonAscii: 'זוהו תווים שאינם ASCII. גופן Helvetica המובנה תומך באותיות באנגלית, ספרות וסימני פיסוק בסיסיים בלבד.',
    wmAction: 'החל חותמת מים והורד',
    metaTitle: 'כותרת (Title)',
    metaAuthor: 'מחבר (Author)',
    metaSubject: 'נושא (Subject)',
    metaKeywords: 'מילות מפתח (מופרדות בפסיק)',
    metaAction: 'שמור מטא-דאטה והורד',
    processing: 'מעבד מקומית…',
    doneMerged: 'הקובץ הממוזג ירד בהצלחה.',
    doneExtracted: 'העמודים המחולצים ירדו בהצלחה.',
    doneRotated: 'הקובץ המסובב ירד בהצלחה.',
    doneWatermark: 'הקובץ עם חותמת המים ירד בהצלחה.',
    doneMeta: 'הקובץ עם המטא-דאטה המעודכן ירד בהצלחה.',
    invalidRange: 'לא נמצאו עמודים תקינים בטווח שהוזן.',
    encryptedError: 'לא ניתן לקרוא את ה-PDF (ייתכן שהוא מוצפן או פגום).',
    needTwoPdfs: 'הוסיפו לפחות 2 קובצי PDF כדי למזג.',
    activeFileLabel: 'קובץ פעיל',
  },
  es: {
    title: 'Suite PDF — Unir, Dividir, Rotar, Marca de Agua y Metadatos',
    subtitle: 'Combina archivos, extrae páginas, rota, añade marcas de agua y edita metadatos PDF 100% en tu navegador.',
    privacy: 'Cero subidas al servidor · Procesado local en tu equipo · pdf-lib (MIT)',
    tabMerge: 'Unir PDFs',
    tabSplit: 'Dividir / Extraer',
    tabRotate: 'Rotar páginas',
    tabWatermark: 'Marca de agua',
    tabMetadata: 'Metadatos',
    uploadMergeBtn: 'Añadir PDFs',
    uploadSingleBtn: 'Cargar PDF',
    dropHint: 'Selecciona uno o más archivos .pdf locales.',
    noFiles: 'Aún no hay archivos PDF cargados.',
    pagesWord: 'páginas',
    mergeAction: 'Unir y descargar PDF',
    clearAll: 'Limpiar todo',
    moveUp: 'Subir',
    moveDown: 'Bajar',
    remove: 'Quitar',
    rangeLabel: 'Rangos de páginas (ej. 1-3, 5, 7-9)',
    rangeHint: 'Déjalo vacío para incluir todas las páginas.',
    selectedPages: 'Páginas seleccionadas',
    extractAction: 'Extraer y descargar PDF',
    rotationLabel: 'Ángulo de rotación',
    rotationApplyLabel: 'Páginas a rotar',
    rotateAction: 'Rotar y descargar PDF',
    wmTextLabel: 'Texto de marca de agua',
    wmSizeLabel: 'Tamaño',
    wmOpacityLabel: 'Opacidad',
    wmColorLabel: 'Color',
    wmNote: 'Nota: la fuente estándar Helvetica admite caracteres latinos/ASCII y dígitos. Otros alfabetos requieren una fuente TTF personalizada.',
    wmWarnNonAscii: 'Se detectaron caracteres no ASCII. Helvetica solo renderiza letras latinas básicas y dígitos.',
    wmAction: 'Aplicar marca y descargar',
    metaTitle: 'Título',
    metaAuthor: 'Autor',
    metaSubject: 'Asunto',
    metaKeywords: 'Palabras clave (separadas por coma)',
    metaAction: 'Guardar metadatos y descargar',
    processing: 'Procesando localmente…',
    doneMerged: 'PDF combinado descargado.',
    doneExtracted: 'PDF extraído descargado.',
    doneRotated: 'PDF rotado descargado.',
    doneWatermark: 'PDF con marca de agua descargado.',
    doneMeta: 'PDF con metadatos actualizados descargado.',
    invalidRange: 'Ninguna página válida coincide con el rango.',
    encryptedError: 'No se pudo leer el PDF (cifrado o dañado).',
    needTwoPdfs: 'Añade al menos 2 PDFs para unir.',
    activeFileLabel: 'Archivo activo',
  },
  fr: {
    title: 'Boîte à outils PDF — Fusionner, Diviser, Pivoter, Filigrane & Métadonnées',
    subtitle: 'Assemblez, extrayez, pivotez, ajoutez un filigrane et modifiez les métadonnées PDF 100 % en local.',
    privacy: 'Zéro envoi serveur · Vos fichiers restent sur votre appareil · pdf-lib (MIT)',
    tabMerge: 'Fusionner',
    tabSplit: 'Diviser / Extraire',
    tabRotate: 'Pivoter',
    tabWatermark: 'Filigrane',
    tabMetadata: 'Métadonnées',
    uploadMergeBtn: 'Ajouter des PDF',
    uploadSingleBtn: 'Charger un PDF',
    dropHint: 'Sélectionnez un ou plusieurs fichiers .pdf locaux.',
    noFiles: 'Aucun fichier PDF chargé pour le moment.',
    pagesWord: 'pages',
    mergeAction: 'Fusionner et télécharger',
    clearAll: 'Tout effacer',
    moveUp: 'Monter',
    moveDown: 'Descendre',
    remove: 'Supprimer',
    rangeLabel: 'Plages de pages (ex. 1-3, 5, 7-9)',
    rangeHint: 'Laissez vide pour inclure toutes les pages.',
    selectedPages: 'Pages sélectionnées',
    extractAction: 'Extraire et télécharger',
    rotationLabel: 'Angle de rotation',
    rotationApplyLabel: 'Pages à pivoter',
    rotateAction: 'Pivoter et télécharger',
    wmTextLabel: 'Texte du filigrane',
    wmSizeLabel: 'Taille',
    wmOpacityLabel: 'Opacité',
    wmColorLabel: 'Couleur',
    wmNote: 'Note : la police standard Helvetica gère les caractères latins/ASCII et chiffres. Les écritures non latines nécessitent une police TTF intégrée.',
    wmWarnNonAscii: 'Caractères non ASCII détectés. Helvetica standard ne gère que les caractères latins de base.',
    wmAction: 'Appliquer le filigrane',
    metaTitle: 'Titre',
    metaAuthor: 'Auteur',
    metaSubject: 'Sujet',
    metaKeywords: 'Mots-clés (séparés par des virgules)',
    metaAction: 'Enregistrer et télécharger',
    processing: 'Traitement local…',
    doneMerged: 'PDF fusionné téléchargé.',
    doneExtracted: 'PDF extrait téléchargé.',
    doneRotated: 'PDF pivoté téléchargé.',
    doneWatermark: 'PDF avec filigrane téléchargé.',
    doneMeta: 'Métadonnées enregistrées et téléchargées.',
    invalidRange: 'Aucune page valide ne correspond à cette plage.',
    encryptedError: 'Impossible de lire le PDF (chiffré ou endommagé).',
    needTwoPdfs: 'Ajoutez au moins 2 PDF pour les fusionner.',
    activeFileLabel: 'Fichier actif',
  },
  ar: {
    title: 'أدوات PDF — دمج، تقسيم، تدوير، علامة مائية وبيانات وصفية',
    subtitle: 'ادمج الملفات واستخرج الصفحات ودوّرها وأضف علامة مائية وعدّل البيانات الوصفية محلياً 100% في المتصفح.',
    privacy: 'بدون رفع إلى الخادم · ملفاتك لا تغادر جهازك · pdf-lib (MIT)',
    tabMerge: 'دمج PDF',
    tabSplit: 'تقسيم / استخراج',
    tabRotate: 'تدوير الصفحات',
    tabWatermark: 'علامة مائية',
    tabMetadata: 'البيانات الوصفية',
    uploadMergeBtn: 'إضافة ملفات PDF',
    uploadSingleBtn: 'تحميل ملف PDF',
    dropHint: 'اختر ملف .pdf واحداً أو أكثر من جهازك.',
    noFiles: 'لم يتم تحميل ملفات PDF بعد.',
    pagesWord: 'صفحات',
    mergeAction: 'دمج وتنزيل PDF',
    clearAll: 'مسح الكل',
    moveUp: 'نقل للأعلى',
    moveDown: 'نقل للأسفل',
    remove: 'إزالة',
    rangeLabel: 'نطاق الصفحات (مثل 1-3, 5, 7-9)',
    rangeHint: 'اتركه فارغاً لتضمين جميع الصفحات.',
    selectedPages: 'الصفحات المحددة',
    extractAction: 'استخراج وتنزيل PDF',
    rotationLabel: 'زاوية التدوير',
    rotationApplyLabel: 'الصفحات المراد تدويرها',
    rotateAction: 'تدوير وتنزيل PDF',
    wmTextLabel: 'نص العلامة المائية',
    wmSizeLabel: 'حجم الخط',
    wmOpacityLabel: 'الشفافية',
    wmColorLabel: 'اللون',
    wmNote: 'ملاحظة: خط Helvetica القياسي في PDF يدعم الأحرف اللاتينية/ASCII والأرقام فقط. للنصوص العربية أو العبرية يلزم خط TTF مخصص.',
    wmWarnNonAscii: 'تم اكتشاف أحرف غير ASCII. خط Helvetica المدمج يدعم الأحرف الإنجليزية والأرقام فقط.',
    wmAction: 'تطبيق العلامة المائية وتنزيل',
    metaTitle: 'العنوان',
    metaAuthor: 'المؤلف',
    metaSubject: 'الموضوع',
    metaKeywords: 'الكلمات المفتاحية (مفصولة بفواصل)',
    metaAction: 'حفظ البيانات الوصفية وتنزيل',
    processing: 'جارٍ المعالجة محلياً…',
    doneMerged: 'تم تنزيل ملف PDF المدمج.',
    doneExtracted: 'تم تنزيل الصفحات المستخرجة.',
    doneRotated: 'تم تنزيل الملف المدوّر.',
    doneWatermark: 'تم تنزيل الملف مع العلامة المائية.',
    doneMeta: 'تم تنزيل الملف بالبيانات الوصفية الجديدة.',
    invalidRange: 'لا توجد صفحات صالحة تطابق هذا النطاق.',
    encryptedError: 'تعذر قراءة ملف PDF (قد يكون مشفراً أو تالفاً).',
    needTwoPdfs: 'أضف ملفَي PDF على الأقل للدمج.',
    activeFileLabel: 'الملف النشط',
  },
  ru: {
    title: 'PDF-инструменты — Объединение, Разделение, Поворот, Водяной знак и Метаданные',
    subtitle: 'Объединяйте PDF, извлекайте и поворачивайте страницы, добавляйте водяные знаки и редактируйте метаданные локально.',
    privacy: 'Без загрузки на сервер · Файлы остаются на устройстве · pdf-lib (MIT)',
    tabMerge: 'Объединить',
    tabSplit: 'Разделить / Извлечь',
    tabRotate: 'Повернуть',
    tabWatermark: 'Водяной знак',
    tabMetadata: 'Метаданные',
    uploadMergeBtn: 'Добавить PDF',
    uploadSingleBtn: 'Выбрать PDF',
    dropHint: 'Выберите один или несколько локальных файлов .pdf.',
    noFiles: 'PDF-файлы еще не загружены.',
    pagesWord: 'стр.',
    mergeAction: 'Объединить и скачать PDF',
    clearAll: 'Очистить все',
    moveUp: 'Выше',
    moveDown: 'Ниже',
    remove: 'Удалить',
    rangeLabel: 'Диапазон страниц (напр. 1-3, 5, 7-9)',
    rangeHint: 'Оставьте пустым, чтобы включить все страницы.',
    selectedPages: 'Выбрано страниц',
    extractAction: 'Извлечь и скачать PDF',
    rotationLabel: 'Угол поворота',
    rotationApplyLabel: 'Страницы для поворота',
    rotateAction: 'Повернуть и скачать PDF',
    wmTextLabel: 'Текст водяного знака',
    wmSizeLabel: 'Размер шрифта',
    wmOpacityLabel: 'Прозрачность',
    wmColorLabel: 'Цвет',
    wmNote: 'Примечание: стандартный шрифт Helvetica поддерживает только латиницу/ASCII и цифры. Для кириллицы требуется встроенный TTF-шрифт.',
    wmWarnNonAscii: 'Обнаружены не-ASCII символы. Стандартный Helvetica отображает только латиницу, цифры и базовые знаки.',
    wmAction: 'Нанести водяной знак и скачать',
    metaTitle: 'Заголовок (Title)',
    metaAuthor: 'Автор (Author)',
    metaSubject: 'Тема (Subject)',
    metaKeywords: 'Ключевые слова (через запятую)',
    metaAction: 'Сохранить метаданные и скачать',
    processing: 'Локальная обработка…',
    doneMerged: 'Объединенный PDF скачан.',
    doneExtracted: 'Извлеченный PDF скачан.',
    doneRotated: 'Повернутый PDF скачан.',
    doneWatermark: 'PDF с водяным знаком скачан.',
    doneMeta: 'Обновленный PDF скачан.',
    invalidRange: 'Нет подходящих страниц в указанном диапазоне.',
    encryptedError: 'Невозможно прочитать PDF (файл зашифрован или поврежден).',
    needTwoPdfs: 'Добавьте минимум 2 PDF-файла для объединения.',
    activeFileLabel: 'Активный файл',
  },
};

function downloadBytes(bytes: Uint8Array, filename: string) {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function hexToRgbUnit(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [0.45, 0.45, 0.45];
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return [r, g, b];
}

export default function PdfToolkit() {
  const { lang } = useI18n();
  const c = COPY[lang as keyof typeof COPY] || COPY.en;

  const mergeInputRef = useRef<HTMLInputElement | null>(null);
  const singleInputRef = useRef<HTMLInputElement | null>(null);

  const [tab, setTab] = useState<ToolTab>('merge');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  // Merge list
  const [pdfList, setPdfList] = useState<PdfItem[]>([]);

  // Single-PDF workspace (shared across split/rotate/watermark/metadata)
  const [activePdf, setActivePdf] = useState<PdfItem | null>(null);

  // Split
  const [splitRange, setSplitRange] = useState('1');

  // Rotate
  const [rotateAngle, setRotateAngle] = useState<90 | 180 | 270>(90);
  const [rotateRange, setRotateRange] = useState('');

  // Watermark
  const [wmText, setWmText] = useState('CONFIDENTIAL');
  const [wmSize, setWmSize] = useState(44);
  const [wmOpacity, setWmOpacity] = useState(0.22);
  const [wmColor, setWmColor] = useState('#334155');

  // Metadata
  const [metaTitle, setMetaTitle] = useState('');
  const [metaAuthor, setMetaAuthor] = useState('');
  const [metaSubject, setMetaSubject] = useState('');
  const [metaKeywords, setMetaKeywords] = useState('');

  const clearFeedback = () => {
    setError(null);
    setStatus(null);
  };

  const handleAddMergeFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    clearFeedback();
    setBusy(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const added: PdfItem[] = [];
      for (const file of Array.from(files)) {
        const buffer = await file.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
        added.push({
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          size: file.size,
          pageCount: doc.getPageCount(),
          bytes,
        });
      }
      setPdfList((prev) => [...prev, ...added]);
    } catch {
      setError(c.encryptedError);
    } finally {
      setBusy(false);
    }
  };

  const handleLoadSingleFile = async (file: File | null) => {
    if (!file) return;
    clearFeedback();
    setBusy(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
      const item: PdfItem = {
        id: `${file.name}-${Date.now()}`,
        name: file.name,
        size: file.size,
        pageCount: doc.getPageCount(),
        bytes,
      };
      setActivePdf(item);
      setSplitRange(item.pageCount > 1 ? `1-${Math.min(2, item.pageCount)}` : '1');
      setRotateRange('');
      setMetaTitle(doc.getTitle() || '');
      setMetaAuthor(doc.getAuthor() || '');
      setMetaSubject(doc.getSubject() || '');
      setMetaKeywords(doc.getKeywords() || '');
    } catch {
      setError(c.encryptedError);
    } finally {
      setBusy(false);
    }
  };

  const moveItem = (idx: number, delta: -1 | 1) => {
    setPdfList((prev) => {
      const next = [...prev];
      const target = idx + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const handleMerge = async () => {
    clearFeedback();
    if (pdfList.length < 2) {
      setError(c.needTwoPdfs);
      return;
    }
    setBusy(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const merged = await PDFDocument.create();
      for (const item of pdfList) {
        const src = await PDFDocument.load(item.bytes);
        const copied = await merged.copyPages(src, src.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      const out = await merged.save();
      downloadBytes(out, 'merged-globalcalcpro.pdf');
      trackCalculation('pdf-toolkit', { action: 'merge', files: pdfList.length });
      setStatus(c.doneMerged);
    } catch (err) {
      setError(err instanceof Error ? err.message : c.encryptedError);
    } finally {
      setBusy(false);
    }
  };

  const handleExtract = async () => {
    clearFeedback();
    if (!activePdf) return;
    const indices = parsePageRange(splitRange, activePdf.pageCount);
    if (indices.length === 0) {
      setError(c.invalidRange);
      return;
    }
    setBusy(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const src = await PDFDocument.load(activePdf.bytes);
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(src, indices);
      copied.forEach((p) => outDoc.addPage(p));
      const out = await outDoc.save();
      downloadBytes(out, `${safePdfBaseName(activePdf.name)}-extracted.pdf`);
      trackCalculation('pdf-toolkit', { action: 'split', pages: indices.length });
      setStatus(c.doneExtracted);
    } catch (err) {
      setError(err instanceof Error ? err.message : c.encryptedError);
    } finally {
      setBusy(false);
    }
  };

  const handleRotate = async () => {
    clearFeedback();
    if (!activePdf) return;
    const indices = parsePageRange(rotateRange, activePdf.pageCount);
    if (indices.length === 0) {
      setError(c.invalidRange);
      return;
    }
    setBusy(true);
    try {
      const { PDFDocument, degrees } = await import('pdf-lib');
      const doc = await PDFDocument.load(activePdf.bytes);
      const pages = doc.getPages();
      for (const idx of indices) {
        const page = pages[idx];
        if (!page) continue;
        const current = page.getRotation().angle;
        page.setRotation(degrees((current + rotateAngle) % 360));
      }
      const out = await doc.save();
      downloadBytes(out, `${safePdfBaseName(activePdf.name)}-rotated.pdf`);
      trackCalculation('pdf-toolkit', { action: 'rotate', angle: rotateAngle });
      setStatus(c.doneRotated);
    } catch (err) {
      setError(err instanceof Error ? err.message : c.encryptedError);
    } finally {
      setBusy(false);
    }
  };

  const handleWatermark = async () => {
    clearFeedback();
    if (!activePdf) return;
    const cleanText = wmText.trim();
    if (!cleanText || !isWinAnsiSafe(cleanText)) {
      setError(c.wmWarnNonAscii);
      return;
    }
    setBusy(true);
    try {
      const { PDFDocument, StandardFonts, degrees, rgb } = await import('pdf-lib');
      const doc = await PDFDocument.load(activePdf.bytes);
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const [r, g, b] = hexToRgbUnit(wmColor);
      const pages = doc.getPages();
      for (const page of pages) {
        const { width, height } = page.getSize();
        const textWidth = font.widthOfTextAtSize(cleanText, wmSize);
        const textHeight = font.heightAtSize(wmSize);
        const rad = (40 * Math.PI) / 180;
        const x = width / 2 - (textWidth / 2) * Math.cos(rad) + (textHeight / 2) * Math.sin(rad);
        const y = height / 2 - (textWidth / 2) * Math.sin(rad) - (textHeight / 2) * Math.cos(rad);
        page.drawText(cleanText, {
          x,
          y,
          size: wmSize,
          font,
          color: rgb(r, g, b),
          opacity: wmOpacity,
          rotate: degrees(40),
        });
      }
      const out = await doc.save();
      downloadBytes(out, `${safePdfBaseName(activePdf.name)}-watermarked.pdf`);
      trackCalculation('pdf-toolkit', { action: 'watermark' });
      setStatus(c.doneWatermark);
    } catch (err) {
      setError(err instanceof Error ? err.message : c.encryptedError);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveMetadata = async () => {
    clearFeedback();
    if (!activePdf) return;
    setBusy(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.load(activePdf.bytes);
      doc.setTitle(metaTitle.trim());
      doc.setAuthor(metaAuthor.trim());
      doc.setSubject(metaSubject.trim());
      const kwList = metaKeywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);
      doc.setKeywords(kwList);
      const out = await doc.save();
      downloadBytes(out, `${safePdfBaseName(activePdf.name)}-metadata.pdf`);
      trackCalculation('pdf-toolkit', { action: 'metadata' });
      setStatus(c.doneMeta);
    } catch (err) {
      setError(err instanceof Error ? err.message : c.encryptedError);
    } finally {
      setBusy(false);
    }
  };

  const parsedSplitCount = activePdf ? parsePageRange(splitRange, activePdf.pageCount).length : 0;
  const parsedRotateCount = activePdf ? parsePageRange(rotateRange, activePdf.pageCount).length : 0;
  const wmIsAscii = isWinAnsiSafe(wmText);

  const tabs: Array<{ id: ToolTab; label: string; icon: React.ReactNode }> = [
    { id: 'merge', label: c.tabMerge, icon: <Layers className="w-4 h-4" /> },
    { id: 'split', label: c.tabSplit, icon: <Scissors className="w-4 h-4" /> },
    { id: 'rotate', label: c.tabRotate, icon: <RotateCw className="w-4 h-4" /> },
    { id: 'watermark', label: c.tabWatermark, icon: <Stamp className="w-4 h-4" /> },
    { id: 'metadata', label: c.tabMetadata, icon: <Tag className="w-4 h-4" /> },
  ];

  const renderSingleFilePicker = () => (
    <div className="rounded-xl border border-dashed border-border-subtle bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
          <FileText className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          {activePdf ? (
            <>
              <div className="text-sm font-bold text-on-surface truncate" dir="ltr">
                {activePdf.name}
              </div>
              <div className="text-xs text-text-muted font-mono-num">
                {activePdf.pageCount} {c.pagesWord} · {formatBytes(activePdf.size)}
              </div>
            </>
          ) : (
            <div className="text-xs sm:text-sm text-on-surface-variant">{c.dropHint}</div>
          )}
        </div>
      </div>
      <input
        ref={singleInputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={(e) => {
          void handleLoadSingleFile(e.target.files?.[0] || null);
          e.target.value = '';
        }}
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => singleInputRef.current?.click()}
        className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-surface-container-low border border-border-subtle text-xs font-bold text-on-surface hover:border-secondary cursor-pointer disabled:opacity-50 shrink-0"
      >
        <FolderOpen className="w-4 h-4" />
        <span>{c.uploadSingleBtn}</span>
      </button>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-rose-700 text-white flex items-center justify-center shrink-0">
            <FilePlus2 className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
              {c.title}
            </h1>
            <p className="text-sm sm:text-base text-on-surface-variant">{c.subtitle}</p>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{c.privacy}</span>
            </p>
          </div>
        </div>
      </header>

      {/* Mode Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-1.5 bg-surface-container-low rounded-2xl border border-border-subtle">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              clearFeedback();
            }}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-secondary text-on-secondary shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Feedback Banners */}
      {error && (
        <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-rose-800 dark:text-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
      {status && (
        <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{status}</span>
        </div>
      )}

      {/* Workspace Card */}
      <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-5 sm:p-6 space-y-5">
        {tab === 'merge' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-on-surface-variant">{c.dropHint}</p>
              <div className="flex items-center gap-2">
                <input
                  ref={mergeInputRef}
                  type="file"
                  multiple
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    void handleAddMergeFiles(e.target.files);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => mergeInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary text-on-secondary text-xs font-bold hover:opacity-95 cursor-pointer disabled:opacity-50"
                >
                  <FilePlus2 className="w-4 h-4" />
                  <span>{c.uploadMergeBtn}</span>
                </button>
                {pdfList.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setPdfList([]);
                      clearFeedback();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border-subtle text-xs font-bold text-text-muted hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{c.clearAll}</span>
                  </button>
                )}
              </div>
            </div>

            {pdfList.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border-subtle bg-surface p-8 text-center text-sm text-text-muted">
                {c.noFiles}
              </div>
            ) : (
              <ul className="space-y-2.5">
                {pdfList.map((item, idx) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface px-4 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 h-6 rounded-md bg-secondary/10 text-secondary text-xs font-bold flex items-center justify-center shrink-0 font-mono-num">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-on-surface truncate" dir="ltr">
                          {item.name}
                        </div>
                        <div className="text-xs text-text-muted font-mono-num">
                          {item.pageCount} {c.pagesWord} · {formatBytes(item.size)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveItem(idx, -1)}
                        aria-label={c.moveUp}
                        className="p-1.5 rounded-lg border border-border-subtle text-on-surface-variant hover:text-secondary disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === pdfList.length - 1}
                        onClick={() => moveItem(idx, 1)}
                        aria-label={c.moveDown}
                        className="p-1.5 rounded-lg border border-border-subtle text-on-surface-variant hover:text-secondary disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPdfList((prev) => prev.filter((p) => p.id !== item.id))}
                        aria-label={c.remove}
                        className="p-1.5 rounded-lg border border-border-subtle text-on-surface-variant hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <button
              type="button"
              disabled={busy || pdfList.length < 2}
              onClick={() => void handleMerge()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-secondary text-on-secondary text-sm font-bold hover:opacity-95 cursor-pointer disabled:opacity-50"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <span>{busy ? c.processing : c.mergeAction}</span>
            </button>
          </>
        )}

        {tab === 'split' && (
          <>
            {renderSingleFilePicker()}
            <div className="space-y-2 max-w-md">
              <label className="block text-xs font-bold text-on-surface-variant">{c.rangeLabel}</label>
              <input
                dir="ltr"
                type="text"
                value={splitRange}
                onChange={(e) => setSplitRange(e.target.value)}
                placeholder="1-3, 5, 7-9"
                className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm font-mono-num text-on-surface"
              />
              <p className="text-xs text-text-muted">{c.rangeHint}</p>
              {activePdf && (
                <p className="text-xs font-semibold text-secondary font-mono-num">
                  {c.selectedPages}: {parsedSplitCount} / {activePdf.pageCount}
                </p>
              )}
            </div>
            <button
              type="button"
              disabled={busy || !activePdf || parsedSplitCount === 0}
              onClick={() => void handleExtract()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-secondary text-on-secondary text-sm font-bold hover:opacity-95 cursor-pointer disabled:opacity-50"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Scissors className="w-4 h-4" />}
              <span>{busy ? c.processing : c.extractAction}</span>
            </button>
          </>
        )}

        {tab === 'rotate' && (
          <>
            {renderSingleFilePicker()}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-on-surface-variant">{c.rotationLabel}</label>
                <div className="flex gap-2">
                  {([90, 180, 270] as const).map((deg) => (
                    <button
                      key={deg}
                      type="button"
                      onClick={() => setRotateAngle(deg)}
                      className={`flex-1 py-2 rounded-xl border text-xs font-bold font-mono-num cursor-pointer ${
                        rotateAngle === deg
                          ? 'border-secondary bg-secondary/10 text-secondary'
                          : 'border-border-subtle bg-surface text-on-surface-variant'
                      }`}
                    >
                      {deg}°
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-bold text-on-surface-variant">{c.rotationApplyLabel}</label>
                <input
                  dir="ltr"
                  type="text"
                  value={rotateRange}
                  onChange={(e) => setRotateRange(e.target.value)}
                  placeholder="All pages (or e.g. 1, 3-4)"
                  className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-sm font-mono-num text-on-surface"
                />
                {activePdf && (
                  <p className="text-xs text-text-muted font-mono-num">
                    {c.selectedPages}: {parsedRotateCount} / {activePdf.pageCount}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              disabled={busy || !activePdf || parsedRotateCount === 0}
              onClick={() => void handleRotate()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-secondary text-on-secondary text-sm font-bold hover:opacity-95 cursor-pointer disabled:opacity-50"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCw className="w-4 h-4" />}
              <span>{busy ? c.processing : c.rotateAction}</span>
            </button>
          </>
        )}

        {tab === 'watermark' && (
          <>
            {renderSingleFilePicker()}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="block text-xs font-bold text-on-surface-variant">{c.wmTextLabel}</label>
                <input
                  dir="ltr"
                  type="text"
                  value={wmText}
                  onChange={(e) => setWmText(e.target.value)}
                  placeholder="CONFIDENTIAL"
                  className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-on-surface"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-on-surface-variant">
                  {c.wmSizeLabel}: {wmSize}px
                </label>
                <input
                  type="range"
                  min={18}
                  max={96}
                  value={wmSize}
                  onChange={(e) => setWmSize(Number(e.target.value))}
                  className="w-full accent-secondary"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-on-surface-variant">
                  {c.wmOpacityLabel}: {Math.round(wmOpacity * 100)}%
                </label>
                <input
                  type="range"
                  min={0.05}
                  max={0.8}
                  step={0.05}
                  value={wmOpacity}
                  onChange={(e) => setWmOpacity(Number(e.target.value))}
                  className="w-full accent-secondary"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <label className="text-xs font-bold text-on-surface-variant">{c.wmColorLabel}:</label>
              {['#334155', '#dc2626', '#1d4ed8', '#0f766e', '#111827'].map((col) => (
                <button
                  key={col}
                  type="button"
                  aria-label={`Watermark color ${col}`}
                  onClick={() => setWmColor(col)}
                  className={`w-7 h-7 rounded-lg border-2 cursor-pointer ${
                    wmColor === col ? 'scale-110 border-on-surface' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: col }}
                />
              ))}
            </div>
            <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 p-3 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
              {c.wmNote}
            </div>
            {!wmIsAscii && (
              <p className="text-xs font-semibold text-rose-600">{c.wmWarnNonAscii}</p>
            )}
            <button
              type="button"
              disabled={busy || !activePdf || !wmText.trim() || !wmIsAscii}
              onClick={() => void handleWatermark()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-secondary text-on-secondary text-sm font-bold hover:opacity-95 cursor-pointer disabled:opacity-50"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Stamp className="w-4 h-4" />}
              <span>{busy ? c.processing : c.wmAction}</span>
            </button>
          </>
        )}

        {tab === 'metadata' && (
          <>
            {renderSingleFilePicker()}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-on-surface-variant">{c.metaTitle}</label>
                <input
                  type="text"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-on-surface"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-on-surface-variant">{c.metaAuthor}</label>
                <input
                  type="text"
                  value={metaAuthor}
                  onChange={(e) => setMetaAuthor(e.target.value)}
                  className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-on-surface"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-on-surface-variant">{c.metaSubject}</label>
                <input
                  type="text"
                  value={metaSubject}
                  onChange={(e) => setMetaSubject(e.target.value)}
                  className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-on-surface"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-on-surface-variant">{c.metaKeywords}</label>
                <input
                  type="text"
                  value={metaKeywords}
                  onChange={(e) => setMetaKeywords(e.target.value)}
                  className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-on-surface"
                />
              </div>
            </div>
            <button
              type="button"
              disabled={busy || !activePdf}
              onClick={() => void handleSaveMetadata()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-secondary text-on-secondary text-sm font-bold hover:opacity-95 cursor-pointer disabled:opacity-50"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <span>{busy ? c.processing : c.metaAction}</span>
            </button>
          </>
        )}
      </section>
    </div>
  );
}
