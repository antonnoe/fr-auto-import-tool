export type Energy = 'thermal' | 'electric' | 'hydrogen' | 'unknown';
export type VehicleLookup = {
  plate: string;
  make: string;
  model: string;
  firstRegistrationDate: string;
  powerKw: string;
  co2Wltp: string;
  co2Nedc: string;
  maximumMass: string;
  energy: Energy;
  vehicleKind: string;
  bodywork: string;
  euTypeApproval: 'yes' | 'unknown';
  partial: boolean;
};
export type Commune = { code: string; name: string; department: string; region: string };

export function normalizePlate(plate: string): string {
  return plate.toUpperCase().replace(/[\s-]/g, '');
}

export const regionNames: Record<string, string> = {
  '01': 'Guadeloupe', '02': 'Martinique', '03': 'Guyane', '04': 'La Réunion',
  '06': 'Mayotte', '11': 'Île-de-France', '24': 'Centre-Val de Loire',
  '27': 'Bourgogne-Franche-Comté', '28': 'Normandie', '32': 'Hauts-de-France',
  '44': 'Grand Est', '52': 'Pays de la Loire', '53': 'Bretagne',
  '75': 'Nouvelle-Aquitaine', '76': 'Occitanie', '84': 'Auvergne-Rhône-Alpes',
  '93': 'Provence-Alpes-Côte d’Azur', '94': 'Corse'
};

type DataRow = Record<string, unknown>;
function value(row: DataRow, key: string): string {
  return typeof row[key] === 'string' || typeof row[key] === 'number' ? String(row[key]) : '';
}
function nonnegative(value: string): string {
  const number = Number(value.replace(',', '.'));
  return value !== '' && Number.isFinite(number) && number >= 0 ? String(number) : '';
}

export function mapRdwVehicle(base: DataRow, fuels: DataRow[], partial = false): VehicleLookup {
  const fuelNames = fuels.map(row => value(row, 'brandstof_omschrijving').toLowerCase());
  const electricOnly = fuelNames.length > 0 && fuelNames.every(name => name === 'elektriciteit');
  const hydrogen = fuelNames.some(name => name.includes('waterstof'));
  const combustion = fuels.find(row => !['elektriciteit', 'waterstof'].includes(value(row, 'brandstof_omschrijving').toLowerCase()));
  const fuel = combustion ?? fuels[0] ?? {};
  const date = value(base, 'datum_eerste_toelating');
  return {
    plate: value(base, 'kenteken'), make: value(base, 'merk'), model: value(base, 'handelsbenaming'),
    firstRegistrationDate: /^\d{8}$/.test(date) ? `${date.slice(0,4)}-${date.slice(4,6)}-${date.slice(6,8)}` : '',
    // RDW combustion maximum power is not the continuous rated output of an EV.
    // For electric/hydrogen vehicles, ask the user to verify their COC instead.
    powerKw: electricOnly || hydrogen ? '' : nonnegative(value(fuel, 'nettomaximumvermogen')),
    co2Wltp: nonnegative(value(fuel, 'emissie_co2_gecombineerd_wltp')),
    co2Nedc: nonnegative(value(fuel, 'co2_uitstoot_gecombineerd')),
    maximumMass: nonnegative(value(base, 'toegestane_maximum_massa_voertuig')),
    energy: hydrogen ? 'hydrogen' : electricOnly ? 'electric' : combustion ? 'thermal' : 'unknown',
    vehicleKind: value(base, 'voertuigsoort'), bodywork: value(base, 'inrichting'),
    euTypeApproval: /^e\d/i.test(value(base, 'typegoedkeuringsnummer')) ? 'yes' : 'unknown', partial
  };
}

// Een melding die bewust voor de gebruiker is geschreven; technische fouten (zoals "Failed to fetch") tonen we nooit.
export class UserMessage extends Error {}
