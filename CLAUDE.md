# CLAUDE.md

## eerst kijken of een andere sessie bezig is

Vóór elk werk in deze repo (bouwen, keuren, pushen), ook als de vraag alleen "status" is:

1. `git fetch --depth 5 origin '+refs/heads/*:refs/remotes/origin/*'`, dan `git for-each-ref --sort=-committerdate refs/remotes/origin --format='%(committerdate:iso) %(refname:short)' | head` en `git log origin/main --since=24.hours --format='%h %ci %s %(trailers:key=Claude-Session,valueonly)'`.
2. Staan er in de afgelopen 24 uur commits van een andere sessie (een andere Claude-Session-link dan de jouwe), op main of op een tak, doe dan niets en meld Anton eerst welke sessie het werk leidt, met de link. Oude takken zonder recente commits, merge-commits van Anton en geautomatiseerde commits (cron, bots, dependabot) tellen niet mee.
3. Een vraag of "status" is geen opdracht om te bouwen.

Aanleiding: op 9-12-2026 bouwden twee chats tegelijk aan recht-infofrankrijk en maakten elkaars werk kapot. Deze regel geldt voor elke sessie, in of buiten een claude.ai-project.


Repo: fr-auto-import-tool

## Wat dit is
Next.js MVP die Nederlandstalige gebruikers stap voor stap begeleidt bij het importeren en inschrijven (immatriculeren) van een Nederlandse of EU-auto, camper (tot 3,5 ton) of aanhanger/caravan (PTAC boven 500 kg) in Frankrijk. Uitkomsten zijn routes A, B, C, D, E en X, met blokkeringsdiagnostiek, actieplan, Franse helperteksten en een voorzichtige kostenschatting (bron: README.md).

## Live adres
Niet in de repo vastgelegd. Lokaal: http://localhost:3000.

## Opbouw
- src/app: layout.tsx, page.tsx, globals.css (één pagina, geen API-routes).
- src/components: IntakeForm, VehicleDataForm, ScenarioButtons, RouteResultPanel, ApplicationRouteLinks, FrenchHelpersPanel.
- src/rules: routeEngine.ts (centrale beslislogica, het bewerkbare regelsbestand) en steps.ts.
- src/content: intake.ts, scenarios.ts, helpers.ts (Franse helperteksten).
- src/lib: types.ts, vehicleCosts.ts (kostenschatting).
- src/data: regionalCvRates2026.json en registrationFees2026.json (brondata 2026).
- tests: routeEngine.test.ts en vehicleCosts.test.ts; scripts/run-tests.sh draait ze.
- .github/workflows/ci.yml.

## Techniek
Next.js 14.2.5 (App Router), React 18.3.1, TypeScript 5.5.3, ESLint 8 met eslint-config-next. Tests met de Node test runner na compileren met tsc (tsconfig.test.json naar .test-dist). Scripts: dev, build, start, lint, test. Node 20 in CI.

## Externe diensten en namen van omgevingsvariabelen
Geen omgevingsvariabelen, geen database, geen eigen backend. Alleen links naar overheidssites (ANTS, DREAL, impots.gouv.fr, France Services, service-public.gouv.fr) en Google Fonts in globals.css.

## Hoe het live gaat
Niet in de repo vastgelegd (geen vercel.json of Pages-configuratie). De workflow ci.yml draait bij push naar main en bij pull requests: npm install, lint, test, build.

## Regels en besluiten
Uit README.md:
- De beslislogica staat centraal in src/rules/routeEngine.ts.
- Buiten scope: niet-EU/USA-import, campers boven 3,5 ton, voertuigen in de collectiecategorie, authenticatie, database, OCR/AI-documentverwerking, directe ANTS-koppeling, betalingen en een admin-dashboard.
- Checks: npm run test, npm run lint, npm run build.

## Laatst nagelopen
Laatst nagelopen: 5 november 2026
