import type { ImportDetails } from './importJourney';
import { optionalNumber } from './importJourney';
import { calculateVehicleCosts } from './vehicleCosts';

export const practicalCostLabels = {
  conformity: 'Conformiteitsbewijs / COC',
  inspection: 'Technische keuring',
  export: 'Export en vervoer',
  plates: 'Kentekenplaten',
  professional: 'Hulp bij de aanvraag',
  other: 'Overige kosten'
} as const;
export type PracticalKey = keyof typeof practicalCostLabels;
export type BudgetInput = {
  useOfficialTotal: boolean;
  officialTotal: string;
  malus: '' | 'zero' | 'amount';
  malusCo2: string;
  malusWeight: string;
  practical: Record<PracticalKey, string>;
};
export function emptyBudget(): BudgetInput {
  return { useOfficialTotal: false, officialTotal: '', malus: '', malusCo2: '', malusWeight: '', practical: { conformity: '', inspection: '', export: '', plates: '', professional: '', other: '' } };
}
export function buildBudget(details: ImportDetails, input: BudgetInput) {
  const estimate = calculateVehicleCosts({
    calculationDate: details.applicationDate,
    firstRegistrationDate: details.firstRegistrationDate,
    powerKw: optionalNumber(details.powerKw),
    fiscalHorsepowerOverride: optionalNumber(details.fiscalCv),
    vehicleType: details.vehicleType ?? 'personenauto',
    energy: details.energy, region: details.region,
    mileageKm: optionalNumber(details.mileage),
    situation: details.situation || 'move', deliveryDate: details.deliveryDate,
    hasEuTypeApproval: details.euTypeApproval === 'yes' ? true : details.euTypeApproval === 'no' ? false : null,
    // The personalised checklist below handles inspection advice separately.
    hasValidControleTechnique: true
  });
  const trailer = details.vehicleType === 'aanhanger_caravan';
  const co2 = trailer || input.malus === 'zero' ? 0 : input.malus === 'amount' ? optionalNumber(input.malusCo2) : null;
  const weight = trailer || input.malus === 'zero' ? 0 : input.malus === 'amount' ? optionalNumber(input.malusWeight) : null;
  const registration = input.useOfficialTotal ? optionalNumber(input.officialTotal) : estimate.knownTotal !== null && co2 !== null && weight !== null ? estimate.knownTotal + co2 + weight : null;
  const practical = (Object.keys(practicalCostLabels) as PracticalKey[]).map(key => ({ key, label: practicalCostLabels[key], value: optionalNumber(input.practical[key]) }));
  const missing = practical.filter(row => row.value === null).length + (registration === null ? 1 : 0);
  const total = missing === 0 && registration !== null ? Number((registration + practical.reduce((sum, row) => sum + (row.value ?? 0), 0)).toFixed(2)) : null;
  return { estimate, registration, co2, weight, practical, missing, total, trailer };
}
export const formatMoney = (value: number | null): string => value === null ? 'Nog in te vullen' : new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(value);
