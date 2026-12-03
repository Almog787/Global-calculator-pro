import rawBenchmarks from './benchmarks.json';

export interface BenchmarkRow {
  label: string;
  localizedLabel?: Record<string, string>;
  col1: string;
  col2: string;
  col3: string;
  col4?: string;
  preset?: Record<string, number | string>;
}

export interface CaseStudyData {
  title: Record<string, string>;
  scenario: Record<string, string>;
  calculations: Record<string, string[]>;
  takeaway: Record<string, string>;
  preset?: Record<string, number | string>;
}

export interface FormulaBreakdownData {
  name: Record<string, string>;
  formula: string;
  variables: Record<string, string[]>;
  stepExample?: Record<string, string[]>;
}

export interface BenchmarkData {
  category?: 'finance' | 'health' | 'math' | 'lifestyle' | 'real-estate' | 'tech';
  title: Record<string, string>;
  description: Record<string, string>;
  directAnswer?: Record<string, string>; // Concise AI Answer & Featured Snippet extract
  headers: Record<string, string[]>;
  rows: BenchmarkRow[];
  expertTip?: Record<string, string>;
  caseStudy?: CaseStudyData;
  formulaBreakdown?: FormulaBreakdownData;
}

export const benchmarkTables: Record<string, BenchmarkData> = rawBenchmarks as Record<string, BenchmarkData>;
