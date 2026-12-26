import {
  dataVersion,
  getAllRates,
  getFlag,
  getRate,
  isEUMember,
  validateFormat,
  type CountryCode,
  type VatRate,
} from 'eu-vat-rates-data';

export interface EuVatEntry {
  code: CountryCode;
  flag: string;
  country: string;
  currency: string;
  euMember: boolean;
  vatName: string;
  vatAbbr: string;
  standard: number;
  reduced: number[];
  superReduced: number | null;
  parking: number | null;
  format: string;
}

export function getVatDatasetVersion(): string {
  return dataVersion;
}

export function listEuropeanVatRates(euOnly = false): EuVatEntry[] {
  const all = getAllRates();
  return (Object.entries(all) as Array<[CountryCode, VatRate]>)
    .filter(([code]) => (euOnly ? isEUMember(code) : true))
    .map(([code, r]) => ({
      code,
      flag: getFlag(code),
      country: r.country,
      currency: r.currency,
      euMember: r.eu_member,
      vatName: r.vat_name,
      vatAbbr: r.vat_abbr,
      standard: r.standard,
      reduced: [...r.reduced],
      superReduced: r.super_reduced,
      parking: r.parking,
      format: r.format,
    }))
    .sort((a, b) => a.country.localeCompare(b.country));
}

export function getCountryVatEntry(code: string): EuVatEntry | null {
  const upper = code.trim().toUpperCase();
  const r = getRate(upper);
  if (!r) return null;
  return {
    code: upper as CountryCode,
    flag: getFlag(upper),
    country: r.country,
    currency: r.currency,
    euMember: r.eu_member,
    vatName: r.vat_name,
    vatAbbr: r.vat_abbr,
    standard: r.standard,
    reduced: [...r.reduced],
    superReduced: r.super_reduced,
    parking: r.parking,
    format: r.format,
  };
}

export function checkVatIdFormat(rawVatId: string): {
  normalized: string;
  valid: boolean;
  country: EuVatEntry | null;
} {
  const normalized = rawVatId.replace(/[\s.-]+/g, '').toUpperCase();
  if (normalized.length < 4) {
    return { normalized, valid: false, country: null };
  }
  const prefix = normalized.slice(0, 2);
  const country = getCountryVatEntry(prefix);
  const valid = validateFormat(normalized);
  return { normalized, valid, country };
}
