'use client';

import { useEffect, useRef, useState } from 'react';
import { formatMoney } from '@/lib/budget';

const fields = [
  { id: 'importRegistration', label: 'Frans kenteken voor je eigen auto, inclusief eventuele malus (€)' },
  { id: 'importExtras', label: 'Overige kosten voor meenemen (€)' },
  { id: 'purchasePrice', label: 'Prijs van de vergelijkbare auto in Frankrijk (€)' },
  { id: 'purchaseExtras', label: 'Franse registratie en overige aankoopkosten (€)' },
  { id: 'saleProceeds', label: 'Verwachte verkoopopbrengst in Nederland (€)' }
] as const;

export function BuyOrImport({ open, onBack }: { open: boolean; onBack: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (open) heading.current?.focus();
  }, [open]);
  const [values, setValues] = useState<Record<string, string>>({});
  const cents = fields.map(({ id }) => {
    const value = values[id]?.trim().replace(',', '.') ?? '';
    if (!/^\d{1,9}(\.\d{1,2})?$/.test(value)) return null;
    return Math.round(Number(value) * 100);
  });
  const [registration, importExtras, purchase, purchaseExtras, sale] = cents;
  const importTotal = registration === null || importExtras === null ? null : registration + importExtras;
  const buyTotal = purchase === null || purchaseExtras === null || sale === null
    ? null
    : purchase + purchaseExtras - sale;
  const difference = importTotal === null || buyTotal === null ? null : buyTotal - importTotal;

  function input(id: typeof fields[number]['id']) {
    const field = fields.find(entry => entry.id === id);
    return <label className="field">
      <span>{field?.label}</span>
      <input type="text" inputMode="decimal" maxLength={12} value={values[id] ?? ''}
        onChange={event => setValues(previous => ({ ...previous, [id]: event.target.value }))} />
      {values[id]?.trim() && cents[fields.findIndex(entry => entry.id === id)] === null &&
        <small>Gebruik een bedrag vanaf 0 met maximaal twee decimalen, bijvoorbeeld 1250,50.</small>}
    </label>;
  }
  function show(value: number | null) {
    return value === null ? 'Nog in te vullen' : formatMoney(value / 100);
  }

  return <section hidden={!open} aria-labelledby="comparison-title">
    <h2 id="comparison-title" tabIndex={-1} ref={heading}>Auto meenemen of in Frankrijk kopen?</h2>
    <p>Vergelijk met een auto van ongeveer dezelfde leeftijd, kilometerstand en staat. Gebruik eigen bedragen of offertes. Laat een onbekend bedrag leeg en vul 0 in als een kostenpost niet geldt.</p>
    <div className="field-grid">
      <section aria-labelledby="keep-car">
        <h3 id="keep-car">Mijn auto meenemen</h3>
        {input('importRegistration')}
        {input('importExtras')}
        <p>Denk aan keuring, conformiteitsbewijs, vervoer en kentekenplaten voor zover je die apart betaalt.</p>
        <p><strong>Kosten om je auto mee te nemen: {show(importTotal)}</strong></p>
      </section>
      <section aria-labelledby="replace-car">
        <h3 id="replace-car">Verkopen in Nederland en kopen in Frankrijk</h3>
        {input('purchasePrice')}
        {input('purchaseExtras')}
        {input('saleProceeds')}
        <p><strong>Netto uitgave na verkoop: {show(buyTotal)}</strong></p>
        {buyTotal !== null && buyTotal < 0 && <p>Volgens je invoer houd je geld over na verkoop en aankoop.</p>}
      </section>
    </div>
    <div className="notice" role="status">{difference === null
      ? 'Vul de ontbrekende bedragen aan om beide opties te vergelijken.'
      : difference === 0
        ? 'Volgens je invoer kosten beide opties evenveel.'
        : `Volgens je invoer is ${difference > 0 ? 'meenemen' : 'verkopen en in Frankrijk kopen'} ${show(Math.abs(difference))} voordeliger.`}</div>
    <p>Weeg ook mee dat je de onderhoudshistorie van je eigen auto kent. Bedenk hoe lang je tijdens de verhuizing zonder auto kunt en of je tijdelijk vervoer nodig hebt. Tel dat vervoer zo nodig mee bij de betreffende optie.</p>
    <div className="wizard-actions">
      <button type="button" className="button-secondary" onClick={onBack}>← Terug naar mijn situatie</button>
    </div>
  </section>;
}
