import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Calculator,
  Car,
  Check,
  Copy,
  Fuel,
  Gauge,
  Link2,
  RotateCcw,
  Scale,
  TrendingDown,
  Zap,
} from 'lucide-react';
import SEO from '../../components/SEO';
import Breadcrumbs from '../../components/Breadcrumbs';
import CalculatorGuide from '../../components/CalculatorGuide';
import FAQ from '../../components/FAQ';
import DisclaimerNotice from '../../components/DisclaimerNotice';
import RelatedCalculators from '../../components/RelatedCalculators';
import ShareActions from '../../components/ShareActions';
import { useI18n, Language } from '../../contexts/i18n';
import { useRecordCalculation } from '../../hooks/useRecordCalculation';
import { localizePath } from '../../lib/seo/routesMetadata';
import {
  calculateVehicleTco,
  compareVehiclesTco,
  CURRENCY_META,
  CurrencyCode,
  EnergyUnit,
  getDefaultScenario,
  parseTcoUrlParams,
  PowertrainType,
  ResidualMode,
  serializeTcoUrlParams,
  TcoScenarioState,
  TcoViewMode,
  VehicleTcoInput,
  VehicleTcoResult,
} from '../../lib/math/carTco';

interface LocalizedCopy {
  h1: string;
  seoTitle: string;
  metaDesc: string;
  subtitle: string;
  compareMode: string;
  singleMode: string;
  currencyLabel: string;
  yearsLabel: string;
  yearsUnit: string;
  presetsLabel: string;
  presetPetrolVsEv: string;
  presetPetrolVsHybrid: string;
  presetUrbanLowKm: string;
  vehicleALabel: string;
  vehicleBLabel: string;
  powertrainLabels: Record<PowertrainType, string>;
  groups: {
    purchase: string;
    mileageEnergy: string;
    fixedMaint: string;
    financing: string;
  };
  fields: {
    purchasePrice: string;
    residualMode: string;
    residualPercent: string;
    residualAmount: string;
    annualDepRate: string;
    resaleEstimated: string;
    totalDepLabel: string;
    annualKm: string;
    kmPerYear: string;
    consumption: string;
    energyUnit: string;
    fuelPricePerL: string;
    elecPricePerKwh: string;
    annualInsurance: string;
    annualLicensing: string;
    annualMaintenance: string;
    annualFinancing: string;
    optionalTag: string;
  };
  units: Record<EnergyUnit, string>;
  errors: {
    consumptionPositive: string;
    nonNegative: string;
    residualBounds: string;
    yearsBounds: string;
  };
  kpi: {
    monthlyCost: string;
    perMonth: string;
    totalTco: string;
    forYears: string;
    costPerKm: string;
    perKmUnit: string;
    annualOperating: string;
    comparisonTitle: string;
    cheaperVehicle: string;
    tieResult: string;
    monthlySavings: string;
    totalSavings: string;
    breakEvenTitle: string;
    breakEvenYears: string;
    breakEvenAlready: string;
    breakEvenNever: string;
  };
  breakdown: {
    title: string;
    depreciation: string;
    energy: string;
    insurance: string;
    licensing: string;
    maintenance: string;
    financing: string;
    categoryHeader: string;
  };
  actions: {
    reset: string;
    copySummary: string;
    copiedSummary: string;
    copyLink: string;
    copiedLink: string;
  };
  relatedLinks: {
    heading: string;
    fuelTitle: string;
    fuelDesc: string;
    autoLoanTitle: string;
    autoLoanDesc: string;
    leaseTitle: string;
    leaseDesc: string;
    percTitle: string;
    percDesc: string;
  };
}

const COPY_BY_LANG: Record<Language, LocalizedCopy> = {
  he: {
    h1: 'מחשבון עלות בעלות על רכב (TCO) — השוואת בנזין, היברידי וחשמלי',
    seoTitle: 'מחשבון עלות החזקת רכב (TCO) | השוואת בנזין מול חשמלי | GlobalCalcPro',
    metaDesc: 'חשבו כמה באמת עולה להחזיק רכב בחודש ולק"מ. השוו בין רכב בנזין, היברידי וחשמלי כולל ירידת ערך, דלק/חשמל, ביטוח, רישוי ונקודת איזון.',
    subtitle: 'חישוב שקוף ומדויק 100% בדפדפן של העלות החודשית, העלות לק"מ, ירידת הערך ונקודת האיזון לאורך תקופת ההחזקה.',
    compareMode: 'השוואת שני רכבים',
    singleMode: 'רכב אחד בלבד',
    currencyLabel: 'מטבע',
    yearsLabel: 'תקופת החזקה',
    yearsUnit: 'שנים',
    presetsLabel: 'תרחישים מהירים:',
    presetPetrolVsEv: 'בנזין מול חשמלי (15,000 ק״מ)',
    presetPetrolVsHybrid: 'בנזין מול היברידי',
    presetUrbanLowKm: 'נסועה עירונית נמוכה (8,000 ק״מ)',
    vehicleALabel: 'רכב א׳',
    vehicleBLabel: 'רכב ב׳',
    powertrainLabels: { petrol: 'בנזין', hybrid: 'היברידי', ev: 'חשמלי (EV)' },
    groups: {
      purchase: 'רכישה והחזקה',
      mileageEnergy: 'נסועה ואנרגיה',
      fixedMaint: 'עלויות קבועות ותחזוקה',
      financing: 'מימון וריבית (אופציונלי)',
    },
    fields: {
      purchasePrice: 'מחיר רכישה',
      residualMode: 'חישוב ערך שיורי בסוף התקופה',
      residualPercent: 'אחוז ערך שיורי (%)',
      residualAmount: 'סכום מכירה משוער',
      annualDepRate: 'ירידת ערך שנתית (%)',
      resaleEstimated: 'ערך שיורי צפוי',
      totalDepLabel: 'ירידת ערך כוללת',
      annualKm: 'קילומטראז׳ שנתי (K)',
      kmPerYear: 'ק״מ/שנה',
      consumption: 'צריכת אנרגיה',
      energyUnit: 'יחידת צריכה',
      fuelPricePerL: 'מחיר דלק לליטר',
      elecPricePerKwh: 'מחיר חשמל לקוט״ש',
      annualInsurance: 'ביטוח שנתי (חובה + מקיף/צד ג׳)',
      annualLicensing: 'אגרת רישוי (טסט) שנתית',
      annualMaintenance: 'טיפולים, צמיגים ובלאי שנתי',
      annualFinancing: 'עלות ריבית/מימון שנתית ממוצעת',
      optionalTag: 'ברירת מחדל: 0',
    },
    units: {
      km_per_l: 'ק״מ לליטר',
      l_per_100km: 'ליטר ל-100 ק״מ',
      kwh_per_100km: 'קוט״ש ל-100 ק״מ',
      km_per_kwh: 'ק״מ לקוט״ש',
    },
    errors: {
      consumptionPositive: 'צריכת האנרגיה חייבת להיות גדולה מ-0 כדי למנוע חלוקה באפס.',
      nonNegative: 'יש להזין ערך גדול או שווה ל-0.',
      residualBounds: 'הערך השיורי חייב להיות בין 0% ל-100% או עד מחיר הרכישה.',
      yearsBounds: 'תקופת ההחזקה חייבת להיות בין 1 ל-20 שנים.',
    },
    kpi: {
      monthlyCost: 'עלות חודשית ממוצעת',
      perMonth: 'לחודש',
      totalTco: 'עלות כוללת לתקופה',
      forYears: 'ל-{Y} שנים',
      costPerKm: 'עלות לק״מ',
      perKmUnit: 'לק״מ',
      annualOperating: 'תפעול שוטף שנתי',
      comparisonTitle: 'שורת ההכרעה בהשוואה',
      cheaperVehicle: '{V} משתלם יותר',
      tieResult: 'עלות זהה בין שני הרכבים',
      monthlySavings: 'חיסכון חודשי',
      totalSavings: 'חיסכון מצטבר ל-{Y} שנים',
      breakEvenTitle: 'נקודת איזון (Break-Even)',
      breakEvenYears: '{N} שנים להחזרת פער מחיר הרכישה',
      breakEvenAlready: 'הרכב המשתלם זול יותר כבר מהיום הראשון ללא צורך בנקודת איזון',
      breakEvenNever: 'פער ההוצאות השנתיות אינו מחזיר את פער מחיר הרכישה',
    },
    breakdown: {
      title: 'התפלגות העלות הכוללת (TCO) לתקופה',
      depreciation: 'ירידת ערך',
      energy: 'אנרגיה (דלק/חשמל)',
      insurance: 'ביטוח',
      licensing: 'רישוי (טסט)',
      maintenance: 'טיפולים ובלאי',
      financing: 'מימון וריבית',
      categoryHeader: 'רכיב עלות',
    },
    actions: {
      reset: 'איפוס',
      copySummary: 'העתק סיכום',
      copiedSummary: 'הסיכום הועתק',
      copyLink: 'העתק קישור תרחיש',
      copiedLink: 'הקישור הועתק',
    },
    relatedLinks: {
      heading: 'כלים משלימים להחלטת הרכישה',
      fuelTitle: 'מחשבון עלות דלק ונסיעה',
      fuelDesc: 'בדקו עלויות נסיעה נקודתיות וחלוקת הוצאות דלק.',
      autoLoanTitle: 'מחשבון הלוואת רכב',
      autoLoanDesc: 'חשבו החזר חודשי וסך ריבית להלוואת המימון.',
      leaseTitle: 'מזומן מול מימון וליסינג',
      leaseDesc: 'השוו שיטות מימון שונות לאותו הרכב.',
      percTitle: 'מחשבון אחוזים והנחות',
      percDesc: 'בדקו שיעורי ירידת ערך, מע״מ והנחות סוכנות.',
    },
  },
  en: {
    h1: 'Car TCO Calculator (Total Cost of Ownership) — Petrol, Hybrid & EV',
    seoTitle: 'Car TCO Calculator | Petrol vs Hybrid vs EV Cost Comparison | GlobalCalcPro',
    metaDesc: 'Calculate true monthly and per-km car ownership costs. Compare petrol, hybrid, and electric cars with depreciation, fuel/kWh, insurance, tax, and break-even analysis.',
    subtitle: 'Transparent 100% client-side calculation of monthly cost, cost per kilometer, depreciation, running expenses, and break-even timeline.',
    compareMode: 'Compare Two Cars',
    singleMode: 'Single Vehicle',
    currencyLabel: 'Currency',
    yearsLabel: 'Ownership Period',
    yearsUnit: 'years',
    presetsLabel: 'Quick Scenarios:',
    presetPetrolVsEv: 'Petrol vs EV (15,000 km/yr)',
    presetPetrolVsHybrid: 'Petrol vs Hybrid',
    presetUrbanLowKm: 'Low Urban Mileage (8,000 km/yr)',
    vehicleALabel: 'Vehicle A',
    vehicleBLabel: 'Vehicle B',
    powertrainLabels: { petrol: 'Petrol', hybrid: 'Hybrid', ev: 'Electric (EV)' },
    groups: {
      purchase: 'Purchase & Depreciation',
      mileageEnergy: 'Mileage & Energy',
      fixedMaint: 'Fixed Costs & Maintenance',
      financing: 'Financing (Optional)',
    },
    fields: {
      purchasePrice: 'Purchase Price',
      residualMode: 'Residual Value Method',
      residualPercent: 'Residual Value (%)',
      residualAmount: 'Resale Amount',
      annualDepRate: 'Annual Depreciation (%)',
      resaleEstimated: 'Estimated Resale',
      totalDepLabel: 'Total Depreciation',
      annualKm: 'Annual Mileage (K)',
      kmPerYear: 'km/yr',
      consumption: 'Energy Consumption',
      energyUnit: 'Consumption Unit',
      fuelPricePerL: 'Fuel Price per Liter',
      elecPricePerKwh: 'Electricity Price per kWh',
      annualInsurance: 'Annual Insurance',
      annualLicensing: 'Annual Registration / Tax',
      annualMaintenance: 'Annual Maintenance & Tires',
      annualFinancing: 'Avg. Annual Interest / Financing',
      optionalTag: 'Default: 0',
    },
    units: {
      km_per_l: 'km/L',
      l_per_100km: 'L/100km',
      kwh_per_100km: 'kWh/100km',
      km_per_kwh: 'km/kWh',
    },
    errors: {
      consumptionPositive: 'Consumption must be greater than 0 to prevent division by zero.',
      nonNegative: 'Value must be 0 or greater.',
      residualBounds: 'Residual value must stay within 0%–100% or up to purchase price.',
      yearsBounds: 'Ownership period must be between 1 and 20 years.',
    },
    kpi: {
      monthlyCost: 'Monthly Average Cost',
      perMonth: '/ mo',
      totalTco: 'Total Period TCO',
      forYears: 'for {Y} yrs',
      costPerKm: 'Cost per km',
      perKmUnit: '/ km',
      annualOperating: 'Annual Operating Cost',
      comparisonTitle: 'Comparison Verdict',
      cheaperVehicle: '{V} is cheaper overall',
      tieResult: 'Both vehicles cost the same',
      monthlySavings: 'Monthly Difference',
      totalSavings: 'Total {Y}-Year Savings',
      breakEvenTitle: 'Break-Even Point',
      breakEvenYears: '{N} years to recover higher upfront price',
      breakEvenAlready: 'Cheaper both upfront and annually from day one',
      breakEvenNever: 'Annual operating delta does not offset the higher purchase price',
    },
    breakdown: {
      title: 'Total Cost Breakdown (TCO) Over Ownership Period',
      depreciation: 'Depreciation',
      energy: 'Fuel / Electricity',
      insurance: 'Insurance',
      licensing: 'Licensing / Tax',
      maintenance: 'Maintenance & Tires',
      financing: 'Financing Interest',
      categoryHeader: 'Cost Component',
    },
    actions: {
      reset: 'Reset',
      copySummary: 'Copy Summary',
      copiedSummary: 'Summary Copied',
      copyLink: 'Copy Scenario Link',
      copiedLink: 'Link Copied',
    },
    relatedLinks: {
      heading: 'Related Automotive & Finance Tools',
      fuelTitle: 'Fuel Cost Calculator',
      fuelDesc: 'Estimate single-trip fuel usage and split expenses.',
      autoLoanTitle: 'Auto Loan Calculator',
      autoLoanDesc: 'Calculate monthly financing payments and total interest.',
      leaseTitle: 'Car Finance vs Lease',
      leaseDesc: 'Compare cash purchase, loan, and operational leasing.',
      percTitle: 'Percentage Finder',
      percDesc: 'Compute depreciation rates, taxes, and dealer discounts.',
    },
  },
  es: {
    h1: 'Calculadora TCO de Coche (Costo Total de Propiedad) — Gasolina, Híbrido y Eléctrico',
    seoTitle: 'Calculadora TCO de Coche | Comparar Gasolina vs Eléctrico | GlobalCalcPro',
    metaDesc: 'Calcula cuánto cuesta realmente mantener un coche al mes y por km. Compara gasolina, híbrido y eléctrico con depreciación, energía, seguro, impuestos y punto de equilibrio.',
    subtitle: 'Cálculo transparente 100% en tu navegador de cuota mensual real, costo por kilómetro, depreciación y punto de equilibrio.',
    compareMode: 'Comparar Dos Coches',
    singleMode: 'Un Solo Vehículo',
    currencyLabel: 'Divisa',
    yearsLabel: 'Período de Tenencia',
    yearsUnit: 'años',
    presetsLabel: 'Escenarios Rápidos:',
    presetPetrolVsEv: 'Gasolina vs Eléctrico (15.000 km/año)',
    presetPetrolVsHybrid: 'Gasolina vs Híbrido',
    presetUrbanLowKm: 'Uso Urbano Bajo (8.000 km/año)',
    vehicleALabel: 'Vehículo A',
    vehicleBLabel: 'Vehículo B',
    powertrainLabels: { petrol: 'Gasolina', hybrid: 'Híbrido', ev: 'Eléctrico (EV)' },
    groups: {
      purchase: 'Compra y Depreciación',
      mileageEnergy: 'Kilometraje y Energía',
      fixedMaint: 'Costos Fijos y Mantenimiento',
      financing: 'Financiación (Opcional)',
    },
    fields: {
      purchasePrice: 'Precio de Compra',
      residualMode: 'Método de Valor Residual',
      residualPercent: 'Valor Residual (%)',
      residualAmount: 'Valor de Reventa',
      annualDepRate: 'Depreciación Anual (%)',
      resaleEstimated: 'Valor Residual Est.',
      totalDepLabel: 'Depreciación Total',
      annualKm: 'Kilometraje Anual (K)',
      kmPerYear: 'km/año',
      consumption: 'Consumo Energético',
      energyUnit: 'Unidad de Consumo',
      fuelPricePerL: 'Precio Combustible / Litro',
      elecPricePerKwh: 'Precio Electricidad / kWh',
      annualInsurance: 'Seguro Anual',
      annualLicensing: 'Impuesto de Circulación Anual',
      annualMaintenance: 'Mantenimiento y Neumáticos / Año',
      annualFinancing: 'Interés Anual Medio de Financiación',
      optionalTag: 'Por defecto: 0',
    },
    units: {
      km_per_l: 'km/L',
      l_per_100km: 'L/100km',
      kwh_per_100km: 'kWh/100km',
      km_per_kwh: 'km/kWh',
    },
    errors: {
      consumptionPositive: 'El consumo debe ser mayor que 0 para evitar división por cero.',
      nonNegative: 'El valor debe ser mayor o igual a 0.',
      residualBounds: 'El valor residual debe estar entre 0% y 100% o hasta el precio de compra.',
      yearsBounds: 'El período debe ser entre 1 y 20 años.',
    },
    kpi: {
      monthlyCost: 'Costo Mensual Promedio',
      perMonth: '/ mes',
      totalTco: 'TCO Total del Período',
      forYears: 'en {Y} años',
      costPerKm: 'Costo por km',
      perKmUnit: '/ km',
      annualOperating: 'Gasto Operativo Anual',
      comparisonTitle: 'Resultado Comparativo',
      cheaperVehicle: '{V} es más económico',
      tieResult: 'Costo idéntico entre ambos vehículos',
      monthlySavings: 'Diferencia Mensual',
      totalSavings: 'Ahorro Total en {Y} Años',
      breakEvenTitle: 'Punto de Equilibrio',
      breakEvenYears: '{N} años para compensar la diferencia inicial',
      breakEvenAlready: 'Más barato tanto en compra como en gasto anual desde el día 1',
      breakEvenNever: 'El ahorro operativo anual no compensa la diferencia de compra',
    },
    breakdown: {
      title: 'Desglose del Costo Total (TCO)',
      depreciation: 'Depreciación',
      energy: 'Combustible / Electricidad',
      insurance: 'Seguro',
      licensing: 'Impuestos / Registro',
      maintenance: 'Mantenimiento',
      financing: 'Financiación',
      categoryHeader: 'Concepto',
    },
    actions: {
      reset: 'Reiniciar',
      copySummary: 'Copiar Resumen',
      copiedSummary: 'Resumen Copiado',
      copyLink: 'Copiar Enlace',
      copiedLink: 'Enlace Copiado',
    },
    relatedLinks: {
      heading: 'Herramientas Relacionadas',
      fuelTitle: 'Calculadora de Combustible',
      fuelDesc: 'Calcula gasto de gasolina y divide costos de viaje.',
      autoLoanTitle: 'Préstamo de Auto',
      autoLoanDesc: 'Calcula cuota mensual e intereses de financiación.',
      leaseTitle: 'Compra vs Leasing',
      leaseDesc: 'Compara compra al contado, préstamo y leasing.',
      percTitle: 'Calculadora de Porcentajes',
      percDesc: 'Calcula tasas de depreciación y descuentos.',
    },
  },
  fr: {
    h1: 'Calculateur TCO Auto (Coût Total de Possession) — Essence, Hybride & Électrique',
    seoTitle: 'Calculateur TCO Voiture | Essence vs Hybride vs Électrique | GlobalCalcPro',
    metaDesc: 'Calculez le vrai coût mensuel et au km de votre voiture. Comparez essence, hybride et électrique avec décote, carburant/kWh, assurance, taxe et seuil de rentabilité.',
    subtitle: 'Calcul transparent 100% local du coût mensuel, coût au kilomètre, décote et seuil de rentabilité sur votre durée de détention.',
    compareMode: 'Comparer Deux Voitures',
    singleMode: 'Un Seul Véhicule',
    currencyLabel: 'Devise',
    yearsLabel: 'Durée de Détention',
    yearsUnit: 'ans',
    presetsLabel: 'Scénarios Rapides :',
    presetPetrolVsEv: 'Essence vs Électrique (15 000 km/an)',
    presetPetrolVsHybrid: 'Essence vs Hybride',
    presetUrbanLowKm: 'Usage Urbain Modéré (8 000 km/an)',
    vehicleALabel: 'Véhicule A',
    vehicleBLabel: 'Véhicule B',
    powertrainLabels: { petrol: 'Essence', hybrid: 'Hybride', ev: 'Électrique (EV)' },
    groups: {
      purchase: 'Achat & Décote',
      mileageEnergy: 'Kilométrage & Énergie',
      fixedMaint: 'Frais Fixes & Entretien',
      financing: 'Financement (Optionnel)',
    },
    fields: {
      purchasePrice: "Prix d'Achat",
      residualMode: 'Calcul Valeur Résiduelle',
      residualPercent: 'Valeur Résiduelle (%)',
      residualAmount: 'Montant de Revente',
      annualDepRate: 'Décote Annuelle (%)',
      resaleEstimated: 'Revente Estimée',
      totalDepLabel: 'Décote Totale',
      annualKm: 'Kilométrage Annuel (K)',
      kmPerYear: 'km/an',
      consumption: 'Consommation',
      energyUnit: 'Unité',
      fuelPricePerL: 'Prix Carburant / Litre',
      elecPricePerKwh: 'Prix Électricité / kWh',
      annualInsurance: 'Assurance Annuelle',
      annualLicensing: 'Taxe / Immatriculation Annuelle',
      annualMaintenance: 'Entretien & Pneus / An',
      annualFinancing: 'Intérêts Annuels Moyens',
      optionalTag: 'Défaut : 0',
    },
    units: {
      km_per_l: 'km/L',
      l_per_100km: 'L/100km',
      kwh_per_100km: 'kWh/100km',
      km_per_kwh: 'km/kWh',
    },
    errors: {
      consumptionPositive: 'La consommation doit être supérieure à 0.',
      nonNegative: 'La valeur doit être supérieure ou égale à 0.',
      residualBounds: 'La valeur résiduelle doit rester entre 0 % et 100 % ou inférieure au prix.',
      yearsBounds: 'La durée doit être comprise entre 1 et 20 ans.',
    },
    kpi: {
      monthlyCost: 'Coût Mensuel Moyen',
      perMonth: '/ mois',
      totalTco: 'TCO Total sur la Période',
      forYears: 'sur {Y} ans',
      costPerKm: 'Coût au km',
      perKmUnit: '/ km',
      annualOperating: 'Coût Annuel d’Usage',
      comparisonTitle: 'Verdict de Comparaison',
      cheaperVehicle: '{V} est le plus avantageux',
      tieResult: 'Coût identique pour les deux véhicules',
      monthlySavings: 'Écart Mensuel',
      totalSavings: 'Économie sur {Y} Ans',
      breakEvenTitle: 'Seuil de Rentabilité',
      breakEvenYears: '{N} ans pour amortir le surcoût à l’achat',
      breakEvenAlready: 'Moins cher à l’achat et à l’usage dès le premier jour',
      breakEvenNever: 'Les frais annuels ne compensent pas le surcoût d’achat',
    },
    breakdown: {
      title: 'Répartition du Coût Total (TCO)',
      depreciation: 'Décote',
      energy: 'Carburant / Électricité',
      insurance: 'Assurance',
      licensing: 'Taxes / Carte Grise',
      maintenance: 'Entretien & Pneus',
      financing: 'Financement',
      categoryHeader: 'Poste de Dépense',
    },
    actions: {
      reset: 'Réinitialiser',
      copySummary: 'Copier le Résumé',
      copiedSummary: 'Résumé Copié',
      copyLink: 'Copier le Lien',
      copiedLink: 'Lien Copié',
    },
    relatedLinks: {
      heading: 'Outils Complémentaires',
      fuelTitle: 'Calculateur Carburant',
      fuelDesc: 'Estimez et partagez le coût carburant d’un trajet.',
      autoLoanTitle: 'Crédit Auto',
      autoLoanDesc: 'Calculez vos mensualités et intérêts totaux.',
      leaseTitle: 'Achat vs Leasing',
      leaseDesc: 'Comparez comptant, crédit et location LOA/LLD.',
      percTitle: 'Calculatrice Pourcentages',
      percDesc: 'Calculez décotes, taxes et remises concessionnaire.',
    },
  },
  ar: {
    h1: 'حاسبة التكلفة الإجمالية لامتلاك السيارة (TCO) — بنزين وهجين وكهربائي',
    seoTitle: 'حاسبة تكلفة امتلاك السيارة (TCO) | مقارنة البنزين والكهرباء | GlobalCalcPro',
    metaDesc: 'احسب التكلفة الحقيقية لامتلاك السيارة شهرياً ولكل كيلومتر. قارن بين البنزين والهجين والكهرباء شاملة الاستهلاك والوقود والتأمين والترخيص ونقطة التعادل.',
    subtitle: 'حساب دقيق ومباشر داخل المتصفح للتكلفة الشهرية والتكلفة لكل كيلومتر وانخفاض القيمة ونقطة التعادل.',
    compareMode: 'مقارنة سيارتين',
    singleMode: 'سيارة واحدة',
    currencyLabel: 'العملة',
    yearsLabel: 'مدة الامتلاك',
    yearsUnit: 'سنوات',
    presetsLabel: 'سيناريوهات جاهزة:',
    presetPetrolVsEv: 'بنزين مقابل كهربائية (15,000 كم)',
    presetPetrolVsHybrid: 'بنزين مقابل هجين',
    presetUrbanLowKm: 'استخدام مدني منخفض (8,000 كم)',
    vehicleALabel: 'السيارة أ',
    vehicleBLabel: 'السيارة ب',
    powertrainLabels: { petrol: 'بنزين', hybrid: 'هجين', ev: 'كهربائية (EV)' },
    groups: {
      purchase: 'الشراء والاستهلاك',
      mileageEnergy: 'المسافة والطاقة',
      fixedMaint: 'التكاليف الثابتة والصيانة',
      financing: 'التمويل والفوائد (اختياري)',
    },
    fields: {
      purchasePrice: 'سعر الشراء',
      residualMode: 'طريقة حساب القيمة المتبقية',
      residualPercent: 'نسبة القيمة المتبقية (%)',
      residualAmount: 'قيمة البيع المتوقعة',
      annualDepRate: 'نسبة الانخفاض السنوي (%)',
      resaleEstimated: 'القيمة المتبقية المتوقعة',
      totalDepLabel: 'إجمالي الاستهلاك',
      annualKm: 'المسافة السنوية (K)',
      kmPerYear: 'كم/سنة',
      consumption: 'معدل الاستهلاك',
      energyUnit: 'وحدة القياس',
      fuelPricePerL: 'سعر الوقود للتر',
      elecPricePerKwh: 'سعر الكهرباء لكل كيلوواط',
      annualInsurance: 'التأمين السنوي',
      annualLicensing: 'رسوم الترخيص السنوية',
      annualMaintenance: 'الصيانة والإطارات السنوية',
      annualFinancing: 'متوسط فوائد التمويل السنوية',
      optionalTag: 'الافتراضي: 0',
    },
    units: {
      km_per_l: 'كم/لتر',
      l_per_100km: 'لتر/100كم',
      kwh_per_100km: 'ك.و.س/100كم',
      km_per_kwh: 'كم/ك.و.س',
    },
    errors: {
      consumptionPositive: 'يجب أن يكون معدل الاستهلاك أكبر من 0 لتجنب القسمة على صفر.',
      nonNegative: 'يجب إدخال قيمة أكبر من أو تساوي 0.',
      residualBounds: 'يجب أن تكون القيمة المتبقية بين 0% و100% أو ضمن سعر الشراء.',
      yearsBounds: 'يجب أن تكون مدة الامتلاك بين 1 و20 سنة.',
    },
    kpi: {
      monthlyCost: 'متوسط التكلفة الشهرية',
      perMonth: '/ شهر',
      totalTco: 'التكلفة الإجمالية للمدة',
      forYears: 'لـ {Y} سنوات',
      costPerKm: 'التكلفة لكل كم',
      perKmUnit: '/ كم',
      annualOperating: 'التشغيل السنوي',
      comparisonTitle: 'نتيجة المقارنة',
      cheaperVehicle: '{V} أكثر توفيراً',
      tieResult: 'التكلفة متساوية بين السيارتين',
      monthlySavings: 'الفرق الشهري',
      totalSavings: 'التوفير الإجمالي خلال {Y} سنوات',
      breakEvenTitle: 'نقطة التعادل',
      breakEvenYears: '{N} سنة لاسترداد فرق سعر الشراء',
      breakEvenAlready: 'أوفر في الشراء والتشغيل منذ اليوم الأول',
      breakEvenNever: 'التوفير السنوي لا يعوض فرق سعر الشراء الأعلى',
    },
    breakdown: {
      title: 'توزيع التكلفة الإجمالية (TCO)',
      depreciation: 'انخفاض القيمة',
      energy: 'الوقود / الكهرباء',
      insurance: 'التأمين',
      licensing: 'الترخيص',
      maintenance: 'الصيانة والإطارات',
      financing: 'التمويل والفوائد',
      categoryHeader: 'بند التكلفة',
    },
    actions: {
      reset: 'إعادة ضبط',
      copySummary: 'نسخ الملخص',
      copiedSummary: 'تم نسخ الملخص',
      copyLink: 'نسخ رابط السيناريو',
      copiedLink: 'تم نسخ الرابط',
    },
    relatedLinks: {
      heading: 'أدوات مالية ومرورية ذات صلة',
      fuelTitle: 'حاسبة تكلفة الوقود',
      fuelDesc: 'احسب وقود الرحلات وقسّم التكلفة على الركاب.',
      autoLoanTitle: 'حاسبة قرض السيارة',
      autoLoanDesc: 'احسب القسط الشهري وإجمالي الفائدة البنكية.',
      leaseTitle: 'النقد مقابل التمويل والتأجير',
      leaseDesc: 'قارن خيارات الشراء والتمويل للسيارة الواحدة.',
      percTitle: 'حاسبة النسبة المئوية',
      percDesc: 'احسب نسب الاستهلاك والضرائب والخصومات.',
    },
  },
  ru: {
    h1: 'Калькулятор полной стоимости владения авто (TCO) — бензин, гибрид и электро',
    seoTitle: 'Калькулятор стоимости владения авто (TCO) | Бензин или электромобиль | GlobalCalcPro',
    metaDesc: 'Рассчитайте реальные расходы на автомобиль в месяц и на километр: амортизация, топливо или электричество, страховка, налог, ТО и точка окупаемости.',
    subtitle: 'Точный локальный расчет ежемесячных затрат, цены километра, амортизации и срока окупаемости без отправки данных.',
    compareMode: 'Сравнение двух авто',
    singleMode: 'Один автомобиль',
    currencyLabel: 'Валюта',
    yearsLabel: 'Срок владения',
    yearsUnit: 'лет',
    presetsLabel: 'Быстрые сценарии:',
    presetPetrolVsEv: 'Бензин vs Электро (15 000 км/год)',
    presetPetrolVsHybrid: 'Бензин vs Гибрид',
    presetUrbanLowKm: 'Городской пробег (8 000 км/год)',
    vehicleALabel: 'Авто А',
    vehicleBLabel: 'Авто Б',
    powertrainLabels: { petrol: 'Бензин', hybrid: 'Гибрид', ev: 'Электро (EV)' },
    groups: {
      purchase: 'Покупка и амортизация',
      mileageEnergy: 'Пробег и энергия',
      fixedMaint: 'Страховка, налог и ТО',
      financing: 'Кредит / финансирование',
    },
    fields: {
      purchasePrice: 'Цена покупки',
      residualMode: 'Расчет остаточной стоимости',
      residualPercent: 'Остаток в %',
      residualAmount: 'Цена перепродажи',
      annualDepRate: 'Годовая потеря %',
      resaleEstimated: 'Остаточная цена',
      totalDepLabel: 'Потеря стоимости',
      annualKm: 'Годовой пробег (K)',
      kmPerYear: 'км/год',
      consumption: 'Расход энергии',
      energyUnit: 'Единица расхода',
      fuelPricePerL: 'Цена топлива за литр',
      elecPricePerKwh: 'Цена кВт·ч электричества',
      annualInsurance: 'Страховка в год (ОСАГО/КАСКО)',
      annualLicensing: 'Транспортный налог / регистрация',
      annualMaintenance: 'ТО, шины и ремонт в год',
      annualFinancing: 'Средние проценты по кредиту в год',
      optionalTag: 'По умолчанию: 0',
    },
    units: {
      km_per_l: 'км/л',
      l_per_100km: 'л/100 км',
      kwh_per_100km: 'кВт·ч/100 км',
      km_per_kwh: 'км/кВт·ч',
    },
    errors: {
      consumptionPositive: 'Расход должен быть больше 0 (исключение деления на ноль).',
      nonNegative: 'Значение должно быть не меньше 0.',
      residualBounds: 'Остаточная стоимость должна быть 0%–100% или не выше цены покупки.',
      yearsBounds: 'Срок владения должен быть от 1 до 20 лет.',
    },
    kpi: {
      monthlyCost: 'Расход в месяц',
      perMonth: '/ мес',
      totalTco: 'Общий TCO за срок',
      forYears: 'за {Y} лет',
      costPerKm: 'Цена 1 км',
      perKmUnit: '/ км',
      annualOperating: 'Эксплуатация в год',
      comparisonTitle: 'Итог сравнения',
      cheaperVehicle: '{V} выгоднее',
      tieResult: 'Итоговая стоимость одинакова',
      monthlySavings: 'Разница в месяц',
      totalSavings: 'Экономия за {Y} лет',
      breakEvenTitle: 'Точка окупаемости',
      breakEvenYears: '{N} лет до окупаемости разницы цены',
      breakEvenAlready: 'Дешевле и при покупке, и в эксплуатации с первого дня',
      breakEvenNever: 'Ежегодная экономия не перекрывает более высокую цену покупки',
    },
    breakdown: {
      title: 'Структура полной стоимости владения (TCO)',
      depreciation: 'Амортизация',
      energy: 'Топливо / Электричество',
      insurance: 'Страховка',
      licensing: 'Налог / Регистрация',
      maintenance: 'ТО и шины',
      financing: 'Проценты кредита',
      categoryHeader: 'Статья расходов',
    },
    actions: {
      reset: 'Сброс',
      copySummary: 'Копировать отчет',
      copiedSummary: 'Отчет скопирован',
      copyLink: 'Ссылка на сценарий',
      copiedLink: 'Ссылка скопирована',
    },
    relatedLinks: {
      heading: 'Полезные смежные калькуляторы',
      fuelTitle: 'Расход топлива в поездке',
      fuelDesc: 'Расчет затрат на бензин и разделение на пассажиров.',
      autoLoanTitle: 'Автокредит',
      autoLoanDesc: 'Ежемесячный платеж и переплата по процентам.',
      leaseTitle: 'Покупка, кредит или лизинг',
      leaseDesc: 'Сравнение способов финансирования одного авто.',
      percTitle: 'Калькулятор процентов',
      percDesc: 'Расчет скидок, ставок налога и амортизации.',
    },
  },
};

const BREAKDOWN_COLORS = {
  depreciation: 'bg-slate-800 dark:bg-slate-200',
  energy: 'bg-emerald-600',
  insurance: 'bg-sky-600',
  licensing: 'bg-amber-500',
  maintenance: 'bg-orange-500',
  financing: 'bg-violet-600',
};

const DOT_COLORS = {
  depreciation: 'bg-slate-800 dark:bg-slate-200',
  energy: 'bg-emerald-600',
  insurance: 'bg-sky-600',
  licensing: 'bg-amber-500',
  maintenance: 'bg-orange-500',
  financing: 'bg-violet-600',
};

export default function CarTcoCalculator() {
  const { lang, guides } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const copy = COPY_BY_LANG[lang] || COPY_BY_LANG.en;
  const guide = guides?.['car-tco-calculator'];

  const defaultCur: CurrencyCode = lang === 'he' ? 'ILS' : lang === 'fr' || lang === 'es' ? 'EUR' : 'USD';

  const [scenario, setScenario] = useState<TcoScenarioState>(() => {
    const rawSearch = typeof window !== 'undefined' ? window.location.search : '';
    return rawSearch ? parseTcoUrlParams(rawSearch, defaultCur) : getDefaultScenario(defaultCur);
  });

  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Sync validated query parameters into URL cleanly
  useEffect(() => {
    const nextParams = serializeTcoUrlParams(scenario);
    const embed = searchParams.get('embed');
    if (embed) nextParams.set('embed', embed);
    if (nextParams.toString() !== searchParams.toString()) {
      setSearchParams(nextParams, { replace: true });
    }
  }, [scenario, searchParams, setSearchParams]);

  const currencySymbol = CURRENCY_META[scenario.currency].symbol;

  const formatMoney = (value: number) => {
    const rounded = Math.round(value);
    const formatted = Math.abs(rounded).toLocaleString(lang === 'he' ? 'he-IL' : lang === 'en' ? 'en-US' : lang);
    return rounded < 0 ? `-${currencySymbol}${formatted}` : `${currencySymbol}${formatted}`;
  };

  const formatPerKm = (value: number | null) => {
    if (value === null || !Number.isFinite(value)) return '—';
    return `${currencySymbol}${value.toFixed(2)}`;
  };

  const comparison = useMemo(() => {
    const aWithYears = { ...scenario.vehicleA, years: scenario.years };
    const bWithYears = { ...scenario.vehicleB, years: scenario.years };
    return compareVehiclesTco(aWithYears, bWithYears);
  }, [scenario]);

  const singleResult = useMemo(
    () => calculateVehicleTco({ ...scenario.vehicleA, years: scenario.years }),
    [scenario.vehicleA, scenario.years]
  );

  useRecordCalculation({
    calculatorId: 'car-tco-calculator',
    title: {
      en: 'Car TCO Calculator',
      he: 'מחשבון עלות בעלות על רכב (TCO)',
      es: 'Calculadora TCO de Coche',
      fr: 'Calculateur TCO Voiture',
      ar: 'حاسبة تكلفة امتلاك السيارة (TCO)',
      ru: 'Калькулятор TCO автомобиля',
    },
    summary: {
      en: `${scenario.years} yrs · ${scenario.vehicleA.annualKm.toLocaleString()} km/yr`,
      he: `${scenario.years} שנים · ${scenario.vehicleA.annualKm.toLocaleString()} ק״מ/שנה`,
      es: `${scenario.years} años · ${scenario.vehicleA.annualKm.toLocaleString()} km/año`,
      fr: `${scenario.years} ans · ${scenario.vehicleA.annualKm.toLocaleString()} km/an`,
      ar: `${scenario.years} سنوات · ${scenario.vehicleA.annualKm.toLocaleString()} كم/سنة`,
      ru: `${scenario.years} лет · ${scenario.vehicleA.annualKm.toLocaleString()} км/год`,
    },
    result: {
      en: `Monthly: ${formatMoney(singleResult.monthlyTco)}`,
      he: `עלות חודשית: ${formatMoney(singleResult.monthlyTco)}`,
      es: `Mensual: ${formatMoney(singleResult.monthlyTco)}`,
      fr: `Mensuel : ${formatMoney(singleResult.monthlyTco)}`,
      ar: `شهرياً: ${formatMoney(singleResult.monthlyTco)}`,
      ru: `В месяц: ${formatMoney(singleResult.monthlyTco)}`,
    },
    path: `${localizePath('/car-tco-calculator', lang)}?${serializeTcoUrlParams(scenario).toString()}`,
    badge: `${scenario.years}Y TCO`,
  });

  const updateVehicle = (which: 'A' | 'B', patch: Partial<VehicleTcoInput>) => {
    setScenario((prev) => {
      const key = which === 'A' ? 'vehicleA' : 'vehicleB';
      const current = prev[key];
      const next = { ...current, ...patch };

      // Helpful unit default when user switches powertrain explicitly
      if (patch.powertrain && patch.powertrain !== current.powertrain) {
        if (patch.powertrain === 'ev') {
          next.energyUnit = 'kwh_per_100km';
          next.consumption = 16.5;
          next.energyPrice = prev.currency === 'ILS' ? 0.65 : prev.currency === 'EUR' ? 0.3 : 0.16;
        } else if (patch.powertrain === 'hybrid') {
          next.energyUnit = prev.currency === 'EUR' ? 'l_per_100km' : 'km_per_l';
          next.consumption = prev.currency === 'EUR' ? 4.8 : 20;
          next.energyPrice = prev.currency === 'ILS' ? 7.35 : prev.currency === 'EUR' ? 1.85 : 1.05;
        } else {
          next.energyUnit = prev.currency === 'EUR' ? 'l_per_100km' : 'km_per_l';
          next.consumption = prev.currency === 'EUR' ? 7.2 : 13.5;
          next.energyPrice = prev.currency === 'ILS' ? 7.35 : prev.currency === 'EUR' ? 1.85 : 1.05;
        }
      }

      return { ...prev, [key]: next };
    });
  };

  const applyQuickPreset = (presetType: 'petrol_vs_ev' | 'petrol_vs_hybrid' | 'urban_low_km') => {
    const base = getDefaultScenario(scenario.currency);
    if (presetType === 'petrol_vs_ev') {
      setScenario({ ...base, mode: 'compare' });
      return;
    }
    if (presetType === 'petrol_vs_hybrid') {
      const hybridB: VehicleTcoInput = {
        ...base.vehicleA,
        powertrain: 'hybrid',
        purchasePrice: Math.round(base.vehicleA.purchasePrice * 1.12),
        energyUnit: scenario.currency === 'EUR' ? 'l_per_100km' : 'km_per_l',
        consumption: scenario.currency === 'EUR' ? 4.8 : 20,
        annualMaintenance: Math.round(base.vehicleA.annualMaintenance * 0.85),
      };
      setScenario({ ...base, mode: 'compare', vehicleB: hybridB });
      return;
    }
    setScenario({
      ...base,
      mode: 'compare',
      vehicleA: { ...base.vehicleA, annualKm: 8000 },
      vehicleB: { ...base.vehicleB, annualKm: 8000 },
    });
  };

  const handleReset = () => {
    setScenario(getDefaultScenario(scenario.currency));
  };

  const buildSummaryText = () => {
    const resA = comparison.vehicleA;
    const resB = comparison.vehicleB;
    const lines = [
      `${copy.h1}`,
      `${copy.yearsLabel}: ${scenario.years} ${copy.yearsUnit} | ${copy.fields.annualKm}: ${scenario.vehicleA.annualKm.toLocaleString()} km`,
      '',
      `${copy.vehicleALabel} (${copy.powertrainLabels[scenario.vehicleA.powertrain]}):`,
      `• ${copy.kpi.monthlyCost}: ${formatMoney(resA.monthlyTco)}`,
      `• ${copy.kpi.totalTco}: ${formatMoney(resA.totalTco)}`,
      `• ${copy.kpi.costPerKm}: ${formatPerKm(resA.costPerKm)}`,
    ];

    if (scenario.mode === 'compare') {
      lines.push(
        '',
        `${copy.vehicleBLabel} (${copy.powertrainLabels[scenario.vehicleB.powertrain]}):`,
        `• ${copy.kpi.monthlyCost}: ${formatMoney(resB.monthlyTco)}`,
        `• ${copy.kpi.totalTco}: ${formatMoney(resB.totalTco)}`,
        `• ${copy.kpi.costPerKm}: ${formatPerKm(resB.costPerKm)}`,
        '',
        `${copy.kpi.monthlySavings}: ${formatMoney(comparison.cheaperByMonthly)} | ${copy.kpi.totalSavings.replace('{Y}', String(scenario.years))}: ${formatMoney(comparison.cheaperByTotal)}`
      );
    }

    return lines.join('\n');
  };

  const handleCopySummary = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(buildSummaryText());
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    }
  };

  const handleCopyScenarioLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleCurrencyChange = (nextCurrency: CurrencyCode) => {
    setScenario((prev) => ({ ...prev, currency: nextCurrency }));
  };

  const winnerName =
    comparison.winner === 'A'
      ? `${copy.vehicleALabel} (${copy.powertrainLabels[scenario.vehicleA.powertrain]})`
      : comparison.winner === 'B'
        ? `${copy.vehicleBLabel} (${copy.powertrainLabels[scenario.vehicleB.powertrain]})`
        : '';

  const breakEvenMessage = (() => {
    if (comparison.breakEvenStatus === 'breaks_even' && comparison.breakEvenYears !== null) {
      return copy.kpi.breakEvenYears.replace('{N}', String(comparison.breakEvenYears));
    }
    if (comparison.breakEvenStatus === 'already_cheaper') {
      return copy.kpi.breakEvenAlready;
    }
    return copy.kpi.breakEvenNever;
  })();

  const isCompare = scenario.mode === 'compare';

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-4 pb-12">
      <SEO
        title={copy.seoTitle}
        description={copy.metaDesc}
        applicationCategory="FinanceApplication"
        keywords={['Car TCO Calculator', 'Total Cost of Ownership', 'EV vs Petrol', 'עלות החזקת רכב', 'מחשבון TCO']}
        breadcrumbs={[
          { name: lang === 'he' ? 'פיננסים' : 'Finance', url: localizePath('/category/finance', lang) },
          { name: copy.h1, url: localizePath('/car-tco-calculator', lang) },
        ]}
        faq={guide?.faq || []}
      />

      <Breadcrumbs
        items={[
          { label: lang === 'he' ? 'פיננסים' : 'Finance', path: localizePath('/category/finance', lang) },
          { label: lang === 'he' ? 'מחשבון עלות בעלות על רכב (TCO)' : 'Car TCO Calculator' },
        ]}
      />

      {/* Editorial Header */}
      <header className="mb-6">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="max-w-3xl">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 dark:text-stone-50 tracking-tight leading-tight">
              {copy.h1}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed">
              {copy.subtitle}
            </p>
          </div>
        </div>
      </header>

      {/* Control Strip: View Mode, Currency, Horizon, Quick Actions */}
      <section
        aria-label="Calculator controls"
        className="mb-6 p-4 sm:p-5 bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-xs space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Compare vs Single Switch */}
          <div className="inline-flex rounded-xl bg-stone-100 dark:bg-stone-800 p-1 border border-stone-200 dark:border-stone-700">
            <button
              type="button"
              onClick={() => setScenario((prev) => ({ ...prev, mode: 'compare' as TcoViewMode }))}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isCompare
                  ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 shadow-xs'
                  : 'text-stone-600 dark:text-stone-300 hover:text-stone-900'
              }`}
            >
              <Scale className="w-4 h-4 shrink-0" />
              <span>{copy.compareMode}</span>
            </button>
            <button
              type="button"
              onClick={() => setScenario((prev) => ({ ...prev, mode: 'single' as TcoViewMode }))}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                !isCompare
                  ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 shadow-xs'
                  : 'text-stone-600 dark:text-stone-300 hover:text-stone-900'
              }`}
            >
              <Car className="w-4 h-4 shrink-0" />
              <span>{copy.singleMode}</span>
            </button>
          </div>

          {/* Currency & Ownership Period */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">{copy.currencyLabel}:</span>
              <div className="inline-flex rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 p-0.5">
                {(['ILS', 'USD', 'EUR'] as CurrencyCode[]).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => handleCurrencyChange(cur)}
                    className={`px-2.5 py-1 rounded-md text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      scenario.currency === cur
                        ? 'bg-emerald-700 text-white'
                        : 'text-stone-700 dark:text-stone-300 hover:bg-stone-200/70'
                    }`}
                  >
                    {CURRENCY_META[cur].symbol}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="tco-years-input" className="text-xs font-semibold text-stone-500 dark:text-stone-400 whitespace-nowrap">
                {copy.yearsLabel}:
              </label>
              <input
                id="tco-years-input"
                type="number"
                min={1}
                max={20}
                step={1}
                dir="ltr"
                value={scenario.years}
                onChange={(e) => {
                  const raw = Number(e.target.value);
                  const clamped = Number.isFinite(raw) ? Math.min(20, Math.max(1, Math.round(raw))) : 5;
                  setScenario((prev) => ({ ...prev, years: clamped }));
                }}
                className="w-16 px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm font-bold tabular-nums text-center focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <span className="text-xs font-medium text-stone-600 dark:text-stone-400">{copy.yearsUnit}</span>
            </div>
          </div>

          {/* Quick Actions: Reset, Copy Summary, Copy Scenario Link */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 hover:bg-stone-100 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>{copy.actions.reset}</span>
            </button>

            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 hover:bg-stone-100 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
              <span>{copiedSummary ? copy.actions.copiedSummary : copy.actions.copySummary}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyScenarioLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Link2 className="w-3.5 h-3.5 shrink-0" />}
              <span>{copiedLink ? copy.actions.copiedLink : copy.actions.copyLink}</span>
            </button>
          </div>
        </div>

        {/* Scenario Presets */}
        <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">{copy.presetsLabel}</span>
          <button
            type="button"
            onClick={() => applyQuickPreset('petrol_vs_ev')}
            className="px-2.5 py-1 rounded-md border border-stone-200 dark:border-stone-700 bg-stone-50 hover:bg-emerald-50 hover:border-emerald-300 text-xs font-medium text-stone-700 dark:text-stone-300 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            {copy.presetPetrolVsEv}
          </button>
          <button
            type="button"
            onClick={() => applyQuickPreset('petrol_vs_hybrid')}
            className="px-2.5 py-1 rounded-md border border-stone-200 dark:border-stone-700 bg-stone-50 hover:bg-emerald-50 hover:border-emerald-300 text-xs font-medium text-stone-700 dark:text-stone-300 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            {copy.presetPetrolVsHybrid}
          </button>
          <button
            type="button"
            onClick={() => applyQuickPreset('urban_low_km')}
            className="px-2.5 py-1 rounded-md border border-stone-200 dark:border-stone-700 bg-stone-50 hover:bg-emerald-50 hover:border-emerald-300 text-xs font-medium text-stone-700 dark:text-stone-300 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            {copy.presetUrbanLowKm}
          </button>
        </div>
      </section>

      {/* KPI Summary Strip */}
      <section aria-label="TCO summary results" className="mb-6">
        {isCompare ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Vehicle A Summary */}
            <div className={`p-5 rounded-2xl border transition-colors ${
              comparison.winner === 'A'
                ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800'
            }`}>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-sm font-bold text-stone-900 dark:text-stone-100">
                  {copy.vehicleALabel} · {copy.powertrainLabels[scenario.vehicleA.powertrain]}
                </span>
                <Car className="w-4 h-4 text-stone-500 shrink-0" />
              </div>
              <div className="text-3xl font-extrabold text-stone-900 dark:text-stone-50 tabular-nums" dir="ltr">
                {formatMoney(comparison.vehicleA.monthlyTco)}
                <span className="text-sm font-medium text-stone-500 ms-1">{copy.kpi.perMonth}</span>
              </div>
              <div className="mt-3 pt-3 border-t border-stone-200/80 dark:border-stone-800 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-stone-500 block">{copy.kpi.totalTco} ({copy.kpi.forYears.replace('{Y}', String(scenario.years))})</span>
                  <span className="font-bold text-stone-900 dark:text-stone-100 tabular-nums" dir="ltr">{formatMoney(comparison.vehicleA.totalTco)}</span>
                </div>
                <div>
                  <span className="text-stone-500 block">{copy.kpi.costPerKm}</span>
                  <span className="font-bold text-stone-900 dark:text-stone-100 tabular-nums" dir="ltr">{formatPerKm(comparison.vehicleA.costPerKm)}</span>
                </div>
              </div>
            </div>

            {/* Vehicle B Summary */}
            <div className={`p-5 rounded-2xl border transition-colors ${
              comparison.winner === 'B'
                ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800'
            }`}>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-sm font-bold text-stone-900 dark:text-stone-100">
                  {copy.vehicleBLabel} · {copy.powertrainLabels[scenario.vehicleB.powertrain]}
                </span>
                {scenario.vehicleB.powertrain === 'ev' ? (
                  <Zap className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <Fuel className="w-4 h-4 text-stone-500 shrink-0" />
                )}
              </div>
              <div className="text-3xl font-extrabold text-stone-900 dark:text-stone-50 tabular-nums" dir="ltr">
                {formatMoney(comparison.vehicleB.monthlyTco)}
                <span className="text-sm font-medium text-stone-500 ms-1">{copy.kpi.perMonth}</span>
              </div>
              <div className="mt-3 pt-3 border-t border-stone-200/80 dark:border-stone-800 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-stone-500 block">{copy.kpi.totalTco} ({copy.kpi.forYears.replace('{Y}', String(scenario.years))})</span>
                  <span className="font-bold text-stone-900 dark:text-stone-100 tabular-nums" dir="ltr">{formatMoney(comparison.vehicleB.totalTco)}</span>
                </div>
                <div>
                  <span className="text-stone-500 block">{copy.kpi.costPerKm}</span>
                  <span className="font-bold text-stone-900 dark:text-stone-100 tabular-nums" dir="ltr">{formatPerKm(comparison.vehicleB.costPerKm)}</span>
                </div>
              </div>
            </div>

            {/* Dark Editorial Savings & Break-Even Summary Surface */}
            <div className="p-5 rounded-2xl bg-slate-900 text-slate-50 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    {copy.kpi.comparisonTitle}
                  </span>
                  <TrendingDown className="w-4 h-4 text-emerald-400 shrink-0" />
                </div>
                <div className="text-lg font-extrabold text-white leading-snug">
                  {comparison.winner === 'tie'
                    ? copy.kpi.tieResult
                    : copy.kpi.cheaperVehicle.replace('{V}', winnerName)}
                </div>
                <div className="mt-2 flex items-baseline gap-2" dir="ltr">
                  <span className="text-2xl font-extrabold text-emerald-400 tabular-nums">
                    {formatMoney(comparison.cheaperByMonthly)}
                  </span>
                  <span className="text-xs text-slate-300">{copy.kpi.monthlySavings}</span>
                </div>
                <div className="text-xs text-slate-300 mt-1 tabular-nums">
                  {copy.kpi.totalSavings.replace('{Y}', String(scenario.years))}:{' '}
                  <strong className="text-white" dir="ltr">{formatMoney(comparison.cheaperByTotal)}</strong>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-800 text-xs">
                <span className="text-slate-400 font-semibold block">{copy.kpi.breakEvenTitle}</span>
                <span className="text-slate-100 font-medium leading-relaxed">{breakEvenMessage}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900 text-slate-50 border border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block mb-1">
                {copy.kpi.monthlyCost}
              </span>
              <div className="text-3xl font-extrabold tabular-nums" dir="ltr">
                {formatMoney(singleResult.monthlyTco)}
              </div>
              <span className="text-xs text-slate-400">{copy.kpi.perMonth}</span>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
              <span className="text-xs font-semibold text-stone-500 block mb-1">
                {copy.kpi.totalTco} ({copy.kpi.forYears.replace('{Y}', String(scenario.years))})
              </span>
              <div className="text-3xl font-extrabold text-stone-900 dark:text-stone-50 tabular-nums" dir="ltr">
                {formatMoney(singleResult.totalTco)}
              </div>
              <span className="text-xs text-stone-500">{copy.kpi.annualOperating}: <span dir="ltr">{formatMoney(singleResult.annualOperatingCost)}</span></span>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
              <span className="text-xs font-semibold text-stone-500 block mb-1">
                {copy.kpi.costPerKm}
              </span>
              <div className="text-3xl font-extrabold text-stone-900 dark:text-stone-50 tabular-nums" dir="ltr">
                {formatPerKm(singleResult.costPerKm)}
              </div>
              <span className="text-xs text-stone-500">{copy.kpi.perKmUnit}</span>
            </div>
          </div>
        )}
      </section>

      {/* Main Input Columns */}
      <section aria-label="Vehicle parameters" className={`grid gap-6 mb-8 ${isCompare ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1 max-w-2xl'}`}>
        <VehicleInputCard
          idPrefix="vehicle-a"
          label={copy.vehicleALabel}
          input={scenario.vehicleA}
          result={isCompare ? comparison.vehicleA : singleResult}
          currencySymbol={currencySymbol}
          copy={copy}
          formatMoney={formatMoney}
          onChange={(patch) => updateVehicle('A', patch)}
        />

        {isCompare && (
          <VehicleInputCard
            idPrefix="vehicle-b"
            label={copy.vehicleBLabel}
            input={scenario.vehicleB}
            result={comparison.vehicleB}
            currencySymbol={currencySymbol}
            copy={copy}
            formatMoney={formatMoney}
            onChange={(patch) => updateVehicle('B', patch)}
          />
        )}
      </section>

      {/* Lightweight Visual Stacked Breakdown Bar & Cost Matrix */}
      <section
        aria-label={copy.breakdown.title}
        className="mb-8 p-5 sm:p-6 bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-xs space-y-6"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <Gauge className="w-5 h-5 text-emerald-700 shrink-0" />
            <span>{copy.breakdown.title}</span>
          </h2>
          <span className="text-xs font-semibold text-stone-500 tabular-nums">
            {copy.kpi.forYears.replace('{Y}', String(scenario.years))}
          </span>
        </div>

        {/* Stacked Bars */}
        <div className="space-y-4">
          <StackedBreakdownBar
            title={`${copy.vehicleALabel} (${copy.powertrainLabels[scenario.vehicleA.powertrain]})`}
            result={isCompare ? comparison.vehicleA : singleResult}
            totalFormatted={formatMoney((isCompare ? comparison.vehicleA : singleResult).totalTco)}
          />
          {isCompare && (
            <StackedBreakdownBar
              title={`${copy.vehicleBLabel} (${copy.powertrainLabels[scenario.vehicleB.powertrain]})`}
              result={comparison.vehicleB}
              totalFormatted={formatMoney(comparison.vehicleB.totalTco)}
            />
          )}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-stone-700 dark:text-stone-300 pt-1">
          {([
            ['depreciation', copy.breakdown.depreciation],
            ['energy', copy.breakdown.energy],
            ['insurance', copy.breakdown.insurance],
            ['licensing', copy.breakdown.licensing],
            ['maintenance', copy.breakdown.maintenance],
            ['financing', copy.breakdown.financing],
          ] as const).map(([key, label]) => (
            <div key={key} className="inline-flex items-center gap-1.5">
              <span className={`w-3 h-3 rounded-xs shrink-0 ${DOT_COLORS[key]}`} />
              <span>{label}</span>
            </div>
          ))}
        </div>

        {/* Numeric Breakdown Table */}
        <div className="overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
          <table className="w-full text-xs sm:text-sm text-start border-collapse">
            <thead className="bg-stone-50 dark:bg-stone-800/70 text-stone-700 dark:text-stone-200 border-b border-stone-200 dark:border-stone-800">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold text-start">{copy.breakdown.categoryHeader}</th>
                <th scope="col" className="px-4 py-3 font-bold text-end tabular-nums">
                  {copy.vehicleALabel} ({copy.powertrainLabels[scenario.vehicleA.powertrain]})
                </th>
                {isCompare && (
                  <th scope="col" className="px-4 py-3 font-bold text-end tabular-nums">
                    {copy.vehicleBLabel} ({copy.powertrainLabels[scenario.vehicleB.powertrain]})
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
              {[
                { label: copy.breakdown.depreciation, a: (isCompare ? comparison.vehicleA : singleResult).totalDepreciation, b: comparison.vehicleB.totalDepreciation },
                { label: copy.breakdown.energy, a: (isCompare ? comparison.vehicleA : singleResult).totalEnergyCost, b: comparison.vehicleB.totalEnergyCost },
                { label: copy.breakdown.insurance, a: (isCompare ? comparison.vehicleA : singleResult).totalInsuranceCost, b: comparison.vehicleB.totalInsuranceCost },
                { label: copy.breakdown.licensing, a: (isCompare ? comparison.vehicleA : singleResult).totalLicensingCost, b: comparison.vehicleB.totalLicensingCost },
                { label: copy.breakdown.maintenance, a: (isCompare ? comparison.vehicleA : singleResult).totalMaintenanceCost, b: comparison.vehicleB.totalMaintenanceCost },
                { label: copy.breakdown.financing, a: (isCompare ? comparison.vehicleA : singleResult).totalFinancingCost, b: comparison.vehicleB.totalFinancingCost },
              ].map((row) => (
                <tr key={row.label} className="hover:bg-stone-50/60 dark:hover:bg-stone-800/40">
                  <td className="px-4 py-2.5 font-medium text-stone-800 dark:text-stone-200">{row.label}</td>
                  <td className="px-4 py-2.5 text-end font-semibold tabular-nums text-stone-900 dark:text-stone-100" dir="ltr">
                    {formatMoney(row.a)}
                  </td>
                  {isCompare && (
                    <td className="px-4 py-2.5 text-end font-semibold tabular-nums text-stone-900 dark:text-stone-100" dir="ltr">
                      {formatMoney(row.b)}
                    </td>
                  )}
                </tr>
              ))}
              <tr className="bg-stone-50 dark:bg-stone-800/60 font-extrabold">
                <td className="px-4 py-3 text-stone-900 dark:text-stone-50">{copy.kpi.totalTco}</td>
                <td className="px-4 py-3 text-end tabular-nums text-stone-900 dark:text-stone-50" dir="ltr">
                  {formatMoney((isCompare ? comparison.vehicleA : singleResult).totalTco)}
                </td>
                {isCompare && (
                  <td className="px-4 py-3 text-end tabular-nums text-stone-900 dark:text-stone-50" dir="ltr">
                    {formatMoney(comparison.vehicleB.totalTco)}
                  </td>
                )}
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-semibold text-stone-700 dark:text-stone-300">{copy.kpi.monthlyCost}</td>
                <td className="px-4 py-2.5 text-end font-bold tabular-nums text-emerald-700 dark:text-emerald-400" dir="ltr">
                  {formatMoney((isCompare ? comparison.vehicleA : singleResult).monthlyTco)}
                </td>
                {isCompare && (
                  <td className="px-4 py-2.5 text-end font-bold tabular-nums text-emerald-700 dark:text-emerald-400" dir="ltr">
                    {formatMoney(comparison.vehicleB.monthlyTco)}
                  </td>
                )}
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-semibold text-stone-700 dark:text-stone-300">{copy.kpi.costPerKm}</td>
                <td className="px-4 py-2.5 text-end font-bold tabular-nums text-stone-900 dark:text-stone-100" dir="ltr">
                  {formatPerKm((isCompare ? comparison.vehicleA : singleResult).costPerKm)}
                </td>
                {isCompare && (
                  <td className="px-4 py-2.5 text-end font-bold tabular-nums text-stone-900 dark:text-stone-100" dir="ltr">
                    {formatPerKm(comparison.vehicleB.costPerKm)}
                  </td>
                )}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Curated Internal Links Requested */}
      <section className="mb-8 p-5 sm:p-6 bg-stone-50 dark:bg-stone-900/60 rounded-2xl border border-stone-200 dark:border-stone-800">
        <h2 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 mb-4 flex items-center gap-2">
          <Calculator className="w-5 h-5 text-emerald-700 shrink-0" />
          <span>{copy.relatedLinks.heading}</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { to: localizePath('/calculators/fuel-split', lang), title: copy.relatedLinks.fuelTitle, desc: copy.relatedLinks.fuelDesc },
            { to: localizePath('/calculators/auto-loan', lang), title: copy.relatedLinks.autoLoanTitle, desc: copy.relatedLinks.autoLoanDesc },
            { to: localizePath('/calculators/car-finance-lease', lang), title: copy.relatedLinks.leaseTitle, desc: copy.relatedLinks.leaseDesc },
            { to: localizePath('/percentage-finder', lang), title: copy.relatedLinks.percTitle, desc: copy.relatedLinks.percDesc },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="group p-4 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-emerald-400 transition-colors flex flex-col justify-between gap-2"
            >
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-emerald-700 transition-colors">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-stone-600 dark:text-stone-400 leading-relaxed">{item.desc}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-emerald-700 rtl:rotate-180 self-end" />
            </Link>
          ))}
        </div>
      </section>

      <ShareActions
        calculatorTitle={copy.h1}
        calculatorPath="/car-tco-calculator"
        shareMessage={buildSummaryText()}
      />

      <CalculatorGuide guideKey="car-tco-calculator" category="finance" />

      <FAQ items={guide?.faq || []} />

      <DisclaimerNotice />

      <RelatedCalculators currentId="car-tco-calculator" limit={4} />
    </div>
  );
}

interface VehicleInputCardProps {
  idPrefix: string;
  label: string;
  input: VehicleTcoInput;
  result: VehicleTcoResult;
  currencySymbol: string;
  copy: LocalizedCopy;
  formatMoney: (n: number) => string;
  onChange: (patch: Partial<VehicleTcoInput>) => void;
}

function VehicleInputCard({
  idPrefix,
  label,
  input,
  result,
  currencySymbol,
  copy,
  formatMoney,
  onChange,
}: VehicleInputCardProps) {
  const isEvUnit = input.energyUnit === 'kwh_per_100km' || input.energyUnit === 'km_per_kwh';

  return (
    <div className="p-5 sm:p-6 bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-xs space-y-5">
      {/* Card Header + Powertrain Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-stone-100 dark:border-stone-800">
        <h2 className="text-base sm:text-lg font-extrabold text-stone-900 dark:text-stone-50 flex items-center gap-2">
          {input.powertrain === 'ev' ? (
            <Zap className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <Car className="w-5 h-5 text-stone-700 dark:text-stone-300 shrink-0" />
          )}
          <span>{label}</span>
        </h2>

        <div className="inline-flex rounded-lg bg-stone-100 dark:bg-stone-800 p-0.5 border border-stone-200 dark:border-stone-700">
          {(['petrol', 'hybrid', 'ev'] as PowertrainType[]).map((pt) => (
            <button
              key={pt}
              type="button"
              onClick={() => onChange({ powertrain: pt })}
              className={`px-2.5 py-1 rounded-md text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                input.powertrain === pt
                  ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                  : 'text-stone-600 dark:text-stone-300 hover:text-stone-900'
              }`}
            >
              {copy.powertrainLabels[pt]}
            </button>
          ))}
        </div>
      </div>

      {/* Group 1: Purchase & Depreciation */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">{copy.groups.purchase}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${idPrefix}-price`} className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
              {copy.fields.purchasePrice} ({currencySymbol})
            </label>
            <input
              id={`${idPrefix}-price`}
              type="number"
              min={0}
              step={1000}
              dir="ltr"
              value={input.purchasePrice}
              onChange={(e) => onChange({ purchasePrice: Math.max(0, Number(e.target.value) || 0) })}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label htmlFor={`${idPrefix}-res-mode`} className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
              {copy.fields.residualMode}
            </label>
            <select
              id={`${idPrefix}-res-mode`}
              value={input.residualMode}
              onChange={(e) => {
                const mode = e.target.value as ResidualMode;
                const defaultVal =
                  mode === 'percent' ? 45 : mode === 'annual_rate' ? 12 : Math.round(input.purchasePrice * 0.45);
                onChange({ residualMode: mode, residualValue: defaultVal });
              }}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <option value="percent">{copy.fields.residualPercent}</option>
              <option value="amount">{copy.fields.residualAmount}</option>
              <option value="annual_rate">{copy.fields.annualDepRate}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
          <div>
            <label htmlFor={`${idPrefix}-res-val`} className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
              {input.residualMode === 'percent'
                ? copy.fields.residualPercent
                : input.residualMode === 'annual_rate'
                  ? copy.fields.annualDepRate
                  : `${copy.fields.residualAmount} (${currencySymbol})`}
            </label>
            <input
              id={`${idPrefix}-res-val`}
              type="number"
              min={0}
              max={input.residualMode === 'amount' ? input.purchasePrice : 100}
              step={input.residualMode === 'amount' ? 1000 : 1}
              dir="ltr"
              value={input.residualValue}
              onChange={(e) => onChange({ residualValue: Number(e.target.value) })}
              className={`w-full px-3 py-2 rounded-lg border bg-white dark:bg-stone-800 text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 ${
                result.errors.residualValue
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-stone-300 dark:border-stone-700 focus:ring-emerald-600'
              }`}
            />
            {result.errors.residualValue && (
              <p className="mt-1 text-xs text-red-600 font-medium">{copy.errors.residualBounds}</p>
            )}
          </div>

          <div className="p-2.5 rounded-lg bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 text-xs flex justify-between gap-2">
            <div>
              <span className="text-stone-500 block">{copy.fields.resaleEstimated}</span>
              <span className="font-bold text-stone-900 dark:text-stone-100 tabular-nums" dir="ltr">
                {formatMoney(result.residualAmount)} ({result.residualPercent}%)
              </span>
            </div>
            <div className="text-end">
              <span className="text-stone-500 block">{copy.fields.totalDepLabel}</span>
              <span className="font-bold text-stone-900 dark:text-stone-100 tabular-nums" dir="ltr">
                {formatMoney(result.totalDepreciation)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Group 2: Mileage & Energy */}
      <div className="space-y-3 pt-3 border-t border-stone-100 dark:border-stone-800">
        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">{copy.groups.mileageEnergy}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${idPrefix}-km`} className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
              {copy.fields.annualKm} ({copy.fields.kmPerYear})
            </label>
            <input
              id={`${idPrefix}-km`}
              type="number"
              min={0}
              step={500}
              dir="ltr"
              value={input.annualKm}
              onChange={(e) => onChange({ annualKm: Math.max(0, Number(e.target.value) || 0) })}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label htmlFor={`${idPrefix}-energy-unit`} className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
              {copy.fields.energyUnit}
            </label>
            <select
              id={`${idPrefix}-energy-unit`}
              value={input.energyUnit}
              onChange={(e) => onChange({ energyUnit: e.target.value as EnergyUnit })}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <option value="km_per_l">{copy.units.km_per_l}</option>
              <option value="l_per_100km">{copy.units.l_per_100km}</option>
              <option value="kwh_per_100km">{copy.units.kwh_per_100km}</option>
              <option value="km_per_kwh">{copy.units.km_per_kwh}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${idPrefix}-consumption`} className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
              {copy.fields.consumption} ({copy.units[input.energyUnit]})
            </label>
            <input
              id={`${idPrefix}-consumption`}
              type="number"
              min={0.1}
              step={0.1}
              dir="ltr"
              value={input.consumption}
              onChange={(e) => onChange({ consumption: Number(e.target.value) })}
              className={`w-full px-3 py-2 rounded-lg border bg-white dark:bg-stone-800 text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 ${
                result.errors.consumption
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-stone-300 dark:border-stone-700 focus:ring-emerald-600'
              }`}
            />
            {result.errors.consumption && (
              <p className="mt-1 text-xs text-red-600 font-medium">{copy.errors.consumptionPositive}</p>
            )}
          </div>

          <div>
            <label htmlFor={`${idPrefix}-energy-price`} className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
              {isEvUnit ? copy.fields.elecPricePerKwh : copy.fields.fuelPricePerL} ({currencySymbol})
            </label>
            <input
              id={`${idPrefix}-energy-price`}
              type="number"
              min={0}
              step={0.05}
              dir="ltr"
              value={input.energyPrice}
              onChange={(e) => onChange({ energyPrice: Math.max(0, Number(e.target.value) || 0) })}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
        </div>
      </div>

      {/* Group 3: Fixed Annual & Maintenance */}
      <div className="space-y-3 pt-3 border-t border-stone-100 dark:border-stone-800">
        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">{copy.groups.fixedMaint}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor={`${idPrefix}-insurance`} className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
              {copy.fields.annualInsurance}
            </label>
            <input
              id={`${idPrefix}-insurance`}
              type="number"
              min={0}
              step={100}
              dir="ltr"
              value={input.annualInsurance}
              onChange={(e) => onChange({ annualInsurance: Math.max(0, Number(e.target.value) || 0) })}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label htmlFor={`${idPrefix}-licensing`} className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
              {copy.fields.annualLicensing}
            </label>
            <input
              id={`${idPrefix}-licensing`}
              type="number"
              min={0}
              step={50}
              dir="ltr"
              value={input.annualLicensing}
              onChange={(e) => onChange({ annualLicensing: Math.max(0, Number(e.target.value) || 0) })}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label htmlFor={`${idPrefix}-maintenance`} className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
              {copy.fields.annualMaintenance}
            </label>
            <input
              id={`${idPrefix}-maintenance`}
              type="number"
              min={0}
              step={100}
              dir="ltr"
              value={input.annualMaintenance}
              onChange={(e) => onChange({ annualMaintenance: Math.max(0, Number(e.target.value) || 0) })}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
        </div>
      </div>

      {/* Group 4: Optional Financing */}
      <div className="space-y-2 pt-3 border-t border-stone-100 dark:border-stone-800">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">{copy.groups.financing}</h3>
          <span className="text-[11px] font-medium text-stone-400">{copy.fields.optionalTag}</span>
        </div>
        <div>
          <label htmlFor={`${idPrefix}-financing`} className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
            {copy.fields.annualFinancing} ({currencySymbol})
          </label>
          <input
            id={`${idPrefix}-financing`}
            type="number"
            min={0}
            step={100}
            dir="ltr"
            value={input.annualFinancing}
            onChange={(e) => onChange({ annualFinancing: Math.max(0, Number(e.target.value) || 0) })}
            className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
      </div>
    </div>
  );
}

function StackedBreakdownBar({
  title,
  result,
  totalFormatted,
}: {
  title: string;
  result: VehicleTcoResult;
  totalFormatted: string;
}) {
  const segments = [
    { key: 'depreciation' as const, pct: result.breakdownShares.depreciation },
    { key: 'energy' as const, pct: result.breakdownShares.energy },
    { key: 'insurance' as const, pct: result.breakdownShares.insurance },
    { key: 'licensing' as const, pct: result.breakdownShares.licensing },
    { key: 'maintenance' as const, pct: result.breakdownShares.maintenance },
    { key: 'financing' as const, pct: result.breakdownShares.financing },
  ].filter((s) => s.pct > 0);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200">
        <span>{title}</span>
        <span className="tabular-nums" dir="ltr">{totalFormatted}</span>
      </div>
      <div className="w-full h-5 rounded-lg overflow-hidden bg-stone-100 dark:bg-stone-800 flex" dir="ltr">
        {segments.map((seg) => (
          <div
            key={seg.key}
            style={{ width: `${seg.pct}%` }}
            title={`${seg.key}: ${seg.pct}%`}
            className={`h-full transition-all duration-300 ${BREAKDOWN_COLORS[seg.key]}`}
          />
        ))}
      </div>
    </div>
  );
}
