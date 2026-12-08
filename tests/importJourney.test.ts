import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateFiscalHorsepower, calculateVehicleCosts } from '../src/lib/vehicleCosts';
import { addCalendarMonths, inspectionIsRecent, inspectionRequired, parseIsoDate, purchaseVatStatus } from '../src/lib/vehicleRules';
import { documentIsReady, getPlanItems, ImportDetails, scopeReason } from '../src/lib/importJourney';
import { buildBudget, emptyBudget } from '../src/lib/budget';
import { mapRdwVehicle, normalizePlate } from '../src/lib/lookup';
import { evaluateRoute } from '../src/rules/routeEngine';
import type { IntakeAnswers } from '../src/lib/types';

const car: ImportDetails = {
  situation: 'move', vehicleType: 'personenauto', origin: 'NL', plate: '', make: '', model: '',
  firstRegistrationDate: '2025-01-15', firstDateUnknown: false, powerKw: '100', fiscalCv: '', energy: 'thermal',
  maximumMass: '', specialVehicle: false, euTypeApproval: 'yes', mileage: '', deliveryDate: '', applicationDate: '2026-12-07',
  postcode: '14000', commune: 'Caen', department: '14', region: 'Normandie'
};
const allAnswers: IntakeAnswers = { vehicleType: 'personenauto', euOrigin: true, above35t: false, hasQuitusFiscal: true, hasControleTechniqueValid: false, hasProofOfAddress: true, hasConformityDoc: true, nameAddressMatch: true, wantsProfessionalHelp: false };

test('audit regression: 100 kW is 7 CV independent of CO2; no downward rounding', () => {
  assert.equal(calculateFiscalHorsepower({ powerKw: 100, co2GramsPerKm: 200 }), 7);
  assert.equal(calculateFiscalHorsepower({ powerKw: 100, co2GramsPerKm: 100 }), 7);
  assert.equal(calculateFiscalHorsepower({ powerKw: 110 }), 8);
  for (const powerKw of [NaN, Infinity, -1, 0]) assert.equal(calculateFiscalHorsepower({ powerKw }), null);
});

test('audit regression: 10-year discount starts exactly on the anniversary', () => {
  const input = { calculationDate: '2026-12-07', firstRegistrationDate: '2016-12-08', powerKw: 100, region: 'Normandie' };
  assert.equal(calculateVehicleCosts(input).regionalTax, 420);
  const older = calculateVehicleCosts({ ...input, firstRegistrationDate: '2016-12-07' });
  assert.equal(older.regionalTax, 210);
  assert.equal(older.knownTotal, 223.76);
});

test('unknown date, region and future tariffs never produce a partial total as a complete estimate', () => {
  const input = { calculationDate: '2026-12-07', firstRegistrationDate: '2025-01-15', powerKw: 100, region: 'Normandie' };
  assert.equal(calculateVehicleCosts({ ...input, firstRegistrationDate: '' }).knownTotal, null);
  assert.equal(calculateVehicleCosts({ ...input, region: '' }).knownTotal, null);
  const nextYear = calculateVehicleCosts({ ...input, calculationDate: '2027-01-01' });
  assert.equal(nextYear.regionalCvRate, null);
  assert.equal(nextYear.knownTotal, null);
});

test('trailer costs ignore stale car power and are not multiplied by CV', () => {
  const result = calculateVehicleCosts({ calculationDate: '2026-12-07', vehicleType: 'aanhanger_caravan', powerKw: 200, co2GramsPerKm: 200, region: 'Normandie' });
  assert.equal(result.fiscalHorsepower, null);
  assert.equal(result.regionalTax, 0);
  assert.equal(result.knownTotal, 13.76);
});

test('camper uses no passenger-car CV formula; explicit official CV can be used', () => {
  const input = { calculationDate: '2026-12-07', vehicleType: 'camper_tot_35t' as const, firstRegistrationDate: '2025-01-15', powerKw: 100, region: 'Normandie' };
  assert.equal(calculateVehicleCosts(input).fiscalHorsepower, null);
  assert.equal(calculateVehicleCosts(input).knownTotal, null);
  assert.equal(calculateVehicleCosts({ ...input, fiscalHorsepowerOverride: 8 }).fiscalHorsepower, 8);
});

test('clean vehicles in Hauts-de-France receive a particular tariff; unknown fuel stays unknown', () => {
  const input = { calculationDate: '2026-12-07', firstRegistrationDate: '2010-01-01', powerKw: 100, region: 'Hauts-de-France' };
  const result = calculateVehicleCosts({ ...input, energy: 'electric' });
  assert.equal(result.regionalTax, 151);
  assert.equal(result.electricReduction, true);
  assert.equal(result.ageReduction, false);
  assert.equal(calculateVehicleCosts({ ...input, energy: 'unknown' }).regionalTax, null);
});

test('audit regression: young car is not sent for unnecessary inspection', () => {
  assert.equal(inspectionRequired('personenauto', '2025-01-15', '2026-12-07'), false);
  assert.equal(inspectionRequired('personenauto', '2022-12-06', '2026-12-07'), true);
  assert.equal(inspectionRequired('aanhanger_caravan', '', '2026-12-07'), false);
  assert.equal(inspectionRequired('personenauto', '', '2026-12-07'), null);
  const result = evaluateRoute(allAnswers, { firstRegistrationDate: '2025-01-15', applicationDate: '2026-12-07' });
  assert.equal(result.route, 'A');
  assert.ok(!result.currentStepIds.includes('ct'));
});

test('inspection must be strictly younger than six calendar months and not in the future', () => {
  assert.equal(inspectionIsRecent('2026-06-08', '2026-12-07'), true);
  assert.equal(inspectionIsRecent('2026-06-07', '2026-12-07'), false);
  assert.equal(inspectionIsRecent('2026-12-08', '2026-12-07'), false);
  assert.equal(inspectionIsRecent('2026-02-30', '2026-12-07'), false);
  const date = parseIsoDate('2026-08-31');
  assert.equal(addCalendarMonths(date!, 6).toISOString().slice(0, 10), '2027-02-28');
});

test('VAT used requires more than both thresholds, including the 6000 km boundary', () => {
  assert.equal(purchaseVatStatus('2026-06-07', '2026-12-07', 6001), 'check');
  assert.equal(purchaseVatStatus('2026-06-06', '2026-12-07', 6000), 'check');
  assert.equal(purchaseVatStatus('2026-06-06', '2026-12-07', 6001), 'used');
  assert.equal(purchaseVatStatus('', '2026-12-07', 6001), 'unknown');
});

test('checklist adapts to young car, trailer and current combined quitus departments', () => {
  assert.ok(!getPlanItems(car).some(item => item.id === 'inspection'));
  const trailerItems = getPlanItems({ ...car, vehicleType: 'aanhanger_caravan' });
  assert.ok(!trailerItems.some(item => item.id === 'quitus' || item.id === 'inspection'));
  for (const department of ['06','44','57','59','62','67','69','75']) {
    const quitus = getPlanItems({ ...car, department }).find(item => item.id === 'quitus');
    assert.match(quitus!.description, /geen los e-mailtraject/);
  }
  assert.match(getPlanItems(car).find(item => item.id === 'quitus')!.description, /belastingkantoor/);
  const belgianItems = getPlanItems({ ...car, origin: 'BE' });
  assert.ok(belgianItems.some(item => item.id === 'foreignExport'));
  assert.ok(!belgianItems.some(item => item.id === 'export'));
});

test('a checked inspection is not ready without a recent report date', () => {
  const older = { ...car, firstRegistrationDate: '2010-01-01' };
  const item = getPlanItems(older).find(row => row.id === 'inspection')!;
  assert.equal(documentIsReady(item, { inspection: 'have' }, older, ''), false);
  assert.equal(documentIsReady(item, { inspection: 'have' }, older, '2026-06-07'), false);
  assert.equal(documentIsReady(item, { inspection: 'have' }, older, '2026-06-08'), true);
});

test('unknown budget items do not become zero; explicit zero allows a complete total', () => {
  const budget = emptyBudget();
  assert.equal(buildBudget(car, budget).total, null);
  budget.malus = 'zero';
  Object.keys(budget.practical).forEach(key => { budget.practical[key as keyof typeof budget.practical] = '0'; });
  assert.equal(buildBudget(car, budget).total, 433.76);
  budget.practical.plates = '25';
  assert.equal(buildBudget(car, budget).total, 458.76);
});

test('a full official registration total replaces base fees and malus without double counting', () => {
  const budget = emptyBudget();
  budget.useOfficialTotal = true; budget.officialTotal = '1000';
  budget.malus = 'amount'; budget.malusCo2 = '900'; budget.malusWeight = '100';
  Object.keys(budget.practical).forEach(key => { budget.practical[key as keyof typeof budget.practical] = '0'; });
  budget.practical.plates = '25';
  assert.equal(buildBudget(car, budget).total, 1025);
});

test('non-standard vehicles are directed away from the standard EU path', () => {
  assert.ok(scopeReason({ ...car, origin: 'outside' }));
  assert.ok(scopeReason({ ...car, maximumMass: '3501' }));
  assert.ok(scopeReason({ ...car, specialVehicle: true }));
  assert.ok(scopeReason({ ...car, region: 'Guadeloupe' }));
  assert.ok(scopeReason({ ...car, vehicleType: 'aanhanger_caravan', maximumMass: '500' }));
  assert.equal(scopeReason(car), null);
});

test('RDW maps technical data without inventing unknown values or swapping CO2 norms', () => {
  assert.equal(normalizePlate('ab-12 cd'), 'AB12CD');
  const result = mapRdwVehicle({ kenteken: 'AB12CD', merk: 'MERK', datum_eerste_toelating: '20250115' }, [{ brandstof_omschrijving: 'Benzine', nettomaximumvermogen: '100', emissie_co2_gecombineerd_wltp: '145', co2_uitstoot_gecombineerd: '120' }]);
  assert.equal(result.powerKw, '100'); assert.equal(result.firstRegistrationDate, '2025-01-15');
  assert.equal(result.co2Wltp, '145'); assert.equal(result.co2Nedc, '120');
  const electric = mapRdwVehicle({}, [{ brandstof_omschrijving: 'Elektriciteit', nominaal_continu_maximumvermogen: '20' }]);
  assert.equal(electric.energy, 'electric'); assert.equal(electric.powerKw, '');
  const partial = mapRdwVehicle({ kenteken: 'AB12CD' }, [], true);
  assert.equal(partial.partial, true); assert.equal(partial.powerKw, ''); assert.equal(partial.energy, 'unknown');
});

test('unknown European approval leaves the power estimate open; a non-EU approval needs assessment', () => {
  assert.equal(buildBudget({ ...car, euTypeApproval: 'unknown' }, emptyBudget()).estimate.fiscalHorsepower, null);
  assert.ok(scopeReason({ ...car, euTypeApproval: 'no' }));
});
