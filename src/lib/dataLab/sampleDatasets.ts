/**
 * Sample in-browser datasets & Datasette Lite bridge URL builder (Apache-2.0 attribution).
 */

export interface SampleDataset {
  id: string;
  tableName: string;
  label: Record<string, string>;
  csv: string;
  defaultQuery: string;
  quickQueries: Array<{ label: string; sql: string }>;
}

export const SAMPLE_DATASETS: SampleDataset[] = [
  {
    id: 'sales',
    tableName: 'sales',
    label: {
      en: 'Retail Sales (CSV)',
      he: 'מכירות קמעונאיות (CSV)',
      es: 'Ventas Minoristas (CSV)',
      fr: 'Ventes au Détail (CSV)',
      ar: 'مبيعات التجزئة (CSV)',
      ru: 'Розничные продажи (CSV)',
    },
    csv: [
      'date,region,category,product,units,unit_price,discount_pct',
      '2026-01-04,EMEA,Electronics,USB-C Hub,14,49.50,0',
      '2026-01-05,APAC,Office,Standing Desk Lamp,9,62.00,10',
      '2026-01-07,Americas,Electronics,Mechanical Keyboard,22,115.00,5',
      '2026-01-10,EMEA,Home,Thermal Mug,41,24.00,0',
      '2026-01-12,Americas,Office,Ergonomic Mouse,18,78.00,15',
      '2026-01-15,APAC,Electronics,4K Webcam,11,94.00,0',
      '2026-01-19,EMEA,Electronics,Mechanical Keyboard,16,115.00,10',
      '2026-01-21,Americas,Home,Thermal Mug,35,24.00,5',
      '2026-01-24,APAC,Home,Desk Organizer,27,31.00,0',
      '2026-01-28,EMEA,Office,Standing Desk Lamp,13,62.00,0',
    ].join('\n'),
    defaultQuery:
      'SELECT region, category,\n       SUM(units) AS total_units,\n       ROUND(SUM(units * unit_price * (1 - discount_pct / 100.0)), 2) AS net_revenue\nFROM sales\nGROUP BY region, category\nORDER BY net_revenue DESC;',
    quickQueries: [
      { label: 'Preview 50', sql: 'SELECT * FROM sales LIMIT 50;' },
      { label: 'Revenue by Region', sql: 'SELECT region, ROUND(SUM(units * unit_price * (1 - discount_pct / 100.0)), 2) AS revenue FROM sales GROUP BY region ORDER BY revenue DESC;' },
      { label: 'Top Products', sql: 'SELECT product, SUM(units) AS qty, ROUND(AVG(unit_price), 2) AS avg_price FROM sales GROUP BY product ORDER BY qty DESC;' },
    ],
  },
  {
    id: 'budget',
    tableName: 'budget',
    label: {
      en: 'Monthly Budget',
      he: 'תקציב חודשי',
      es: 'Presupuesto Mensual',
      fr: 'Budget Mensuel',
      ar: 'الميزانية الشهرية',
      ru: 'Месячный бюджет',
    },
    csv: [
      'month,category,type,amount,payment_method',
      '2026-01,Salary,Income,14500,Bank Transfer',
      '2026-01,Rent,Expense,4800,Bank Transfer',
      '2026-01,Groceries,Expense,2100,Credit Card',
      '2026-01,Utilities,Expense,640,Direct Debit',
      '2026-01,Transport,Expense,420,Credit Card',
      '2026-02,Salary,Income,14500,Bank Transfer',
      '2026-02,Freelance,Income,2400,Bank Transfer',
      '2026-02,Rent,Expense,4800,Bank Transfer',
      '2026-02,Groceries,Expense,2350,Credit Card',
      '2026-02,Utilities,Expense,590,Direct Debit',
      '2026-02,Savings,Expense,3500,Bank Transfer',
    ].join('\n'),
    defaultQuery:
      'SELECT month,\n       SUM(CASE WHEN type = \'Income\' THEN amount ELSE 0 END) AS income,\n       SUM(CASE WHEN type = \'Expense\' THEN amount ELSE 0 END) AS expense,\n       SUM(CASE WHEN type = \'Income\' THEN amount ELSE -amount END) AS net_cashflow\nFROM budget\nGROUP BY month\nORDER BY month;',
    quickQueries: [
      { label: 'All Entries', sql: 'SELECT * FROM budget ORDER BY month, type DESC;' },
      { label: 'By Category', sql: 'SELECT category, type, SUM(amount) AS total FROM budget GROUP BY category, type ORDER BY total DESC;' },
    ],
  },
  {
    id: 'cities',
    tableName: 'cities',
    label: {
      en: 'World Cities',
      he: 'ערים בעולם',
      es: 'Ciudades del Mundo',
      fr: 'Villes du Monde',
      ar: 'مدن العالم',
      ru: 'Города мира',
    },
    csv: [
      'city,country,population_m,area_km2,timezone_utc',
      'Tokyo,Japan,37.1,2194,9',
      'Tel Aviv,Israel,4.4,52,2',
      'London,United Kingdom,9.0,1572,0',
      'New York,USA,8.3,783,-5',
      'Paris,France,11.2,105,1',
      'Madrid,Spain,6.7,604,1',
      'Cairo,Egypt,21.7,606,2',
      'Singapore,Singapore,5.9,734,8',
    ].join('\n'),
    defaultQuery:
      'SELECT city, country, population_m, area_km2,\n       ROUND((population_m * 1000000) / area_km2, 0) AS density_per_km2\nFROM cities\nORDER BY density_per_km2 DESC;',
    quickQueries: [
      { label: 'All Cities', sql: 'SELECT * FROM cities ORDER BY population_m DESC;' },
      { label: 'By Timezone', sql: 'SELECT timezone_utc, COUNT(*) AS cities, GROUP_CONCAT(city, \', \') AS names FROM cities GROUP BY timezone_utc ORDER BY timezone_utc;' },
    ],
  },
];

export type DatasetteSourceKind = 'url' | 'csv' | 'json' | 'parquet' | 'sql';

/**
 * Builds an official Datasette Lite launch URL with analytics=off for user privacy.
 * See https://github.com/simonw/datasette-lite (Apache-2.0 License).
 */
export function buildDatasetteLiteUrl(
  sourceUrl: string,
  kind: DatasetteSourceKind = 'csv'
): string | null {
  const trimmed = sourceUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    const base = new URL('https://lite.datasette.io/');
    base.searchParams.set(kind, parsed.toString());
    base.searchParams.set('analytics', 'off');
    return base.toString();
  } catch {
    return null;
  }
}
