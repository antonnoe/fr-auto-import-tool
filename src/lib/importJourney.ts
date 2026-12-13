import type { VehicleType } from './types';
import type { Energy } from './lookup';
import { inspectionIsRecent, inspectionRequired, jointQuitusDepartments } from './vehicleRules';
import { officialLinks, sources } from '../content/sources';

export type Origin = '' | 'NL' | 'BE' | 'EU' | 'outside';
export type ImportDetails = {
  situation: '' | 'move' | 'purchase';
  vehicleType: VehicleType | null;
  origin: Origin;
  plate: string;
  make: string;
  model: string;
  firstRegistrationDate: string;
  firstDateUnknown: boolean;
  powerKw: string;
  fiscalCv: string;
  energy: Energy;
  maximumMass: string;
  specialVehicle: boolean;
  euTypeApproval: '' | 'yes' | 'no' | 'unknown';
  mileage: string;
  deliveryDate: string;
  applicationDate: string;
  postcode: string;
  commune: string;
  department: string;
  region: string;
};
export type DocumentState = 'have' | 'todo' | 'unknown';
export type Checklist = Record<string, DocumentState>;
export type PlanItem = { id: string; title: string; description: string; action: string; url: string; source: string };

export function optionalNumber(value: string): number | null {
  if (value.trim() === '') return null;
  const parsed = Number(value.replace(',', '.'));
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

export function scopeReason(details: ImportDetails): string | null {
  if (details.origin === 'outside') return 'Voor een voertuig van buiten de EU zijn aanvullende invoer- en toelatingsregels nodig.';
  if (details.specialVehicle) return 'Een verbouwd voertuig of een aanvraag met collection-status vraagt om een afzonderlijke beoordeling.';
  if (details.euTypeApproval === 'no') return 'Zonder Europese typegoedkeuring kan een individuele toelating (RTI) nodig zijn. Laat eerst het conformiteitstraject beoordelen.';
  if (['Guadeloupe', 'Guyane', 'Martinique', 'La Réunion', 'Mayotte'].includes(details.region)) return 'Voor een DROM gelden andere invoer- en fiscale regels. Laat je dossier voor dat gebied apart beoordelen; de standaard EU-route is hiervoor niet volledig.';
  const mass = optionalNumber(details.maximumMass);
  if (mass !== null && mass > 3500) return 'Deze keuzehulp behandelt voertuigen tot en met 3,5 ton.';
  if (details.vehicleType === 'aanhanger_caravan' && mass !== null && mass <= 500) return 'Een standaard aanhanger of caravan met een toegestaan totaalgewicht van maximaal 500 kg heeft geen eigen Franse carte grise nodig. Voor zelfbouw kunnen aanvullende toelatingseisen gelden.';
  return null;
}

export function getPlanItems(details: ImportDetails): PlanItem[] {
  const trailer = details.vehicleType === 'aanhanger_caravan';
  const joint = jointQuitusDepartments.has(details.department);
  const items: PlanItem[] = [
    { id: 'identity', title: 'Identiteit en voertuigpapieren', description: 'Leg je identiteitsbewijs en het oorspronkelijke kentekenbewijs klaar. Bij aankoop hoort ook de factuur of koopovereenkomst bij je dossier.', action: 'Bekijk de documentenlijst', url: sources.registration.url, source: 'registration' },
    { id: 'address', title: 'Frans adresbewijs', description: 'Gebruik een adresbewijs van minder dan zes maanden oud. Woon je bij iemand in, controleer dan welke aanvullende bewijsstukken nodig zijn.', action: 'Controleer je adresbewijs', url: sources.registration.url, source: 'registration' }
  ];
  if (!trailer) items.push({
    id: 'quitus', title: joint ? 'Quitus en kenteken samen aanvragen' : 'Quitus fiscal',
    description: joint
      ? `In departement ${details.department} loopt de quitus samen met de inschrijving via France Titres. Je hoeft daarvoor geen los e-mailtraject te starten.`
      : details.department
        ? 'Vraag de fiscale verklaring aan via het bevoegde belastingkantoor. Gebruik de actuele instructies en het formulier van de belastingdienst.'
        : 'De aanvraagroute hangt af van je departement. Controleer die eerst op de website van de belastingdienst.',
    action: joint ? 'Bekijk de gezamenlijke aanvraag' : 'Zoek de juiste quitus-route', url: sources.quitus.url, source: 'quitus'
  });
  const inspection = details.vehicleType ? inspectionRequired(details.vehicleType, details.firstRegistrationDate, details.applicationDate) : null;
  if (inspection !== false) items.push({
    id: 'inspection', title: inspection === null ? 'Controleer of een keuring nodig is' : 'Recent keuringsrapport',
    description: inspection === null
      ? 'Vul de datum van eerste toelating aan. Bij een gewone personenauto of lichte camper ouder dan vier jaar is een keuring nodig.'
      : 'Een geldige keuring uit Nederland, België of een ander EU-land kan voldoen. Het rapport moet bij de aanvraag minder dan zes maanden oud zijn. Gebruik de keuringsdatum, niet de vervaldatum van je APK.',
    action: 'Bekijk de keuringsvoorwaarden', url: sources.registration.url, source: 'registration'
  });
  items.push({ id: 'conformity', title: 'Technische conformiteit', description: 'Controleer welk conformiteitsbewijs voor je voertuig wordt geaccepteerd: een Europees COC of een passend alternatief, bijvoorbeeld een identificatieverklaring. Bestel geen document voordat je weet welk bewijs nodig is.', action: 'Controleer het passende bewijs', url: sources.registration.url, source: 'registration' });
  items.push({ id: 'insurance', title: 'Verzekering en rijbewijs', description: 'Controleer je verzekeringsdekking en je passende rijbewijs. Vraag vóór de uitschrijving schriftelijk hoe het voertuig tijdens de overgang geregistreerd en verzekerd blijft.', action: 'Bekijk de inschrijvingsvoorwaarden', url: sources.registration.url, source: 'registration' });
  if (details.origin === 'NL') items.push({ id: 'export', title: 'Nederlandse export afstemmen', description: 'Stem de uitschrijving en het gebruik van het voertuig af met de RDW en je verzekeraars. Controleer de geldigheid van registratie, platen en dekking voor iedere rit.', action: 'Bekijk de RDW-exportprocedure', url: sources.export.url, source: 'export' });
  else items.push({ id: 'foreignExport', title: 'Buitenlandse registratie en platen afhandelen', description: 'De formaliteiten voor uitschrijving en kentekenplaten verschillen per herkomstland. Vraag vooraf bij de bevoegde instantie of het consulaat hoe je deze afstemt op de Franse inschrijving en je verzekering.', action: 'Bekijk de instructies voor buitenlandse formaliteiten', url: sources.movingDeadline.url, source: 'movingDeadline' });
  return items;
}

export function documentIsReady(item: PlanItem, state: Checklist, details: ImportDetails, inspectionDate: string): boolean {
  if (item.id === 'quitus' && jointQuitusDepartments.has(details.department)) return true;
  if (state[item.id] !== 'have') return false;
  if (item.id === 'inspection') {
    return Boolean(details.vehicleType && inspectionRequired(details.vehicleType, details.firstRegistrationDate, details.applicationDate) === true && inspectionIsRecent(inspectionDate, details.applicationDate));
  }
  return true;
}

export function submissionLink(professional: boolean): string {
  return professional ? officialLinks.professional : officialLinks.ants;
}
