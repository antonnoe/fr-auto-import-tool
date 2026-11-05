# CLAUDE.md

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
