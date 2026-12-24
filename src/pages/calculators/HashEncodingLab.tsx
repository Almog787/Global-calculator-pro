import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Copy, Fingerprint, ShieldCheck } from 'lucide-react';
import { useI18n } from '../../contexts/i18n';
import { dynamicTranslations } from '../../data/calculators';
import { localizePath } from '../../lib/seo/routesMetadata';
import {
  bytesToHex,
  calculateEntropy,
  crc32Hex,
  encodeHashInput,
  encodeRecipeToQuery,
  md5Hex,
  utf8ToBase64,
  utf8ToBase64Url,
} from '../../lib/cyberchef/recipeEngine';

interface ResultRow {
  id: string;
  label: string;
  value: string;
  note?: string;
}

const copyMap: Record<
  string,
  {
    subtitle: string;
    privacy: string;
    inputLabel: string;
    secretLabel: string;
    secretPlaceholder: string;
    hashesTitle: string;
    encodingsTitle: string;
    entropyTitle: string;
    copy: string;
    copied: string;
    openStudio: string;
  }
> = {
  en: {
    subtitle: 'Generate SHA-256, SHA-512, MD5, CRC32, HMAC, Base64, Base64URL, Hex, and URL encodings instantly.',
    privacy: '100% browser execution · Web Crypto API · Zero uploads',
    inputLabel: 'Input Text',
    secretLabel: 'Optional HMAC-SHA256 Secret Key',
    secretPlaceholder: 'Leave empty to skip HMAC',
    hashesTitle: 'Cryptographic Digests & Checksums',
    encodingsTitle: 'Standard Encodings',
    entropyTitle: 'Shannon Entropy & Byte Size',
    copy: 'Copy',
    copied: 'Copied',
    openStudio: 'Chain in Data Recipe Studio',
  },
  he: {
    subtitle: 'חישוב מיידי של SHA-256, SHA-512, MD5, CRC32, HMAC, Base64, Base64URL, Hex וקידוד URL.',
    privacy: 'הרצה מקומית 100% בדפדפן · Web Crypto API · ללא שליחה לשרת',
    inputLabel: 'טקסט קלט',
    secretLabel: 'מפתח סודי אופציונלי ל־HMAC-SHA256',
    secretPlaceholder: 'השאר ריק כדי לדלג על HMAC',
    hashesTitle: 'גיבובים (Hashes) ו־Checksums',
    encodingsTitle: 'קידודים נפוצים',
    entropyTitle: 'אנטרופיה (Shannon) וגודל בתים',
    copy: 'העתק',
    copied: 'הועתק',
    openStudio: 'שרשר בסטודיו המתכונים',
  },
  es: {
    subtitle: 'Genera SHA-256, SHA-512, MD5, CRC32, HMAC, Base64, Base64URL, Hex y URL al instante.',
    privacy: '100% local · Web Crypto API · Cero subidas',
    inputLabel: 'Texto de entrada',
    secretLabel: 'Clave secreta opcional HMAC-SHA256',
    secretPlaceholder: 'Dejar vacío para omitir HMAC',
    hashesTitle: 'Resúmenes y Checksums',
    encodingsTitle: 'Codificaciones estándar',
    entropyTitle: 'Entropía de Shannon y tamaño',
    copy: 'Copiar',
    copied: 'Copiado',
    openStudio: 'Encadenar en Recipe Studio',
  },
  fr: {
    subtitle: 'Calculez instantanément SHA-256, SHA-512, MD5, CRC32, HMAC, Base64, Base64URL et Hex.',
    privacy: '100% local · Web Crypto API · Zéro envoi',
    inputLabel: 'Texte source',
    secretLabel: 'Clé secrète optionnelle HMAC-SHA256',
    secretPlaceholder: 'Laisser vide pour ignorer',
    hashesTitle: 'Empreintes & Sommes de contrôle',
    encodingsTitle: 'Encodages standards',
    entropyTitle: 'Entropie de Shannon & Taille',
    copy: 'Copier',
    copied: 'Copié',
    openStudio: 'Enchaîner dans Recipe Studio',
  },
  ar: {
    subtitle: 'توليد SHA-256 وSHA-512 وMD5 وCRC32 وHMAC وBase64 وBase64URL وHex فورياً.',
    privacy: '100% داخل المتصفح · Web Crypto API · بدون رفع',
    inputLabel: 'النص المدخل',
    secretLabel: 'مفتاح سري اختياري لـ HMAC-SHA256',
    secretPlaceholder: 'اتركه فارغاً لتخطي HMAC',
    hashesTitle: 'قيم التجزئة والتحقق',
    encodingsTitle: 'الترميزات القياسية',
    entropyTitle: 'الإنتروبيا وحجم البايتات',
    copy: 'نسخ',
    copied: 'تم النسخ',
    openStudio: 'ربط في استودיו الوصفات',
  },
  ru: {
    subtitle: 'Мгновенный расчет SHA-256, SHA-512, MD5, CRC32, HMAC, Base64, Base64URL, Hex и URL.',
    privacy: '100% в браузере · Web Crypto API · Без отправки на сервер',
    inputLabel: 'Исходный текст',
    secretLabel: 'Необязательный ключ HMAC-SHA256',
    secretPlaceholder: 'Оставьте пустым для пропуска',
    hashesTitle: 'Хеши и контрольные суммы',
    encodingsTitle: 'Стандартные кодировки',
    entropyTitle: 'Энтропия Шеннона и размер',
    copy: 'Копировать',
    copied: 'Скопировано',
    openStudio: 'Открыть в Recipe Studio',
  },
};

export default function HashEncodingLab() {
  const { lang, t } = useI18n();
  const isRtl = t.dir === 'rtl';
  const ui = copyMap[lang] || copyMap.en;

  const [input, setInput] = useState('globalcalcpro.com');
  const [hmacSecret, setHmacSecret] = useState('');
  const [hashes, setHashes] = useState<ResultRow[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const enc = new TextEncoder().encode(input);

    (async () => {
      const [s256, s512, s1] = await Promise.all([
        globalThis.crypto.subtle.digest('SHA-256', enc),
        globalThis.crypto.subtle.digest('SHA-512', enc),
        globalThis.crypto.subtle.digest('SHA-1', enc),
      ]);

      let hmacVal = '';
      if (hmacSecret) {
        const key = await globalThis.crypto.subtle.importKey(
          'raw',
          new TextEncoder().encode(hmacSecret),
          { name: 'HMAC', hash: 'SHA-256' },
          false,
          ['sign']
        );
        const sig = await globalThis.crypto.subtle.sign('HMAC', key, enc);
        hmacVal = bytesToHex(new Uint8Array(sig));
      }

      if (!active) return;
      const rows: ResultRow[] = [
        { id: 'sha256', label: 'SHA-256', value: bytesToHex(new Uint8Array(s256)), note: '256-bit (Recommended)' },
        { id: 'sha512', label: 'SHA-512', value: bytesToHex(new Uint8Array(s512)), note: '512-bit' },
        { id: 'sha1', label: 'SHA-1', value: bytesToHex(new Uint8Array(s1)), note: 'Legacy checksum' },
        { id: 'md5', label: 'MD5', value: md5Hex(input), note: 'Legacy checksum' },
        { id: 'crc32', label: 'CRC-32', value: crc32Hex(input), note: 'IEEE 802.3' },
      ];
      if (hmacVal) {
        rows.unshift({ id: 'hmac', label: 'HMAC-SHA256', value: hmacVal, note: 'Keyed signature' });
      }
      setHashes(rows);
    })();

    return () => {
      active = false;
    };
  }, [input, hmacSecret]);

  const encodings: ResultRow[] = useMemo(() => {
    const bytes = new TextEncoder().encode(input);
    return [
      { id: 'b64', label: 'Base64', value: utf8ToBase64(input) },
      { id: 'b64url', label: 'Base64URL', value: utf8ToBase64Url(input), note: 'JWT / URL safe' },
      { id: 'hex', label: 'Hex (UTF-8)', value: bytesToHex(bytes) },
      { id: 'url', label: 'URL Encoded', value: encodeURIComponent(input) },
    ];
  }, [input]);

  const entropy = useMemo(() => calculateEntropy(input), [input]);
  const utf8Bytes = useMemo(() => new TextEncoder().encode(input).length, [input]);

  const studioUrl = useMemo(() => {
    const recipe = encodeRecipeToQuery([{ uid: 's1', opId: 'sha256', enabled: true, args: {} }]);
    return `${localizePath('/calculators/data-recipe-studio', lang)}?recipe=${encodeURIComponent(recipe)}#${encodeHashInput(input)}`;
  }, [lang, input]);

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore
    }
  };

  const renderRows = (rows: ResultRow[]) => (
    <div className="divide-y divide-border-subtle/70">
      {rows.map((row) => (
        <div key={row.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-primary-container">{row.label}</span>
              {row.note && <span className="text-text-muted">· {row.note}</span>}
            </div>
            <div
              dir="ltr"
              className="font-mono-num text-xs text-on-surface break-all bg-surface border border-border-subtle/80 rounded-lg px-3 py-2 select-all"
            >
              {row.value || '—'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleCopy(row.id, row.value)}
            className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg border border-border-subtle bg-surface text-xs font-bold text-on-surface hover:border-secondary hover:text-secondary shrink-0 cursor-pointer self-end sm:self-center"
          >
            {copiedId === row.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedId === row.id ? ui.copied : ui.copy}</span>
          </button>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border-subtle">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight flex items-center gap-2.5">
            <Fingerprint className="w-6 h-6 text-secondary shrink-0" />
            <span>{dynamicTranslations['hash-encoding-lab']?.[lang]?.title || dynamicTranslations['hash-encoding-lab']?.en?.title}</span>
          </h1>
          <p className="text-sm sm:text-base text-on-surface-variant">{ui.subtitle}</p>
          <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{ui.privacy}</span>
          </p>
        </div>
        <Link
          to={studioUrl}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-secondary hover:underline whitespace-nowrap shrink-0"
        >
          <span>{ui.openStudio}</span>
          {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
        </Link>
      </div>

      {/* Input Card */}
      <section className="rounded-2xl border border-border-subtle bg-surface-container-lowest p-4 sm:p-5 space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="hash-input" className="text-xs font-extrabold uppercase tracking-wider text-on-surface flex items-center gap-1.5">
            <Fingerprint className="w-4 h-4 text-secondary" />
            <span>{ui.inputLabel}</span>
          </label>
          <textarea
            id="hash-input"
            dir="ltr"
            spellCheck={false}
            rows={4}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full rounded-xl border border-border-subtle bg-surface p-3 font-mono-num text-xs sm:text-sm text-on-surface focus:outline-none focus:border-secondary leading-relaxed"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-7 space-y-1">
            <label htmlFor="hmac-secret" className="text-xs font-bold text-text-muted">
              {ui.secretLabel}
            </label>
            <input
              id="hmac-secret"
              dir="ltr"
              type="text"
              value={hmacSecret}
              onChange={(e) => setHmacSecret(e.target.value)}
              placeholder={ui.secretPlaceholder}
              className="w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 font-mono-num text-xs text-on-surface focus:outline-none focus:border-secondary"
            />
          </div>
          <div className="md:col-span-5 rounded-xl border border-border-subtle bg-surface p-3 space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-text-muted">{ui.entropyTitle}</div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-num text-xs text-on-surface">
              <span>{entropy.bitsPerChar.toFixed(2)} b/char</span>
              <span>·</span>
              <span>{entropy.totalBits.toFixed(0)} bits</span>
              <span>·</span>
              <span>{utf8Bytes} B</span>
              <span>·</span>
              <span
                className={
                  entropy.rating === 'very-strong' || entropy.rating === 'strong'
                    ? 'font-bold text-emerald-600'
                    : entropy.rating === 'moderate'
                      ? 'font-bold text-amber-600'
                      : 'font-bold text-rose-600'
                }
              >
                {entropy.rating}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Hashes */}
      <section className="rounded-2xl border border-border-subtle bg-surface-container-lowest p-4 sm:p-5">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-on-surface mb-2">
          {ui.hashesTitle}
        </h2>
        {renderRows(hashes)}
      </section>

      {/* Encodings */}
      <section className="rounded-2xl border border-border-subtle bg-surface-container-lowest p-4 sm:p-5">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-on-surface mb-2">
          {ui.encodingsTitle}
        </h2>
        {renderRows(encodings)}
      </section>
    </div>
  );
}
