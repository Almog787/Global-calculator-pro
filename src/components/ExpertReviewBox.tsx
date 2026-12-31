import React from 'react';
import { useI18n } from '../contexts/i18n';
import eeatAttribution from '../data/eeatAttribution.json';
import { getManualLastUpdated } from '../config/seoFocus';

export interface ExpertReviewInfo {
  reviewerName?: string;
  reviewerRole?: string;
  methodology?: string;
  standards?: string;
  lastUpdated?: string;
  calculationEngine?: string;
}

interface ExpertReviewBoxProps {
  category?: 'finance' | 'health' | 'math' | 'lifestyle' | 'real-estate' | 'tech';
  calcId?: string;
  customReview?: ExpertReviewInfo;
  className?: string;
}

type ReviewerLocale = {
  role: string;
  cert: string;
  methodology: string;
  ymylNotice?: string;
};

const monthNames = eeatAttribution.monthNames as Record<string, string[]>;
const labels = eeatAttribution.labels as Record<
  string,
  { verifiedBy: string; lastUpdated: string; methodology: string; standard: string; editorialTitle: string }
>;
const categoryReviewers = eeatAttribution.categoryReviewers as Record<string, Record<string, ReviewerLocale>>;
const calculatorMethodologies = (
  (eeatAttribution as { calculatorMethodologies?: Record<string, Record<string, string>> }).calculatorMethodologies || {}
);

export default function ExpertReviewBox({ category = 'finance', calcId, customReview, className = '' }: ExpertReviewBoxProps) {
  const { lang } = useI18n();

  const manualDateStr = getManualLastUpdated(calcId || 'default');
  const parsedMatch = /^(\d{4})-(\d{2})-\d{2}$/.exec(manualDateStr);
  const resolvedYear = parsedMatch ? Number(parsedMatch[1]) : 2026;
  const resolvedMonthIdx = parsedMatch ? Math.max(0, Math.min(11, Number(parsedMatch[2]) - 1)) : 3;
  const resolvedMonth = (monthNames[lang] || monthNames.en)[resolvedMonthIdx];
  const defaultLastUpdated = `${resolvedMonth} ${resolvedYear}`;

  const localizedReviewer =
    categoryReviewers[category]?.[lang] || categoryReviewers[category]?.en || categoryReviewers.finance.en;
  const calcSpecificMethodology = calcId
    ? calculatorMethodologies[calcId]?.[lang] || calculatorMethodologies[calcId]?.en
    : undefined;

  const reviewerRole = customReview?.reviewerRole || localizedReviewer.role;
  const certBadge = customReview?.standards || localizedReviewer.cert;
  const methodologyText = customReview?.methodology || calcSpecificMethodology || localizedReviewer.methodology;
  const ymylNotice = localizedReviewer.ymylNotice || '';
  const lastUpdatedText = customReview?.lastUpdated || defaultLastUpdated;

  const currentLabels = labels[lang] || labels.en;

  return (
    <div className={`p-4 sm:p-5 rounded-2xl bg-slate-900 text-slate-100 border border-slate-800 shadow-md ${className}`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-3.5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 border border-blue-500/30 shadow-inner">
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true" translate="no">verified_user</span>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {currentLabels.verifiedBy}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                {certBadge}
              </span>
            </div>
            <div className="text-sm font-bold text-white tracking-wide mt-0.5">
              {reviewerRole}
            </div>
          </div>
        </div>

        {/* Freshness Badge */}
        <div className="flex items-center gap-2 text-xs font-medium text-slate-300 bg-slate-800/90 px-3 py-1.5 rounded-xl border border-slate-700/60 shrink-0 self-start md:self-auto">
          <span className="material-symbols-outlined text-blue-400 text-[16px]" aria-hidden="true" translate="no">schedule</span>
          <span>
            <span className="text-slate-400">{currentLabels.lastUpdated} </span>
            <strong className="text-white font-semibold">{lastUpdatedText}</strong>
          </span>
        </div>
      </div>

      <div className="mt-3.5 pt-1 text-xs text-slate-300 leading-relaxed flex items-start gap-2">
        <span className="material-symbols-outlined text-slate-400 text-[16px] shrink-0 mt-0.5" aria-hidden="true" translate="no">analytics</span>
        <div>
          <span className="font-semibold text-slate-200">{currentLabels.methodology} </span>
          <span className="text-slate-400">{methodologyText}</span>
        </div>
      </div>

      {ymylNotice && (
        <div className="mt-2.5 pt-2.5 border-t border-slate-800/70 text-[11px] text-slate-400 leading-relaxed flex items-start gap-2">
          <span className="material-symbols-outlined text-slate-500 text-[15px] shrink-0 mt-0.5" aria-hidden="true" translate="no">policy</span>
          <span>{ymylNotice}</span>
        </div>
      )}
    </div>
  );
}
