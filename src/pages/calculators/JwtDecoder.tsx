import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  KeyRound,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useI18n } from '../../contexts/i18n';
import { dynamicTranslations } from '../../data/calculators';
import { localizePath } from '../../lib/seo/routesMetadata';
import {
  decodeJwtDetailed,
  encodeHashInput,
  encodeRecipeToQuery,
  utf8ToBase64Url,
} from '../../lib/cyberchef/recipeEngine';

function buildSampleJwt(): string {
  const header = utf8ToBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = utf8ToBase64Url(
    JSON.stringify({
      sub: 'user_10492',
      name: 'Alex Morgan',
      role: 'analyst',
      iss: 'globalcalcpro.com',
      iat: 1767225600,
      exp: 1893456000,
    })
  );
  return `${header}.${payload}.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c`;
}

const CLAIM_LABELS: Record<string, string> = {
  iss: 'Issuer (iss)',
  sub: 'Subject (sub)',
  aud: 'Audience (aud)',
  exp: 'Expiration (exp)',
  nbf: 'Not Before (nbf)',
  iat: 'Issued At (iat)',
  jti: 'JWT ID (jti)',
};

const copyMap: Record<
  string,
  {
    subtitle: string;
    privacy: string;
    tokenLabel: string;
    loadSample: string;
    headerTitle: string;
    payloadTitle: string;
    signatureTitle: string;
    sigWarning: string;
    expired: string;
    validExp: string;
    openStudio: string;
    copy: string;
    copied: string;
  }
> = {
  en: {
    subtitle: 'Decode JSON Web Token headers, claims, and expiration timestamps locally without uploading secrets.',
    privacy: '100% browser-only decoding · Tokens never leave your device',
    tokenLabel: 'Encoded JWT Token',
    loadSample: 'Load sample JWT',
    headerTitle: 'Header (Algorithm & Type)',
    payloadTitle: 'Payload (Claims)',
    signatureTitle: 'Signature Segment',
    sigWarning: 'Client-side decoder inspects token contents only and does NOT cryptographically verify the signature.',
    expired: 'Expired',
    validExp: 'Not expired',
    openStudio: 'Open in Data Recipe Studio',
    copy: 'Copy JSON',
    copied: 'Copied!',
  },
  he: {
    subtitle: 'פענחו את ה־Header, ה־Payload ותוקף התפוגה של JWT מקומית בדפדפן ללא שליחת הטוקן לשרת.',
    privacy: 'פענוח מקומי 100% בדפדפן · הטוקן לא עוזב את המכשיר שלך',
    tokenLabel: 'טוקן JWT מקודד',
    loadSample: 'טען דוגמת JWT',
    headerTitle: 'Header (אלגוריתם וסוג)',
    payloadTitle: 'Payload (תביעות / Claims)',
    signatureTitle: 'מקטע החתימה',
    sigWarning: 'מפענח צד-לקוח מציג את תוכן הטוקן בלבד ואינו מאמת קריפטוגרפית את תקינות החתימה.',
    expired: 'פג תוקף',
    validExp: 'בתוקף',
    openStudio: 'פתח בסטודיו המתכונים',
    copy: 'העתק JSON',
    copied: 'הועתק!',
  },
  es: {
    subtitle: 'Decodifica encabezados, claims y expiración de tokens JWT localmente sin enviar secretos.',
    privacy: '100% local · El token nunca sale de tu navegador',
    tokenLabel: 'Token JWT codificado',
    loadSample: 'Cargar JWT de ejemplo',
    headerTitle: 'Header',
    payloadTitle: 'Payload (Claims)',
    signatureTitle: 'Firma',
    sigWarning: 'Solo inspecciona el contenido; no verifica criptográficamente la firma.',
    expired: 'Expirado',
    validExp: 'Vigente',
    openStudio: 'Abrir en Recipe Studio',
    copy: 'Copiar JSON',
    copied: '¡Copiado!',
  },
  fr: {
    subtitle: 'Décodez localement l’en-tête, les claims et l’expiration d’un JWT sans rien envoyer sur serveur.',
    privacy: '100% navigateur · Votre token reste privé',
    tokenLabel: 'Token JWT encodé',
    loadSample: 'Charger un exemple',
    headerTitle: 'En-tête (Header)',
    payloadTitle: 'Charge utile (Payload)',
    signatureTitle: 'Signature',
    sigWarning: 'Cet outil inspecte le contenu sans vérifier la signature cryptographique.',
    expired: 'Expiré',
    validExp: 'Valide',
    openStudio: 'Ouvrir dans Recipe Studio',
    copy: 'Copier JSON',
    copied: 'Copié !',
  },
  ar: {
    subtitle: 'فك تشفير رأس ومحتوى وصلاحية رمز JWT محلياً في المتصفح دون إرسال أي بيانات سرية.',
    privacy: '100% محلياً · الرمز لا يغادر جهازك أبداً',
    tokenLabel: 'رمز JWT المشفّر',
    loadSample: 'تحميل مثال JWT',
    headerTitle: 'الرأس (Header)',
    payloadTitle: 'المحتوى (Payload)',
    signatureTitle: 'التوقيع',
    sigWarning: 'تعرض الأداة محتوى الرمز فقط ولا تتحقق تشفيرياً من صحة التوقيع.',
    expired: 'منتهي الصلاحية',
    validExp: 'ساري المفعول',
    openStudio: 'فتح في استودיו الوصفات',
    copy: 'نسخ JSON',
    copied: 'تم النسخ!',
  },
  ru: {
    subtitle: 'Расшифровывайте заголовок, claims и срок действия JWT локально без отправки токена на сервер.',
    privacy: '100% в браузере · Токен не покидает ваше устройство',
    tokenLabel: 'Закодированный JWT',
    loadSample: 'Загрузить пример JWT',
    headerTitle: 'Заголовок (Header)',
    payloadTitle: 'Полезная нагрузка (Payload)',
    signatureTitle: 'Подпись (Signature)',
    sigWarning: 'Инструмент отображает содержимое токена без криптографической проверки подписи.',
    expired: 'Истёк',
    validExp: 'Действителен',
    openStudio: 'Открыть в Recipe Studio',
    copy: 'Копировать JSON',
    copied: 'Скопировано!',
  },
};

export default function JwtDecoder() {
  const { lang, t } = useI18n();
  const isRtl = t.dir === 'rtl';
  const ui = copyMap[lang] || copyMap.en;

  const [token, setToken] = useState<string>(() => buildSampleJwt());
  const [copiedKey, setCopiedKey] = useState<'header' | 'payload' | null>(null);

  const decoded = useMemo(() => decodeJwtDetailed(token), [token]);

  const studioUrl = useMemo(() => {
    const recipe = encodeRecipeToQuery([{ uid: 'jwt1', opId: 'jwt_decode', enabled: true, args: {} }]);
    return `${localizePath('/calculators/data-recipe-studio', lang)}?recipe=${encodeURIComponent(recipe)}#${encodeHashInput(token)}`;
  }, [lang, token]);

  const copyJson = async (obj: Record<string, unknown> | null, key: 'header' | 'payload') => {
    if (!obj) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(obj, null, 2));
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // ignore
    }
  };

  const formatEpoch = (sec: number) => `${new Date(sec * 1000).toISOString().replace('T', ' ').slice(0, 19)} UTC`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border-subtle">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight flex items-center gap-2.5">
            <KeyRound className="w-6 h-6 text-secondary shrink-0" />
            <span>{dynamicTranslations['jwt-decoder']?.[lang]?.title || dynamicTranslations['jwt-decoder']?.en?.title}</span>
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

      {/* Token Input */}
      <section className="rounded-2xl border border-border-subtle bg-surface-container-lowest p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="jwt-input" className="text-xs font-extrabold uppercase tracking-wider text-on-surface flex items-center gap-1.5">
            <KeyRound className="w-4 h-4 text-secondary" />
            <span>{ui.tokenLabel}</span>
          </label>
          <button
            type="button"
            onClick={() => setToken(buildSampleJwt())}
            className="text-xs font-bold text-secondary hover:underline cursor-pointer"
          >
            {ui.loadSample}
          </button>
        </div>
        <textarea
          id="jwt-input"
          dir="ltr"
          spellCheck={false}
          rows={4}
          value={token}
          onChange={(e) => setToken(e.target.value)}
          className="w-full rounded-xl border border-border-subtle bg-surface p-3 font-mono-num text-xs sm:text-sm text-on-surface focus:outline-none focus:border-secondary break-all leading-relaxed"
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
        />

        {!decoded.validFormat && token.trim() && (
          <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-3 flex items-start gap-2 text-xs text-rose-800 dark:text-rose-200">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span dir="ltr" className="font-mono-num">{decoded.error}</span>
          </div>
        )}
      </section>

      {decoded.validFormat && (
        <>
          {/* Quick Metadata Summary */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-border-subtle bg-surface-container-lowest px-5 py-3.5 text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <span className="text-text-muted">Algorithm:</span>
              <span className="font-mono-num font-bold text-primary-container" dir="ltr">{decoded.alg}</span>
            </div>
            {decoded.expiresAt !== null && (
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-text-muted" />
                <span className="font-mono-num text-on-surface" dir="ltr">{formatEpoch(decoded.expiresAt)}</span>
                <span
                  className={`inline-flex items-center gap-1 font-bold ${
                    decoded.isExpired ? 'text-rose-600' : 'text-emerald-600'
                  }`}
                >
                  {decoded.isExpired ? <ShieldAlert className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  {decoded.isExpired ? ui.expired : ui.validExp}
                </span>
              </div>
            )}
          </div>

          {/* Decoded Header & Payload */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="rounded-2xl border border-border-subtle bg-surface-container-lowest p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-rose-600">{ui.headerTitle}</h2>
                <button
                  type="button"
                  onClick={() => void copyJson(decoded.header, 'header')}
                  className="inline-flex items-center gap-1 text-xs font-bold text-text-muted hover:text-secondary cursor-pointer"
                >
                  {copiedKey === 'header' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'header' ? ui.copied : ui.copy}</span>
                </button>
              </div>
              <pre
                dir="ltr"
                className="rounded-xl border border-border-subtle bg-surface p-3 font-mono-num text-xs overflow-x-auto text-on-surface leading-relaxed"
              >
                {JSON.stringify(decoded.header, null, 2)}
              </pre>
            </section>

            <section className="rounded-2xl border border-border-subtle bg-surface-container-lowest p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-secondary">{ui.payloadTitle}</h2>
                <button
                  type="button"
                  onClick={() => void copyJson(decoded.payload, 'payload')}
                  className="inline-flex items-center gap-1 text-xs font-bold text-text-muted hover:text-secondary cursor-pointer"
                >
                  {copiedKey === 'payload' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'payload' ? ui.copied : ui.copy}</span>
                </button>
              </div>
              <pre
                dir="ltr"
                className="rounded-xl border border-border-subtle bg-surface p-3 font-mono-num text-xs overflow-x-auto text-on-surface leading-relaxed"
              >
                {JSON.stringify(decoded.payload, null, 2)}
              </pre>
            </section>
          </div>

          {/* Standard Claims Table */}
          {decoded.payload && (
            <section className="rounded-2xl border border-border-subtle bg-surface-container-lowest overflow-hidden">
              <div className="overflow-x-auto" dir="ltr">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low border-b border-border-subtle">
                      <th className="px-4 py-2.5 font-bold text-on-surface">Claim</th>
                      <th className="px-4 py-2.5 font-bold text-on-surface">Value</th>
                      <th className="px-4 py-2.5 font-bold text-on-surface">Interpreted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle/70">
                    {Object.entries(decoded.payload).map(([k, v]) => {
                      const isEpoch = (k === 'iat' || k === 'exp' || k === 'nbf') && typeof v === 'number';
                      return (
                        <tr key={k}>
                          <td className="px-4 py-2.5 font-mono-num font-bold text-primary-container whitespace-nowrap">
                            {CLAIM_LABELS[k] || k}
                          </td>
                          <td className="px-4 py-2.5 font-mono-num text-on-surface break-all">
                            {typeof v === 'object' ? JSON.stringify(v) : String(v)}
                          </td>
                          <td className="px-4 py-2.5 font-mono-num text-text-muted whitespace-nowrap">
                            {isEpoch ? formatEpoch(v as number) : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Signature & Warning */}
          <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/15 p-4 space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              {ui.signatureTitle}
            </div>
            <div dir="ltr" className="font-mono-num text-xs text-on-surface break-all bg-surface border border-border-subtle rounded-lg p-2.5">
              {decoded.signature}
            </div>
            <p className="text-[11px] text-amber-900 dark:text-amber-200">{ui.sigWarning}</p>
          </div>
        </>
      )}
    </div>
  );
}
