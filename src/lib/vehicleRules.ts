import type { VehicleType } from './types';

export function parseIsoDate(value?: string | null): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
    ? date
    : null;
}

export function addCalendarMonths(date: Date, months: number): Date {
  const result = new Date(date);
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
  result.setUTCDate(Math.min(day, lastDay));
  return result;
}

export function inspectionRequired(
  vehicleType: VehicleType,
  firstRegistrationDate: string,
  applicationDate: string
): boolean | null {
  if (vehicleType === 'aanhanger_caravan') return false;
  const first = parseIsoDate(firstRegistrationDate);
  const application = parseIsoDate(applicationDate);
  if (!first || !application || first > application) return null;
  // Service-Public F34300: plus de quatre ans à la date de la demande.
  return addCalendarMonths(first, 48) < application;
}

export function inspectionIsRecent(inspectionDate: string, applicationDate: string): boolean {
  const inspection = parseIsoDate(inspectionDate);
  const application = parseIsoDate(applicationDate);
  return Boolean(inspection && application && inspection <= application && addCalendarMonths(inspection, 6) > application);
}

export function hasTenYearReduction(firstRegistrationDate: string, applicationDate: string): boolean {
  const first = parseIsoDate(firstRegistrationDate);
  const application = parseIsoDate(applicationDate);
  return Boolean(first && application && addCalendarMonths(first, 120) <= application);
}

export function purchaseVatStatus(
  firstRegistrationDate: string,
  deliveryDate: string,
  mileage: number | null
): 'check' | 'used' | 'unknown' {
  const first = parseIsoDate(firstRegistrationDate);
  const delivery = parseIsoDate(deliveryDate);
  const validMileage = mileage !== null && Number.isFinite(mileage) && mileage >= 0;
  if (validMileage && mileage <= 6000) return 'check';
  if (!first || !delivery || first > delivery) return 'unknown';
  // Used requires BOTH more than six months AND more than 6,000 km (F2991).
  if (addCalendarMonths(first, 6) >= delivery) return 'check';
  return validMileage ? 'used' : 'unknown';
}

export const jointQuitusDepartments = new Set(['06', '44', '57', '59', '62', '67', '69', '75']);
