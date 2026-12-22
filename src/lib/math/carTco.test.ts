import { describe, it, expect } from 'vitest';
import {
  calculateVehicleTco,
  compareVehiclesTco,
  getDefaultScenario,
  parseTcoUrlParams,
  serializeTcoUrlParams,
  VehicleTcoInput,
} from './carTco';

const BASE_VEHICLE: VehicleTcoInput = {
  powertrain: 'petrol',
  purchasePrice: 150000,
  years: 5,
  residualMode: 'percent',
  residualValue: 40,
  annualKm: 15000,
  consumption: 15,
  energyUnit: 'km_per_l',
  energyPrice: 7,
  annualInsurance: 6000,
  annualLicensing: 1500,
  annualMaintenance: 3000,
  annualFinancing: 0,
};

describe('Car TCO Calculator Engine', () => {
  it('computes exact depreciation, energy, total TCO, monthly TCO, and cost per km for km/L', () => {
    const res = calculateVehicleTco(BASE_VEHICLE);
    // D = 150000 - (150000 * 0.4) = 90000
    // E_annual = (15000 / 15) * 7 = 7000
    // O_annual = 7000 + 6000 + 1500 + 3000 + 0 = 17500
    // TCO_total = 90000 + 5 * 17500 = 177500
    // Monthly = 177500 / 60 = 2958.33 -> 2958
    // Cost/km = 177500 / 75000 = 2.3666 -> 2.37
    expect(res.isValid).toBe(true);
    expect(res.residualAmount).toBe(60000);
    expect(res.totalDepreciation).toBe(90000);
    expect(res.annualEnergyCost).toBe(7000);
    expect(res.annualOperatingCost).toBe(17500);
    expect(res.totalTco).toBe(177500);
    expect(res.monthlyTco).toBe(2958);
    expect(res.costPerKm).toBe(2.37);
  });

  it('supports L/100km, kWh/100km, and km/kWh energy units accurately', () => {
    const lPer100 = calculateVehicleTco({
      ...BASE_VEHICLE,
      energyUnit: 'l_per_100km',
      consumption: 8,
      energyPrice: 2,
    });
    expect(lPer100.annualEnergyCost).toBe(2400); // (15000 / 100) * 8 * 2

    const kwhPer100 = calculateVehicleTco({
      ...BASE_VEHICLE,
      powertrain: 'ev',
      energyUnit: 'kwh_per_100km',
      consumption: 16,
      energyPrice: 0.65,
    });
    expect(kwhPer100.annualEnergyCost).toBe(1560); // (15000 / 100) * 16 * 0.65

    const kmPerKwh = calculateVehicleTco({
      ...BASE_VEHICLE,
      powertrain: 'ev',
      energyUnit: 'km_per_kwh',
      consumption: 6,
      energyPrice: 0.6,
    });
    expect(kmPerKwh.annualEnergyCost).toBe(1500); // (15000 / 6) * 0.6
  });

  it('supports fixed residual amount and compound annual depreciation rate', () => {
    const amountMode = calculateVehicleTco({
      ...BASE_VEHICLE,
      residualMode: 'amount',
      residualValue: 85000,
    });
    expect(amountMode.residualAmount).toBe(85000);
    expect(amountMode.totalDepreciation).toBe(65000);

    const rateMode = calculateVehicleTco({
      ...BASE_VEHICLE,
      purchasePrice: 200000,
      years: 5,
      residualMode: 'annual_rate',
      residualValue: 12, // 12% per year -> 200000 * 0.88^5 = 105546.38
    });
    expect(rateMode.residualAmount).toBe(105546);
    expect(rateMode.totalDepreciation).toBe(94454);
  });

  it('handles annualKm === 0 safely without NaN or Infinity', () => {
    const zeroKm = calculateVehicleTco({ ...BASE_VEHICLE, annualKm: 0 });
    expect(zeroKm.isValid).toBe(true);
    expect(zeroKm.annualEnergyCost).toBe(0);
    expect(zeroKm.costPerKm).toBeNull();
    expect(Number.isFinite(zeroKm.totalTco)).toBe(true);
  });

  it('flags consumption <= 0 and blocks division by zero', () => {
    const bad = calculateVehicleTco({ ...BASE_VEHICLE, consumption: 0 });
    expect(bad.isValid).toBe(false);
    expect(bad.errors.consumption).toBe(true);
    expect(Number.isFinite(bad.annualEnergyCost)).toBe(true);
    expect(Number.isFinite(bad.totalTco)).toBe(true);
  });

  it('computes break-even years cleanly across comparison scenarios', () => {
    const petrol: VehicleTcoInput = {
      ...BASE_VEHICLE,
      purchasePrice: 155000,
      annualInsurance: 6000,
      annualLicensing: 1500,
      annualMaintenance: 3500,
      energyPrice: 7.35,
      consumption: 13.5, // energy = 8166.67, operating ~ 19167
    };
    const ev: VehicleTcoInput = {
      ...BASE_VEHICLE,
      powertrain: 'ev',
      purchasePrice: 185000, // +30,000 upfront
      energyUnit: 'kwh_per_100km',
      consumption: 16.5,
      energyPrice: 0.65, // energy = 1608.75
      annualInsurance: 7000,
      annualLicensing: 650,
      annualMaintenance: 1500, // operating ~ 10759
    };

    const cmp = compareVehiclesTco(petrol, ev);
    expect(cmp.winner).toBe('B');
    expect(cmp.breakEvenStatus).toBe('breaks_even');
    expect(cmp.higherUpfrontVehicle).toBe('B');
    expect(cmp.breakEvenYears).toBeGreaterThan(3);
    expect(cmp.breakEvenYears).toBeLessThan(4.5);

    const strictlyCheaper = compareVehiclesTco(
      { ...BASE_VEHICLE, purchasePrice: 120000, annualMaintenance: 1000 },
      { ...BASE_VEHICLE, purchasePrice: 160000, annualMaintenance: 4000 }
    );
    expect(strictlyCheaper.winner).toBe('A');
    expect(strictlyCheaper.breakEvenStatus).toBe('never_breaks_even');
    expect(strictlyCheaper.breakEvenYears).toBeNull();
  });

  it('sanitizes malicious or out-of-range URL query parameters and round-trips valid state', () => {
    const malicious = '?mode=<script>alert(1)</script>&cur=BTC&y=999&ap=-500&acon=0&bkm=NaN&afin=Infinity';
    const parsed = parseTcoUrlParams(malicious, 'ILS');
    expect(parsed.mode).toBe('compare');
    expect(parsed.currency).toBe('ILS');
    expect(parsed.years).toBe(5);
    expect(parsed.vehicleA.purchasePrice).toBeGreaterThan(0);
    expect(parsed.vehicleA.consumption).toBeGreaterThan(0);
    expect(Number.isFinite(parsed.vehicleB.annualKm)).toBe(true);

    const custom = getDefaultScenario('EUR');
    custom.years = 7;
    custom.vehicleA.annualFinancing = 2400;
    const params = serializeTcoUrlParams(custom);
    const roundTripped = parseTcoUrlParams(`?${params.toString()}`, 'ILS');
    expect(roundTripped.currency).toBe('EUR');
    expect(roundTripped.years).toBe(7);
    expect(roundTripped.vehicleA.annualFinancing).toBe(2400);
  });
});
