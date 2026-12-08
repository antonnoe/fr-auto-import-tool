import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateFiscalHorsepower,
  calculateVehicleCosts
} from '../src/lib/vehicleCosts';

test('berekent fiscale pk voor eerste Franse inschrijving met de actuele kW-formule', () => {
  assert.equal(
    calculateFiscalHorsepower({
      powerKw: 110,
      co2GramsPerKm: 130
    }),
    8
  );
});

test('CO₂ is niet nodig voor fiscale pk; ontbrekend vermogen blijft onbekend', () => {
  assert.equal(
    calculateFiscalHorsepower({
      powerKw: 110,
      co2GramsPerKm: null
    }),
    8
  );
  assert.equal(
    calculateFiscalHorsepower({
      powerKw: null,
      co2GramsPerKm: 130
    }),
    null
  );
});

test('toont een btw-waarschuwing voor een voertuig dat nog als nieuw kan gelden', () => {
  const estimate = calculateVehicleCosts({
    calculationDate: '2026-05-20',
    firstRegistrationDate: '2026-02-01',
    mileageKm: 7000,
    hasValidControleTechnique: true
  });

  assert.match(estimate.warnings.join(' '), /btw-aandachtspunt/i);
});

test('toont een CT-waarschuwing voor oudere voertuigen zonder geldige keuring', () => {
  const estimate = calculateVehicleCosts({
    calculationDate: '2026-05-20',
    firstRegistrationDate: '2020-01-10',
    hasValidControleTechnique: false
  });

  assert.match(estimate.warnings.join(' '), /keuringsrapport/i);
});

test('berekent geen regionale belasting voor een onbekende regio', () => {
  const estimate = calculateVehicleCosts({
    calculationDate: '2026-05-20',
    firstRegistrationDate: '2022-05-20',
    powerKw: 110,
    co2GramsPerKm: 130,
    region: 'Atlantis',
    hasValidControleTechnique: true
  });

  assert.equal(estimate.regionalCvRate, null);
  assert.equal(estimate.regionalTax, null);
});

test('berekent de regionale belasting met het 2026-tarief van Hauts-de-France', () => {
  const estimate = calculateVehicleCosts({
    calculationDate: '2026-05-20',
    firstRegistrationDate: '2022-05-20',
    powerKw: 110,
    co2GramsPerKm: 130,
    region: 'Hauts-de-France',
    hasValidControleTechnique: true
  });

  assert.equal(estimate.fiscalHorsepower, 8);
  assert.equal(estimate.regionalCvRate, 43);
  assert.equal(estimate.regionalTax, 344);
});
