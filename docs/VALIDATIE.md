# Inhoudelijke toetsing — Mijn auto op Frans kenteken

Datum: 7 december 2026. Status: testversie, geen productievrijgave. Baseline: `71b1c648297a77d254e95dd5e755efbf7c95a3a9`.

## Wat de tool doet

De tool bereidt een standaard EU-registratie voor. Hij dient geen aanvraag in, beoordeelt geen echte documenten en boekt geen afspraken. De afvinklijst is een verklaring van de gebruiker over zijn voorbereiding. Afgevinkt is niet hetzelfde als door France Titres goedgekeurd.

## Controleerbare reken- en beslisregels

| Onderwerp | Controle | Primaire grondslag |
|---|---|---|
| Personenauto, eerste Franse inschrijving vanaf 2021 | 100 kW geeft afgerond 7 CV; 110 kW geeft 8 CV. CO₂ is geen onderdeel van deze formule. Onbekende Europese typegoedkeuring houdt de schatting open. | [CIBS L421-14, L421-16 en L421-21](https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000044595989/LEGISCTA000044598931/), gecontroleerd 07-12-2026. |
| Ouderdomskorting | Normandie, 100 kW, tien jaar oud op de aanvraagdatum: €210 regionale belasting; één dag vóór die verjaardag: €420. | [L421-45](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000044603205), geldig sinds 01-01-2022, gecontroleerd 07-12-2026. |
| Tarieven en vaste posten | De brongegevens zijn uitsluitend voor 2026. Buiten dat jaar wordt geen lokaal berekend totaal getoond. | [Regionale tarieven](https://www.service-public.gouv.fr/particuliers/actualites/A18021), publicatie 26-02-2026; [vaste kosten](https://www.service-public.gouv.fr/particuliers/vosdroits/F19211), verificatie 08-09-2026. |
| Elektrisch / waterstof | Specifieke regionale vermindering wordt apart behandeld; bij onbekende aandrijving in Hauts-de-France blijft de belasting open. | [Regionale tarieven 2026](https://www.service-public.gouv.fr/particuliers/actualites/A18021) en [L421-45/L421-49](https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000044595989/LEGISCTA000044599003/). |
| Jonge auto | Een personenauto uit 2025 krijgt op 07-12-2026 geen onnodige keuringsstap. Bij ontbrekende eerste toelating blijft de beoordeling open. | [Service-Public F10519](https://www.service-public.gouv.fr/particuliers/vosdroits/F10519), verificatie 26-02-2026. |
| Keuringsrapport | Een rapport van exact zes kalendermaanden oud voldoet niet aan minder dan zes maanden. Een toekomstige of ongeldige datum wordt niet geaccepteerd. De uitslag en eventuele herkeuring moeten ook geldig zijn. | [Service-Public F10519](https://www.service-public.gouv.fr/particuliers/vosdroits/F10519), verificatie 26-02-2026. |
| Btw bij aankoop | Gebruikt vereist meer dan zes maanden én meer dan 6.000 km. Grensgevallen en ontbrekende gegevens worden als aandachtspunt gemeld. Eventuele btw is niet in de kostenraming opgenomen. | [Service-Public F2991](https://www.service-public.gouv.fr/particuliers/vosdroits/F2991), gecontroleerd 07-12-2026. |
| Quitusroute | De gezamenlijke aanvraag geldt volgens de huidige DGFiP-instructies voor 06, 44, 57, 59, 62, 67, 69 en 75. Zonder departement wordt geen specifieke e-mailroute voorgeschreven. | [DGFiP](https://www.impots.gouv.fr/vous-etes-un-particulier-et-vous-souhaitez-obtenir-un-quitus-fiscal), bijgewerkt 20-10-2026. |
| Aanhanger / caravan | Geen personenautoformule, CO₂- of keuringsvragen. De standaardregistratie boven 500 kg wordt onderscheiden van de route tot 500 kg. | [Service-Public F21112](https://www.service-public.gouv.fr/particuliers/vosdroits/F21112), verificatie 11-03-2026; [kostensimulator](https://www.service-public.gouv.fr/simulateur/calcul/cout-certificat-immatriculation?lang=fr), verificatie 30-11-2026. |
| Begroting | Onbekend is nooit automatisch nul. Een volledig officieel registratiebedrag vervangt de lokale belasting, vaste kosten en malus; deze worden niet dubbel geteld. | Begrotingslogica en regressietests. Bedragen uit offertes en de simulator blijven door de gebruiker ingevoerde gegevens. |

## Werkelijk in de browser gecontroleerd

- De preview haalt een bestaand openbaar Nederlands voertuig op bij de RDW, inclusief eerste toelating, vermogen en typegoedkeuring.
- Postcode 14000 levert Caen, departement 14 en Normandie op.
- De geïntegreerde keuringszoeker levert voor personenauto / hybride in postcode 14000 vier centra met gepubliceerde tarieven, adres, telefoon en officiële prijslijst.
- Het kiezen van een centrum neemt het tarief over in de begroting en bewaart de keuze in het stappenplan. Er wordt geen afspraak geboekt.
- Na afvinken van de identiteitspapieren schuift de eerstvolgende actie door naar het adresbewijs.
- Handmatige Belgische route, toelating januari 2025, 100 kW, Normandie: 7 CV, €420 regionale belasting en geen keuringsstap.
- Op een mobiele viewport van 390 pixels is geen horizontale overloop gemeten; de werkelijke inhoudsbreedte was 375 pixels met de browserbalk.

## Grenzen die zichtbaar blijven

- De tool berekent geen CO₂- of gewichtsmalus uit eigen tabellen. De gebruiker moet beide bedragen officieel controleren of de volledige officiële registratie-uitkomst overnemen.
- Gepubliceerde keuringstarieven zijn brongegevens van het centrum, geen offerte of beschikbaarheidsgarantie. De datum van toepassing en het updateveld worden ongewijzigd getoond. Oude brondata worden niet als recent gepresenteerd.
- Een camper krijgt geen CV-schatting volgens de personenautoformule. Zonder officiële CV-waarde of officiële totale registratiekosten blijft dit onderdeel open.
- Niet-EU-invoer, DROM-invoer, individuele toelatingssituaties, verbouwde voertuigen, collection-status en voertuigen boven 3,5 ton krijgen geen standaardvrijgave.
- Er is geen registratie bij France Titres ingediend en er is geen vergelijking met een representatieve verzameling werkelijk afgeronde dossiers van een specialist uitgevoerd. Dat beperkt de zekerheid over praktijkacceptatie.
- De printfunctie bevat voertuiggegevens, voorbereiding, gekozen centrum, bronverwijzingen en begroting. Een afgedrukte PDF is nog niet op alle browsers en papierformaten visueel beoordeeld.

## Technische controles en onderhoud

De regressiesuite omvat 28 tests voor wettelijke grensgevallen, onbekende gegevens, typeafhankelijke routes, begrotingsoptelling, bronnormalisatie en toekomstige of ongeldige keuringstarieven. TypeScript, lint en de productiebuild worden gecontroleerd bij deze wijziging.

Next.js 14.2.5 uit de baseline valt binnen gepubliceerde kwetsbare versies voor App Router/RSC. De testversie gebruikt 15.5.29, de nieuwste 15.x-versie die op 07-12-2026 in het npm-register werd aangetroffen. Zie het [officiële beveiligingsadvies van 08-04-2026](https://github.com/vercel/next.js/security/advisories/GHSA-q4gf-8mx6-v5v3) en het [advies van 14-10-2026](https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw). Dit is geen algemene garantie tegen alle beveiligingsproblemen.

Bronnen zijn gecontroleerd op 07-12-2026. Er is geen automatische wetsmonitor ingebouwd. Wijzigingen in belastingtarieven, procedures en toelatingseisen vereisen hercontrole; de jaargrens voorkomt stilzwijgend doorrekenen met 2026-tarieven in 2027.
