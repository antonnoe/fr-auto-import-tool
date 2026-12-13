'use client';

import { useEffect, useRef, useState } from 'react';
import type { ImportDetails } from '@/lib/importJourney';
import { CentresResult, InspectionCentre } from '@/lib/centres';
import { formatMoney } from '@/lib/budget';
import { UserMessage } from '@/lib/lookup';

export function InspectionFinder({ details, onSelect }: { details: ImportDetails; onSelect: (centre: InspectionCentre) => void }) {
  const [postcode, setPostcode] = useState(details.postcode);
  const [category, setCategory] = useState(details.vehicleType === 'camper_tot_35t' ? 'Camping-car (moins de 3,5 tonnes)' : 'Voiture particulière');
  const [energy, setEnergy] = useState(details.energy === 'electric' ? 'Electrique' : '');
  const [result, setResult] = useState<CentresResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  function invalidate() { request.current?.abort(); setBusy(false); setResult(null); setError(''); setSelectedId(''); }
  async function search(broad = false) {
    request.current?.abort();
    if (!/^\d{5}$/.test(postcode) || !energy) { setError('Vul de postcode in en kies de brandstof van je voertuig.'); return; }
    const controller = new AbortController(); request.current = controller;
    setBusy(true); setError(''); setResult(null);
    try {
      const params = new URLSearchParams({ postcode, category, energy, broad: String(broad) });
      const response = await fetch(`/api/centres?${params}`, { signal: controller.signal });
      const data = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok) throw new UserMessage(data.error ?? 'De keuringscentra konden niet worden opgehaald. Probeer het later opnieuw.');
      setResult(data as CentresResult);
    } catch (failure) { if (!controller.signal.aborted) setError(failure instanceof UserMessage ? failure.message : 'De keuringscentra konden niet worden opgehaald. Mogelijk heb je geen verbinding. Probeer het later opnieuw.'); }
    finally { if (!controller.signal.aborted) setBusy(false); }
  }
  return <div className="inspection-finder no-print"><h4>Locatie-assistent · een keuringscentrum vinden</h4><p>Zoek een centrum op postcode, met de gepubliceerde prijs voor je voertuig en brandstof.</p><div className="finder-filters"><label className="field"><span>Postcode</span><input type="text" inputMode="numeric" maxLength={5} value={postcode} onChange={event => { invalidate(); setPostcode(event.target.value.replace(/\D/g, '')); }} /></label><label className="field"><span>Voertuig voor het tarief</span><select value={category} onChange={event => { invalidate(); setCategory(event.target.value); }}><option value="Voiture particulière">Personenauto</option><option value="4 x 4">4x4 / SUV</option><option value="Camping-car (moins de 3,5 tonnes)">Camper tot 3,5 ton</option></select></label><label className="field"><span>Brandstof</span><select value={energy} onChange={event => { invalidate(); setEnergy(event.target.value); }}><option value="">Kies de brandstof</option><option value="Essence">Benzine</option><option value="Diesel">Diesel</option><option value="Gaz">Gas (LPG / aardgas)</option><option value="Hybride">Hybride</option><option value="Electrique">Elektrisch</option></select></label></div><div className="finder-buttons"><button type="button" disabled={busy} onClick={() => void search()}>{busy ? 'Centra ophalen…' : 'Zoek keuringscentra'}</button>{/^\d{5}$/.test(postcode) && <button type="button" className="text-button" disabled={busy} onClick={() => void search(true)}>Ruimer zoeken: postcodes {postcode.slice(0,2)}…</button>}</div>
    {error && <p className="field-feedback" role="status">{error}</p>}
    {result && <div aria-live="polite"><p className="finder-result-heading">{result.centres.length ? `${result.centres.length} centra gevonden` : 'Geen passend tarief gevonden'} voor {result.area.replace('*', '…')}. {result.publishedRows > 100 && 'Dit is een selectie; gebruik de officiële zoeker voor alle resultaten.'}</p>{!result.centres.length && <p>Dat betekent niet dat er geen centrum in de omgeving is. Zoek ruimer of gebruik de officiële kaart.</p>}<div className="centre-results">{result.centres.slice(0, 8).map(centre => <article className="centre-result" key={centre.id}><div className="centre-result-top"><strong>{centre.name}</strong><strong>{centre.price === null ? 'Prijs onbekend' : formatMoney(centre.price)}</strong></div><p>{centre.address}<br/>{centre.postcode} {centre.city}</p><small>{centre.category} · {centre.energy}<br/>Tarief geldig vanaf: {centre.effectiveDate || 'niet vermeld'} · bijgewerkt: {centre.updated || 'niet vermeld'}</small><div className="centre-links">{centre.phone && <a href={`tel:${centre.phone}`}>Bel het centrum</a>}{centre.website && <a href={centre.website} target="_blank" rel="noreferrer">Website ↗</a>}<a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${centre.name} ${centre.address} ${centre.postcode} ${centre.city}`)}`} target="_blank" rel="noreferrer">Adres op de kaart ↗</a><a href={`https://prix.conso.gouv.fr/controle-technique/${centre.id}`} target="_blank" rel="noreferrer">Officiële prijslijst ↗</a></div><button type="button" className="button-secondary" onClick={() => { onSelect(centre); setSelectedId(centre.id); }}>{selectedId === centre.id ? 'Gekozen voor mijn stappenplan ✓' : 'Kies dit centrum voor mijn stappenplan'}</button></article>)}</div></div>}
    <p className="source-note">Bron: <a href="https://prix.conso.gouv.fr/controle-technique/donnees-publiques" target="_blank" rel="noreferrer">DGCCRF · openbare keuringsprijzen</a>. Opgehaald bij je zoekopdracht. Het centrum publiceert de tarieven; bevestig prijs, beschikbaarheid en benodigde papieren bij de afspraak.</p><a className="text-link" href="https://prix.conso.gouv.fr/controle-technique" target="_blank" rel="noreferrer">Open de officiële landelijke kaart ↗</a>
  </div>;
}
