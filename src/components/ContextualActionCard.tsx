import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BadgeCheck, ExternalLink } from 'lucide-react';
import { useI18n } from '../contexts/i18n';
import { calculators } from '../data/calculators';
import {
  getClusterForCalculator,
  getLastUpdatedYear,
  isTier1ForLang,
} from '../config/seoFocus';
import {
  getContextualCtaForCluster,
  getCtaLinkAttributes,
  MONETIZATION_CONFIG,
} from '../config/monetization';
import { trackCtaClick } from '../lib/analytics';

interface ContextualActionCardProps {
  calculatorPath?: string;
}

export default function ContextualActionCard({ calculatorPath }: ContextualActionCardProps) {
  const { lang, t } = useI18n();
  const isRtl = t.dir === 'rtl';

  const currentPath =
    calculatorPath || (typeof window !== 'undefined' ? window.location.pathname : '');
  const normalizedPath = currentPath
    .replace(/^\/(he|es|fr|ar|ru)(?=\/|$)/, '')
    .split('#')[0]
    .split('?')[0];

  const matchedCalc = calculators.find((c) => c.path === normalizedPath);
  if (!matchedCalc) return null;

  if (!isTier1ForLang(matchedCalc.id, lang)) return null;

  const cluster = getClusterForCalculator(matchedCalc.id, lang);
  if (!cluster) return null;

  const cta = getContextualCtaForCluster(cluster, lang);
  if (!cta) return null;

  const updatedYear = getLastUpdatedYear(matchedCalc.id);
  const freshnessLabel =
    lang === 'he'
      ? `מעודכן לשנת ${updatedYear}`
      : lang === 'es'
      ? `Actualizado para ${updatedYear}`
      : lang === 'fr'
      ? `Mis à jour pour ${updatedYear}`
      : lang === 'ar'
      ? `محدّث لعام ${updatedYear}`
      : lang === 'ru'
      ? `Обновлено на ${updatedYear} год`
      : `Updated for ${updatedYear}`;

  const linkAttrs = getCtaLinkAttributes(cta);
  const isExternal = Boolean(cta.isExternalPartner || /^https?:\/\//i.test(cta.href));

  const handleClick = () => {
    trackCtaClick(matchedCalc.id, cluster, cta.href, lang, Boolean(cta.isExternalPartner));
  };

  return (
    <section
      aria-label={cta.eyebrow}
      className="mt-6 space-y-4 print:hidden"
      data-section="contextual-action"
    >
      <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 dark:bg-emerald-950/20 dark:border-emerald-800/60 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
            {cta.eyebrow}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 bg-white/80 dark:bg-emerald-900/40 border border-emerald-200/80 dark:border-emerald-700/60 px-2.5 py-0.5 rounded-md">
            <BadgeCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{freshnessLabel}</span>
          </span>
        </div>

        <h3 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 mb-1.5 leading-snug">
          {cta.title}
        </h3>
        <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed mb-4 max-w-2xl">
          {cta.description}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          {isExternal ? (
            <a
              href={cta.href}
              {...linkAttrs}
              onClick={handleClick}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition-colors shadow-xs"
            >
              <span>{cta.ctaLabel}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <Link
              to={cta.href}
              onClick={handleClick}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition-colors shadow-xs"
            >
              <span>{cta.ctaLabel}</span>
              {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </Link>
          )}
        </div>

        {cta.disclaimer && (
          <p className="mt-3 text-[11px] text-stone-500 dark:text-stone-400 leading-normal">
            {cta.disclaimer}
          </p>
        )}
      </div>

      {/* Reserved anti-CLS ad slot — rendered ONLY when adsenseEnabled is explicitly toggled on */}
      {MONETIZATION_CONFIG.adsenseEnabled && (
        <div
          className="w-full rounded-xl border border-dashed border-stone-200 flex items-center justify-center overflow-hidden"
          style={{ minHeight: `${MONETIZATION_CONFIG.reservedAdMinHeightPx}px` }}
          aria-label="Advertisement"
        />
      )}
    </section>
  );
}
