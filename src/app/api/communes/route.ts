import { NextRequest, NextResponse } from 'next/server';
import { regionNames } from '@/lib/lookup';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const postcode = request.nextUrl.searchParams.get('postcode') ?? '';
  if (!/^\d{5}$/.test(postcode)) return NextResponse.json({ error: 'Vul een Franse postcode met vijf cijfers in.' }, { status: 400 });
  try {
    const response = await fetch(`https://geo.api.gouv.fr/communes?codePostal=${postcode}&fields=nom,code,codeRegion,codeDepartement&format=json`, {
      signal: AbortSignal.timeout(8000), next: { revalidate: 86400 }
    });
    if (!response.ok) throw new Error('Geography unavailable');
    const rows = await response.json();
    if (!Array.isArray(rows)) throw new Error('Invalid response');
    const communes = rows.filter(row => typeof row.code === 'string' && typeof row.nom === 'string').map(row => ({
      code: row.code, name: row.nom, department: row.codeDepartement ?? '', region: regionNames[row.codeRegion] ?? ''
    })).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    return NextResponse.json(communes);
  } catch {
    return NextResponse.json({ error: 'De gemeentelijst is nu niet bereikbaar. Kies uw regio handmatig.' }, { status: 503 });
  }
}
