export const CHECKED_ON = '2026-12-07';

export const sources = {
  registration: { name: 'Service-Public · Inschrijving bij verhuizing', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F34300', updated: '26-02-2026' },
  movingDeadline: { name: 'Service-Public · Aanvraagtermijn bij vestiging', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F10519', updated: '26-02-2026' },
  fiscalPower: { name: 'Légifrance · Fiscale pk (L421-14 en L421-16)', url: 'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000044603283', updated: 'geldig sinds 01-01-2022' },
  ageReduction: { name: 'Légifrance · Tienjaarskorting (L421-45)', url: 'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000044603205', updated: 'geldig sinds 01-01-2022' },
  regionalRates: { name: 'Service-Public · Regionale tarieven 2026', url: 'https://www.service-public.gouv.fr/particuliers/actualites/A18021', updated: '26-02-2026' },
  fees: { name: 'Service-Public · Kosten carte grise', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F19211', updated: '08-09-2026' },
  simulator: { name: 'Service-Public · Officiële kostensimulator', url: 'https://www.service-public.gouv.fr/simulateur/calcul/cout-certificat-immatriculation?lang=fr', updated: '30-11-2026' },
  quitus: { name: 'DGFiP · Quitus fiscal per departement', url: 'https://www.impots.gouv.fr/vous-etes-un-particulier-et-vous-souhaitez-obtenir-un-quitus-fiscal', updated: '20-10-2026' },
  vat: { name: 'Service-Public · Btw bij aankoop in de EU', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2991', updated: 'actualisatiedatum niet vastgelegd' },
  trailer: { name: 'Service-Public · Aanhanger en caravan', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F21112', updated: '11-03-2026' },
  rdw: { name: 'RDW · Open voertuiggegevens', url: 'https://www.rdw.nl/over-rdw/dienstverlening/open-data/algemene-informatie', updated: 'actualisatiedatum niet vermeld' },
  export: { name: 'RDW · Voertuig exporteren', url: 'https://www.rdw.nl/invoeren-exporteren-doorvoeren/voertuig-exporteren', updated: 'actualisatiedatum niet vermeld' },
  geography: { name: 'Etalab · Gemeenten op postcode', url: 'https://geo.api.gouv.fr/decoupage-administratif/communes', updated: 'actualisatiedatum niet vermeld' },
  temporary: { name: 'Service-Public · CPI en CPI WW', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F16542', updated: '01-01-2026' },
  inspectionPrices: { name: 'DGCCRF · Keuringscentra en gepubliceerde tarieven', url: 'https://prix.conso.gouv.fr/controle-technique/donnees-publiques', updated: 'actualisatiedatum niet vermeld; per centrum getoond' }
} as const;

export const officialLinks = {
  ants: 'https://immatriculation.ants.gouv.fr/',
  professional: 'https://immatriculation.ants.gouv.fr/services-et-formulaires/geolocaliser-des-professionnels-habilites-a-limmatriculation',
  services: 'https://www.france-services.gouv.fr/le-reseau',
  dreal: 'https://www.ecologie.gouv.fr/services-deconcentres-du-ministere'
};
