import seoFocusData from './seoFocus.json';

export type SupportedFocusLang = 'he' | 'en';
export type HeClusterKey = 'mortgageRealEstate' | 'salaryEquityTax' | 'businessVatCar';
export type EnClusterKey = 'financeVat' | 'proDevTools';
export type FocusClusterKey = HeClusterKey | EnClusterKey;

export interface ClusterEntry {
  key: FocusClusterKey;
  ids: string[];
}

const HE_CLUSTERS = seoFocusData.tier1.he as Record<HeClusterKey, string[]>;
const EN_CLUSTERS = seoFocusData.tier1.en as Record<EnClusterKey, string[]>;
const MANUAL_DATES = seoFocusData.manualLastUpdated as Record<string, string>;

export const SEO_FOCUS = seoFocusData;
export const ISRAELI_SPECIFIC_IDS: readonly string[] = seoFocusData.israeliSpecificIds;
export const ALIAS_PATHS: readonly string[] = seoFocusData.aliases;

export function getTier1ClustersForLang(lang: string): ClusterEntry[] {
  if (lang === 'he') {
    return (Object.keys(HE_CLUSTERS) as HeClusterKey[]).map((key) => ({
      key,
      ids: HE_CLUSTERS[key],
    }));
  }
  return (Object.keys(EN_CLUSTERS) as EnClusterKey[]).map((key) => ({
    key,
    ids: EN_CLUSTERS[key],
  }));
}

export function getTier1IdsForLang(lang: string): string[] {
  return getTier1ClustersForLang(lang).flatMap((cluster) => cluster.ids);
}

export function getClusterForCalculator(calculatorId: string, lang: string): FocusClusterKey | null {
  const clusters = getTier1ClustersForLang(lang);
  for (const cluster of clusters) {
    if (cluster.ids.includes(calculatorId)) {
      return cluster.key;
    }
  }
  return null;
}

export function isTier1ForLang(calculatorId: string, lang: string): boolean {
  return getClusterForCalculator(calculatorId, lang) !== null;
}

export function getManualLastUpdated(calculatorIdOrKey: string): string {
  return MANUAL_DATES[calculatorIdOrKey] ?? MANUAL_DATES.default ?? seoFocusData.lastReviewed;
}

export function getLastUpdatedYear(calculatorIdOrKey: string): string {
  const dateStr = getManualLastUpdated(calculatorIdOrKey);
  const year = dateStr.slice(0, 4);
  return /^\d{4}$/.test(year) ? year : '2026';
}

export function isAliasPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return ALIAS_PATHS.includes(normalized);
}

export function isIsraeliSpecificCalculator(calculatorId: string): boolean {
  return ISRAELI_SPECIFIC_IDS.includes(calculatorId);
}
