import { NextRequest, NextResponse } from 'next/server';
import { mapRdwVehicle, normalizePlate } from '@/lib/lookup';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const plate = normalizePlate(request.nextUrl.searchParams.get('kenteken') ?? '');
  if (!/^[A-Z0-9]{4,10}$/.test(plate)) {
    return NextResponse.json({ error: 'Controleer het Nederlandse kenteken.' }, { status: 400 });
  }
  const options = { signal: AbortSignal.timeout(8000), next: { revalidate: 86400 } };
  try {
    const [baseResponse, fuelResponse] = await Promise.allSettled([
      fetch(`https://opendata.rdw.nl/resource/m9d7-ebf2.json?kenteken=${plate}&$limit=1`, options),
      fetch(`https://opendata.rdw.nl/resource/8ys7-d773.json?kenteken=${plate}&$limit=5`, options)
    ]);
    if (baseResponse.status !== 'fulfilled' || !baseResponse.value.ok) throw new Error('RDW unavailable');
    const rows = await baseResponse.value.json();
    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: 'Geen voertuig gevonden. Controleer het kenteken of vul de gegevens zelf in.' }, { status: 404 });
    }
    let fuels: Record<string, unknown>[] = [];
    let partial = true;
    if (fuelResponse.status === 'fulfilled' && fuelResponse.value.ok) {
      try {
        const data = await fuelResponse.value.json();
        if (Array.isArray(data)) { fuels = data; partial = false; }
      } catch { /* Missing technical data must stay unknown. */ }
    }
    return NextResponse.json(mapRdwVehicle(rows[0], fuels, partial));
  } catch {
    return NextResponse.json({ error: 'De RDW is nu niet bereikbaar. Je kunt de gegevens zelf invullen.' }, { status: 503 });
  }
}
