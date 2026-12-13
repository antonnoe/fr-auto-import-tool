'use client';

import { buildBudget, BudgetInput, formatMoney, PracticalKey } from '@/lib/budget';
import type { ImportDetails } from '@/lib/importJourney';
import { sources } from '@/content/sources';
import { InspectionFinder } from './InspectionFinder';
import { inspectionRequired } from '@/lib/vehicleRules';
import type { InspectionCentre } from '@/lib/centres';

export function CostsOverview({ details, input, onChange, onCentreSelect }: { details: ImportDetails; input: BudgetInput; onChange: (input: BudgetInput) => void; onCentreSelect: (centre: InspectionCentre) => void }) {
  const budget = buildBudget(details, input);
  const { estimate } = budget;
  const update = (patch: Partial<BudgetInput>) => onChange({ ...input, ...patch });
  const updatePractical = (key: PracticalKey, value: string) => update({ practical: { ...input.practical, [key]: value } });
  return <div className="costs-overview">
    <div className="section-heading"><span className="eyebrow">Stap 2 van 3</span><h2>Een eerste raming van de kosten</h2><p>Een overzicht voor je voertuig. Een onbekend bedrag telt nooit als nul.</p></div>
    {!budget.trailer && !input.useOfficialTotal && <div className="notice malus-warning" role="note"><strong>De malus is niet meegerekend.</strong><p>De CO₂-malus en de gewichtsmalus zitten niet in de bedragen hieronder. Bij het inschrijven van een geïmporteerde auto is de malus vaak de grootste post. Bereken die eerst met de <a href={sources.simulator.url} target="_blank" rel="noreferrer">officiële simulator van de Franse overheid (Service-Public) ↗</a> en vul de bedragen daarna bij punt 2 in.</p></div>}
    <section className="cost-section" aria-labelledby="registration-costs">
      <div className="section-title"><span className="section-number">1</span><h3 id="registration-costs">Franse registratie</h3></div>
      <div className="cost-table-wrap"><table className="cost-table"><thead><tr><th>Onderdeel</th><th>Bedrag</th><th>Status</th></tr></thead><tbody>
        {input.useOfficialTotal ? <tr><td>Volledige registratiekosten uit de officiële simulator<small>Inclusief belastingen, malus en vaste kosten</small></td><td>{formatMoney(budget.registration)}</td><td><span className="status status-neutral">{budget.registration === null ? 'Nog invullen' : 'Overgenomen'}</span></td></tr> : <>
          <tr><td>Regionale belasting{!budget.trailer && estimate.fiscalHorsepower !== null && <small>{estimate.fiscalHorsepower} fiscale pk{estimate.regionalCvRate !== null ? ` × ${formatMoney(estimate.regionalCvRate)}` : ''}{estimate.ageReduction ? ' · 50% ouderdomskorting' : ''}{estimate.electricReduction ? ' · 50% voor elektrisch / waterstof' : ''}</small>}</td><td>{formatMoney(estimate.regionalTax)}</td><td><span className={`status ${estimate.regionalTax === null ? 'status-pending' : 'status-ok'}`}>{budget.trailer ? 'Niet van toepassing' : estimate.regionalTax === null ? 'Nog controleren' : 'Berekend'}</span></td></tr>
          <tr><td>Behandeling kentekenbewijs</td><td>{formatMoney(estimate.fixedManagementFee)}</td><td><span className="status status-neutral">{estimate.fixedManagementFee === null ? 'Nog controleren' : 'Vast tarief'}</span></td></tr>
          <tr><td>Verzending kentekenbewijs</td><td>{formatMoney(estimate.deliveryFee)}</td><td><span className="status status-neutral">{estimate.deliveryFee === null ? 'Nog controleren' : 'Vast tarief'}</span></td></tr>
        </>}
      </tbody></table></div>
      {!budget.trailer && !input.useOfficialTotal && estimate.knownTotal !== null && <p className="subtotal">Registratie, exclusief eventuele malus <strong>{formatMoney(estimate.knownTotal)}</strong></p>}
      {!input.useOfficialTotal && estimate.knownTotal === null && <div className="notice">{details.vehicleType === 'camper_tot_35t' ? 'Bij een camper rekenen we niet met de formule voor personenauto’s. Neem de officiële fiscale pk over als die bekend zijn, of gebruik het volledige bedrag uit de overheidssimulator.' : 'Voor deze gegevens kunnen we de registratiebelasting nog niet volledig ramen. Vul ontbrekende gegevens aan of neem het volledige bedrag uit de overheidssimulator over.'}</div>}
      <p className="source-note"><a href={sources.fees.url} target="_blank" rel="noreferrer">Service-Public · Kosten en vaste tarieven</a> · 08-09-2026. Regionale tarieven: 2026.</p>
      <details className="help-disclosure no-print"><summary>Berekening controleren of een officieel bedrag overnemen</summary>
        <p>De fiscale pk worden voor een gewone personenauto bij eerste Franse inschrijving berekend uit het vermogen in kW. Een bekende officiële Franse CV-waarde gaat voor.</p>
        <p className="source-note"><a href={sources.fiscalPower.url} target="_blank" rel="noreferrer">Légifrance L421-16</a> · geldig sinds 01-01-2022. <a href={sources.ageReduction.url} target="_blank" rel="noreferrer">Tienjaarskorting, L421-45</a> · geldig sinds 01-01-2022.</p>
        <a className="text-link" href={sources.simulator.url} target="_blank" rel="noreferrer">Open de officiële kostensimulator ↗</a>
        <label className="check-line"><input type="checkbox" checked={input.useOfficialTotal} onChange={event => update({ useOfficialTotal: event.target.checked })} /><span>Ik neem het volledige registratiebedrag uit de officiële simulator over.</span></label>
        {input.useOfficialTotal && <label className="field"><span>Volledig registratiebedrag, inclusief malus en vaste kosten (€)</span><input type="number" min="0" step="0.01" inputMode="decimal" value={input.officialTotal} onChange={event => update({ officialTotal: event.target.value })} /><small>Dit bedrag vervangt de lokale registratieberekening. Het wordt niet dubbel opgeteld.</small></label>}
      </details>
    </section>
    {!input.useOfficialTotal && <section className="cost-section" aria-labelledby="malus-costs"><div className="section-title"><span className="section-number">2</span><h3 id="malus-costs">Eventuele milieubelasting (malus)</h3></div>
      {budget.trailer ? <p className="positive-note">Voor deze aanhanger- of caravanroute is geen CO₂- of gewichtsmalus opgenomen. <a href={sources.simulator.url} target="_blank" rel="noreferrer">Service-Public, 30-11-2026 ↗</a></p> : <>
        <p>Deze tool rekent de CO₂- en de gewichtsmalus niet uit. Bereken beide voor je voertuig met de officiële simulator van de Franse overheid, of vraag het je gemachtigde.</p>
        <a className="button button-secondary" href={sources.simulator.url} target="_blank" rel="noreferrer">Bereken mijn malus in de officiële simulator ↗</a>
        <fieldset className="inline-options"><legend>Heb je beide malusbedragen gecontroleerd?</legend>{[
          { value: '', label: 'Nog niet' }, { value: 'zero', label: 'Ja, beide zijn € 0' }, { value: 'amount', label: 'Ja, ik vul de bedragen in' }
        ].map(option => <label key={option.value}><input type="radio" name="malus" checked={input.malus === option.value} onChange={() => update({ malus: option.value as BudgetInput['malus'] })} /><span>{option.label}</span></label>)}</fieldset>
        {input.malus === 'amount' && <div className="field-grid"><label className="field"><span>CO₂-malus (€)</span><input type="number" min="0" step="0.01" inputMode="decimal" value={input.malusCo2} onChange={event => update({ malusCo2: event.target.value })} /></label><label className="field"><span>Gewichtsmalus (€)</span><input type="number" min="0" step="0.01" inputMode="decimal" value={input.malusWeight} onChange={event => update({ malusWeight: event.target.value })} /></label></div>}
        {input.malus === '' && <div className="notice">De malus staat nog open. Daarom tonen we nog geen complete registratiebegroting.</div>}
        <p className="source-note">Service-Public · Officiële kostensimulator · 30-11-2026. Ingevoerde bedragen zijn door jou overgenomen, niet door deze tool bevestigd.</p>
      </>}
    </section>}
    <section className="cost-section" aria-labelledby="practical-costs"><div className="section-title"><span className="section-number">{input.useOfficialTotal ? '2' : '3'}</span><h3 id="practical-costs">Je bijkomende kosten</h3></div><p>Neem gepubliceerde tarieven, offertes of je eigen raming over. Vul 0 in als je voor een post geen kosten verwacht. Leeg betekent onbekend.</p>
      <div className="field-grid practical-fields">{budget.practical.map(row => <label className="field" key={row.key}><span>{row.label} (€)</span><input type="number" min="0" step="0.01" inputMode="decimal" value={input.practical[row.key]} onChange={event => updatePractical(row.key, event.target.value)} /></label>)}</div>
      {details.vehicleType && inspectionRequired(details.vehicleType, details.firstRegistrationDate, details.applicationDate) !== false && <details className="help-disclosure"><summary>Zoek een keuringscentrum en neem de gepubliceerde prijs over</summary><InspectionFinder details={details} onSelect={onCentreSelect} /></details>}
    </section>
    {estimate.warnings.map(warning => <div className="notice" key={warning}>{warning}{warning.startsWith('Btw') && <p className="source-note"><a href={sources.vat.url} target="_blank" rel="noreferrer">Service-Public · Btw bij aankoop in de EU ↗</a></p>}</div>)}
    <div className={`budget-total ${budget.total === null ? 'budget-incomplete' : ''}`} aria-live="polite"><div><span className="eyebrow">Je indicatieve begroting</span><h3>{budget.total === null ? 'Nog niet compleet' : formatMoney(budget.total)}</h3><p>{budget.total === null ? `${budget.missing} ${budget.missing === 1 ? 'onderdeel staat' : 'onderdelen staan'} nog open. Je kunt al verder met je stappenplan.` : 'Registratie, de malus zoals je die hebt ingevuld en je opgegeven bijkomende kosten. Eventuele btw is niet inbegrepen.'}</p></div><span className="total-symbol" aria-hidden="true">{budget.total === null ? '…' : '€'}</span></div>
  </div>;
}
