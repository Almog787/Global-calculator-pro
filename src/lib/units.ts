import convert, { type Unit } from 'convert';

export type UnitCategory =
  | 'length'
  | 'weight'
  | 'temp'
  | 'volume'
  | 'time'
  | 'pressure'
  | 'data';

export type SupportedUnitLang = 'en' | 'he' | 'es' | 'fr' | 'ar' | 'ru';

export interface UnitDefinition {
  code: string;
  convertUnit: Unit;
  symbol: string;
  labels: Record<SupportedUnitLang, string>;
}

export interface UnitCategoryDefinition {
  id: UnitCategory;
  defaultFrom: string;
  defaultTo: string;
  sampleValues: number[];
  units: UnitDefinition[];
  categoryLabels: Record<SupportedUnitLang, string>;
}

export interface BestUnitResult {
  quantity: number;
  unit: string;
  label: string;
}

export interface ConversionTableRow {
  input: number;
  output: number;
}

export const UNIT_CATEGORIES: UnitCategoryDefinition[] = [
  {
    id: 'length',
    defaultFrom: 'm',
    defaultTo: 'ft',
    sampleValues: [1, 5, 10, 25, 50, 100],
    categoryLabels: {
      en: 'Length',
      he: 'אורך',
      es: 'Longitud',
      fr: 'Longueur',
      ar: 'الطول',
      ru: 'Длина',
    },
    units: [
      { code: 'mm', convertUnit: 'mm', symbol: 'mm', labels: { en: 'Millimeters', he: 'מילימטרים', es: 'Milímetros', fr: 'Millimètres', ar: 'ملليمتر', ru: 'Миллиметры' } },
      { code: 'cm', convertUnit: 'cm', symbol: 'cm', labels: { en: 'Centimeters', he: 'סנטימטרים', es: 'Centímetros', fr: 'Centimètres', ar: 'سنتيمتر', ru: 'Сантиметры' } },
      { code: 'm', convertUnit: 'm', symbol: 'm', labels: { en: 'Meters', he: 'מטרים', es: 'Metros', fr: 'Mètres', ar: 'متر', ru: 'Метры' } },
      { code: 'km', convertUnit: 'km', symbol: 'km', labels: { en: 'Kilometers', he: 'קילומטרים', es: 'Kilómetros', fr: 'Kilomètres', ar: 'كيلومتر', ru: 'Километры' } },
      { code: 'in', convertUnit: 'in', symbol: 'in', labels: { en: 'Inches', he: 'אינצ׳ים', es: 'Pulgadas', fr: 'Pouces', ar: 'بوصة', ru: 'Дюймы' } },
      { code: 'ft', convertUnit: 'ft', symbol: 'ft', labels: { en: 'Feet', he: 'רגל (פיט)', es: 'Pies', fr: 'Pieds', ar: 'قدم', ru: 'Футы' } },
      { code: 'yd', convertUnit: 'yd', symbol: 'yd', labels: { en: 'Yards', he: 'יארדים', es: 'Yardas', fr: 'Yards', ar: 'ياردة', ru: 'Ярды' } },
      { code: 'mi', convertUnit: 'mi', symbol: 'mi', labels: { en: 'Miles', he: 'מיילים', es: 'Millas', fr: 'Miles', ar: 'ميل', ru: 'Мили' } },
    ],
  },
  {
    id: 'weight',
    defaultFrom: 'kg',
    defaultTo: 'lbs',
    sampleValues: [1, 5, 10, 25, 50, 100],
    categoryLabels: {
      en: 'Weight',
      he: 'משקל',
      es: 'Peso',
      fr: 'Poids',
      ar: 'الوزن',
      ru: 'Вес',
    },
    units: [
      { code: 'mg', convertUnit: 'mg', symbol: 'mg', labels: { en: 'Milligrams', he: 'מיליגרם', es: 'Miligramos', fr: 'Milligrammes', ar: 'ملليغرام', ru: 'Миллиграммы' } },
      { code: 'g', convertUnit: 'g', symbol: 'g', labels: { en: 'Grams', he: 'גרמים', es: 'Gramos', fr: 'Grammes', ar: 'غرام', ru: 'Граммы' } },
      { code: 'kg', convertUnit: 'kg', symbol: 'kg', labels: { en: 'Kilograms', he: 'קילוגרמים', es: 'Kilogramos', fr: 'Kilogrammes', ar: 'كيلوغرام', ru: 'Килограммы' } },
      { code: 't', convertUnit: 't', symbol: 't', labels: { en: 'Metric Tons', he: 'טון מטרי', es: 'Toneladas', fr: 'Tonnes', ar: 'طن متري', ru: 'Тонны' } },
      { code: 'oz', convertUnit: 'oz', symbol: 'oz', labels: { en: 'Ounces', he: 'אונקיות', es: 'Onzas', fr: 'Onces', ar: 'أونصة', ru: 'Унции' } },
      { code: 'lbs', convertUnit: 'lb', symbol: 'lbs', labels: { en: 'Pounds', he: 'פאונד', es: 'Libras', fr: 'Livres', ar: 'رطل', ru: 'Фунты' } },
      { code: 'st', convertUnit: 'st', symbol: 'st', labels: { en: 'Stones', he: 'סטון', es: 'Stones', fr: 'Stones', ar: 'ستون', ru: 'Стоуны' } },
    ],
  },
  {
    id: 'temp',
    defaultFrom: 'c',
    defaultTo: 'f',
    sampleValues: [-10, 0, 20, 25, 37, 100],
    categoryLabels: {
      en: 'Temperature',
      he: 'טמפרטורה',
      es: 'Temperatura',
      fr: 'Température',
      ar: 'الحرارة',
      ru: 'Температура',
    },
    units: [
      { code: 'c', convertUnit: 'C', symbol: '°C', labels: { en: 'Celsius', he: 'צלזיוס', es: 'Celsius', fr: 'Celsius', ar: 'مئوية', ru: 'Цельсий' } },
      { code: 'f', convertUnit: 'F', symbol: '°F', labels: { en: 'Fahrenheit', he: 'פרנהייט', es: 'Fahrenheit', fr: 'Fahrenheit', ar: 'فهرنهايت', ru: 'Фаренгейт' } },
      { code: 'k', convertUnit: 'K', symbol: 'K', labels: { en: 'Kelvin', he: 'קלווין', es: 'Kelvin', fr: 'Kelvin', ar: 'كلفن', ru: 'Кельвин' } },
    ],
  },
  {
    id: 'volume',
    defaultFrom: 'l',
    defaultTo: 'gal',
    sampleValues: [0.5, 1, 2, 5, 10, 20],
    categoryLabels: {
      en: 'Volume',
      he: 'נפח',
      es: 'Volumen',
      fr: 'Volume',
      ar: 'الحجم',
      ru: 'Объём',
    },
    units: [
      { code: 'ml', convertUnit: 'mL', symbol: 'mL', labels: { en: 'Milliliters', he: 'מיליליטר', es: 'Mililitros', fr: 'Millilitres', ar: 'ملليلتر', ru: 'Миллилитры' } },
      { code: 'l', convertUnit: 'L', symbol: 'L', labels: { en: 'Liters', he: 'ליטרים', es: 'Litros', fr: 'Litres', ar: 'لتر', ru: 'Литры' } },
      { code: 'm3', convertUnit: 'm3', symbol: 'm³', labels: { en: 'Cubic Meters', he: 'מטר מעוקב', es: 'Metros Cúbicos', fr: 'Mètres Cubes', ar: 'متر مكعب', ru: 'Куб. метры' } },
      { code: 'tsp', convertUnit: 'tsp', symbol: 'tsp', labels: { en: 'Teaspoons', he: 'כפיות', es: 'Cucharaditas', fr: 'Cuillères à café', ar: 'ملعقة صغيرة', ru: 'Чайные ложки' } },
      { code: 'tbsp', convertUnit: 'tbsp', symbol: 'tbsp', labels: { en: 'Tablespoons', he: 'כפות', es: 'Cucharadas', fr: 'Cuillères à soupe', ar: 'ملعقة كبيرة', ru: 'Столовые ложки' } },
      { code: 'cup', convertUnit: 'cup', symbol: 'cup', labels: { en: 'US Cups', he: 'כוסות (ארה״ב)', es: 'Tazas (EE. UU.)', fr: 'Tasses (US)', ar: 'كوب أمريكي', ru: 'Чашки (США)' } },
      { code: 'floz', convertUnit: 'fl oz', symbol: 'fl oz', labels: { en: 'Fluid Ounces', he: 'אונקיות נוזל', es: 'Onzas Líquidas', fr: 'Onces Liquides', ar: 'أونصة سائلة', ru: 'Жидкие унции' } },
      { code: 'pt', convertUnit: 'pt', symbol: 'pt', labels: { en: 'US Pints', he: 'פינט (ארה״ב)', es: 'Pintas (EE. UU.)', fr: 'Pintes (US)', ar: 'باينت أمريكي', ru: 'Пинты (США)' } },
      { code: 'gal', convertUnit: 'gal', symbol: 'gal', labels: { en: 'US Gallons', he: 'גלון (ארה״ב)', es: 'Galones (EE. UU.)', fr: 'Gallons (US)', ar: 'غالون أمريكي', ru: 'Галлоны (США)' } },
    ],
  },
  {
    id: 'time',
    defaultFrom: 'h',
    defaultTo: 'min',
    sampleValues: [1, 2, 4, 8, 24, 48],
    categoryLabels: {
      en: 'Time',
      he: 'זמן',
      es: 'Tiempo',
      fr: 'Temps',
      ar: 'الزمن',
      ru: 'Время',
    },
    units: [
      { code: 'ms', convertUnit: 'ms', symbol: 'ms', labels: { en: 'Milliseconds', he: 'מילישניות', es: 'Milisegundos', fr: 'Millisecondes', ar: 'مللي ثانية', ru: 'Миллисекунды' } },
      { code: 's', convertUnit: 's', symbol: 's', labels: { en: 'Seconds', he: 'שניות', es: 'Segundos', fr: 'Secondes', ar: 'ثانية', ru: 'Секунды' } },
      { code: 'min', convertUnit: 'min', symbol: 'min', labels: { en: 'Minutes', he: 'דקות', es: 'Minutos', fr: 'Minutes', ar: 'دقيقة', ru: 'Минуты' } },
      { code: 'h', convertUnit: 'h', symbol: 'h', labels: { en: 'Hours', he: 'שעות', es: 'Horas', fr: 'Heures', ar: 'ساعة', ru: 'Часы' } },
      { code: 'd', convertUnit: 'd', symbol: 'd', labels: { en: 'Days', he: 'ימים', es: 'Días', fr: 'Jours', ar: 'يوم', ru: 'Дни' } },
      { code: 'wk', convertUnit: 'week', symbol: 'wk', labels: { en: 'Weeks', he: 'שבועות', es: 'Semanas', fr: 'Semaines', ar: 'أسبوع', ru: 'Недели' } },
      { code: 'yr', convertUnit: 'year', symbol: 'yr', labels: { en: 'Years', he: 'שנים', es: 'Años', fr: 'Années', ar: 'سنة', ru: 'Годы' } },
    ],
  },
  {
    id: 'pressure',
    defaultFrom: 'bar',
    defaultTo: 'psi',
    sampleValues: [1, 2, 3, 5, 10, 100],
    categoryLabels: {
      en: 'Pressure',
      he: 'לחץ',
      es: 'Presión',
      fr: 'Pression',
      ar: 'الضغط',
      ru: 'Давление',
    },
    units: [
      { code: 'pa', convertUnit: 'Pa', symbol: 'Pa', labels: { en: 'Pascals', he: 'פסקל', es: 'Pascales', fr: 'Pascals', ar: 'باسكال', ru: 'Паскали' } },
      { code: 'kpa', convertUnit: 'kPa', symbol: 'kPa', labels: { en: 'Kilopascals', he: 'קילו-פסקל', es: 'Kilopascales', fr: 'Kilopascals', ar: 'كيلو باسكال', ru: 'Килопаскали' } },
      { code: 'mpa', convertUnit: 'MPa', symbol: 'MPa', labels: { en: 'Megapascals', he: 'מגה-פסקל', es: 'Megapascales', fr: 'Mégapascals', ar: 'ميجا باسكال', ru: 'Мегапаскали' } },
      { code: 'bar', convertUnit: 'bar', symbol: 'bar', labels: { en: 'Bar', he: 'בר', es: 'Bar', fr: 'Bar', ar: 'بار', ru: 'Бар' } },
      { code: 'psi', convertUnit: 'psi', symbol: 'psi', labels: { en: 'PSI', he: 'PSI', es: 'PSI', fr: 'PSI', ar: 'PSI', ru: 'PSI' } },
      { code: 'atm', convertUnit: 'atm', symbol: 'atm', labels: { en: 'Atmospheres', he: 'אטמוספירות', es: 'Atmósferas', fr: 'Atmosphères', ar: 'ضغط جوي', ru: 'Атмосферы' } },
      { code: 'mmhg', convertUnit: 'torr', symbol: 'mmHg', labels: { en: 'mmHg (Torr)', he: 'מ״מ כספית (Torr)', es: 'mmHg (Torr)', fr: 'mmHg (Torr)', ar: 'ملم زئبق (Torr)', ru: 'мм рт. ст.' } },
    ],
  },
  {
    id: 'data',
    defaultFrom: 'gb',
    defaultTo: 'mib',
    sampleValues: [1, 4, 8, 16, 64, 1024],
    categoryLabels: {
      en: 'Data',
      he: 'נתונים דיגיטליים',
      es: 'Datos',
      fr: 'Données',
      ar: 'البيانات',
      ru: 'Данные',
    },
    units: [
      { code: 'b', convertUnit: 'B', symbol: 'B', labels: { en: 'Bytes', he: 'בתים (Bytes)', es: 'Bytes', fr: 'Octets', ar: 'بايت', ru: 'Байты' } },
      { code: 'kb', convertUnit: 'KB', symbol: 'KB', labels: { en: 'Kilobytes (SI)', he: 'קילו-בית (SI)', es: 'Kilobytes (SI)', fr: 'Kilooctets (SI)', ar: 'كيلوبايت (SI)', ru: 'Килобайты (SI)' } },
      { code: 'kib', convertUnit: 'KiB', symbol: 'KiB', labels: { en: 'Kibibytes (IEC)', he: 'קיבי-בית (IEC)', es: 'Kibibytes (IEC)', fr: 'Kibioctets (IEC)', ar: 'كيبيبايت (IEC)', ru: 'Кибибайты (IEC)' } },
      { code: 'mb', convertUnit: 'MB', symbol: 'MB', labels: { en: 'Megabytes (SI)', he: 'מגה-בית (SI)', es: 'Megabytes (SI)', fr: 'Mégaoctets (SI)', ar: 'ميجابايت (SI)', ru: 'Мегабайты (SI)' } },
      { code: 'mib', convertUnit: 'MiB', symbol: 'MiB', labels: { en: 'Mebibytes (IEC)', he: 'מבי-בית (IEC)', es: 'Mebibytes (IEC)', fr: 'Mébioctets (IEC)', ar: 'ميبيبايت (IEC)', ru: 'Мебибайты (IEC)' } },
      { code: 'gb', convertUnit: 'GB', symbol: 'GB', labels: { en: 'Gigabytes (SI)', he: 'ג׳יגה-בית (SI)', es: 'Gigabytes (SI)', fr: 'Gigaoctets (SI)', ar: 'جيجابايت (SI)', ru: 'Гигабайты (SI)' } },
      { code: 'gib', convertUnit: 'GiB', symbol: 'GiB', labels: { en: 'Gibibytes (IEC)', he: 'גיבי-בית (IEC)', es: 'Gibibytes (IEC)', fr: 'Gibioctets (IEC)', ar: 'جيبيبايت (IEC)', ru: 'Гибибайты (IEC)' } },
      { code: 'tb', convertUnit: 'TB', symbol: 'TB', labels: { en: 'Terabytes (SI)', he: 'טרה-בית (SI)', es: 'Terabytes (SI)', fr: 'Téraoctets (SI)', ar: 'تيرابايت (SI)', ru: 'Терабайты (SI)' } },
      { code: 'tib', convertUnit: 'TiB', symbol: 'TiB', labels: { en: 'Tebibytes (IEC)', he: 'טבי-בית (IEC)', es: 'Tebibytes (IEC)', fr: 'Tébioctets (IEC)', ar: 'تيبيبايت (IEC)', ru: 'Тебибайты (IEC)' } },
    ],
  },
];

const CATEGORY_MAP = new Map<UnitCategory, UnitCategoryDefinition>(
  UNIT_CATEGORIES.map((category) => [category.id, category]),
);

const UNIT_ALIAS_MAP = new Map<string, UnitDefinition>();
for (const category of UNIT_CATEGORIES) {
  for (const unit of category.units) {
    UNIT_ALIAS_MAP.set(unit.code.toLowerCase(), unit);
    UNIT_ALIAS_MAP.set(unit.convertUnit.toLowerCase(), unit);
  }
}

function resolveLang(lang: string): SupportedUnitLang {
  if (lang === 'he' || lang === 'es' || lang === 'fr' || lang === 'ar' || lang === 'ru') {
    return lang;
  }
  return 'en';
}

export function getUnitCategory(categoryId: string): UnitCategoryDefinition {
  return CATEGORY_MAP.get(categoryId as UnitCategory) || UNIT_CATEGORIES[0];
}

export function findUnitDefinition(codeOrUnit: string): UnitDefinition | undefined {
  return UNIT_ALIAS_MAP.get(codeOrUnit.trim().toLowerCase());
}

export function getLocalizedUnitLabel(codeOrUnit: string, lang: string): string {
  const safeLang = resolveLang(lang);
  const found = findUnitDefinition(codeOrUnit);
  if (found) {
    return found.labels[safeLang] || found.labels.en;
  }
  return codeOrUnit;
}

export function getLocalizedCategoryLabel(categoryId: string, lang: string): string {
  const safeLang = resolveLang(lang);
  const found = CATEGORY_MAP.get(categoryId as UnitCategory);
  return found ? found.categoryLabels[safeLang] || found.categoryLabels.en : categoryId;
}

export function parseConversionPair(pair: string, fallbackCategory: UnitCategoryDefinition): [string, string] {
  const parts = (pair || '').split('-').map((p) => p.trim().toLowerCase());
  if (parts.length === 2) {
    const validFrom = fallbackCategory.units.find((u) => u.code === parts[0]);
    const validTo = fallbackCategory.units.find((u) => u.code === parts[1]);
    if (validFrom && validTo) {
      return [validFrom.code, validTo.code];
    }
  }
  return [fallbackCategory.defaultFrom, fallbackCategory.defaultTo];
}

/**
 * Side-effect-free conversion powered by jonahsnider/convert.
 */
export function convertValue(value: number, fromCode: string, toCode: string): number {
  if (!Number.isFinite(value)) return 0;
  const fromDef = findUnitDefinition(fromCode);
  const toDef = findUnitDefinition(toCode);
  if (!fromDef || !toDef) return 0;
  if (fromDef.convertUnit === toDef.convertUnit) return value;

  try {
    const converter = convert(value, fromDef.convertUnit as never) as unknown as {
      to: (target: Unit) => number;
    };
    const result = converter.to(toDef.convertUnit);
    return Number.isFinite(result) ? result : 0;
  } catch {
    return 0;
  }
}

/**
 * Automatically selects the most human-readable unit using convert(...).to('best').
 */
export function convertToBest(value: number, fromCode: string, lang: string = 'en'): BestUnitResult | null {
  if (!Number.isFinite(value) || value === 0) return null;
  const fromDef = findUnitDefinition(fromCode);
  if (!fromDef) return null;
  // Temperature does not benefit from prefix auto-scaling
  if (fromDef.convertUnit === 'C' || fromDef.convertUnit === 'F' || fromDef.convertUnit === 'K') {
    return null;
  }
  try {
    const converter = convert(value, fromDef.convertUnit as never) as unknown as {
      to: (target: 'best') => { quantity: number; unit: string };
    };
    const best = converter.to('best');
    if (!best || !Number.isFinite(best.quantity)) return null;
    const matched = findUnitDefinition(best.unit);
    return {
      quantity: best.quantity,
      unit: matched?.symbol || best.unit,
      label: getLocalizedUnitLabel(best.unit, lang),
    };
  } catch {
    return null;
  }
}

/**
 * Converts a single numeric value into multiple target units in one pass.
 */
export function convertManyUnits(value: number, fromCode: string, targetCodes: string[]): Array<{ code: string; symbol: string; value: number }> {
  return targetCodes
    .filter((code) => code !== fromCode)
    .map((code) => {
      const def = findUnitDefinition(code);
      return {
        code,
        symbol: def?.symbol || code.toUpperCase(),
        value: convertValue(value, fromCode, code),
      };
    });
}

/**
 * Generates deterministic, precomputable conversion table rows (safe for build-time prerendering or UI).
 */
export function buildConversionTable(
  categoryId: UnitCategory,
  fromCode: string,
  toCode: string,
  samples?: number[],
): ConversionTableRow[] {
  const category = getUnitCategory(categoryId);
  const values = samples && samples.length > 0 ? samples : category.sampleValues;
  return values.map((input) => ({
    input,
    output: convertValue(input, fromCode, toCode),
  }));
}
