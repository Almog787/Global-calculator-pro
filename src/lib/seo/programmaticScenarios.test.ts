import { describe, it, expect } from 'vitest';
import {
  POPULAR_MORTGAGE_SCENARIOS,
  POPULAR_COMPOUND_SCENARIOS,
  POPULAR_SALARY_SCENARIOS,
  getProgrammaticFaqs,
  SupportedScenarioLang,
} from './programmaticScenarios';

const LANGS: SupportedScenarioLang[] = ['en', 'he', 'es', 'fr', 'ar', 'ru'];

describe('programmaticScenarios', () => {
  it('defines valid scenarios for mortgage long-tail keywords across all 6 languages', () => {
    expect(POPULAR_MORTGAGE_SCENARIOS.length).toBeGreaterThan(0);
    const oneMillion = POPULAR_MORTGAGE_SCENARIOS.find((s) => s.id === 'mortgage-1m-30y-5p');
    expect(oneMillion).toBeDefined();
    expect(oneMillion?.params.principal).toBe(1000000);
    expect(oneMillion?.params.years).toBe(30);
    expect(oneMillion?.title.he).toContain('1,000,000');
    for (const lang of LANGS) {
      expect(oneMillion?.title[lang]?.trim().length).toBeGreaterThan(5);
      expect(oneMillion?.computedResult.keyMetric[lang]?.trim().length).toBeGreaterThan(3);
    }
  });

  it('defines valid scenarios for compound interest DCA targets across all 6 languages', () => {
    expect(POPULAR_COMPOUND_SCENARIOS.length).toBeGreaterThan(0);
    const scenario = POPULAR_COMPOUND_SCENARIOS.find((s) => s.id === 'compound-500-20y-8p');
    expect(scenario).toBeDefined();
    expect(scenario?.params.rate).toBe(8.0);
    for (const lang of LANGS) {
      expect(scenario?.title[lang]?.trim().length).toBeGreaterThan(5);
    }
  });

  it('defines valid scenarios for salary benchmarks across all 6 languages', () => {
    expect(POPULAR_SALARY_SCENARIOS.length).toBeGreaterThanOrEqual(3);
    for (const scenario of POPULAR_SALARY_SCENARIOS) {
      for (const lang of LANGS) {
        expect(scenario.title[lang]?.trim().length).toBeGreaterThan(5);
        expect(scenario.description[lang]?.trim().length).toBeGreaterThan(10);
        expect(scenario.computedResult.keyMetric[lang]?.trim().length).toBeGreaterThan(3);
      }
    }
  });

  it('retrieves localized FAQ items for programmatic schema.org inclusion', () => {
    for (const cat of ['mortgage', 'compound', 'salary'] as const) {
      for (const lang of LANGS) {
        const faqs = getProgrammaticFaqs(cat, lang);
        expect(faqs.length).toBeGreaterThan(0);
        expect(typeof faqs[0].question).toBe('string');
        expect(faqs[0].question.length).toBeGreaterThan(5);
        expect(typeof faqs[0].answer).toBe('string');
        expect(faqs[0].answer.length).toBeGreaterThan(10);
      }
    }
  });
});
