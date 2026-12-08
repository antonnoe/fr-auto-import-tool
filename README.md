# Je Nederlandse auto importeren en immatriculeren in Frankrijk (MVP)

## Nieuwe testversie — 7 december 2026

De nieuwe gebruiksroute heet **Mijn auto op Frans kenteken** en bestaat uit drie schermen: voertuig en situatie, kosten en een persoonlijke stapsgewijze handleiding. De handleiding noemt per stap de acties, documenten, instantie en het criterium om de stap af te vinken. Voor keuringen is een locatie-assistent geïntegreerd met DGCCRF-prijzen, adressen en contactlinks. RDW en de Franse gemeente-API vullen beschikbare gegevens aan; handmatige invoer blijft mogelijk.

De testversie wordt afzonderlijk ontwikkeld in pull request [#12](https://github.com/antonnoe/fr-auto-import-tool/pull/12). Dit is geen productievrijgave. De resultaten en beperkingen van de inhoudelijke toetsing staan in [docs/VALIDATIE.md](docs/VALIDATIE.md). De eerder beschreven MVP-componenten hieronder blijven bewaard als baseline; de startpagina gebruikt nu `ImportWizard`.

De technische basis van de testversie is bijgewerkt naar Next.js 15.5.29 vanwege beveiligingsadviezen voor de oorspronkelijke 14.2.5-versie. De React-versies blijven behouden. De bestaande WordPress-publicaties worden door deze wijziging niet aangepast.

Een eenvoudige Next.js MVP die Nederlandstalige gebruikers stap-voor-stap begeleidt bij import/inschrijving van specifieke voertuigen in Frankrijk.

## Wat is geïmplementeerd

- Guided intake flow in het Nederlands.
- Centrale route-engine met één bewerkbaar regelsbestand.
- Voorzichtige lokale kostenschatting met 2026 brondata en disclaimerblok.
- Route-uitkomsten: A, B, C, D, E en X.
- Blokkeringsdiagnostiek voor:
  - ontbrekende quitus fiscal
  - ontbrekende/verlopen contrôle technique
  - ontbrekend adresbewijs
  - ontbrekend conformiteitsdocument
  - mismatch naam/adres/documenten
- Actieplan per stap met:
  - wat nu te doen
  - waar dit te doen
  - benodigde documenten
  - veelgemaakte fout
- Franse helperteksten:
  - korte mail aan garage
  - korte mail voor COC
  - kort telefoonscript voor CT
  - korte uitleg voor garage/balie
- Voorbeeldscenario’s om snel routes te demonstreren.
- Node test runner via `npm run test`.

## Scope in deze MVP

Ondersteund:
- Personenauto’s uit Nederland / EU
- Campers t/m 3.5 ton
- Aanhangers/caravans met PTAC > 500 kg

Buiten scope:
- Niet-EU/USA import
- Campers > 3.5 ton
- Voertuigen in collection-categorie
- Authenticatie, database, OCR/AI documentverwerking
- Directe ANTS-koppeling, betalingen, admin-dashboard

## Techniek

- Next.js (App Router)
- TypeScript
- ESLint via `next lint`
- Gescheiden structuur:
  - `src/app`
  - `src/components`
  - `src/lib`
  - `src/rules`
  - `src/content`

Belangrijk: de beslislogica staat centraal in `src/rules/routeEngine.ts`.

## Lokaal draaien

Vereisten:
- Node.js 18.17+ (of 20 LTS)
- npm 9+

Installeren en starten:

```bash
npm install
npm run dev
```

Open daarna: `http://localhost:3000`

Checks:

```bash
npm run test
npm run lint
npm run build
```

## Bekende omgevingsbeperking in Codex-runner

In sommige afgeschermde omgevingen kan `npm install` falen met `403 Forbidden` door registry/security policy. In dat geval is alleen een statische code-audit mogelijk; op een normale lokale machine met toegang tot `registry.npmjs.org` zouden install/lint/build moeten werken.

## Beperkingen / volgende stappen

- Geen juridische garantie; gebruiker moet altijd officiële validatie doen.
- Regels zijn vereenvoudigd voor MVP-doeleinden.
- Nog geen persistente opslag of dossier-export (PDF/print).
- Nog geen meertalige UI-instellingen (nu: Nederlands met Franse templates).
