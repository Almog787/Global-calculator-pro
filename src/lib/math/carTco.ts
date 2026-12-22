import Decimal from 'decimal.js';

export type CurrencyCode = 'ILS' | 'USD' | 'EUR';
export type PowertrainType = 'petrol' | 'hybrid' | 'ev';
export type EnergyUnit = 'km_per_l' | 'l_per_100km' | 'kwh_per_100km' | 'km_per_kwh';
export type ResidualMode = 'percent' | 'amount' | 'annual_rate';
export type TcoViewMode = 'compare' | 'single';

export interface VehicleTcoInput {
  powertrain: PowertrainType;
  purchasePrice: number;
  years: number;
  residualMode: ResidualMode;
  residualValue: number; // % (0-100), currency amount (0..purchasePrice), or annual % rate (0-50)
  annualKm: number;
  consumption: number;
  energyUnit: EnergyUnit;
  energyPrice: number;
  annualInsurance: number;
  annualLicensing: number;
  annualMaintenance: number;
  annualFinancing: number;
}

export interface VehicleValidationErrors {
  purchasePrice?: boolean;
  years?: boolean;
  residualValue?: boolean;
  annualKm?: boolean;
  consumption?: boolean;
  energyPrice?: boolean;
  annualInsurance?: boolean;
  annualLicensing?: boolean;
  annualMaintenance?: boolean;
  annualFinancing?: boolean;
}

export interface VehicleTcoResult {
  isValid: boolean;
  errors: VehicleValidationErrors;
  years: number;
  purchasePrice: number;
  residualAmount: number;
  residualPercent: number;
  totalDepreciation: number;
  annualEnergyCost: number;
  annualFixedAndMaintenance: number;
  annualOperatingCost: number; // energy + insurance + licensing + maintenance + financing
  totalEnergyCost: number;
  totalInsuranceCost: number;
  totalLicensingCost: number;
  totalMaintenanceCost: number;
  totalFinancingCost: number;
  totalTco: number;
  monthlyTco: number;
  costPerKm: number | null; // null when annualKm === 0 (rendered as "—")
  breakdownShares: {
    depreciation: number;
    energy: number;
    insurance: number;
    licensing: number;
    maintenance: number;
    financing: number;
  };
}

export type BreakEvenStatus = 'breaks_even' | 'already_cheaper' | 'never_breaks_even';

export interface TcoComparisonResult {
  vehicleA: VehicleTcoResult;
  vehicleB: VehicleTcoResult;
  winner: 'A' | 'B' | 'tie';
  cheaperByTotal: number;
  cheaperByMonthly: number;
  cheaperByPerKm: number | null;
  breakEvenStatus: BreakEvenStatus;
  higherUpfrontVehicle: 'A' | 'B' | null;
  lowerOperatingVehicle: 'A' | 'B' | null;
  upfrontDiff: number;
  annualOperatingDiff: number;
  breakEvenYears: number | null;
}

export interface TcoScenarioState {
  mode: TcoViewMode;
  currency: CurrencyCode;
  years: number;
  vehicleA: VehicleTcoInput;
  vehicleB: VehicleTcoInput;
}

export const CURRENCY_META: Record<CurrencyCode, { symbol: string; label: string }> = {
  ILS: { symbol: '₪', label: 'ILS (₪)' },
  USD: { symbol: '$', label: 'USD ($)' },
  EUR: { symbol: '€', label: 'EUR (€)' },
};

export function getDefaultScenario(currency: CurrencyCode = 'ILS'): TcoScenarioState {
  if (currency === 'USD') {
    return {
      mode: 'compare',
      currency: 'USD',
      years: 5,
      vehicleA: {
        powertrain: 'petrol',
        purchasePrice: 32000,
        years: 5,
        residualMode: 'percent',
        residualValue: 45,
        annualKm: 15000,
        consumption: 13.5,
        energyUnit: 'km_per_l',
        energyPrice: 1.05,
        annualInsurance: 1650,
        annualLicensing: 220,
        annualMaintenance: 950,
        annualFinancing: 0,
      },
      vehicleB: {
        powertrain: 'ev',
        purchasePrice: 41000,
        years: 5,
        residualMode: 'percent',
        residualValue: 45,
        annualKm: 15000,
        consumption: 16.5,
        energyUnit: 'kwh_per_100km',
        energyPrice: 0.16,
        annualInsurance: 1850,
        annualLicensing: 180,
        annualMaintenance: 450,
        annualFinancing: 0,
      },
    };
  }

  if (currency === 'EUR') {
    return {
      mode: 'compare',
      currency: 'EUR',
      years: 5,
      vehicleA: {
        powertrain: 'petrol',
        purchasePrice: 30000,
        years: 5,
        residualMode: 'percent',
        residualValue: 45,
        annualKm: 15000,
        consumption: 7.2,
        energyUnit: 'l_per_100km',
        energyPrice: 1.85,
        annualInsurance: 1100,
        annualLicensing: 180,
        annualMaintenance: 850,
        annualFinancing: 0,
      },
      vehicleB: {
        powertrain: 'ev',
        purchasePrice: 39000,
        years: 5,
        residualMode: 'percent',
        residualValue: 45,
        annualKm: 15000,
        consumption: 16.5,
        energyUnit: 'kwh_per_100km',
        energyPrice: 0.3,
        annualInsurance: 1200,
        annualLicensing: 0,
        annualMaintenance: 420,
        annualFinancing: 0,
      },
    };
  }

  // Realistic Israel benchmark defaults (₪)
  return {
    mode: 'compare',
    currency: 'ILS',
    years: 5,
    vehicleA: {
      powertrain: 'petrol',
      purchasePrice: 155000,
      years: 5,
      residualMode: 'percent',
      residualValue: 45,
      annualKm: 15000,
      consumption: 13.5,
      energyUnit: 'km_per_l',
      energyPrice: 7.35,
      annualInsurance: 6200,
      annualLicensing: 1550,
      annualMaintenance: 3400,
      annualFinancing: 0,
    },
    vehicleB: {
      powertrain: 'ev',
      purchasePrice: 185000,
      years: 5,
      residualMode: 'percent',
      residualValue: 45,
      annualKm: 15000,
      consumption: 16.5,
      energyUnit: 'kwh_per_100km',
      energyPrice: 0.65,
      annualInsurance: 7400,
      annualLicensing: 650,
      annualMaintenance: 1500,
      annualFinancing: 0,
    },
  };
}

function isValidFinite(n: unknown): n is number {
  return typeof n === 'number' && Number.isFinite(n);
}

export function calculateVehicleTco(input: VehicleTcoInput): VehicleTcoResult {
  const errors: VehicleValidationErrors = {};

  if (!isValidFinite(input.purchasePrice) || input.purchasePrice < 0) errors.purchasePrice = true;
  if (!isValidFinite(input.years) || input.years < 1 || input.years > 20) errors.years = true;
  if (!isValidFinite(input.annualKm) || input.annualKm < 0) errors.annualKm = true;
  if (!isValidFinite(input.consumption) || input.consumption <= 0) errors.consumption = true;
  if (!isValidFinite(input.energyPrice) || input.energyPrice < 0) errors.energyPrice = true;
  if (!isValidFinite(input.annualInsurance) || input.annualInsurance < 0) errors.annualInsurance = true;
  if (!isValidFinite(input.annualLicensing) || input.annualLicensing < 0) errors.annualLicensing = true;
  if (!isValidFinite(input.annualMaintenance) || input.annualMaintenance < 0) errors.annualMaintenance = true;
  if (!isValidFinite(input.annualFinancing) || input.annualFinancing < 0) errors.annualFinancing = true;

  const safePrice = new Decimal(isValidFinite(input.purchasePrice) && input.purchasePrice >= 0 ? input.purchasePrice : 0);
  const safeYears = new Decimal(isValidFinite(input.years) ? Math.min(20, Math.max(1, input.years)) : 5);
  const safeKm = new Decimal(isValidFinite(input.annualKm) && input.annualKm >= 0 ? input.annualKm : 0);
  const safeConsumption = isValidFinite(input.consumption) && input.consumption > 0 ? new Decimal(input.consumption) : null;
  const safeEnergyPrice = new Decimal(isValidFinite(input.energyPrice) && input.energyPrice >= 0 ? input.energyPrice : 0);
  const safeInsurance = new Decimal(isValidFinite(input.annualInsurance) && input.annualInsurance >= 0 ? input.annualInsurance : 0);
  const safeLicensing = new Decimal(isValidFinite(input.annualLicensing) && input.annualLicensing >= 0 ? input.annualLicensing : 0);
  const safeMaintenance = new Decimal(isValidFinite(input.annualMaintenance) && input.annualMaintenance >= 0 ? input.annualMaintenance : 0);
  const safeFinancing = new Decimal(isValidFinite(input.annualFinancing) && input.annualFinancing >= 0 ? input.annualFinancing : 0);

  let residualDec: Decimal;
  const rawRes = isValidFinite(input.residualValue) ? input.residualValue : 0;

  if (input.residualMode === 'percent') {
    if (!isValidFinite(input.residualValue) || rawRes < 0 || rawRes > 100) {
      errors.residualValue = true;
    }
    const clampedPct = Math.min(100, Math.max(0, rawRes));
    residualDec = safePrice.mul(clampedPct).div(100);
  } else if (input.residualMode === 'amount') {
    if (!isValidFinite(input.residualValue) || rawRes < 0 || rawRes > safePrice.toNumber()) {
      errors.residualValue = true;
    }
    residualDec = Decimal.min(safePrice, Decimal.max(0, new Decimal(rawRes)));
  } else {
    // annual_rate: Residual = PurchasePrice * (1 - r)^Y
    if (!isValidFinite(input.residualValue) || rawRes < 0 || rawRes > 100) {
      errors.residualValue = true;
    }
    const clampedRate = Math.min(100, Math.max(0, rawRes));
    const retainFactor = new Decimal(1).sub(new Decimal(clampedRate).div(100)).pow(safeYears);
    residualDec = safePrice.mul(retainFactor);
  }

  const residualPercentDec = safePrice.gt(0) ? residualDec.div(safePrice).mul(100) : new Decimal(0);
  const totalDepreciationDec = Decimal.max(0, safePrice.sub(residualDec));

  let annualEnergyDec = new Decimal(0);
  if (safeConsumption) {
    if (input.energyUnit === 'km_per_l' || input.energyUnit === 'km_per_kwh') {
      annualEnergyDec = safeKm.div(safeConsumption).mul(safeEnergyPrice);
    } else {
      // l_per_100km or kwh_per_100km
      annualEnergyDec = safeKm.div(100).mul(safeConsumption).mul(safeEnergyPrice);
    }
  }

  const annualFixedAndMaintDec = safeInsurance.add(safeLicensing).add(safeMaintenance);
  const annualOperatingDec = annualEnergyDec.add(annualFixedAndMaintDec).add(safeFinancing);

  const totalEnergyDec = annualEnergyDec.mul(safeYears);
  const totalInsuranceDec = safeInsurance.mul(safeYears);
  const totalLicensingDec = safeLicensing.mul(safeYears);
  const totalMaintenanceDec = safeMaintenance.mul(safeYears);
  const totalFinancingDec = safeFinancing.mul(safeYears);

  const totalTcoDec = totalDepreciationDec.add(annualOperatingDec.mul(safeYears));
  const monthlyTcoDec = totalTcoDec.div(safeYears.mul(12));

  const totalKmDec = safeYears.mul(safeKm);
  const costPerKm = totalKmDec.gt(0) ? Number(totalTcoDec.div(totalKmDec).toFixed(2)) : null;

  const totalTcoNum = totalTcoDec.toNumber();
  const safeShare = (part: Decimal) =>
    totalTcoNum > 0 ? Number(part.div(totalTcoDec).mul(100).toFixed(2)) : 0;

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    years: safeYears.toNumber(),
    purchasePrice: safePrice.toNumber(),
    residualAmount: Number(residualDec.toFixed(0)),
    residualPercent: Number(residualPercentDec.toFixed(1)),
    totalDepreciation: Number(totalDepreciationDec.toFixed(0)),
    annualEnergyCost: Number(annualEnergyDec.toFixed(0)),
    annualFixedAndMaintenance: Number(annualFixedAndMaintDec.toFixed(0)),
    annualOperatingCost: Number(annualOperatingDec.toFixed(0)),
    totalEnergyCost: Number(totalEnergyDec.toFixed(0)),
    totalInsuranceCost: Number(totalInsuranceDec.toFixed(0)),
    totalLicensingCost: Number(totalLicensingDec.toFixed(0)),
    totalMaintenanceCost: Number(totalMaintenanceDec.toFixed(0)),
    totalFinancingCost: Number(totalFinancingDec.toFixed(0)),
    totalTco: Number(totalTcoDec.toFixed(0)),
    monthlyTco: Number(monthlyTcoDec.toFixed(0)),
    costPerKm,
    breakdownShares: {
      depreciation: safeShare(totalDepreciationDec),
      energy: safeShare(totalEnergyDec),
      insurance: safeShare(totalInsuranceDec),
      licensing: safeShare(totalLicensingDec),
      maintenance: safeShare(totalMaintenanceDec),
      financing: safeShare(totalFinancingDec),
    },
  };
}

export function compareVehiclesTco(inputA: VehicleTcoInput, inputB: VehicleTcoInput): TcoComparisonResult {
  const vehicleA = calculateVehicleTco(inputA);
  const vehicleB = calculateVehicleTco(inputB);

  const winner: 'A' | 'B' | 'tie' =
    Math.abs(vehicleA.totalTco - vehicleB.totalTco) < 1
      ? 'tie'
      : vehicleA.totalTco < vehicleB.totalTco
        ? 'A'
        : 'B';

  const cheaperByTotal = Math.abs(vehicleA.totalTco - vehicleB.totalTco);
  const cheaperByMonthly = Math.abs(vehicleA.monthlyTco - vehicleB.monthlyTco);
  const cheaperByPerKm =
    vehicleA.costPerKm !== null && vehicleB.costPerKm !== null
      ? Number(Math.abs(vehicleA.costPerKm - vehicleB.costPerKm).toFixed(2))
      : null;

  const priceA = vehicleA.purchasePrice;
  const priceB = vehicleB.purchasePrice;
  const opA = vehicleA.annualOperatingCost;
  const opB = vehicleB.annualOperatingCost;

  let breakEvenStatus: BreakEvenStatus;
  let higherUpfrontVehicle: 'A' | 'B' | null = null;
  let lowerOperatingVehicle: 'A' | 'B' | null = null;
  let upfrontDiff = Math.abs(priceA - priceB);
  const annualOperatingDiff = Math.abs(opA - opB);
  let breakEvenYears: number | null = null;

  if (priceB > priceA) {
    higherUpfrontVehicle = 'B';
    if (opB < opA) {
      lowerOperatingVehicle = 'B';
      breakEvenStatus = 'breaks_even';
      breakEvenYears = Number(((priceB - priceA) / (opA - opB)).toFixed(1));
    } else {
      lowerOperatingVehicle = opA < opB ? 'A' : null;
      breakEvenStatus = 'never_breaks_even';
    }
  } else if (priceA > priceB) {
    higherUpfrontVehicle = 'A';
    if (opA < opB) {
      lowerOperatingVehicle = 'A';
      breakEvenStatus = 'breaks_even';
      breakEvenYears = Number(((priceA - priceB) / (opB - opA)).toFixed(1));
    } else {
      lowerOperatingVehicle = opB < opA ? 'B' : null;
      breakEvenStatus = 'never_breaks_even';
    }
  } else {
    // Same purchase price
    if (opA !== opB) {
      lowerOperatingVehicle = opA < opB ? 'A' : 'B';
    }
    breakEvenStatus = 'already_cheaper';
    upfrontDiff = 0;
  }

  return {
    vehicleA,
    vehicleB,
    winner,
    cheaperByTotal,
    cheaperByMonthly,
    cheaperByPerKm,
    breakEvenStatus,
    higherUpfrontVehicle,
    lowerOperatingVehicle,
    upfrontDiff,
    annualOperatingDiff,
    breakEvenYears,
  };
}

const VALID_CURRENCIES: CurrencyCode[] = ['ILS', 'USD', 'EUR'];
const VALID_MODES: TcoViewMode[] = ['compare', 'single'];
const VALID_POWERTRAINS: PowertrainType[] = ['petrol', 'hybrid', 'ev'];
const VALID_ENERGY_UNITS: EnergyUnit[] = ['km_per_l', 'l_per_100km', 'kwh_per_100km', 'km_per_kwh'];
const VALID_RESIDUAL_MODES: ResidualMode[] = ['percent', 'amount', 'annual_rate'];

function parseBoundedNumber(raw: string | null, fallback: number, min: number, max: number): number {
  if (!raw || raw.trim() === '') return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) return fallback;
  return parsed;
}

function parseEnum<T extends string>(raw: string | null, allowed: readonly T[], fallback: T): T {
  if (!raw) return fallback;
  return allowed.includes(raw as T) ? (raw as T) : fallback;
}

export function parseTcoUrlParams(search: string, defaultCurrency: CurrencyCode = 'ILS'): TcoScenarioState {
  const params = new URLSearchParams(search);
  const currency = parseEnum(params.get('cur'), VALID_CURRENCIES, defaultCurrency);
  const base = getDefaultScenario(currency);

  const mode = parseEnum(params.get('mode'), VALID_MODES, base.mode);
  const years = Math.round(parseBoundedNumber(params.get('y'), base.years, 1, 20));

  const readVehicle = (prefix: 'a' | 'b', def: VehicleTcoInput): VehicleTcoInput => {
    const purchasePrice = parseBoundedNumber(params.get(`${prefix}p`), def.purchasePrice, 0, 50_000_000);
    const residualMode = parseEnum(params.get(`${prefix}rm`), VALID_RESIDUAL_MODES, def.residualMode);
    const maxRes = residualMode === 'amount' ? purchasePrice : 100;
    const residualValue = parseBoundedNumber(params.get(`${prefix}rv`), def.residualValue, 0, maxRes);

    return {
      powertrain: parseEnum(params.get(`${prefix}pt`), VALID_POWERTRAINS, def.powertrain),
      purchasePrice,
      years,
      residualMode,
      residualValue,
      annualKm: parseBoundedNumber(params.get(`${prefix}km`), def.annualKm, 0, 500_000),
      consumption: parseBoundedNumber(params.get(`${prefix}con`), def.consumption, 0.1, 1000),
      energyUnit: parseEnum(params.get(`${prefix}eu`), VALID_ENERGY_UNITS, def.energyUnit),
      energyPrice: parseBoundedNumber(params.get(`${prefix}ep`), def.energyPrice, 0, 1000),
      annualInsurance: parseBoundedNumber(params.get(`${prefix}ins`), def.annualInsurance, 0, 500_000),
      annualLicensing: parseBoundedNumber(params.get(`${prefix}lic`), def.annualLicensing, 0, 200_000),
      annualMaintenance: parseBoundedNumber(params.get(`${prefix}mnt`), def.annualMaintenance, 0, 500_000),
      annualFinancing: parseBoundedNumber(params.get(`${prefix}fin`), def.annualFinancing, 0, 1_000_000),
    };
  };

  return {
    mode,
    currency,
    years,
    vehicleA: readVehicle('a', base.vehicleA),
    vehicleB: readVehicle('b', base.vehicleB),
  };
}

export function serializeTcoUrlParams(state: TcoScenarioState): URLSearchParams {
  const params = new URLSearchParams();
  params.set('mode', state.mode);
  params.set('cur', state.currency);
  params.set('y', String(state.years));

  const writeVehicle = (prefix: 'a' | 'b', v: VehicleTcoInput) => {
    params.set(`${prefix}pt`, v.powertrain);
    params.set(`${prefix}p`, String(v.purchasePrice));
    params.set(`${prefix}rm`, v.residualMode);
    params.set(`${prefix}rv`, String(v.residualValue));
    params.set(`${prefix}km`, String(v.annualKm));
    params.set(`${prefix}con`, String(v.consumption));
    params.set(`${prefix}eu`, v.energyUnit);
    params.set(`${prefix}ep`, String(v.energyPrice));
    params.set(`${prefix}ins`, String(v.annualInsurance));
    params.set(`${prefix}lic`, String(v.annualLicensing));
    params.set(`${prefix}mnt`, String(v.annualMaintenance));
    if (v.annualFinancing > 0) {
      params.set(`${prefix}fin`, String(v.annualFinancing));
    }
  };

  writeVehicle('a', state.vehicleA);
  if (state.mode === 'compare') {
    writeVehicle('b', state.vehicleB);
  }
  return params;
}
