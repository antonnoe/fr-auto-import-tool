import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeCentres } from '../src/lib/centres';

const fields = { cct_siret: '38363801200013', cct_denomination: 'Testcentrum', cct_code_postal: '14000', cct_commune: 'Caen', cct_adresse: 'Adres', cct_tel: '02 31 44 07 48', cat_vehicule_libelle: 'Voiture particulière', cat_energie_libelle: 'Essence', prix_visite: 82, date_application_visite: '2025-01-01', cct_update_date_time: '2020-09-01' };

test('location assistant preserves published dates, tariff and identity; no fabricated freshness', () => {
  const [centre] = normalizeCentres([{ fields }], '2026-12-07');
  assert.equal(centre.id, '38363801200013'); assert.equal(centre.price, 82);
  assert.equal(centre.updated, '2020-09-01'); assert.equal(centre.effectiveDate, '2025-01-01');
  assert.equal(centre.phone, '+33231440748');
});

test('a future tariff is not offered as the current price; latest effective entry wins', () => {
  const results = normalizeCentres([{ fields }, { fields: { ...fields, prix_visite: 90, date_application_visite: '2026-01-01' } }, { fields: { ...fields, prix_visite: 100, date_application_visite: '2027-01-01' } }], '2026-12-07');
  assert.equal(results.length, 1); assert.equal(results[0].price, 90);
});

test('unknown price stays unknown, invalid centre IDs and unsafe web links are rejected', () => {
  const results = normalizeCentres([{ fields: { ...fields, prix_visite: '', cct_url: 'javascript:alert(1)' } }, { fields: { ...fields, cct_siret: 'bad' } }], '2026-12-07');
  assert.equal(results.length, 1); assert.equal(results[0].price, null); assert.equal(results[0].website, '');
});
