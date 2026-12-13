export const stepGuides: Record<string, { actions: string[]; documents: string; done: string }> = {
  foreignExport: {
    actions: ['Vraag de registratie-instantie in het herkomstland of het consulaat welke uitschrijf- en plaatformaliteiten gelden.', 'Laat bevestigen welke documenten en eventuele platen je moet bewaren of inleveren voor de overgang naar een Frans kenteken.', 'Stem de afhandeling vooraf af met je verzekeraar en de Franse aanvraag.'],
    documents: 'Voertuigpapieren en de schriftelijk bevestigde instructies voor je land van herkomst.',
    done: 'Je hebt de toepasselijke buitenlandse formaliteiten gecontroleerd en de afhandeling afgestemd.'
  },
  identity: {
    actions: ['Controleer of naam en voertuigidentificatie bij je dossier passen.', 'Maak scherpe foto’s of scans van de voertuigpapieren en je identiteitsbewijs. Controleer of alle kanten en pagina’s leesbaar zijn.', 'Voeg bij aankoop de factuur of koopovereenkomst toe en bewaar de originelen.'],
    documents: 'Identiteitsbewijs, oorspronkelijk kentekenbewijs en bij aankoop de factuur of koopovereenkomst.',
    done: 'De benodigde papieren zijn aanwezig en de digitale kopieën zijn volledig en leesbaar.'
  },
  address: {
    actions: ['Kies een Frans adresbewijs dat op de beoogde aanvraagdatum minder dan zes maanden oud is.', 'Woon je bij iemand in? Verzamel ook de attestation d’hébergement, een identiteitsbewijs en een adresbewijs van de huisvester.', 'Controleer de actuele lijst van geaccepteerde documenten voordat je indient.'],
    documents: 'Frans adresbewijs; bij inwoning ook de aanvullende bewijsstukken.',
    done: 'Je beschikt over de vereiste bewijsstukken voor je Franse woonadres.'
  },
  quitus: {
    actions: ['Controleer met je departement welke aanvraagroute geldt. In de aangewezen departementen vraag je de quitus samen met de inschrijving aan.', 'Verzamel de identiteits-, adres- en voertuigdocumenten die de belastingdienst voor je situatie vraagt.', 'Volg de actuele DGFiP-instructies. Bewaar de bevestiging en het afgegeven quitusnummer, of de bevestiging van je gezamenlijke aanvraag.'],
    documents: 'Identiteit, Frans adresbewijs, buitenlands kentekenbewijs en de toepasselijke aankoop- of eigendomsstukken.',
    done: 'Het quitus is afgegeven, of je bent voorbereid op de gezamenlijke aanvraag met France Titres.'
  },
  inspection: {
    actions: ['Zoek eerst je laatste keuringsrapport op. Een recente, geldige Nederlandse APK of Belgische keuring kan voldoen.', 'Controleer de keuringsdatum: het rapport moet bij de Franse aanvraag minder dan zes maanden oud zijn. De APK-vervaldatum is hiervoor niet voldoende.', 'Is het rapport te oud of ontbreekt het? Zoek hieronder een keuringscentrum. Geef bij de afspraak aan dat het om een voertuig op buitenlands kenteken gaat.', 'Vraag welke papieren je moet meenemen. Laat bij afkeuring of een voorgeschreven herkeuring de geldigheid voor je aanvraag bevestigen.'],
    documents: 'Voertuigpapieren en je eerdere keuringsrapport, indien aanwezig. Vraag het centrum welke aanvullende stukken voor je voertuig nodig zijn.',
    done: 'Je hebt een passend, geldig keuringsrapport dat op de aanvraagdatum minder dan zes maanden oud is.'
  },
  conformity: {
    actions: ['Zoek het Europese conformiteitsbewijs (COC) of het reeds beschikbare technische identificatiebewijs op.', 'Ontbreekt het? Vraag eerst aan de fabrikant, diens Franse vertegenwoordiger of de bevoegde instantie welk bewijs voor je voertuig nodig is.', 'Controleer of een passend alternatief kan worden gebruikt. Bij technische afwijkingen of ontbrekende toelating kan de DREAL nodig zijn.'],
    documents: 'Kentekenbewijs, voertuigidentificatie (VIN) en het passende conformiteits- of identificatiebewijs.',
    done: 'Je hebt het technische bewijs dat bij de toelatingssituatie van je voertuig hoort.'
  },
  insurance: {
    actions: ['Bespreek de overgang met je huidige en toekomstige verzekeraar voordat je een registratie beëindigt.', 'Vraag schriftelijk welke dekking geldt bij het buitenlandse kenteken, eventuele tijdelijke registratie en het Franse kenteken.', 'Controleer vóór iedere rit de registratie, platen en dekking. Geef het definitieve Franse kenteken na afgifte door aan je verzekeraar.'],
    documents: 'Verzekeringsbevestiging, passend rijbewijs en voertuiggegevens.',
    done: 'Je weet welke registratie en dekking gelden in elke fase van de overgang.'
  },
  export: {
    actions: ['Lees de actuele RDW-exportprocedure en bepaal hoe je de uitschrijving laat uitvoeren.', 'Stem de uitschrijving af op je Franse aanvraag en de schriftelijk bevestigde verzekeringsdekking.', 'Bewaar de afgegeven export- en voertuigdocumenten voor het Franse dossier. Neem de geldigheid van een exportkenteken niet aan als toestemming voor iedere internationale rit.'],
    documents: 'De stukken die de RDW voor je exportsituatie vraagt; bewaar de afgegeven documenten.',
    done: 'De export is afgestemd en je beschikt over de bijbehorende bewijsstukken.'
  }
};
