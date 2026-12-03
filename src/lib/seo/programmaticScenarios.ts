import rawScenarios from '../../data/programmaticScenarios.json';

export type SupportedScenarioLang = 'en' | 'he' | 'es' | 'fr' | 'ar' | 'ru';

export interface ProgrammaticScenario {
  id: string;
  category: 'mortgage' | 'compound' | 'salary';
  title: Record<SupportedScenarioLang, string>;
  description: Record<SupportedScenarioLang, string>;
  badge: string;
  params: Record<string, any>;
  path: string;
  computedResult: {
    keyMetric: Record<SupportedScenarioLang, string>;
    secondaryMetric: Record<SupportedScenarioLang, string>;
  };
  faq: Array<{
    question: Record<SupportedScenarioLang, string>;
    answer: Record<SupportedScenarioLang, string>;
  }>;
}

export const POPULAR_MORTGAGE_SCENARIOS: ProgrammaticScenario[] =
  rawScenarios.mortgage as ProgrammaticScenario[];

export const POPULAR_COMPOUND_SCENARIOS: ProgrammaticScenario[] =
  rawScenarios.compound as ProgrammaticScenario[];

export const POPULAR_SALARY_SCENARIOS: ProgrammaticScenario[] =
  rawScenarios.salary as ProgrammaticScenario[];

export function getScenariosByCategory(
  category: 'mortgage' | 'compound' | 'salary',
): ProgrammaticScenario[] {
  if (category === 'mortgage') return POPULAR_MORTGAGE_SCENARIOS;
  if (category === 'compound') return POPULAR_COMPOUND_SCENARIOS;
  return POPULAR_SALARY_SCENARIOS;
}

export function getProgrammaticFaqs(
  category: 'mortgage' | 'compound' | 'salary',
  lang: SupportedScenarioLang = 'en',
): Array<{ question: string; answer: string }> {
  const list = getScenariosByCategory(category);
  return list.flatMap((s) =>
    s.faq.map((item) => ({
      question: item.question[lang] || item.question.en,
      answer: item.answer[lang] || item.answer.en,
    })),
  );
}
