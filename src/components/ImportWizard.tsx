'use client';

import { useEffect, useRef, useState } from 'react';
import { BuyOrImport } from './BuyOrImport';
import { CostsOverview } from './CostsOverview';
import { PlanOverview } from './PlanOverview';
import { emptyBudget } from '@/lib/budget';
import { Checklist, ImportDetails, optionalNumber, scopeReason } from '@/lib/importJourney';
import type { Commune, VehicleLookup } from '@/lib/lookup';
import { normalizePlate, UserMessage } from '@/lib/lookup';
import type { VehicleType } from '@/lib/types';
import { getSupportedRegions } from '@/lib/vehicleCosts';
import { parseIsoDate } from '@/lib/vehicleRules';
import { officialLinks, sources } from '@/content/sources';
import type { InspectionCentre } from '@/lib/centres';

function todayInFrance() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}
function initialDetails(): ImportDetails {
  return { situation: '', vehicleType: null, origin: '', plate: '', make: '', model: '', firstRegistrationDate: '', firstDateUnknown: false, powerKw: '', fiscalCv: '', energy: 'unknown', maximumMass: '', specialVehicle: false, euTypeApproval: '', mileage: '', deliveryDate: '', applicationDate: todayInFrance(), postcode: '', commune: '', department: '', region: '' };
}
function Choice({ selected, name, title, description, onSelect }: { selected: boolean; name: string; title: string; description?: string; onSelect: () => void }) {
  return <label className={`choice-card ${selected ? 'is-selected' : ''}`}><input type="radio" name={name} checked={selected} onChange={onSelect} /><span><strong>{title}</strong>{description && <small>{description}</small>}</span><span className="choice-tick" aria-hidden="true">{selected ? '✓' : ''}</span></label>;
}
function CarDrawing() {
  return <svg className="hero-car" viewBox="0 0 280 150" fill="none" aria-hidden="true"><circle cx="213" cy="47" r="37" fill="#800000" opacity=".055"/><path d="M25 121h238" stroke="#800000" strokeOpacity=".16" strokeWidth="2" strokeLinecap="round"/><path d="m63 78 21-33a12 12 0 0 1 10-6h73a15 15 0 0 1 12 6l23 33 32 10v23H41V89l22-11Z" fill="#fff" stroke="#800000" strokeWidth="3" strokeLinejoin="round"/><path d="m88 48-18 29h120l-21-29H88Z" fill="#F3E9E5"/><path d="M130 48v30M58 91h19m121 0h19" stroke="#800000" strokeWidth="3" strokeLinecap="round"/><circle cx="82" cy="110" r="16" fill="#800000"/><circle cx="82" cy="110" r="7" fill="#fff"/><circle cx="194" cy="110" r="16" fill="#800000"/><circle cx="194" cy="110" r="7" fill="#fff"/><rect x="113" y="91" width="48" height="13" rx="3" fill="#F1DDA3"/><rect x="113" y="91" width="8" height="13" rx="2" fill="#27426B"/><path d="m224 29 6 6 12-14" stroke="#800000" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export function ImportWizard() {
  const [details, setDetails] = useState(initialDetails);
  const [comparing, setComparing] = useState(false);
  const [phase, setPhase] = useState('');
  const [vehicleLocation, setVehicleLocation] = useState('');
  const canSkipRegion = details.situation === 'move' && phase === 'planning';
  const [stage, setStage] = useState(1);
  const [question, setQuestion] = useState(0);
  const [setupComplete, setSetupComplete] = useState(false);
  const [error, setError] = useState('');
  const [budget, setBudget] = useState(emptyBudget);
  const [documents, setDocuments] = useState<Checklist>({});
  const [inspectionDate, setInspectionDate] = useState('');
  const [professional, setProfessional] = useState(false);
  const [selectedCentre, setSelectedCentre] = useState<InspectionCentre | null>(null);
  const [lookup, setLookup] = useState<VehicleLookup | null>(null);
  const [vehicleBusy, setVehicleBusy] = useState(false);
  const [vehicleError, setVehicleError] = useState('');
  const [manualVehicle, setManualVehicle] = useState(false);
  const [communes, setCommunes] = useState<Commune[]>([]);
  const [placeBusy, setPlaceBusy] = useState(false);
  const [placeError, setPlaceError] = useState('');
  const [manualRegion, setManualRegion] = useState(false);
  const vehicleRequest = useRef<AbortController | null>(null);
  const placeRequest = useRef<AbortController | null>(null);
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(false);
  const trailer = details.vehicleType === 'aanhanger_caravan';
  const outside = scopeReason(details);
  const scopeVisible = Boolean(outside && question >= (details.specialVehicle ? 1 : details.origin === 'outside' ? 2 : 3));
  const regions = getSupportedRegions();

  useEffect(() => {
    if (mounted.current) questionHeading.current?.focus({ preventScroll: true });
    mounted.current = true;
    setError('');
  }, [stage, question]);
  useEffect(() => () => { vehicleRequest.current?.abort(); placeRequest.current?.abort(); }, []);
  useEffect(() => {
    if (stage !== 1 || question !== 3) { vehicleRequest.current?.abort(); setVehicleBusy(false); }
    if (stage !== 1 || question !== 4) { placeRequest.current?.abort(); setPlaceBusy(false); }
  }, [stage, question]);

  function update(patch: Partial<ImportDetails>) {
    setDetails(previous => ({ ...previous, ...patch }));
    setBudget(emptyBudget()); setDocuments({}); setInspectionDate(''); setSelectedCentre(null);
    setSetupComplete(false); setError('');
  }
  function clearVehicle(patch: Partial<ImportDetails>) {
    vehicleRequest.current?.abort(); setVehicleBusy(false); setLookup(null); setVehicleError(''); setManualVehicle(false);
    update({ plate: '', make: '', model: '', firstRegistrationDate: '', firstDateUnknown: false, powerKw: '', fiscalCv: '', energy: 'unknown', maximumMass: '', euTypeApproval: '', mileage: '', ...patch });
  }
  function chooseType(vehicleType: VehicleType) { clearVehicle({ vehicleType }); }
  function chooseCentre(centre: InspectionCentre) {
    setSelectedCentre(centre);
    if (centre.price !== null) setBudget(previous => ({ ...previous, practical: { ...previous.practical, inspection: String(centre.price) } }));
  }

  async function findVehicle() {
    vehicleRequest.current?.abort();
    const controller = new AbortController(); vehicleRequest.current = controller;
    const plate = normalizePlate(details.plate);
    if (!/^[A-Z0-9]{4,10}$/.test(plate)) { setVehicleError('Vul een Nederlands kenteken in, of kies handmatig invullen.'); return; }
    setVehicleBusy(true); setVehicleError('');
    try {
      const response = await fetch(`/api/vehicle?kenteken=${encodeURIComponent(plate)}`, { signal: controller.signal });
      const result = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok) throw new UserMessage(result.error ?? 'De RDW is nu niet bereikbaar. Vul de gegevens van je voertuig zelf in.');
      const vehicle = result as VehicleLookup;
      setLookup(vehicle); setManualVehicle(true);
      const camper = vehicle.bodywork.toLowerCase().includes('kampeer');
      update({ plate: vehicle.plate, make: vehicle.make, model: vehicle.model, firstRegistrationDate: vehicle.firstRegistrationDate, firstDateUnknown: false, powerKw: vehicle.powerKw, energy: vehicle.energy, maximumMass: vehicle.maximumMass, euTypeApproval: vehicle.euTypeApproval, ...(camper ? { vehicleType: 'camper_tot_35t' as const } : {}) });
    } catch (failure) {
      if (!controller.signal.aborted) { setVehicleError(failure instanceof UserMessage ? failure.message : 'De gegevens van de RDW konden niet worden opgehaald. Mogelijk is de RDW tijdelijk niet bereikbaar of heb je geen verbinding. Je kunt de gegevens van je voertuig ook zelf invullen.'); setManualVehicle(true); }
    } finally { if (!controller.signal.aborted) setVehicleBusy(false); }
  }
  async function findPlace() {
    placeRequest.current?.abort();
    const controller = new AbortController(); placeRequest.current = controller;
    if (!/^\d{5}$/.test(details.postcode)) { setPlaceError('Vul een Franse postcode met vijf cijfers in.'); return; }
    setPlaceBusy(true); setPlaceError('');
    try {
      const response = await fetch(`/api/communes?postcode=${encodeURIComponent(details.postcode)}`, { signal: controller.signal });
      const result = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok) throw new UserMessage(result.error ?? 'De gemeentelijst is nu niet beschikbaar. Kies je regio zelf.');
      const places = result as Commune[]; setCommunes(places);
      if (places.length === 0) { setPlaceError('Geen gemeente gevonden. Controleer de postcode of kies je regio handmatig.'); setManualRegion(true); }
      if (places.length === 1) chooseCommune(places[0]);
    } catch (failure) {
      if (!controller.signal.aborted) { setPlaceError(failure instanceof UserMessage ? failure.message : 'De gemeente kon niet worden opgehaald. Mogelijk heb je geen verbinding. Kies je regio zelf.'); setManualRegion(true); }
    } finally { if (!controller.signal.aborted) setPlaceBusy(false); }
  }
  function chooseCommune(commune: Commune) { update({ commune: commune.name, department: commune.department, region: commune.region }); }
  function continueSetup() {
    if (question === 0 && !details.situation) { setError('Kies welke situatie bij jou past.'); return; }
    if (question === 0 && !phase) { setError('Geef aan hoever je bent met je verhuizing of aankoop.'); return; }
    if (question === 0 && details.situation === 'move' && phase === 'started' && !vehicleLocation) { setError('Kies waar het voertuig nu staat.'); return; }
    if (question === 1 && !details.vehicleType) { setError('Kies je voertuigtype.'); return; }
    if (question === 2 && !details.origin) { setError('Kies waar het voertuig nu geregistreerd is.'); return; }
    if (question === 3) {
      if (!trailer && !details.firstDateUnknown && (!parseIsoDate(details.firstRegistrationDate) || details.firstRegistrationDate > details.applicationDate)) { setError('Vul een geldige eerste toelatingsdatum in, of kies dat je de datum nog niet weet.'); return; }
      if (details.vehicleType !== 'personenauto' && optionalNumber(details.maximumMass) === null) { setError('Vul het toegestane totaalgewicht van je camper, aanhanger of caravan in.'); return; }
      if (details.origin === 'NL' && lookup && !['Personenauto', 'Bedrijfsauto', 'Aanhangwagen'].includes(lookup.vehicleKind)) { setError('Het gevonden voertuig valt niet onder de ondersteunde voertuigtypen. Controleer het kenteken.'); return; }
      if (lookup && details.vehicleType === 'personenauto' && lookup.vehicleKind !== 'Personenauto') { setError('De RDW registreert dit voertuig niet als personenauto. Kies het juiste voertuigtype of laat de voertuigcategorie beoordelen.'); return; }
      if (outside) return;
    }
    if (question === 4) {
      if (!parseIsoDate(details.applicationDate)) { setError('Vul een geldige aanvraagdatum in.'); return; }
      if (details.firstRegistrationDate && details.firstRegistrationDate > details.applicationDate) { setError('De aanvraagdatum ligt vóór de eerste toelating. Controleer beide datums.'); return; }
      if (!details.region && !canSkipRegion) { setError('Zoek je gemeente op of kies je Franse regio.'); return; }
      setSetupComplete(true); setStage(2); return;
    }
    setQuestion(value => value + 1);
  }
  const title = ['Wat is je situatie?', 'Welk voertuig wil je inschrijven?', 'Waar staat het voertuig op kenteken?', trailer ? 'Je aanhanger of caravan' : 'Je voertuiggegevens', 'Waar woon je in Frankrijk?'][question];

  return <main className="import-app">
    <header className="app-brand"><span className="brand-mark" aria-hidden="true">if.</span><span>Infofrankrijk <span className="brand-divider">/</span> praktische keuzehulp</span></header>
    <section className={`import-hero ${stage !== 1 || question !== 0 ? 'is-compact' : ''}`}><div><span className="eyebrow">Goed voorbereid op weg</span><h1>Mijn auto op Frans kenteken</h1><p>Wat heb je nodig, wat moet je eerst regelen en wat kost de inschrijving (zonder malus)?</p></div><CarDrawing /></section>
    <nav className="journey-nav" aria-label="Voortgang"><ol>{['Mijn voertuig', 'Mijn kosten', 'Mijn stappenplan'].map((label, index) => <li key={label} className={stage === index + 1 ? 'is-current' : stage > index + 1 ? 'is-completed' : ''}><button type="button" aria-current={stage === index + 1 ? 'step' : undefined} disabled={index > 0 && !setupComplete} onClick={() => { setComparing(false); setStage(index + 1); if (index === 0) setQuestion(0); }}><span className="nav-number">{stage > index + 1 ? '✓' : index + 1}</span><span>{label}</span></button></li>)}</ol></nav>
    <div className="wizard-surface">
      <BuyOrImport open={stage === 1 && comparing} onBack={() => setComparing(false)} />
      {stage === 1 && !comparing && <section className="setup-section" aria-labelledby="question-title">
        <div className="question-topline"><span className="eyebrow">Stap 1 van 3</span><span>Vraag {question + 1} van 5</span></div><div className="question-progress" aria-hidden="true"><span style={{ width: `${(question + 1) * 20}%` }} /></div>
        <h2 id="question-title" ref={questionHeading} tabIndex={-1}>{title}</h2>
        {question === 0 && <>
          <fieldset className="choice-grid" style={{ gridTemplateColumns: '1fr', marginBottom: 20 }}>
            <legend className="sr-only">Je situatie</legend>
            <button type="button" className="button-secondary choice-card" style={{ justifyContent: 'space-between', textAlign: 'left' }} onClick={() => setComparing(true)}>
              <span>
                <strong>Ik twijfel of ik mijn auto meeneem</strong>
                <small>Vergelijk meenemen met verkopen in Nederland en een andere auto kopen in Frankrijk.</small>
              </span>
              <span aria-hidden="true">→</span>
            </button>
            <Choice
              name="situation"
              selected={details.situation === 'move'}
              title="Ik wil mijn huidige auto op Frans kenteken zetten"
              description="Ik heb de auto al, bijvoorbeeld omdat ik hem meeneem bij mijn verhuizing."
              onSelect={() => { setPhase(''); setVehicleLocation(''); update({ situation: 'move' }); }}
            />
            <Choice
              name="situation"
              selected={details.situation === 'purchase'}
              title="Ik wil een andere auto uit het buitenland op Frans kenteken zetten"
              description="Ik koop of kocht een auto met een buitenlands kenteken."
              onSelect={() => { setPhase(''); setVehicleLocation(''); update({ situation: 'purchase' }); }}
            />
          </fieldset>
          {details.situation && <label className="field">
            <span>{details.situation === 'move' ? 'Ben je al in Frankrijk gevestigd?' : 'Heb je het voertuig al gekocht?'}</span>
            <select value={phase} onChange={event => { setPhase(event.target.value); setVehicleLocation(''); }}>
              <option value="">Kies je situatie</option>
              <option value="planning">{details.situation === 'move' ? 'Nee, ik bereid mijn verhuizing voor' : 'Nee, ik vergelijk mijn opties'}</option>
              <option value="started">{details.situation === 'move' ? 'Ja, ik woon al in Frankrijk' : 'Ja, ik heb het voertuig gekocht'}</option>
            </select>
          </label>}
          {details.situation === 'move' && phase === 'started' && <label className="field">
            <span>Waar staat je voertuig nu?</span>
            <select value={vehicleLocation} onChange={event => setVehicleLocation(event.target.value)}>
              <option value="">Kies waar het voertuig staat</option>
              <option value="fr">In Frankrijk</option>
              <option value="abroad">In Nederland, België of een ander land</option>
              <option value="unknown">Weet ik nog niet</option>
            </select>
          </label>}
          <div className="quiet-note"><span aria-hidden="true">✓</span> Geen account nodig. Je kunt je stappenplan straks printen of als PDF bewaren.</div></>}
        {question === 1 && <><p className="question-intro">Ieder voertuig krijgt zijn eigen vragen en documenten.</p><fieldset className="choice-grid vehicle-choices"><legend className="sr-only">Voertuigtype</legend>{[
          { type: 'personenauto' as const, title: 'Personenauto', description: 'Een gewone auto op EU-kenteken.' },
          { type: 'camper_tot_35t' as const, title: 'Camper', description: 'Tot en met 3,5 ton toegestaan totaalgewicht.' },
          { type: 'aanhanger_caravan' as const, title: 'Aanhanger of caravan', description: 'Een voertuig dat door een auto wordt getrokken.' }
        ].map(option => <Choice key={option.type} name="vehicle-type" selected={details.vehicleType === option.type} title={option.title} description={option.description} onSelect={() => chooseType(option.type)} />)}</fieldset><label className="check-line"><input type="checkbox" checked={details.specialVehicle} onChange={event => update({ specialVehicle: event.target.checked })} /><span>Het voertuig is sterk verbouwd, zelfgebouwd of ik wil een collection-status aanvragen.</span></label></>}
        {question === 2 && <><p className="question-intro">Het gaat om de huidige registratie, niet om het land waar het voertuig is gemaakt.</p><fieldset className="choice-grid"><legend className="sr-only">Huidig kentekenland</legend>{[
          { value: 'NL' as const, title: 'Nederland', description: 'Gegevens ophalen op Nederlands kenteken.' }, { value: 'BE' as const, title: 'België', description: 'Gegevens overnemen van de voertuigpapieren.' }, { value: 'EU' as const, title: 'Een ander EU-land' }, { value: 'outside' as const, title: 'Buiten de Europese Unie' }
        ].map(option => <Choice key={option.value} name="origin" selected={details.origin === option.value} title={option.title} description={option.description} onSelect={() => clearVehicle({ origin: option.value })} />)}</fieldset></>}
        {question === 3 && <>
          {details.origin === 'NL' && <div className="lookup-block"><label className="field" htmlFor="dutch-plate"><span>Nederlands kenteken</span></label><div className="lookup-row"><div className="plate-input"><span aria-hidden="true">NL</span><input id="dutch-plate" aria-label="Nederlands kenteken" autoComplete="off" maxLength={12} value={details.plate} onChange={event => { vehicleRequest.current?.abort(); setVehicleBusy(false); setLookup(null); update({ plate: event.target.value.toUpperCase(), make: '', model: '', firstRegistrationDate: '', firstDateUnknown: false, euTypeApproval: '', powerKw: '', fiscalCv: '', energy: 'unknown', maximumMass: '' }); }} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); void findVehicle(); } }} /></div><button type="button" disabled={vehicleBusy} onClick={() => void findVehicle()}>{vehicleBusy ? 'Gegevens ophalen…' : 'Zoek mijn voertuig'}</button></div><p className="source-note">Bij zoeken vragen wij voertuiggegevens op bij de RDW. Geen eigenaarsgegevens. <a href={sources.rdw.url} target="_blank" rel="noreferrer">Over deze bron ↗</a></p>{vehicleError && <p className="field-feedback" role="status">{vehicleError}</p>}{!manualVehicle && <button className="text-button" type="button" onClick={() => setManualVehicle(true)}>Ik vul de gegevens zelf in →</button>}</div>}
          {lookup && <div className="found-vehicle" role="status"><span className="found-check" aria-hidden="true">✓</span><div><strong>{lookup.make} {lookup.model}</strong><span>Gevonden bij de RDW · controleer de gegevens hieronder.</span>{lookup.partial && <span>Een deel van de technische gegevens ontbreekt. Vul die zelf aan.</span>}{lookup.bodywork.toLowerCase().includes('kampeer') && <span>De RDW noemt dit een kampeerwagen. De camperroute is geselecteerd.</span>}</div></div>}
          {(details.origin !== 'NL' || manualVehicle) && <div className="vehicle-data-fields"><div className="field-grid">
            <label className="field"><span>Datum eerste toelating</span><input type="date" max={details.applicationDate} disabled={details.firstDateUnknown} value={details.firstRegistrationDate} onChange={event => update({ firstRegistrationDate: event.target.value })} /><small>De allereerste registratie, ook als dat in een ander land was.</small></label>
            {!trailer && <label className="field"><span>Brandstof / aandrijving</span><select value={details.energy} onChange={event => update({ energy: event.target.value as ImportDetails['energy'] })}><option value="unknown">Weet ik nog niet / anders</option><option value="thermal">Benzine, diesel of hybride</option><option value="electric">Volledig elektrisch</option><option value="hydrogen">Waterstof</option></select></label>}
          </div><label className="check-line"><input type="checkbox" checked={details.firstDateUnknown} onChange={event => update({ firstDateUnknown: event.target.checked, firstRegistrationDate: event.target.checked ? '' : details.firstRegistrationDate })} /><span>Ik weet de eerste toelatingsdatum nog niet.</span></label>
          {!trailer && <label className="field"><span>Europese typegoedkeuring</span><select value={details.euTypeApproval} onChange={event => update({ euTypeApproval: event.target.value as ImportDetails['euTypeApproval'] })}><option value="">Nog te controleren</option><option value="yes">Ja, code K begint met e of het COC bevestigt dit</option><option value="unknown">Weet ik niet</option><option value="no">Nee</option></select><small>Controleer rubriek K of je COC. Bij ontbrekende gegevens blijft de schatting van de fiscale pk open.</small></label>}
          {!trailer && <div className="field-grid"><label className="field"><span>{details.vehicleType === 'camper_tot_35t' ? 'Officiële Franse fiscale pk (CV), indien bekend' : 'Vermogen in kW, indien bekend'}</span><input type="number" min="1" inputMode="decimal" step={details.vehicleType === 'camper_tot_35t' ? '1' : '0.1'} value={details.vehicleType === 'camper_tot_35t' ? details.fiscalCv : details.powerKw} onChange={event => update(details.vehicleType === 'camper_tot_35t' ? { fiscalCv: event.target.value } : { powerKw: event.target.value })} /><small>{details.vehicleType === 'camper_tot_35t' ? 'Neem geen pk of kW als CV over. Bij twijfel blijft de berekening open.' : 'Gebruik de technische voertuigpapieren of het COC. Ontbrekend vermogen blijft onbekend.'}</small></label>{details.situation === 'purchase' && <label className="field"><span>Kilometerstand bij levering</span><input type="number" min="0" step="1" inputMode="numeric" value={details.mileage} onChange={event => update({ mileage: event.target.value })} /><small>Alleen nodig voor het btw-aandachtspunt.</small></label>}</div>}
          {details.situation === 'purchase' && !trailer && <label className="field field-narrow"><span>Datum van levering of aankoop</span><input type="date" value={details.deliveryDate} onChange={event => update({ deliveryDate: event.target.value })} /><small>Bij een voorgenomen aankoop: de verwachte leveringsdatum.</small></label>}
          {(details.vehicleType !== 'personenauto' || lookup?.maximumMass) && <label className="field field-narrow"><span>Toegestaan totaalgewicht (kg)</span><input type="number" min="1" step="1" inputMode="numeric" value={details.maximumMass} onChange={event => update({ maximumMass: event.target.value })} /><small>PTAC / toegestane maximummassa, niet het lege gewicht.</small></label>}
          {lookup && (lookup.co2Wltp || lookup.co2Nedc) && <details className="help-disclosure"><summary>CO₂-gegevens voor de officiële maluscontrole</summary><p>{lookup.co2Wltp && `WLTP: ${lookup.co2Wltp} g/km. `}{lookup.co2Nedc && `NEDC: ${lookup.co2Nedc} g/km. `}Kies in de officiële simulator de waarde en meetmethode die bij je voertuig horen. Deze waarden worden niet gebruikt om de fiscale pk te berekenen.</p></details>}
          {details.vehicleType === 'personenauto' && <details className="help-disclosure"><summary>Ik ken de officiële Franse fiscale pk al</summary><label className="field field-narrow"><span>Officiële Franse fiscale pk (CV)</span><input type="number" min="1" step="1" inputMode="numeric" value={details.fiscalCv} onChange={event => update({ fiscalCv: event.target.value })} /><small>Uitsluitend de officiële Franse CV-waarde. Deze gaat voor op de schatting uit kW.</small></label></details>}
          </div>}
        </>}
        {question === 4 && <>
          <p className="question-intro">{canSkipRegion ? 'Weet je nog niet waar je gaat wonen? Laat postcode en regio dan leeg. Je kunt alvast je stappenplan bekijken.' : 'Met je postcode vinden we de gemeente, het departement en de juiste regio.'}</p><div className="lookup-block"><label className="field" htmlFor="french-postcode"><span>Franse postcode</span></label><div className="lookup-row"><input id="french-postcode" className="postcode-input" type="text" inputMode="numeric" autoComplete="postal-code" maxLength={5} value={details.postcode} onChange={event => { placeRequest.current?.abort(); setPlaceBusy(false); setCommunes([]); setPlaceError(''); update({ postcode: event.target.value.replace(/\D/g, ''), commune: '', department: '', region: '' }); }} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); void findPlace(); } }} /><button type="button" disabled={placeBusy} onClick={() => void findPlace()}>{placeBusy ? 'Gemeente zoeken…' : 'Zoek mijn gemeente'}</button></div>{placeError && <p className="field-feedback" role="status">{placeError}</p>}
          {communes.length > 1 && <label className="field"><span>Kies je gemeente</span><select value={communes.find(place => place.name === details.commune)?.code ?? ''} onChange={event => { const selected = communes.find(place => place.code === event.target.value); if (selected) chooseCommune(selected); }}><option value="">Kies de juiste gemeente</option>{communes.map(place => <option value={place.code} key={place.code}>{place.name} ({place.department})</option>)}</select></label>}
          {details.commune && <div className="found-vehicle" role="status"><span className="found-check" aria-hidden="true">✓</span><div><strong>{details.commune} ({details.department})</strong><span>{details.region}</span></div></div>}
          <button type="button" className="text-button" onClick={() => setManualRegion(value => !value)}>{manualRegion ? 'Regiokeuze sluiten' : 'Ik kies mijn regio handmatig →'}</button></div>
          {manualRegion && <label className="field"><span>Franse regio</span><select value={details.region} onChange={event => { placeRequest.current?.abort(); setPlaceBusy(false); setCommunes([]); update({ region: event.target.value, commune: '', department: '' }); }}><option value="">Kies je regio</option>{regions.map(region => <option key={region} value={region}>{region}</option>)}</select><small>Zonder gemeente blijft de precieze aanvraagroute voor de quitus nog te controleren.</small></label>}
          <label className="field field-narrow application-date"><span>Beoogde datum van je aanvraag</span><input type="date" value={details.applicationDate} onChange={event => update({ applicationDate: event.target.value })} /><small>Voor ouderdomskorting en de geldigheid van een keuringsrapport. De lokale tarieven zijn vastgelegd voor 2026.</small></label><p className="source-note"><a href={sources.geography.url} target="_blank" rel="noreferrer">Gemeentelijke indeling: Etalab / geo.api.gouv.fr ↗</a> · gecontroleerd 07-12-2026.</p>
        </>}
        {scopeVisible && <div className="scope-panel" role="status"><h3>{trailer && (optionalNumber(details.maximumMass) ?? 999) <= 500 ? 'Geen eigen kenteken nodig voor deze standaardroute' : 'Dit vraagt om een andere route'}</h3><p>{outside}</p><a className="button button-secondary" href={trailer ? sources.trailer.url : officialLinks.professional} target="_blank" rel="noreferrer">{trailer ? 'Bekijk de officiële aanhangerregels' : 'Zoek passende begeleiding'} ↗</a><p className="source-note"><a href={trailer ? sources.trailer.url : sources.registration.url} target="_blank" rel="noreferrer">Service-Public</a> · {trailer ? '11-03-2026' : '26-02-2026'}.</p></div>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="wizard-actions"><button type="button" className="button-secondary" disabled={question === 0} onClick={() => setQuestion(value => value - 1)}>← Terug</button><button type="button" onClick={continueSetup} disabled={vehicleBusy || placeBusy || scopeVisible}>{question === 4 ? 'Bekijk mijn kosten' : 'Verder'} →</button></div>
      </section>}
      {stage === 2 && <section aria-label="Mijn kosten"><CostsOverview details={details} input={budget} onChange={setBudget} onCentreSelect={chooseCentre} /><div className="wizard-actions"><button type="button" className="button-secondary" onClick={() => { setStage(1); setQuestion(3); }}>← Gegevens aanpassen</button><button type="button" onClick={() => setStage(3)}>Bekijk mijn stappenplan →</button></div></section>}
      {stage === 3 && <section aria-label="Mijn stappenplan">
        {details.situation === 'move' && phase === 'planning' && <div className="notice"><strong>Voor je vertrek</strong><p>Leg je voertuigpapieren klaar, controleer de kosten en bespreek met je verzekeraar hoe je de overgang regelt.</p></div>}
        {details.situation === 'move' && phase === 'started' && vehicleLocation === 'abroad' && <div className="notice"><strong>Je voertuig staat nog in het buitenland</strong><p>Stem vervoer, registratie en dekking vooraf af met je verzekeraar en de registratie-instantie in het land waar het voertuig op kenteken staat.</p></div>}
        {details.situation === 'move' && phase === 'started' && vehicleLocation === 'fr' && <div className="notice"><strong>Je voertuig staat al in Frankrijk</strong><p>Controleer eerst of de registratie en verzekeringsdekking nog geldig zijn. Zoek daarna hieronder de eerstvolgende stap voor je dossier.</p></div>}
        {details.situation === 'purchase' && phase === 'planning' && <div className="notice"><strong>Vóór je koopt</strong><p>Controleer je begroting, inclusief eventuele malus, en vraag de verkoper welke voertuigpapieren beschikbaar zijn.</p></div>}
        <PlanOverview details={details} documents={documents} onDocumentsChange={setDocuments} inspectionDate={inspectionDate} onInspectionDateChange={setInspectionDate} professional={professional} onProfessionalChange={setProfessional} budgetInput={budget} selectedCentre={selectedCentre} onCentreSelect={chooseCentre} /><div className="wizard-actions no-print"><button type="button" className="button-secondary" onClick={() => setStage(2)}>← Terug naar mijn kosten</button></div></section>}
    </div>
    <footer className="app-footer"><p>Voorbereiding en raming; de bevoegde instantie beoordeelt je aanvraag. Broncontrole: <strong>7 december 2026</strong>.</p><details className="sources-disclosure no-print"><summary>Bronnen en controledata</summary><ul>{Object.values(sources).map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.name}</a><span>Actualisatie: {source.updated} · gecontroleerd 07-12-2026</span></li>)}</ul></details><p className="privacy-note">Geen account of documentupload. Kenteken en postcode worden bij zoeken via onze tool opgevraagd bij de RDW en de Franse overheids-API. Je ingevulde dossier en afvinklijst worden niet op onze server opgeslagen.</p></footer>
  </main>;
}
