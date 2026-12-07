import { NextRequest, NextResponse } from 'next/server';
import { inspectionCategories, inspectionEnergies, normalizeCentres } from '@/lib/centres';

export const dynamic = 'force-dynamic';
export async function GET(request: NextRequest) {
  const postcode = request.nextUrl.searchParams.get('postcode') ?? '';
  const category = request.nextUrl.searchParams.get('category') ?? '';
  const energy = request.nextUrl.searchParams.get('energy') ?? '';
  const broad = request.nextUrl.searchParams.get('broad') === 'true';
  if (!/^\d{5}$/.test(postcode) || !inspectionCategories.some(value => value === category) || !inspectionEnergies.some(value => value === energy)) {
    return NextResponse.json({ error: 'Kies een Franse postcode, voertuigtype en brandstof voor een passende prijsvergelijking.' }, { status: 400 });
  }
  const area = broad ? `${postcode.slice(0, 2)}*` : postcode;
  const query = `cct_code_postal:${area} AND cat_vehicule_libelle:"${category}" AND cat_energie_libelle:"${energy}"`;
  const params = new URLSearchParams({ dataset: 'prix-controle-technique', rows: '100', q: query });
  try {
    const response = await fetch(`https://data.economie.gouv.fr/api/records/1.0/search/?${params}`, { signal: AbortSignal.timeout(10000), next: { revalidate: 3600 } });
    if (!response.ok) throw new Error('Public price data unavailable');
    const data = await response.json();
    if (!Array.isArray(data.records)) throw new Error('Invalid public price response');
    const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    const centres = normalizeCentres(data.records, today).filter(centre => centre.category === category && centre.energy === energy && (broad ? centre.postcode.startsWith(postcode.slice(0, 2)) : centre.postcode === postcode));
    return NextResponse.json({ centres, publishedRows: Number.isFinite(data.nhits) ? data.nhits : data.records.length, retrievedAt: new Date().toISOString(), area });
  } catch {
    return NextResponse.json({ error: 'De overheidsbron met keuringscentra is nu niet bereikbaar. Gebruik de officiële zoeker of probeer het later opnieuw.' }, { status: 503 });
  }
}
