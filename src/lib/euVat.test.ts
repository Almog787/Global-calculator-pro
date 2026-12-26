import { describe, expect, it } from 'vitest';
import { checkVatIdFormat, getCountryVatEntry, getVatDatasetVersion, listEuropeanVatRates } from './euVat';

describe('euVat helper', () => {
  it('returns all 27 EU member states and a valid dataset version date', () => {
    const euRates = listEuropeanVatRates(true);
    expect(euRates.length).toBe(27);
    expect(getVatDatasetVersion()).toMatch(/^\d{4}-\d{2}-\d{2}/);
  });

  it('retrieves official standard and reduced VAT rates for Germany and France', () => {
    const de = getCountryVatEntry('DE');
    expect(de).not.toBeNull();
    expect(de?.standard).toBe(19);
    expect(de?.reduced).toContain(7);

    const fr = getCountryVatEntry('fr');
    expect(fr?.standard).toBe(20);
    expect(fr?.vatAbbr).toBe('TVA');
  });

  it('validates European VAT ID formats offline', () => {
    const validDe = checkVatIdFormat('DE 123456789');
    expect(validDe.valid).toBe(true);
    expect(validDe.country?.code).toBe('DE');

    const invalid = checkVatIdFormat('DE123');
    expect(invalid.valid).toBe(false);
  });
});
