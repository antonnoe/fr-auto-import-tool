export const inspectionCategories = ['Voiture particulière', '4 x 4', 'Camping-car (moins de 3,5 tonnes)'] as const;
export const inspectionEnergies = ['Essence', 'Diesel', 'Gaz', 'Hybride', 'Electrique'] as const;
export type InspectionCentre = {
  id: string; name: string; address: string; postcode: string; city: string;
  phone: string; website: string; price: number | null; updated: string; effectiveDate: string;
  category: string; energy: string;
};
export type CentresResult = { centres: InspectionCentre[]; publishedRows: number; retrievedAt: string; area: string };

function safeWebsite(value: string): string {
  if (!value) return '';
  try {
    const url = new URL(value.includes('://') ? value : `https://${value}`);
    return ['https:', 'http:'].includes(url.protocol) && url.hostname.includes('.') && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}
export function normalizeCentres(records: Array<{ fields?: Record<string, unknown> }>, today: string): InspectionCentre[] {
  const grouped = new Map<string, InspectionCentre>();
  for (const record of records) {
    if (!record || typeof record !== 'object') continue;
    const f = record.fields;
    if (!f || typeof f !== 'object') continue;
    const text = (key: string) => typeof f[key] === 'string' || typeof f[key] === 'number' ? String(f[key]) : '';
    const id = text('cct_siret');
    const name = text('cct_denomination');
    if (!/^\d{14}$/.test(id) || !name) continue;
    const effectiveDate = text('date_application_visite').slice(0, 10);
    if (effectiveDate && effectiveDate > today) continue;
    const rawPrice = f.prix_visite;
    const number = rawPrice === '' || rawPrice === undefined || rawPrice === null ? NaN : Number(String(rawPrice).replace(',', '.'));
    const centre: InspectionCentre = {
      id, name, address: text('cct_adresse'), postcode: text('cct_code_postal'), city: text('cct_commune'),
      phone: text('cct_tel').replace(/[^+\d]/g, '').replace(/^0(?=\d{9}$)/, '+33'), website: safeWebsite(text('cct_url')),
      price: Number.isFinite(number) && number >= 0 ? number : null,
      updated: text('cct_update_date_time').slice(0, 10), effectiveDate,
      category: text('cat_vehicule_libelle'), energy: text('cat_energie_libelle')
    };
    const previous = grouped.get(id);
    if (!previous || centre.effectiveDate > previous.effectiveDate) grouped.set(id, centre);
  }
  return Array.from(grouped.values()).sort((a,b) => (a.price ?? Infinity) - (b.price ?? Infinity) || a.name.localeCompare(b.name, 'fr'));
}
