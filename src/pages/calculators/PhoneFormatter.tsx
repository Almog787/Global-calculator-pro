import React, { useMemo, useState } from 'react';
import {
  findPhoneNumbersInText,
  parsePhoneNumberFromString,
  type CountryCode,
} from 'libphonenumber-js';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  MessageSquare,
  Phone,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useI18n } from '../../contexts/i18n';
import { trackCalculation } from '../../lib/analytics';
import { sanitizeExcelCell } from '../../lib/export/excelExport';

const COUNTRIES: Array<{ code: CountryCode; label: string }> = [
  { code: 'US', label: 'US (+1)' },
  { code: 'IL', label: 'IL (+972)' },
  { code: 'GB', label: 'GB (+44)' },
  { code: 'DE', label: 'DE (+49)' },
  { code: 'FR', label: 'FR (+33)' },
  { code: 'ES', label: 'ES (+34)' },
  { code: 'IT', label: 'IT (+39)' },
  { code: 'NL', label: 'NL (+31)' },
  { code: 'CA', label: 'CA (+1)' },
  { code: 'AU', label: 'AU (+61)' },
  { code: 'AE', label: 'AE (+971)' },
  { code: 'SA', label: 'SA (+966)' },
  { code: 'RU', label: 'RU (+7)' },
  { code: 'BR', label: 'BR (+55)' },
  { code: 'MX', label: 'MX (+52)' },
  { code: 'IN', label: 'IN (+91)' },
];

const COPY = {
  en: {
    title: 'International Phone Formatter, Validator & WhatsApp Link Generator',
    subtitle: 'Validate and format phone numbers to E.164, build tel:/WhatsApp links, and extract phone numbers from bulk text locally.',
    privacy: '100% browser processing · No numbers sent to any server · libphonenumber-js (MIT)',
    tabSingle: 'Validate & Format',
    tabBulk: 'Bulk Text Extractor',
    countryLabel: 'Default Country',
    phoneLabel: 'Phone Number',
    phonePlaceholder: 'e.g. 050-123-4567 or +1 (415) 555-2671',
    waMsgLabel: 'Optional WhatsApp Pre-filled Message',
    waMsgPlaceholder: 'Hi! I have a quick question.',
    validBadge: 'Valid Phone Number',
    possibleBadge: 'Possible Format (verify digits)',
    invalidBadge: 'Invalid Phone Number',
    countryOut: 'Detected Country',
    dialCodeOut: 'Calling Code',
    e164Out: 'E.164 (Standard)',
    intlOut: 'International',
    natOut: 'National',
    rfcOut: 'RFC 3966 (tel:)',
    waLinkOut: 'WhatsApp Link (wa.me)',
    openTel: 'Call (tel:)',
    openWa: 'Open WhatsApp',
    copyBtn: 'Copy',
    copiedBtn: 'Copied',
    bulkLabel: 'Paste Text, Emails, or Notes',
    bulkPlaceholder: 'Call Alice at 050-1234567, US office +1 415 555 2671, or UK support +44 20 7946 0958.',
    bulkFound: 'Numbers extracted',
    bulkNone: 'No phone numbers detected in the text yet.',
    exportCsv: 'Export CSV',
    copyAll: 'Copy All (E.164)',
    colNumber: 'E.164 Number',
    colIntl: 'International',
    colCountry: 'Country',
    colRaw: 'Raw Match',
  },
  he: {
    title: 'פורמט ואימות מספרי טלפון בינלאומיים ומחולל קישור וואטסאפ',
    subtitle: 'אמתו והמירו מספרים לתקן E.164, צרו קישורי tel: ו־WhatsApp (wa.me), וחלצו מספרי טלפון מטקסט חופשי בדפדפן.',
    privacy: 'עיבוד מקומי 100% בדפדפן · אף מספר לא נשלח לשרת · libphonenumber-js (MIT)',
    tabSingle: 'אימות ופורמט',
    tabBulk: 'חילוץ מטקסט',
    countryLabel: 'מדינת ברירת מחדל',
    phoneLabel: 'מספר טלפון',
    phonePlaceholder: 'למשל 050-123-4567 או +1 (415) 555-2671',
    waMsgLabel: 'הודעה מוכנה מראש לוואטסאפ (אופציונלי)',
    waMsgPlaceholder: 'היי! אשמח לשאול שאלה קצרה.',
    validBadge: 'מספר טלפון תקין',
    possibleBadge: 'אפשרי (כדאי לוודא ספרות)',
    invalidBadge: 'מספר טלפון לא תקין',
    countryOut: 'מדינה מזוהה',
    dialCodeOut: 'קידומת מדינה',
    e164Out: 'תקן E.164 בינלאומי',
    intlOut: 'פורמט בינלאומי',
    natOut: 'פורמט מקומי',
    rfcOut: 'קישור RFC 3966 (tel:)',
    waLinkOut: 'קישור וואטסאפ (wa.me)',
    openTel: 'חייג (tel:)',
    openWa: 'פתח בוואטסאפ',
    copyBtn: 'העתק',
    copiedBtn: 'הועתק',
    bulkLabel: 'הדביקו טקסט, מיילים או הערות',
    bulkPlaceholder: 'צרו קשר עם דני 050-1234567, משרד ארה״ב +1 415 555 2671, או לונדון +44 20 7946 0958.',
    bulkFound: 'מספרים שחולצו',
    bulkNone: 'לא זוהו מספרי טלפון בטקסט עדיין.',
    exportCsv: 'ייצוא CSV',
    copyAll: 'העתק הכל (E.164)',
    colNumber: 'מספר E.164',
    colIntl: 'בינלאומי',
    colCountry: 'מדינה',
    colRaw: 'מקור בטקסט',
  },
  es: {
    title: 'Formateador y Validador de Teléfonos Internacionales y WhatsApp',
    subtitle: 'Valida y convierte números a E.164, genera enlaces tel:/WhatsApp y extrae teléfonos de texto masivo localmente.',
    privacy: '100% en tu navegador · Sin envío de datos · libphonenumber-js (MIT)',
    tabSingle: 'Validar y Formatear',
    tabBulk: 'Extractor Masivo',
    countryLabel: 'País predeterminado',
    phoneLabel: 'Número de teléfono',
    phonePlaceholder: 'ej. 612 345 678 o +1 (415) 555-2671',
    waMsgLabel: 'Mensaje predefinido de WhatsApp (opcional)',
    waMsgPlaceholder: 'Hola, tengo una pregunta rápida.',
    validBadge: 'Número válido',
    possibleBadge: 'Posible formato (revisar)',
    invalidBadge: 'Número inválido',
    countryOut: 'País detectado',
    dialCodeOut: 'Prefijo',
    e164Out: 'E.164 (Estándar)',
    intlOut: 'Internacional',
    natOut: 'Nacional',
    rfcOut: 'RFC 3966 (tel:)',
    waLinkOut: 'Enlace WhatsApp (wa.me)',
    openTel: 'Llamar (tel:)',
    openWa: 'Abrir WhatsApp',
    copyBtn: 'Copiar',
    copiedBtn: 'Copiado',
    bulkLabel: 'Pega texto, correos o notas',
    bulkPlaceholder: 'Llama al +34 612 345 678 o oficina US +1 415 555 2671.',
    bulkFound: 'Números encontrados',
    bulkNone: 'No se detectaron teléfonos en el texto.',
    exportCsv: 'Exportar CSV',
    copyAll: 'Copiar todos (E.164)',
    colNumber: 'E.164',
    colIntl: 'Internacional',
    colCountry: 'País',
    colRaw: 'Texto original',
  },
  fr: {
    title: 'Formateur et Validateur de Téléphones Internationaux & Lien WhatsApp',
    subtitle: 'Validez et formatez vos numéros en E.164, créez des liens tel:/WhatsApp et extrayez des numéros d’un texte.',
    privacy: '100 % local · Aucun numéro envoyé · libphonenumber-js (MIT)',
    tabSingle: 'Valider & Formater',
    tabBulk: 'Extraction de Texte',
    countryLabel: 'Pays par défaut',
    phoneLabel: 'Numéro de téléphone',
    phonePlaceholder: 'ex. 06 12 34 56 78 ou +1 415 555 2671',
    waMsgLabel: 'Message WhatsApp pré-rempli (optionnel)',
    waMsgPlaceholder: 'Bonjour, j’ai une question rapide.',
    validBadge: 'Numéro valide',
    possibleBadge: 'Format possible (à vérifier)',
    invalidBadge: 'Numéro invalide',
    countryOut: 'Pays détecté',
    dialCodeOut: 'Indicatif',
    e164Out: 'E.164 (Standard)',
    intlOut: 'International',
    natOut: 'National',
    rfcOut: 'RFC 3966 (tel:)',
    waLinkOut: 'Lien WhatsApp (wa.me)',
    openTel: 'Appeler (tel:)',
    openWa: 'Ouvrir WhatsApp',
    copyBtn: 'Copier',
    copiedBtn: 'Copié',
    bulkLabel: 'Collez du texte, des e-mails ou des notes',
    bulkPlaceholder: 'Contact FR 06 12 34 56 78, US +1 415 555 2671, UK +44 20 7946 0958.',
    bulkFound: 'Numéros extraits',
    bulkNone: 'Aucun numéro détecté dans ce texte.',
    exportCsv: 'Exporter CSV',
    copyAll: 'Tout copier (E.164)',
    colNumber: 'E.164',
    colIntl: 'International',
    colCountry: 'Pays',
    colRaw: 'Extrait',
  },
  ar: {
    title: 'منسّق ومدقق أرقام الهواتف الدولية ومولد روابط واتساب',
    subtitle: 'تحقق من الأرقام ونسّقها وفق معيار E.164، وأنشئ روابط tel:/WhatsApp واستخرج الأرقام من النصوص محلياً.',
    privacy: 'معالجة 100% في المتصفح · لا يتم إرسال أي رقم للخادم · libphonenumber-js (MIT)',
    tabSingle: 'تحقق وتنسيق',
    tabBulk: 'استخراج من نص',
    countryLabel: 'الدولة الافتراضية',
    phoneLabel: 'رقم الهاتف',
    phonePlaceholder: 'مثال: +971 50 123 4567 أو +1 415 555 2671',
    waMsgLabel: 'رسالة واتساب جاهزة (اختياري)',
    waMsgPlaceholder: 'مرحباً، لدي سؤال سريع.',
    validBadge: 'رقم هاتف صحيح',
    possibleBadge: 'صيغة محتملة (يرجى التحقق)',
    invalidBadge: 'رقم هاتف غير صحيح',
    countryOut: 'الدولة المكتشفة',
    dialCodeOut: 'رمز الدولة',
    e164Out: 'صيغة E.164 القياسية',
    intlOut: 'دولي',
    natOut: 'محلي',
    rfcOut: 'RFC 3966 (tel:)',
    waLinkOut: 'رابط واتساب (wa.me)',
    openTel: 'اتصال (tel:)',
    openWa: 'فتح واتساب',
    copyBtn: 'نسخ',
    copiedBtn: 'تم النسخ',
    bulkLabel: 'الصق نصاً أو رسائل أو ملاحظات',
    bulkPlaceholder: 'تواصل مع الدعم +971 50 123 4567 أو المكتب الأمريكي +1 415 555 2671.',
    bulkFound: 'الأرقام المستخرجة',
    bulkNone: 'لم يتم العثور على أرقام هواتف في النص.',
    exportCsv: 'تصدير CSV',
    copyAll: 'نسخ الكل (E.164)',
    colNumber: 'E.164',
    colIntl: 'دولي',
    colCountry: 'الدولة',
    colRaw: 'النص الأصلي',
  },
  ru: {
    title: 'Форматер и валидатор международных номеров и ссылок WhatsApp',
    subtitle: 'Проверяйте и приводите номера к формату E.164, создавайте ссылки tel:/WhatsApp и извлекайте телефоны из текста.',
    privacy: '100% локально в браузере · Без отправки на сервер · libphonenumber-js (MIT)',
    tabSingle: 'Проверка и формат',
    tabBulk: 'Извлечение из текста',
    countryLabel: 'Страна по умолчанию',
    phoneLabel: 'Номер телефона',
    phonePlaceholder: 'напр. +7 916 123-45-67 или +1 415 555 2671',
    waMsgLabel: 'Готовое сообщение WhatsApp (необязательно)',
    waMsgPlaceholder: 'Здравствуйте! У меня короткий вопрос.',
    validBadge: 'Корректный номер',
    possibleBadge: 'Возможный формат (проверьте)',
    invalidBadge: 'Некорректный номер',
    countryOut: 'Страна',
    dialCodeOut: 'Код страны',
    e164Out: 'E.164 (Стандарт)',
    intlOut: 'Международный',
    natOut: 'Национальный',
    rfcOut: 'RFC 3966 (tel:)',
    waLinkOut: 'Ссылка WhatsApp (wa.me)',
    openTel: 'Позвонить (tel:)',
    openWa: 'Открыть WhatsApp',
    copyBtn: 'Копировать',
    copiedBtn: 'Скопировано',
    bulkLabel: 'Вставьте текст, письма или заметки',
    bulkPlaceholder: 'Офис +1 415 555 2671, Лондон +44 20 7946 0958, контакт +7 916 123-45-67.',
    bulkFound: 'Найдено номеров',
    bulkNone: 'В тексте пока не найдено телефонных номеров.',
    exportCsv: 'Экспорт CSV',
    copyAll: 'Копировать все (E.164)',
    colNumber: 'E.164',
    colIntl: 'Международный',
    colCountry: 'Страна',
    colRaw: 'Совпадение',
  },
};

export default function PhoneFormatter() {
  const { lang } = useI18n();
  const c = COPY[lang as keyof typeof COPY] || COPY.en;

  const defaultByLang: CountryCode = lang === 'he' ? 'IL' : lang === 'fr' ? 'FR' : lang === 'es' ? 'ES' : lang === 'ru' ? 'RU' : lang === 'ar' ? 'AE' : 'US';

  const [tab, setTab] = useState<'single' | 'bulk'>('single');
  const [country, setCountry] = useState<CountryCode>(defaultByLang);
  const [rawPhone, setRawPhone] = useState<string>(defaultByLang === 'IL' ? '050-123-4567' : '+1 (415) 555-2671');
  const [waMsg, setWaMsg] = useState('');
  const [bulkText, setBulkText] = useState(c.bulkPlaceholder);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const parsed = useMemo(() => {
    if (!rawPhone.trim()) return null;
    try {
      return parsePhoneNumberFromString(rawPhone.trim(), country) || null;
    } catch {
      return null;
    }
  }, [rawPhone, country]);

  const waLink = useMemo(() => {
    if (!parsed) return '';
    const digits = parsed.number.replace(/\D/g, '');
    const query = waMsg.trim() ? `?text=${encodeURIComponent(waMsg.trim())}` : '';
    return `https://wa.me/${digits}${query}`;
  }, [parsed, waMsg]);

  const extractedList = useMemo(() => {
    if (!bulkText.trim()) return [];
    try {
      const found = findPhoneNumbersInText(bulkText, country);
      const seen = new Set<string>();
      const unique: Array<{ e164: string; intl: string; country: string; raw: string; wa: string }> = [];
      for (const item of found) {
        const e164 = item.number.number;
        if (seen.has(e164)) continue;
        seen.add(e164);
        unique.push({
          e164,
          intl: item.number.formatInternational(),
          country: item.number.country || `+${item.number.countryCallingCode}`,
          raw: bulkText.slice(item.startsAt, item.endsAt),
          wa: `https://wa.me/${e164.replace(/\D/g, '')}`,
        });
      }
      return unique;
    } catch {
      return [];
    }
  }, [bulkText, country]);

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1600);
    } catch {
      // ignore clipboard errors in restricted iframes
    }
  };

  const handleExportCsv = () => {
    if (extractedList.length === 0) return;
    const esc = (v: string) => {
      const safe = String(sanitizeExcelCell(v));
      return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
    };
    const rows = [
      ['E164', 'International', 'Country', 'WhatsApp', 'RawMatch'].join(','),
      ...extractedList.map((r) => [r.e164, r.intl, r.country, r.wa, r.raw].map(esc).join(',')),
    ];
    const blob = new Blob([`\uFEFF${rows.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'extracted-phones.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    trackCalculation('phone-formatter', { action: 'export_csv', count: extractedList.length });
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
            <Phone className="w-5 h-5" />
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

      <div className="grid grid-cols-2 gap-2 p-1.5 bg-surface-container-low rounded-2xl border border-border-subtle max-w-md">
        <button
          type="button"
          onClick={() => setTab('single')}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold cursor-pointer ${
            tab === 'single'
              ? 'bg-secondary text-on-secondary shadow-xs'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Phone className="w-4 h-4" />
          <span>{c.tabSingle}</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('bulk')}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold cursor-pointer ${
            tab === 'bulk'
              ? 'bg-secondary text-on-secondary shadow-xs'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>{c.tabBulk}</span>
        </button>
      </div>

      <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-on-surface-variant">{c.countryLabel}</label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value as CountryCode)}
              className="w-full rounded-xl border border-border-subtle bg-surface px-3 py-2.5 text-sm text-on-surface"
            >
              {COUNTRIES.map((co) => (
                <option key={co.code} value={co.code}>
                  {co.label}
                </option>
              ))}
            </select>
          </div>

          {tab === 'single' && (
            <div className="sm:col-span-2 space-y-1.5">
              <label className="block text-xs font-bold text-on-surface-variant">{c.phoneLabel}</label>
              <input
                dir="ltr"
                type="tel"
                value={rawPhone}
                onChange={(e) => setRawPhone(e.target.value)}
                placeholder={c.phonePlaceholder}
                className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm font-mono-num text-on-surface"
              />
            </div>
          )}
        </div>

        {tab === 'single' ? (
          <>
            <div className="space-y-1.5 max-w-xl">
              <label className="block text-xs font-bold text-on-surface-variant">{c.waMsgLabel}</label>
              <input
                type="text"
                value={waMsg}
                onChange={(e) => setWaMsg(e.target.value)}
                placeholder={c.waMsgPlaceholder}
                className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-on-surface"
              />
            </div>

            {rawPhone.trim() && (
              <div className="space-y-4 pt-2 border-t border-border-subtle">
                <div className="flex flex-wrap items-center gap-3">
                  {parsed?.isValid() ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{c.validBadge}</span>
                    </span>
                  ) : parsed?.isPossible() ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{c.possibleBadge}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-100 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 text-xs font-bold">
                      <XCircle className="w-4 h-4" />
                      <span>{c.invalidBadge}</span>
                    </span>
                  )}

                  {parsed && (
                    <span className="text-xs text-text-muted font-mono-num">
                      {c.countryOut}: <strong>{parsed.country || '—'}</strong> · {c.dialCodeOut}:{' '}
                      <strong>+{parsed.countryCallingCode}</strong>
                    </span>
                  )}
                </div>

                {parsed && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {[
                        { key: 'e164', label: c.e164Out, value: parsed.number },
                        { key: 'intl', label: c.intlOut, value: parsed.formatInternational() },
                        { key: 'nat', label: c.natOut, value: parsed.formatNational() },
                        { key: 'rfc', label: c.rfcOut, value: parsed.getURI() },
                        { key: 'wa', label: c.waLinkOut, value: waLink },
                      ].map((row) => (
                        <div
                          key={row.key}
                          className="rounded-xl border border-border-subtle bg-surface p-3 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold uppercase tracking-wide text-text-muted">
                              {row.label}
                            </div>
                            <div dir="ltr" className="text-sm font-mono-num font-semibold text-on-surface truncate">
                              {row.value}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => void copyValue(row.key, row.value)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border-subtle text-[11px] font-bold text-on-surface hover:border-secondary cursor-pointer shrink-0"
                          >
                            {copiedKey === row.key ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{copiedKey === row.key ? c.copiedBtn : c.copyBtn}</span>
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      <a
                        href={parsed.getURI()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary text-on-secondary text-xs font-bold hover:opacity-95"
                      >
                        <Phone className="w-4 h-4" />
                        <span>{c.openTel}</span>
                      </a>
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>{c.openWa}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-on-surface-variant">{c.bulkLabel}</label>
              <textarea
                rows={4}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={c.bulkPlaceholder}
                className="w-full rounded-xl border border-border-subtle bg-surface p-3.5 text-sm text-on-surface"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-on-surface-variant font-mono-num">
                {c.bulkFound}: {extractedList.length}
              </div>
              {extractedList.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void copyValue('all', extractedList.map((x) => x.e164).join('\n'))}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle bg-surface text-xs font-bold text-on-surface hover:border-secondary cursor-pointer"
                  >
                    {copiedKey === 'all' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'all' ? c.copiedBtn : c.copyAll}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary text-on-secondary text-xs font-bold hover:opacity-95 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{c.exportCsv}</span>
                  </button>
                </div>
              )}
            </div>

            {extractedList.length === 0 ? (
              <p className="text-sm text-text-muted">{c.bulkNone}</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-border-subtle">
                <table className="w-full text-xs text-left border-collapse" dir="ltr">
                  <thead>
                    <tr className="bg-surface-container-low border-b border-border-subtle">
                      <th className="px-3 py-2.5 font-bold text-on-surface">{c.colNumber}</th>
                      <th className="px-3 py-2.5 font-bold text-on-surface">{c.colIntl}</th>
                      <th className="px-3 py-2.5 font-bold text-on-surface">{c.colCountry}</th>
                      <th className="px-3 py-2.5 font-bold text-on-surface">{c.colRaw}</th>
                      <th className="px-3 py-2.5 font-bold text-on-surface">WhatsApp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle/70">
                    {extractedList.map((row) => (
                      <tr key={row.e164}>
                        <td className="px-3 py-2 font-mono-num font-bold text-on-surface whitespace-nowrap">{row.e164}</td>
                        <td className="px-3 py-2 font-mono-num text-on-surface-variant whitespace-nowrap">{row.intl}</td>
                        <td className="px-3 py-2 font-mono-num text-text-muted whitespace-nowrap">{row.country}</td>
                        <td className="px-3 py-2 text-text-muted whitespace-nowrap">{row.raw}</td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <a
                            href={row.wa}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold hover:underline"
                          >
                            <span>wa.me</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
