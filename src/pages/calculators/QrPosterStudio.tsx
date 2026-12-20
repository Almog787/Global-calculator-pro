import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { useI18n } from '../../contexts/i18n';
import { useUrlState } from '../../hooks/useUrlState';
import { trackCalculation } from '../../lib/analytics';
import { Download, Printer, QrCode, Wifi, MessageSquare, Contact, Link2 } from 'lucide-react';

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
    </div>
  );
}
