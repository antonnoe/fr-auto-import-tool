import fixedFees2026 from '../data/registrationFees2026.json';
import regionalCvRates2026 from '../data/regionalCvRates2026.json';
import type { VehicleType } from './types';
import type { Energy } from './lookup';
import { hasTenYearReduction, inspectionRequired, parseIsoDate, purchaseVatStatus } from './vehicleRules';

type RatePeriod = {
  from: string;
  rate: number;
};

type RegionRateEntry = {
  region: string;
  periods: RatePeriod[];
};

type SourceMetadata = {
  sourceName: string;
  sourceUrl: string;
  lastChecked: string;
  year: number;
};

type RegionalRateSource = SourceMetadata & {
  rates: RegionRateEntry[];
};

type FixedFeeSource = SourceMetadata & {
  fees: {
    managementFee: number;
    deliveryFee: number;
  };
};

export type VehicleCostInput = {
  calculationDate: string;
  firstRegistrationDate?: string | null;
  powerKw?: number | null;
  co2GramsPerKm?: number | null;
  mileageKm?: number | null;
  region?: string | null;
  hasValidControleTechnique?: boolean | null;
  vehicleType?: VehicleType;
  energy?: Energy;
  fiscalHorsepowerOverride?: number | null;
  situation?: 'move' | 'purchase';
  deliveryDate?: string | null;
  hasEuTypeApproval?: boolean | null;
};

export type VehicleCostEstimate = {
  fiscalHorsepower: number | null;
  selectedRegionLabel: string | null;
  regionalCvRate: number | null;
  regionalTax: number | null;
  fixedManagementFee: number | null;
  deliveryFee: number | null;
  knownTotal: number | null;
  ageReduction: boolean;
  electricReduction: boolean;
  warnings: string[];
  sources: {
    regionalRates: SourceMetadata;
    fixedFees: SourceMetadata;
  };
};

const regionalRatesSource = regionalCvRates2026 as RegionalRateSource;
const fixedFeesSource = fixedFees2026 as FixedFeeSource;

function normalizeRegionName(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/gi, '')
    .toLowerCase();
}

function toDate(value: string | null | undefined) {
  return parseIsoDate(value);
}

function getRegionEntry(region: string | null | undefined) {
  if (!region) {
    return null;
  }

  const normalizedInput = normalizeRegionName(region);

  return (
    regionalRatesSource.rates.find(
      (entry) => normalizeRegionName(entry.region) === normalizedInput
    ) ?? null
  );
}

function getRateForDate(periods: RatePeriod[], calculationDate: Date) {
  const applicable = periods
    .filter((period) => {
      const start = toDate(period.from);
      return start ? start.getTime() <= calculationDate.getTime() : false;
    })
    .sort((a, b) => a.from.localeCompare(b.from));

  return applicable.length > 0 ? applicable[applicable.length - 1].rate : null;
}

export function getSupportedRegions() {
  return regionalRatesSource.rates.map((entry) => entry.region);
}

export function calculateFiscalHorsepower({
  powerKw
}: Pick<VehicleCostInput, 'powerKw' | 'co2GramsPerKm'>) {
  if (powerKw === null || powerKw === undefined || !Number.isFinite(powerKw) || powerKw <= 0) {
    return null;
  }
  // First French registration from 2021: CIBS L421-14 and L421-16.
  // CO2 is not part of this formula. Round to the nearest whole CV.
  const power = powerKw / 100;
  const raw = 1.8 * power * power + 3.87 * power + 1.34;
  return Number.isFinite(raw) ? Math.round(raw) : null;
}

export function calculateVehicleCosts(input: VehicleCostInput): VehicleCostEstimate {
  const calculationDate = toDate(input.calculationDate);
  const firstRegistrationDate = toDate(input.firstRegistrationDate);
  const validYear = calculationDate?.getUTCFullYear() === regionalRatesSource.year;
  const type = input.vehicleType ?? 'personenauto';
  const trailer = type === 'aanhanger_caravan';
  const validFirstDate = Boolean(firstRegistrationDate && calculationDate && firstRegistrationDate <= calculationDate);
  const override = input.fiscalHorsepowerOverride;
  const fiscalHorsepower = trailer ? null : override !== null && override !== undefined
    ? Number.isInteger(override) && override > 0 ? override : null
    : type === 'personenauto' && input.hasEuTypeApproval !== false && input.hasEuTypeApproval !== null
      ? calculateFiscalHorsepower(input) : null;
  const regionEntry = getRegionEntry(input.region);
  const trimmedRegion = input.region?.trim() ?? '';
  const regionalCvRate = regionEntry && calculationDate && validYear
    ? getRateForDate(regionEntry.periods, calculationDate)
    : null;
  // Clean-vehicle regional relief is a particular tariff: no stacking with
  // the age reduction (L421-45). Before April, use the official simulator.
  const cleanEnergy = input.energy === 'electric' || input.energy === 'hydrogen';
  const specialCleanRegion = cleanEnergy && regionEntry?.region === 'Hauts-de-France';
  const electricReduction = Boolean(specialCleanRegion && input.calculationDate >= '2026-04-01');
  const ageReduction = !specialCleanRegion && validFirstDate && hasTenYearReduction(input.firstRegistrationDate ?? '', input.calculationDate);
  const requiresOfficialEnergyCheck = (specialCleanRegion && !electricReduction) ||
    (input.energy === 'unknown' && regionEntry?.region === 'Hauts-de-France');
  const regionalTax = trailer && validYear ? 0 :
    validYear && validFirstDate && !requiresOfficialEnergyCheck && fiscalHorsepower !== null && regionalCvRate !== null
      ? Math.round(fiscalHorsepower * regionalCvRate * (ageReduction || electricReduction ? 0.5 : 1))
      : null;

  const warnings: string[] = [];

  if (!trailer && input.situation !== 'move' && purchaseVatStatus(input.firstRegistrationDate ?? '', input.deliveryDate ?? input.calculationDate, input.mileageKm ?? null) === 'check') {
    warnings.push(
      'Btw-aandachtspunt bij aankoop: alleen meer dan zes maanden én meer dan 6.000 km geldt als gebruikt. Laat de fiscale behandeling bevestigen; eventuele btw is niet in deze registratiekosten opgenomen.'
    );
  }
  if (!trailer && input.situation === 'purchase' && purchaseVatStatus(input.firstRegistrationDate ?? '', input.deliveryDate ?? '', input.mileageKm ?? null) === 'unknown') {
    warnings.push('Btw-beoordeling nog open: vul de eerste toelating, leveringsdatum en kilometerstand bij levering aan. Eventuele btw is niet in de begroting opgenomen.');
  }

  if (
    inspectionRequired(type, input.firstRegistrationDate ?? '', input.calculationDate) === true &&
    input.hasValidControleTechnique !== true
  ) {
    warnings.push(
      'Controleer uw keuringsrapport: bij een personenauto of lichte camper ouder dan vier jaar is een keuring nodig. Een geldige EU-keuring van minder dan zes maanden oud kan voldoen.'
    );
  }

  if (!validYear) warnings.push('De vastgelegde tarieven gelden voor 2026. Voor deze aanvraagdatum is de raming niet beschikbaar; gebruik de officiële simulator.');
  const fixedManagementFee = validYear ? fixedFeesSource.fees.managementFee : null;
  const deliveryFee = validYear ? fixedFeesSource.fees.deliveryFee : null;
  const knownTotal = regionalTax !== null && fixedManagementFee !== null && deliveryFee !== null ? Number(
    (
      fixedManagementFee +
      deliveryFee +
      regionalTax
    ).toFixed(2)
  ) : null;

  return {
    fiscalHorsepower,
    selectedRegionLabel: regionEntry?.region ?? (trimmedRegion === '' ? null : trimmedRegion),
    regionalCvRate,
    regionalTax,
    fixedManagementFee,
    deliveryFee,
    knownTotal,
    ageReduction,
    electricReduction,
    warnings,
    sources: {
      regionalRates: {
        sourceName: regionalRatesSource.sourceName,
        sourceUrl: regionalRatesSource.sourceUrl,
        lastChecked: regionalRatesSource.lastChecked,
        year: regionalRatesSource.year
      },
      fixedFees: {
        sourceName: fixedFeesSource.sourceName,
        sourceUrl: fixedFeesSource.sourceUrl,
        lastChecked: fixedFeesSource.lastChecked,
        year: fixedFeesSource.year
      }
    }
  };
}
