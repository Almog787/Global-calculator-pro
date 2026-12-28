import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { useI18n } from '../../contexts/i18n';
import { useUrlState } from '../../hooks/useUrlState';
import { trackCalculation } from '../../lib/analytics';
import {
  AlertCircle,
  Camera,
  Check,
  Contact,
  Copy,
  Download,
  ImageUp,
  Link2,
  MessageSquare,
  Printer,
  QrCode,
  ScanLine,
  StopCircle,
  Wifi,
} from 'lucide-react';

type QrMode = 'wifi' | 'whatsapp' | 'vcard' | 'url';

const COPY = {
  en: {
    title: 'QR Poster, Wi-Fi Sign & vCard Print Studio',
    subtitle: 'Generate scannable Wi-Fi join signs, WhatsApp links, vCard badges, and A4 posters 100% locally in your browser.',
    modeWifi: 'Wi-Fi Sign',
    modeWhatsapp: 'WhatsApp',
    modeVcard: 'vCard Contact',
    modeUrl: 'URL / Menu',
    posterHeadingLabel: 'Poster Headline',
    posterSubLabel: 'Footer Instruction',
    accentLabel: 'Print Accent Color',
    ssidLabel: 'Wi-Fi Network Name (SSID)',
    passLabel: 'Wi-Fi Password',
    secLabel: 'Security Type',
    waPhoneLabel: 'WhatsApp Phone (with country code)',
    waMsgLabel: 'Pre-filled Message',
    vcNameLabel: 'Full Name',
    vcOrgLabel: 'Company / Role',
    vcPhoneLabel: 'Phone Number',
    vcEmailLabel: 'Email Address',
    urlInputLabel: 'Destination URL',
    downloadPng: 'Download PNG',
    downloadSvg: 'Download SVG',
    printPoster: 'Print A4 Poster',
    scanPrompt: 'Scan with your phone camera',
    payloadLabel: 'Encoded QR Payload',
    wifiDefaultHead: 'Scan to Join Free Wi-Fi',
    wifiDefaultSub: 'Open camera and point at the code to connect automatically',
    tabCreate: 'Create QR Poster',
    tabScan: 'Scan QR / Barcode',
    scanTitle: 'Scan QR Codes & Barcodes Locally',
    scanSubtitle: 'Use your camera or upload an image to decode QR, EAN, UPC, Code 128, Data Matrix, and more — 100% on-device.',
    startCamera: 'Start Camera Scan',
    stopCamera: 'Stop Camera',
    uploadImage: 'Scan from Image',
    decodedLabel: 'Decoded Result',
    copyResult: 'Copy',
    copiedResult: 'Copied',
    useInPoster: 'Use in QR Poster',
    noCameraError: 'Camera access was blocked or unavailable in this browser/iframe. Use "Scan from Image" instead.',
    noCodeFound: 'No readable QR code or barcode was found in that image.',
  },
  he: {
    title: 'מחולל שלטי QR להדפסה, Wi-Fi וכרטיסי ביקור',
    subtitle: 'יצירת שלט סריקה לחיבור אוטומטי ל-Wi-Fi, קישור ישיר לוואטסאפ, כרטיס ביקור דיגיטלי ושלט A4 מוכן להדפסה בדפדפן.',
    modeWifi: 'שלט Wi-Fi',
    modeWhatsapp: 'וואטסאפ',
    modeVcard: 'איש קשר vCard',
    modeUrl: 'קישור / תפריט',
    posterHeadingLabel: 'כותרת השלט להדפסה',
    posterSubLabel: 'טקסט הנחיה בתחתית',
    accentLabel: 'צבע מסגרת הדפסה',
    ssidLabel: 'שם רשת ה-Wi-Fi (SSID)',
    passLabel: 'סיסמת רשת',
    secLabel: 'הצפנה',
    waPhoneLabel: 'מספר טלפון לוואטסאפ (כולל קידומת, למשל 97250...)',
    waMsgLabel: 'הודעה מוכנה מראש',
    vcNameLabel: 'שם מלא',
    vcOrgLabel: 'חברה / תפקיד',
    vcPhoneLabel: 'טלפון',
    vcEmailLabel: 'אימייל',
    urlInputLabel: 'כתובת אתר (URL)',
    downloadPng: 'הורד PNG',
    downloadSvg: 'הורד SVG',
    printPoster: 'הדפס שלט A4 / PDF',
    scanPrompt: 'סרקו עם מצלמת הטלפון',
    payloadLabel: 'תוכן הקוד המקודד',
    wifiDefaultHead: 'סרקו להתחברות ל-Wi-Fi',
    wifiDefaultSub: 'פתחו את המצלמה וכוונו לקוד לחיבור מהיר ללא הקלדה',
    tabCreate: 'יצירת שלט QR',
    tabScan: 'סריקת QR / ברקוד',
    scanTitle: 'סריקת קודי QR וברקודים מקומית',
    scanSubtitle: 'השתמשו במצלמה או העלו תמונה לפענוח QR, EAN, UPC, Code 128, Data Matrix ועוד — 100% במכשיר שלכם.',
    startCamera: 'התחל סריקה מהמצלמה',
    stopCamera: 'עצור מצלמה',
    uploadImage: 'סרוק מתמונה',
    decodedLabel: 'תוצאת הסריקה',
    copyResult: 'העתק',
    copiedResult: 'הועתק',
    useInPoster: 'השתמש במחולל ה-QR',
    noCameraError: 'הגישה למצלמה נחסמה או אינה זמינה בסביבה זו. ניתן להשתמש ב"סרוק מתמונה".',
    noCodeFound: 'לא זוהה קוד QR או ברקוד קריא בתמונה שנבחרה.',
  },
  es: {
    title: 'Estudio de Póster QR, Cartel Wi-Fi y vCard',
    subtitle: 'Crea carteles Wi-Fi escaneables, enlaces de WhatsApp, tarjetas vCard y pósters A4 100% locales en tu navegador.',
    modeWifi: 'Cartel Wi-Fi',
    modeWhatsapp: 'WhatsApp',
    modeVcard: 'Contacto vCard',
    modeUrl: 'URL / Menú',
    posterHeadingLabel: 'Título del Cartel',
    posterSubLabel: 'Instrucción Inferior',
    accentLabel: 'Color de Diseño',
    ssidLabel: 'Nombre de Red (SSID)',
    passLabel: 'Contraseña Wi-Fi',
    secLabel: 'Seguridad',
    waPhoneLabel: 'Teléfono WhatsApp (código país)',
    waMsgLabel: 'Mensaje Predefinido',
    vcNameLabel: 'Nombre Completo',
    vcOrgLabel: 'Empresa / Cargo',
    vcPhoneLabel: 'Teléfono',
    vcEmailLabel: 'Correo Electrónico',
    urlInputLabel: 'URL de Destino',
    downloadPng: 'Descargar PNG',
    downloadSvg: 'Descargar SVG',
    printPoster: 'Imprimir Póster A4',
    scanPrompt: 'Escanea con la cámara de tu móvil',
    payloadLabel: 'Contenido Codificado',
    wifiDefaultHead: 'Escanea para Conectar al Wi-Fi',
    wifiDefaultSub: 'Apunta con la cámara para conectarte automáticamente',
    tabCreate: 'Crear Póster QR',
    tabScan: 'Escanear QR / Código',
    scanTitle: 'Escáner Local de QR y Códigos de Barras',
    scanSubtitle: 'Usa tu cámara o sube una imagen para decodificar QR, EAN, UPC, Code 128 y más — 100% en tu dispositivo.',
    startCamera: 'Iniciar cámara',
    stopCamera: 'Detener cámara',
    uploadImage: 'Escanear desde imagen',
    decodedLabel: 'Resultado decodificado',
    copyResult: 'Copiar',
    copiedResult: 'Copiado',
    useInPoster: 'Usar en Póster QR',
    noCameraError: 'El acceso a la cámara no está disponible o fue bloqueado. Usa "Escanear desde imagen".',
    noCodeFound: 'No se encontró ningún código QR o de barras legible en la imagen.',
  },
  fr: {
    title: 'Studio d’Affiches QR, Panneau Wi-Fi et vCard',
    subtitle: 'Générez affiches Wi-Fi scannables, liens WhatsApp, fiches vCard et posters A4 100% en local sans serveur.',
    modeWifi: 'Panneau Wi-Fi',
    modeWhatsapp: 'WhatsApp',
    modeVcard: 'Fiche vCard',
    modeUrl: 'URL / Menu',
    posterHeadingLabel: 'Titre de l’Affiche',
    posterSubLabel: 'Texte d’Instruction',
    accentLabel: 'Couleur d’Accent',
    ssidLabel: 'Nom du Réseau (SSID)',
    passLabel: 'Mot de Passe Wi-Fi',
    secLabel: 'Sécurité',
    waPhoneLabel: 'Numéro WhatsApp (indicatif pays)',
    waMsgLabel: 'Message Pré-rempli',
    vcNameLabel: 'Nom Complet',
    vcOrgLabel: 'Entreprise / Poste',
    vcPhoneLabel: 'Téléphone',
    vcEmailLabel: 'E-mail',
    urlInputLabel: 'Lien Cible (URL)',
    downloadPng: 'Télécharger PNG',
    downloadSvg: 'Télécharger SVG',
    printPoster: 'Imprimer Affiche A4',
    scanPrompt: 'Scannez avec l’appareil photo',
    payloadLabel: 'Données Encodées',
    wifiDefaultHead: 'Scannez pour Rejoindre le Wi-Fi',
    wifiDefaultSub: 'Ouvrez votre appareil photo et visez le QR code',
    tabCreate: 'Créer Affiche QR',
    tabScan: 'Scanner QR / Code-barres',
    scanTitle: 'Scanner QR et Codes-barres en Local',
    scanSubtitle: 'Utilisez la caméra ou importez une image pour décoder QR, EAN, UPC, Code 128 et plus — 100 % sur votre appareil.',
    startCamera: 'Démarrer la caméra',
    stopCamera: 'Arrêter',
    uploadImage: 'Scanner une image',
    decodedLabel: 'Résultat décodé',
    copyResult: 'Copier',
    copiedResult: 'Copié',
    useInPoster: 'Utiliser dans le Studio',
    noCameraError: 'Caméra indisponible ou refusée dans ce contexte. Utilisez « Scanner une image ».',
    noCodeFound: 'Aucun QR code ou code-barres lisible trouvé dans cette image.',
  },
  ar: {
    title: 'استوديو ملصقات QR ولافتات Wi-Fi وبطاقات vCard',
    subtitle: 'أنشئ لافتات Wi-Fi قابلة للمسح وروابط واتساب وبطاقات vCard وملصقات A4 للطباعة محلياً بالكامل.',
    modeWifi: 'لافتة Wi-Fi',
    modeWhatsapp: 'واتساب',
    modeVcard: 'بطاقة vCard',
    modeUrl: 'رابط / قائمة',
    posterHeadingLabel: 'عنوان الملصق',
    posterSubLabel: 'نص الإرشاد السفلي',
    accentLabel: 'لون الإطار',
    ssidLabel: 'اسم الشبكة (SSID)',
    passLabel: 'كلمة المرور',
    secLabel: 'نوع التشفير',
    waPhoneLabel: 'رقم واتساب (مع رمز الدولة)',
    waMsgLabel: 'الرسالة التلقائية',
    vcNameLabel: 'الاسم الكامل',
    vcOrgLabel: 'الشركة / المسمى',
    vcPhoneLabel: 'رقم الهاتف',
    vcEmailLabel: 'البريد الإلكتروني',
    urlInputLabel: 'الرابط (URL)',
    downloadPng: 'تنزيل PNG',
    downloadSvg: 'تنزيل SVG',
    printPoster: 'طباعة ملصق A4',
    scanPrompt: 'امسح الرمز بكاميرا الهاتف',
    payloadLabel: 'البيانات المرمزة',
    wifiDefaultHead: 'امسح للاتصال بشبكة Wi-Fi',
    wifiDefaultSub: 'افتح الكاميرا ووجّهها نحو الرمز للاتصال مباشرة',
    tabCreate: 'إنشاء ملصق QR',
    tabScan: 'مسح QR / باركود',
    scanTitle: 'ماسح رموز QR والباركود محلياً',
    scanSubtitle: 'استخدم الكاميرا أو ارفع صورة لفك تشفير QR وEAN وUPC وCode 128 والمزيد على جهازك مباشرة.',
    startCamera: 'تشغيل الكاميرا',
    stopCamera: 'إيقاف الكاميرا',
    uploadImage: 'مسح من صورة',
    decodedLabel: 'النتيجة المفككة',
    copyResult: 'نسخ',
    copiedResult: 'تم النسخ',
    useInPoster: 'استخدام في الملصق',
    noCameraError: 'الكاميرا غير متاحة أو تم رفض الإذن. استخدم خيار "مسح من صورة".',
    noCodeFound: 'لم يتم العثور على رمز QR أو باركود مقروء في هذه الصورة.',
  },
  ru: {
    title: 'Конструктор QR-постеров, Wi-Fi табличек и vCard',
    subtitle: 'Создавайте сканируемые таблички Wi-Fi, ссылки WhatsApp, визитки vCard и плакаты А4 локально в браузере.',
    modeWifi: 'Wi-Fi плакат',
    modeWhatsapp: 'WhatsApp',
    modeVcard: 'Визитка vCard',
    modeUrl: 'Ссылка / Меню',
    posterHeadingLabel: 'Заголовок плаката',
    posterSubLabel: 'Подпись снизу',
    accentLabel: 'Цвет рамки',
    ssidLabel: 'Имя сети Wi-Fi (SSID)',
    passLabel: 'Пароль Wi-Fi',
    secLabel: 'Защита',
    waPhoneLabel: 'Номер WhatsApp (с кодом страны)',
    waMsgLabel: 'Готовое сообщение',
    vcNameLabel: 'Имя и фамилия',
    vcOrgLabel: 'Компания / должность',
    vcPhoneLabel: 'Телефон',
    vcEmailLabel: 'Email',
    urlInputLabel: 'Целевой URL',
    downloadPng: 'Скачать PNG',
    downloadSvg: 'Скачать SVG',
    printPoster: 'Печать плаката A4',
    scanPrompt: 'Наведите камеру смартфона',
    payloadLabel: 'Содержимое QR-кода',
    wifiDefaultHead: 'Сканируйте для входа в Wi-Fi',
    wifiDefaultSub: 'Наведите камеру телефона на код для быстрого подключения',
    tabCreate: 'Создать QR-постер',
    tabScan: 'Сканировать QR / штрихкод',
    scanTitle: 'Локальный сканер QR и штрихкодов',
    scanSubtitle: 'Сканируйте с камеры или из файла изображения (QR, EAN, UPC, Code 128, Data Matrix) прямо в браузере.',
    startCamera: 'Запустить камеру',
    stopCamera: 'Остановить',
    uploadImage: 'Сканировать из фото',
    decodedLabel: 'Результат сканирования',
    copyResult: 'Копировать',
    copiedResult: 'Скопировано',
    useInPoster: 'Открыть в генераторе',
    noCameraError: 'Доступ к камере заблокирован или недоступен. Используйте «Сканировать из фото».',
    noCodeFound: 'На изображении не найден читаемый QR-код или штрихкод.',
  },
};

function escapeWifiField(v: string) {
  return v.replace(/([\\;,:"])/g, '\\$1');
}

export default function QrPosterStudio() {
  const { lang } = useI18n();
  const c = COPY[lang as keyof typeof COPY] || COPY.en;

  const [mode, setMode] = useUrlState<QrMode>('mode', 'wifi');
  const [heading, setHeading] = useUrlState('heading', c.wifiDefaultHead);
  const [subline, setSubline] = useUrlState('sub', c.wifiDefaultSub);
  const [accent, setAccent] = useUrlState('accent', '#0f766e');

  const [ssid, setSsid] = useUrlState('ssid', 'Guest_WiFi');
  const [wifiPass, setWifiPass] = useUrlState('pass', 'Welcome2026');
  const [wifiSec, setWifiSec] = useUrlState<'WPA' | 'WEP' | 'nopass'>('sec', 'WPA');

  const [waPhone, setWaPhone] = useUrlState('wa', '15551234567');
  const [waMsg, setWaMsg] = useUrlState('msg', 'Hi! I scanned your QR code.');

  const [vcName, setVcName] = useUrlState('name', 'Alex Cohen');
  const [vcOrg, setVcOrg] = useUrlState('org', 'Studio Lead');
  const [vcPhone, setVcPhone] = useUrlState('phone', '+15551234567');
  const [vcEmail, setVcEmail] = useUrlState('email', 'hello@example.com');

  const [targetUrl, setTargetUrl] = useUrlState('url', 'https://globalcalcpro.com/');

  const [pngDataUrl, setPngDataUrl] = useState<string>('');
  const [svgMarkup, setSvgMarkup] = useState<string>('');

  // Scanner state (lazy-loaded html5-qrcode)
  const [studioTab, setStudioTab] = useState<'create' | 'scan'>('create');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState('');
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanCopied, setScanCopied] = useState(false);
  const scannerRef = useRef<{ stop: () => Promise<void>; clear: () => void } | null>(null);
  const scanFileInputRef = useRef<HTMLInputElement | null>(null);
  const readerElementId = 'gcp-qr-reader-region';

  const stopCameraScan = async () => {
    const inst = scannerRef.current;
    scannerRef.current = null;
    setIsScanning(false);
    if (inst) {
      try {
        await inst.stop();
      } catch {
        // ignore if already stopped
      }
      try {
        inst.clear();
      } catch {
        // ignore cleanup error
      }
    }
  };

  useEffect(() => {
    return () => {
      void stopCameraScan();
    };
  }, []);

  const startCameraScan = async () => {
    setScanError(null);
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      await stopCameraScan();
      const instance = new Html5Qrcode(readerElementId);
      scannerRef.current = instance;
      setIsScanning(true);
      await instance.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          setScanResult(decodedText);
          trackCalculation('qr-poster-studio', { mode: 'scan', source: 'camera' });
          void stopCameraScan();
        },
        () => {
          // frame miss; keep scanning silently
        }
      );
    } catch {
      setIsScanning(false);
      scannerRef.current = null;
      setScanError(c.noCameraError);
    }
  };

  const handleScanImageFile = async (file: File | null) => {
    if (!file) return;
    setScanError(null);
    setScanResult('');
    try {
      await stopCameraScan();
      const { Html5Qrcode } = await import('html5-qrcode');
      const instance = new Html5Qrcode('gcp-qr-file-hidden');
      const decoded = await instance.scanFile(file, true);
      setScanResult(decoded);
      trackCalculation('qr-poster-studio', { mode: 'scan', source: 'file' });
      try {
        instance.clear();
      } catch {
        // ignore
      }
    } catch {
      setScanError(c.noCodeFound);
    }
  };

  const handleCopyScanResult = async () => {
    if (!scanResult) return;
    try {
      await navigator.clipboard.writeText(scanResult);
      setScanCopied(true);
      window.setTimeout(() => setScanCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleUseInPoster = () => {
    if (!scanResult) return;
    const text = scanResult.trim();
    if (/^WIFI:/i.test(text)) {
      const sMatch = text.match(/S:([^;]*)/i);
      const pMatch = text.match(/P:([^;]*)/i);
      const tMatch = text.match(/T:([^;]*)/i);
      setMode('wifi');
      if (sMatch) setSsid(sMatch[1].replace(/\\([\\;,:"])/g, '$1'));
      if (pMatch) setWifiPass(pMatch[1].replace(/\\([\\;,:"])/g, '$1'));
      if (tMatch && (tMatch[1] === 'WPA' || tMatch[1] === 'WEP' || tMatch[1] === 'nopass')) {
        setWifiSec(tMatch[1]);
      }
    } else if (/^https?:\/\/wa\.me\//i.test(text)) {
      const numMatch = text.match(/wa\.me\/(\d+)/i);
      setMode('whatsapp');
      if (numMatch) setWaPhone(numMatch[1]);
    } else {
      setMode('url');
      setTargetUrl(text);
    }
    setStudioTab('create');
  };

  const qrPayload = (() => {
    if (mode === 'wifi') {
      const cleanSsid = escapeWifiField(ssid || 'WiFi');
      const cleanPass = wifiSec === 'nopass' ? '' : escapeWifiField(wifiPass);
      return `WIFI:T:${wifiSec};S:${cleanSsid};P:${cleanPass};;`;
    }
    if (mode === 'whatsapp') {
      const digits = (waPhone || '').replace(/\D/g, '');
      const q = waMsg ? `?text=${encodeURIComponent(waMsg)}` : '';
      return `https://wa.me/${digits || '15551234567'}${q}`;
    }
    if (mode === 'vcard') {
      return [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `FN:${vcName}`,
        vcOrg ? `ORG:${vcOrg}` : '',
        vcPhone ? `TEL:${vcPhone}` : '',
        vcEmail ? `EMAIL:${vcEmail}` : '',
        'END:VCARD',
      ]
        .filter(Boolean)
        .join('\n');
    }
    return targetUrl || 'https://globalcalcpro.com/';
  })();

  useEffect(() => {
    let cancelled = false;
    async function buildQr() {
      try {
        const [png, svg] = await Promise.all([
          QRCode.toDataURL(qrPayload, {
            width: 560,
            margin: 2,
            color: { dark: '#111827', light: '#ffffff' },
            errorCorrectionLevel: 'M',
          }),
          QRCode.toString(qrPayload, {
            type: 'svg',
            margin: 2,
            color: { dark: '#111827', light: '#ffffff' },
            errorCorrectionLevel: 'M',
          }),
        ]);
        if (!cancelled) {
          setPngDataUrl(png);
          setSvgMarkup(svg);
        }
      } catch {
        // ignore invalid intermediate input
      }
    }
    buildQr();
    return () => {
      cancelled = true;
    };
  }, [qrPayload]);

  const handleDownloadPng = () => {
    if (!pngDataUrl) return;
    trackCalculation('qr-poster-studio', { mode, format: 'png' });
    const a = document.createElement('a');
    a.href = pngDataUrl;
    a.download = `qr-${mode}-poster.png`;
    a.click();
  };

  const handleDownloadSvg = () => {
    if (!svgMarkup) return;
    trackCalculation('qr-poster-studio', { mode, format: 'svg' });
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qr-${mode}-vector.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    trackCalculation('qr-poster-studio', { mode, format: 'print' });
    window.print();
  };

  const modes: Array<{ id: QrMode; label: string; icon: React.ReactNode }> = [
    { id: 'wifi', label: c.modeWifi, icon: <Wifi className="w-4 h-4" /> },
    { id: 'whatsapp', label: c.modeWhatsapp, icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'vcard', label: c.modeVcard, icon: <Contact className="w-4 h-4" /> },
    { id: 'url', label: c.modeUrl, icon: <Link2 className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2 print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-teal-700 text-white flex items-center justify-center shrink-0">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
              {c.title}
            </h1>
            <p className="text-sm sm:text-base text-on-surface-variant">{c.subtitle}</p>
          </div>
        </div>
      </header>

      {/* Studio Switcher: Create Poster vs Scan QR / Barcode */}
      <div className="grid grid-cols-2 gap-2 p-1.5 bg-surface-container-low rounded-2xl border border-border-subtle max-w-md print:hidden">
        <button
          type="button"
          onClick={() => {
            void stopCameraScan();
            setStudioTab('create');
          }}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            studioTab === 'create'
              ? 'bg-secondary text-on-secondary shadow-xs'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>{c.tabCreate}</span>
        </button>
        <button
          type="button"
          onClick={() => setStudioTab('scan')}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            studioTab === 'scan'
              ? 'bg-secondary text-on-secondary shadow-xs'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <ScanLine className="w-4 h-4" />
          <span>{c.tabScan}</span>
        </button>
      </div>

      {studioTab === 'scan' ? (
        <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-5 sm:p-6 space-y-5 max-w-2xl">
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-on-surface">{c.scanTitle}</h2>
            <p className="text-sm text-on-surface-variant">{c.scanSubtitle}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            {!isScanning ? (
              <button
                type="button"
                onClick={() => void startCameraScan()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary text-on-secondary text-xs font-bold cursor-pointer hover:opacity-95"
              >
                <Camera className="w-4 h-4" />
                <span>{c.startCamera}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void stopCameraScan()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-700 text-white text-xs font-bold cursor-pointer hover:bg-rose-800"
              >
                <StopCircle className="w-4 h-4" />
                <span>{c.stopCamera}</span>
              </button>
            )}

            <input
              ref={scanFileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                void handleScanImageFile(e.target.files?.[0] || null);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => scanFileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface border border-border-subtle text-on-surface text-xs font-bold cursor-pointer hover:border-secondary"
            >
              <ImageUp className="w-4 h-4" />
              <span>{c.uploadImage}</span>
            </button>
          </div>

          <div
            id={readerElementId}
            className={`w-full max-w-sm rounded-xl overflow-hidden border border-border-subtle bg-surface ${
              isScanning ? 'min-h-[240px]' : 'hidden'
            }`}
          />
          <div id="gcp-qr-file-hidden" className="hidden" />

          {scanError && (
            <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{scanError}</span>
            </div>
          )}

          {scanResult && (
            <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20 p-4 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                {c.decodedLabel}
              </div>
              <div
                dir="ltr"
                className="rounded-lg bg-surface border border-border-subtle p-3 font-mono-num text-sm break-all text-on-surface"
              >
                {scanResult}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyScanResult()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border-subtle bg-surface text-xs font-bold text-on-surface hover:border-secondary cursor-pointer"
                >
                  {scanCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{scanCopied ? c.copiedResult : c.copyResult}</span>
                </button>
                <button
                  type="button"
                  onClick={handleUseInPoster}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-secondary text-on-secondary text-xs font-bold cursor-pointer hover:opacity-95"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>{c.useInPoster}</span>
                </button>
              </div>
            </div>
          )}
        </section>
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls Column */}
        <section className="lg:col-span-6 bg-surface-container-lowest border border-border-subtle rounded-2xl p-5 sm:p-6 space-y-5 print:hidden">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1 bg-surface-container-low rounded-xl border border-border-subtle">
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  mode === m.id
                    ? 'bg-secondary text-on-secondary shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {m.icon}
                <span>{m.label}</span>
              </button>
            ))}
          </div>

          {mode === 'wifi' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.ssidLabel}</label>
                <input
                  type="text"
                  value={ssid}
                  onChange={(e) => setSsid(e.target.value)}
                  className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-on-surface"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.passLabel}</label>
                  <input
                    type="text"
                    value={wifiPass}
                    disabled={wifiSec === 'nopass'}
                    onChange={(e) => setWifiPass(e.target.value)}
                    className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-on-surface disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.secLabel}</label>
                  <select
                    value={wifiSec}
                    onChange={(e) => setWifiSec(e.target.value as 'WPA' | 'WEP' | 'nopass')}
                    className="w-full rounded-xl border border-border-subtle bg-surface px-3 py-2.5 text-sm text-on-surface"
                  >
                    <option value="WPA">WPA/WPA2</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">Open</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {mode === 'whatsapp' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.waPhoneLabel}</label>
                <input
                  type="text"
                  value={waPhone}
                  onChange={(e) => setWaPhone(e.target.value)}
                  placeholder="972501234567"
                  className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-on-surface"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.waMsgLabel}</label>
                <input
                  type="text"
                  value={waMsg}
                  onChange={(e) => setWaMsg(e.target.value)}
                  className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-on-surface"
                />
              </div>
            </div>
          )}

          {mode === 'vcard' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.vcNameLabel}</label>
                <input
                  type="text"
                  value={vcName}
                  onChange={(e) => setVcName(e.target.value)}
                  className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-on-surface"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.vcOrgLabel}</label>
                <input
                  type="text"
                  value={vcOrg}
                  onChange={(e) => setVcOrg(e.target.value)}
                  className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-on-surface"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.vcPhoneLabel}</label>
                <input
                  type="text"
                  value={vcPhone}
                  onChange={(e) => setVcPhone(e.target.value)}
                  className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-on-surface"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.vcEmailLabel}</label>
                <input
                  type="email"
                  value={vcEmail}
                  onChange={(e) => setVcEmail(e.target.value)}
                  className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-on-surface"
                />
              </div>
            </div>
          )}

          {mode === 'url' && (
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.urlInputLabel}</label>
              <input
                type="url"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-on-surface"
              />
            </div>
          )}

          <div className="pt-3 border-t border-border-subtle space-y-3">
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.posterHeadingLabel}</label>
              <input
                type="text"
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-on-surface"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-1">{c.posterSubLabel}</label>
              <input
                type="text"
                value={subline}
                onChange={(e) => setSubline(e.target.value)}
                className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-on-surface"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-1.5">{c.accentLabel}</label>
              <div className="flex items-center gap-2.5">
                {['#0f766e', '#1d4ed8', '#111827', '#b45309', '#be123c'].map((col) => (
                  <button
                    key={col}
                    type="button"
                    aria-label={`Select accent ${col}`}
                    onClick={() => setAccent(col)}
                    className={`w-8 h-8 rounded-lg border-2 cursor-pointer transition-transform ${
                      accent === col ? 'scale-110 border-on-surface' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: col }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary text-on-secondary text-xs font-bold cursor-pointer hover:opacity-95"
            >
              <Download className="w-4 h-4" />
              <span>{c.downloadPng}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface border border-border-subtle text-on-surface text-xs font-bold cursor-pointer hover:border-secondary"
            >
              <Download className="w-4 h-4" />
              <span>{c.downloadSvg}</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-low border border-border-subtle text-on-surface text-xs font-bold cursor-pointer hover:border-secondary"
            >
              <Printer className="w-4 h-4" />
              <span>{c.printPoster}</span>
            </button>
          </div>
        </section>

        {/* Printable Poster Preview */}
        <section className="lg:col-span-6 flex justify-center">
          <div
            className="w-full max-w-md bg-white text-stone-900 rounded-2xl border-4 p-7 sm:p-9 shadow-lg text-center space-y-5 print:shadow-none print:max-w-lg print:mx-auto"
            style={{ borderColor: accent }}
          >
            <div
              className="inline-block px-3 py-1 rounded-md text-xs font-extrabold tracking-wide uppercase text-white"
              style={{ backgroundColor: accent }}
            >
              {c.scanPrompt}
            </div>
            <h2 className="text-2xl font-extrabold text-stone-900 leading-tight">{heading}</h2>
            <div className="flex justify-center p-3 bg-white border border-stone-200 rounded-xl">
              {pngDataUrl ? (
                <img
                  src={pngDataUrl}
                  alt={`${heading} QR Code`}
                  className="w-56 h-56 sm:w-64 sm:h-64 object-contain"
                />
              ) : (
                <div className="w-56 h-56 flex items-center justify-center text-xs text-stone-500">...</div>
              )}
            </div>
            {mode === 'wifi' && (
              <div className="text-sm text-stone-800 bg-stone-50 border border-stone-200 rounded-xl p-3 space-y-1 font-mono">
                <div>
                  <strong>Network:</strong> {ssid}
                </div>
                {wifiSec !== 'nopass' && (
                  <div>
                    <strong>Password:</strong> {wifiPass}
                  </div>
                )}
              </div>
            )}
            <p className="text-sm text-stone-600 leading-relaxed">{subline}</p>
            <div className="pt-3 border-t border-stone-200 text-[11px] text-stone-500 print:hidden">
              <span className="font-semibold">{c.payloadLabel}:</span>{' '}
              <span className="break-all font-mono">{qrPayload}</span>
            </div>
          </div>
        </section>
      </div>
      )}
    </div>
  );
}
