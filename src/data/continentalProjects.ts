import type {
  OfficialPipelineProject,
  OfficialPipelineSource,
  Project,
} from '../types/capital';
import { getJurisdiction, resolveCanonicalJurisdiction } from './globalJurisdictions';

export const OFFICIAL_PIPELINE_SOURCES: OfficialPipelineSource[] = [
  'AU Agenda 2063 / PIDA',
  'Multilateral / DFI',
  'National Official Agency',
  'Global / Nepal & South Asia',
];

/**
 * Curated database of real continental, DFI, and national public infrastructure
 * pipelines sourced from AUDA-NEPAD PIDA PAP-2, AfDB, AFC, IDC South Africa,
 * World Bank IBRD/IDA, DBSA, EIB Global Gateway, Infrastructure South Africa (ISA),
 * Kenya PPP Directorate, Nigeria ICRC, Zambia PPA, Ghana GIPC, Egypt SCZONE,
 * Morocco MASEN, Senegal APIX, Investment Board Nepal (IBN / NEA / KUKL / DoR),
 * and Indian Urban Local Bodies / Smart City SPVs.
 */
export const OFFICIAL_PIPELINE_PROJECTS: OfficialPipelineProject[] = [
  // --- AU AGENDA 2063 & AUDA-NEPAD PIDA PAP-2 FLAGSHIPS ---
  {
    id: 'au-pida-1',
    name: 'Lobito Corridor Port & Open-Access Railway Modernization (AIHSRN Link)',
    sourceCategory: 'AU Agenda 2063 / PIDA',
    authorityName: 'African Union · AUDA-NEPAD PIDA PAP-2 (S3B/S4A)',
    sponsor: 'AUDA-NEPAD / Lobito Corridor Transit Transport Facilitation Agency (Angola, DRC & Zambia)',
    country: 'Angola, DRC & Zambia',
    jurisdictionKey: 'zm-muni',
    rec: 'SADC',
    sector: 'Transport / logistics',
    stage: 'structuring',
    capexUsdM: 4500,
    financingGap:
      'USD 1.8bn blended concession equity, rolling-stock ECA tranches & Zambia greenfield branch line link',
    summary:
      'Sourced from AUDA-NEPAD PIDA PAP-2: Priority Agenda 2063 integrated railway & Atlantic port corridor connecting Copperbelt critical minerals and agricultural hubs to Benguela/Lobito.',
    agendaAlignment: 'Agenda 2063 Flagship #1 (AIHSRN) · PIDA Priority Action Plan 2',
    recommendedOverlookedCapital: ['NEPAD-IPPF', 'ATIDI', 'US DFC', 'SADC PPDF', 'InfraZamin Zambia'],
    lastVerified: '2026-11-10',
    officialUrl: 'https://www.au-pida.org',
  },
  {
    id: 'au-pida-2',
    name: 'Grand Inga Hydropower Phase 1 & SAPP–EAPP Continental Power Pool',
    sourceCategory: 'AU Agenda 2063 / PIDA',
    authorityName: 'African Union Agenda 2063 · AUDA-NEPAD PIDA PAP-2 (S2B)',
    sponsor: 'Agence pour le Développement et la Promotion du Projet Grand Inga (ADPI-RDC) & AUDA-NEPAD',
    country: 'DRC & South Africa',
    jurisdictionKey: 'cd-prov',
    rec: 'Continental',
    sector: 'Renewable energy',
    stage: 'feasibility',
    capexUsdM: 14250,
    financingGap:
      'USD 85m updated technical/E&S bankability preparation & cross-border wheeling escrow guarantees',
    summary:
      'Sourced from AU Agenda 2063 & PIDA PAP-2: Continental baseload renewable hydro generation (~$14.25bn Phase 1) linking Congo River clean power to SAPP industrial load centers.',
    agendaAlignment: 'Agenda 2063 Flagship #2 (Grand Inga) · Continental Power Systems Master Plan',
    recommendedOverlookedCapital: ['NEPAD-IPPF', 'SADC PPDF', 'AfDB SEFA', 'TCX', 'GEAPP'],
    lastVerified: '2026-11-08',
    officialUrl: 'https://www.au-pida.org',
  },
  {
    id: 'au-pida-3',
    name: 'Abidjan–Lagos Six-Lane Coastal Corridor Highway & Smart Border Posts',
    sourceCategory: 'AU Agenda 2063 / PIDA',
    authorityName: 'AUDA-NEPAD PIDA PAP-2 (S3A) · ECOWAS PPDU',
    sponsor: 'ECOWAS Commission & Abidjan–Lagos Corridor Management Authority (ALCoMA)',
    country: 'Côte d’Ivoire, Ghana, Togo, Benin & Nigeria',
    jurisdictionKey: 'af-continental',
    rec: 'ECOWAS',
    sector: 'Transport / logistics',
    stage: 'structuring',
    capexUsdM: 15620,
    financingGap:
      'USD 620m public-private bridge/viaduct concessions & digitized One-Stop Border Post ICT tranches',
    summary:
      'Sourced from AUDA-NEPAD PIDA PAP-2 (~$15.62bn programme): Five-nation transnational highway spine anchoring West African AfCFTA trade and industrial port integration.',
    agendaAlignment: 'PIDA PAP-2 Anchor Transport Corridor · AfCFTA Priority Spine',
    recommendedOverlookedCapital: ['ECOWAS PPDU', 'EBID', 'Afreximbank', 'BADEA', 'IsDB'],
    lastVerified: '2026-11-05',
    officialUrl: 'https://www.au-pida.org',
  },
  {
    id: 'au-pida-4',
    name: 'Mambilla 3,050 MW Hydroelectric Power Complex & Grid Evacuation',
    sourceCategory: 'AU Agenda 2063 / PIDA',
    authorityName: 'AUDA-NEPAD PIDA PAP-2 (S3A) · Federal Power Ministry',
    sponsor: 'Federal Ministry of Power (Nigeria) & Transmission Company of Nigeria (TCN)',
    country: 'Nigeria',
    jurisdictionKey: 'ng-nat',
    rec: 'ECOWAS',
    sector: 'Renewable energy',
    stage: 'structuring',
    capexUsdM: 5850,
    financingGap:
      'USD 1.4bn concessional civil-works debt, sovereign partial risk guarantee & resettlement escrow',
    summary:
      'Sourced from AUDA-NEPAD PIDA PAP-2 (~$5.85bn PIDA energy register): Flagship 3,050 MW multi-dam hydropower project on the Donga River adding firm renewable baseload to Nigeria & WAPP.',
    agendaAlignment: 'PIDA PAP-2 West Africa Clean Baseload Energy Programme',
    recommendedOverlookedCapital: ['InfraCredit Nigeria', 'IsDB', 'Saudi Fund (SFD)', 'OPEC Fund', 'Afreximbank'],
    lastVerified: '2026-11-12',
    officialUrl: 'https://www.au-pida.org',
  },
  {
    id: 'au-pida-5',
    name: 'Mombasa–Nairobi–Malaba–Kampala–Kigali SGR Regional Freight Backbone',
    sourceCategory: 'AU Agenda 2063 / PIDA',
    authorityName: 'AUDA-NEPAD PIDA PAP-2 · Northern Corridor Transit Authority',
    sponsor: 'Northern Corridor Transit & Transport Coordination Authority (NCTTCA) & Kenya/Uganda/Rwanda Railways',
    country: 'Kenya, Uganda & Rwanda',
    jurisdictionKey: 'ke-nat',
    rec: 'EAC',
    sector: 'Transport / logistics',
    stage: 'structuring',
    capexUsdM: 5200,
    financingGap:
      'USD 1.1bn cross-border Naivasha–Malaba–Kampala rail gap & intermodal inland container depots',
    summary:
      'Sourced from AUDA-NEPAD PIDA PAP-2: Standard Gauge Railway extension completing seamless Indian Ocean-to-Great Lakes freight rail interoperability.',
    agendaAlignment: 'Agenda 2063 Flagship #1 (AIHSRN) · East African Railway Master Plan',
    recommendedOverlookedCapital: ['EADB', 'TDB', 'ATIDI', 'BADEA', 'Japan NEXI'],
    lastVerified: '2026-11-04',
    officialUrl: 'https://www.au-pida.org',
  },
  {
    id: 'au-pida-6',
    name: 'VICMED Lake Victoria–Mediterranean Sea Navigational & Port Spine',
    sourceCategory: 'AU Agenda 2063 / PIDA',
    authorityName: 'African Union PICI · AUDA-NEPAD PIDA PAP-2',
    sponsor: 'Ministry of Transport (Egypt), Uganda Ministry of Works & AUDA-NEPAD PICI',
    country: 'Egypt, Sudan & Uganda',
    jurisdictionKey: 'eg-nat',
    rec: 'COMESA',
    sector: 'Transport / logistics',
    stage: 'feasibility',
    capexUsdM: 12000,
    financingGap:
      'USD 65m Phase 2 hydrographic, environmental & multimodal river-port feasibility grant',
    summary:
      'Sourced from AUDA-NEPAD PICI / PIDA PAP-2 (~$12bn lifecycle): Presidential Infrastructure Champion Initiative creating an integrated Nile–Lake Victoria waterborne freight & passenger corridor.',
    agendaAlignment: 'African Union PICI Presidential Champion Initiative · Agenda 2063',
    recommendedOverlookedCapital: ['NEPAD-IPPF', 'AfDB AWF', 'ADFD', 'Kuwait Fund', 'Afreximbank'],
    lastVerified: '2026-11-01',
    officialUrl: 'https://www.au-pida.org',
  },
  {
    id: 'au-pida-7',
    name: 'Praia–Dakar–Abidjan Multimodal Maritime & Highway Corridor',
    sourceCategory: 'AU Agenda 2063 / PIDA',
    authorityName: 'AUDA-NEPAD PIDA PAP-2 (S2B) · ECOWAS PPDU',
    sponsor: 'ECOWAS Commission & Member State Maritime / Highway Ministries',
    country: 'Cabo Verde, Senegal, Guinea & Côte d’Ivoire',
    jurisdictionKey: 'sn-nat',
    rec: 'ECOWAS',
    sector: 'Transport / logistics',
    stage: 'feasibility',
    capexUsdM: 21070,
    financingGap:
      'USD 48m maritime cabotage feeder study & priority border-bridge PPP structuring grant',
    summary:
      'Sourced from AUDA-NEPAD PIDA PAP-2 (~$21.07bn multi-phase programme): Combines West African coastal shipping modernization with Senegal–Guinea–Abidjan road corridor completion.',
    agendaAlignment: 'PIDA PAP-2 West Africa Multimodal Corridor',
    recommendedOverlookedCapital: ['ECOWAS PPDU', 'EBID', 'BOAD', 'EIB Global Gateway', 'Invest International D2B'],
    lastVerified: '2026-10-30',
    officialUrl: 'https://www.au-pida.org',
  },
  {
    id: 'au-pida-8',
    name: 'Palambo Transboundary Multi-Purpose Dam & Congo Basin Water Scheme',
    sourceCategory: 'AU Agenda 2063 / PIDA',
    authorityName: 'AUDA-NEPAD PIDA PAP-2 (S2A/S2B) · CICOS / AIP Water',
    sponsor: 'International Commission of the Congo-Oubangui-Sangha Basin (CICOS)',
    country: 'Central African Republic & DRC',
    jurisdictionKey: 'cd-prov',
    rec: 'ECCAS',
    sector: 'Water & sanitation',
    stage: 'feasibility',
    capexUsdM: 380,
    financingGap:
      'USD 15m transboundary hydrology update, dam safety feasibility & climate-resilience grant',
    summary:
      'Sourced from AUDA-NEPAD PIDA PAP-2 & AIP Water Register: Multi-purpose dam on the Ubangi River combining climate-resilient bulk water regulation, navigation support, and clean hydro.',
    agendaAlignment: 'PIDA PAP-2 Transboundary Water · Continental Africa Water Investment Programme',
    recommendedOverlookedCapital: ['AfDB AWF', 'BDEAC', 'GEF-8', 'Adaptation Fund', 'NEPAD-IPPF'],
    lastVerified: '2026-10-28',
    officialUrl: 'https://www.au-pida.org',
  },

  // --- MULTILATERAL & DFI OFFICIAL PROJECT REGISTRIES (AfDB, AFC, WB, DBSA, EIB) ---
  {
    id: 'dfi-afdb-1',
    name: 'AfDB African Water Facility — Secondary Cities NRW & Sanitation Programme',
    sourceCategory: 'Multilateral / DFI',
    authorityName: 'African Development Bank · African Water Facility (2026 Strategy)',
    sponsor: 'African Water Facility (AfDB) & Participating East/Central Municipal Water Utilities',
    country: 'Kenya, Tanzania, Uganda & Cameroon',
    jurisdictionKey: 'ke-muni',
    rec: 'COMESA',
    sector: 'Water & sanitation',
    stage: 'feasibility',
    capexUsdM: 215,
    financingGap:
      'USD 42m grant/concessional DMA smart metering capex & county utility credit wrap',
    summary:
      'Sourced from AfDB / AWF 2026–2030 Operations: Multi-utility turnaround programme cutting non-revenue water losses below 22% with resilient bulk intakes and faecal sludge treatment.',
    agendaAlignment: 'AfDB High-5s · African Water Facility 2026–2030 Pipeline',
    recommendedOverlookedCapital: ['AfDB AWF', 'AfDB UMDF', 'Invest International DRIVE', 'WaterEquity', 'Dhamana'],
    lastVerified: '2026-11-12',
    officialUrl: 'https://www.africanwaterfacility.org',
  },
  {
    id: 'dfi-afdb-2',
    name: 'AfDB Infrastructure Governance & Green Freight Reform Package',
    sourceCategory: 'Multilateral / DFI',
    authorityName: 'African Development Bank Board Approval (2026)',
    sponsor: 'National Treasury of South Africa & Transnet Freight Rail / Infrastructure SA',
    country: 'South Africa',
    jurisdictionKey: 'za-nat',
    rec: 'SADC',
    sector: 'Transport / logistics',
    stage: 'transaction',
    capexUsdM: 504,
    financingGap:
      'R3.2bn private third-party freight rail rolling-stock debt & grid wheeling SPV equity',
    summary:
      'Sourced from AfDB Board Approvals (Oct/Nov 2026, USD 503.75m): Unlocks private-sector participation across electricity transmission, open-access rail corridors, and bulk water governance.',
    agendaAlignment: 'AfDB Green Growth & Private Infrastructure Reform Compact',
    recommendedOverlookedCapital: ['DBSA Green Fund', 'Old Mutual IDEAS', 'Futuregrowth', 'STANLIB Infrastructure'],
    lastVerified: '2026-11-18',
    officialUrl: 'https://www.afdb.org',
  },
  {
    id: 'dfi-afc-1',
    name: 'Africa Finance Corporation (AFC) — Lobito Rail & Clean Industrial Power Programme',
    sourceCategory: 'Multilateral / DFI',
    authorityName: 'Africa Finance Corporation (AFC) Lead Mandate',
    sponsor: 'Africa Finance Corporation (AFC) & Lobito Corridor Contracting Authorities',
    country: 'Angola, Zambia & DRC',
    jurisdictionKey: 'af-continental',
    rec: 'SADC',
    sector: 'Transport / logistics',
    stage: 'structuring',
    capexUsdM: 1200,
    financingGap:
      'USD 450m long-tenor concession debt, political risk wrap & feeder-grid equity',
    summary:
      'AFC-led development & syndicated financing programme linking open-access rail spurs in Zambia/Angola with clean industrial power and dry-port cold logistics.',
    agendaAlignment: 'AFC Continental Infrastructure Development & AfCFTA Supply Chain',
    recommendedOverlookedCapital: ['AFC', 'US DFC', 'ATIDI', 'TDB Group', 'AfDB SEFA'],
    lastVerified: '2026-11-20',
    officialUrl: 'https://www.africafc.org',
  },
  {
    id: 'dfi-wb-1',
    name: 'World Bank ASCENT / Mission 300 — Regional Solar Microgrids & BESS Scale-Up',
    sourceCategory: 'Multilateral / DFI',
    authorityName: 'World Bank Group IDA · ASCENT Regional MPA',
    sponsor: 'National Rural Electrification Agencies (ANSER DRC, REA Zambia, REREC Kenya) & World Bank IDA',
    country: 'DRC, Zambia & Kenya',
    jurisdictionKey: 'cd-prov',
    rec: 'COMESA',
    sector: 'Renewable energy',
    stage: 'structuring',
    capexUsdM: 680,
    financingGap:
      'USD 190m local-currency private developer debt, TCX FX hedges & results-based grants',
    summary:
      'Sourced from World Bank Group Operations: Accelerates productive-use solar mini-grids and peri-urban storage with standardized performance-based connection subsidies.',
    agendaAlignment: 'World Bank + AfDB Mission 300 Target (300m People Connected)',
    recommendedOverlookedCapital: ['GEAPP', 'Acumen H2R', 'IKEA Foundation', 'TCX', 'EDFI ElectriFI'],
    lastVerified: '2026-11-15',
    officialUrl: 'https://projects.worldbank.org',
  },
  {
    id: 'dfi-wb-2',
    name: 'World Bank Douala–Bangui Economic Corridor Road & Trade Package (P513683)',
    sourceCategory: 'Multilateral / DFI',
    authorityName: 'World Bank Group Board Approval (P513683 · Phase 1)',
    sponsor: 'Ministry of Public Works (Cameroon) & Ministry of Equipment (CAR)',
    country: 'Cameroon & Central African Republic',
    jurisdictionKey: 'cm-nat',
    rec: 'ECCAS',
    sector: 'Transport / logistics',
    stage: 'transaction',
    capexUsdM: 420,
    financingGap:
      'USD 115m climate-resilient pavement strengthening, border logistics dry port & axle weighbridges',
    summary:
      'Sourced from World Bank Approved Pipeline (P513683): Rehabilitates and upgrades critical Central African regional freight links from Douala port into landlocked CEMAC markets.',
    agendaAlignment: 'World Bank Central Africa Corridor Resilience · CEMAC',
    recommendedOverlookedCapital: ['BDEAC', 'BADEA', 'OPEC Fund', 'EIB Global Gateway', 'AFD'],
    lastVerified: '2026-11-14',
    officialUrl: 'https://projects.worldbank.org/en/projects-operations/project-detail/P513683',
  },
  {
    id: 'dfi-wb-3',
    name: 'World Bank RETRADE-SA Zambia–Malawi Power Interconnector (MPA Phase 4)',
    sourceCategory: 'Multilateral / DFI',
    authorityName: 'World Bank IDA · Southern African Power Pool RETRADE-SA',
    sponsor: 'ZESCO Limited (Zambia), ESCOM (Malawi) & Southern African Power Pool',
    country: 'Zambia & Malawi',
    jurisdictionKey: 'zm-soe',
    rec: 'SADC',
    sector: 'Renewable energy',
    stage: 'structuring',
    capexUsdM: 395,
    financingGap:
      'USD 92m 400kV cross-border transmission EPC tranche & SAPP wheeling security escrow',
    summary:
      'Sourced from World Bank Procurement & Operations Portal: Links Zambian & East/Southern power grids to balance seasonal hydro shortfalls via clean regional electricity trade.',
    agendaAlignment: 'World Bank RETRADE-SA Multi-Phase Programmatic Approach',
    recommendedOverlookedCapital: ['SADC PPDF', 'InfraZamin Zambia', 'ATIDI', 'Norfund', 'DBSA'],
    lastVerified: '2026-11-11',
    officialUrl: 'https://projects.worldbank.org',
  },
  {
    id: 'dfi-dbsa-1',
    name: 'DBSA Municipal Water Reuse & Biogas Embedded Generation Facility',
    sourceCategory: 'Multilateral / DFI',
    authorityName: 'Development Bank of Southern Africa (DBSA Infrastructure Fund)',
    sponsor: 'Development Bank of Southern Africa (DBSA) & Participating South African Municipalities',
    country: 'South Africa',
    jurisdictionKey: 'za-muni',
    rec: 'SADC',
    sector: 'Water & sanitation',
    stage: 'structuring',
    capexUsdM: 310,
    financingGap:
      'R1.4bn blended first-loss grant + DBSA concessional tranche to protect municipal tariffs',
    summary:
      'Sourced from DBSA Municipal Portfolio: Industrial effluent reclamation paired with wastewater anaerobic biogas cogeneration across secondary South African municipalities.',
    agendaAlignment: 'DBSA Infrastructure Fund · Just Energy & Water Transition',
    recommendedOverlookedCapital: ['DBSA Green Fund', 'National Treasury BFI', 'SA Mining SLP', 'Mahlako', 'Futuregrowth'],
    lastVerified: '2026-11-14',
    officialUrl: 'https://www.dbsa.org',
  },
  {
    id: 'dfi-eib-1',
    name: 'EIB Team Europe Global Gateway — Green Hydrogen & Coastal Desalination Hub',
    sourceCategory: 'Multilateral / DFI',
    authorityName: 'European Investment Bank · EU Global Gateway Africa',
    sponsor: 'SCZONE (Egypt), Northern Cape Dev Agency (SA) & EU Global Gateway',
    country: 'South Africa & Egypt',
    jurisdictionKey: 'za-nat',
    rec: 'Continental',
    sector: 'Renewable energy',
    stage: 'feasibility',
    capexUsdM: 1450,
    financingGap:
      'USD 340m common-user seawater desalination, port export jetty & high-voltage collector grid',
    summary:
      'Sourced from EIB Global Gateway Registry: Common-user water and export port infrastructure de-risking private-sector green ammonia production along African coastal SEZs.',
    agendaAlignment: 'EU–Africa Global Gateway Flagship Investment Package',
    recommendedOverlookedCapital: ['EIB Global Gateway', 'Invest International DRIVE', 'CDP Italy', 'CIF', 'TCX'],
    lastVerified: '2026-11-09',
    officialUrl: 'https://www.eib.org',
  },

  // --- NATIONAL OFFICIAL INFRASTRUCTURE AGENCIES ACROSS AFRICA ---
  {
    id: 'nat-za-1',
    name: 'Infrastructure SA / DWS — uMkhomazi Water Project Phase 1 (uMWP-1 SIP)',
    sourceCategory: 'National Official Agency',
    authorityName: 'Infrastructure South Africa (ISA) · Dept. of Water & Sanitation',
    sponsor: 'Trans-Caledon Tunnel Authority (TCTA) & Department of Water and Sanitation (DWS)',
    country: 'South Africa',
    jurisdictionKey: 'za-soe',
    rec: 'SADC',
    sector: 'Water & sanitation',
    stage: 'transaction',
    capexUsdM: 1540,
    financingGap:
      'R9.2bn off-budget commercial institutional debt + BFI co-funding for raw-water transfer tunnel',
    summary:
      'Sourced from Infrastructure SA Gazetted SIP Register (est. R27.5bn): Smithfield Dam and 33km bulk tunnel securing KwaZulu-Natal coastal industrial and municipal water supply.',
    agendaAlignment: 'South Africa NIP 2050 · Gazetted Strategic Integrated Project (SIP)',
    recommendedOverlookedCapital: ['Futuregrowth', 'GIPF', 'National Treasury BFI', 'AfDB AWF', 'JSE Green Bonds'],
    lastVerified: '2026-11-17',
    officialUrl: 'https://www.tcta.co.za',
  },
  {
    id: 'nat-za-2',
    name: 'Infrastructure SA / Transnet — Boegoebaai Green Hydrogen Port & Rail SEZ (SIP)',
    sourceCategory: 'National Official Agency',
    authorityName: 'Infrastructure South Africa (ISA) · Northern Cape Economic Agency',
    sponsor: 'Transnet National Ports Authority (TNPA) & Northern Cape Development Agency',
    country: 'South Africa',
    jurisdictionKey: 'za-soe',
    rec: 'SADC',
    sector: 'Renewable energy',
    stage: 'feasibility',
    capexUsdM: 2900,
    financingGap:
      'R450m port breakwater & heavy-haul rail feasibility + sovereign climate-blending tranche',
    summary:
      'Sourced from Infrastructure SA National Register: Deep-water port, dedicated solar/wind transmission corridor, and Northern Cape Special Economic Zone supporting export green hydrogen.',
    agendaAlignment: 'South Africa Green Hydrogen Commercialization Strategy · NIP 2050',
    recommendedOverlookedCapital: ['Invest International D2B', 'EIB Global Gateway', 'KfW', 'CIF', 'ARM-Harith'],
    lastVerified: '2026-11-16',
    officialUrl: 'https://www.infrastructuresa.org',
  },
  {
    id: 'nat-za-idc',
    name: 'IDC South Africa — Saldanha & Northern Cape Green Hydrogen Common-User Desalination & Corridor',
    sourceCategory: 'National Official Agency',
    authorityName: 'Industrial Development Corporation of South Africa (IDC)',
    sponsor: 'Industrial Development Corporation of South Africa (IDC)',
    country: 'South Africa',
    jurisdictionKey: 'za-soe',
    rec: 'SADC',
    sector: 'Water & sanitation',
    stage: 'feasibility',
    capexUsdM: 640,
    financingGap:
      'R3.8bn blended sovereign climate grant + off-balance-sheet industrial water & port pipe SPV debt',
    summary:
      'IDC-promoted common-user seawater desalination, brine outfall, and export ammonia pipeline corridor serving Saldanha Bay and Western Cape industrial clusters.',
    agendaAlignment: 'IDC Green Hydrogen Mandate · South Africa JET-IP Corridor',
    recommendedOverlookedCapital: ['IDC', 'DBSA', 'KfW', 'CIF', 'Invest International D2B'],
    lastVerified: '2026-11-20',
    officialUrl: 'https://www.idc.co.za',
  },
  {
    id: 'nat-ke-1',
    name: 'Kenya PPP Directorate — Rironi–Nakuru–Mau Summit Highway DBFO',
    sourceCategory: 'National Official Agency',
    authorityName: 'National Treasury Kenya · PPP Directorate · KeNHA',
    sponsor: 'Kenya National Highways Authority (KeNHA)',
    country: 'Kenya',
    jurisdictionKey: 'ke-nat',
    rec: 'EAC',
    sector: 'Transport / logistics',
    stage: 'transaction',
    capexUsdM: 1350,
    financingGap:
      'USD 380m KES-indexed annuity tranche, toll revenue guarantee & long-dated local pension debt',
    summary:
      'Sourced from Kenya PPP Directorate Official Pipeline: Upgrading 175km of Kenya’s primary Northern Corridor A8 highway into a dual-carriageway under a Design-Build-Finance-Operate concession.',
    agendaAlignment: 'Kenya PPP Act 2021 · Vision 2030 Trunk Highway Spine',
    recommendedOverlookedCapital: ['KEPFIC', 'Dhamana', 'ATIDI', 'EADB', 'Meridiam'],
    lastVerified: '2026-11-15',
    officialUrl: 'https://pppunit.go.ke',
  },
  {
    id: 'nat-ke-2',
    name: 'Kenya PPP Directorate — Menengai Geothermal IPPs & Mzima II Bulk Water Pipeline',
    sourceCategory: 'National Official Agency',
    authorityName: 'National Treasury Kenya · PPP Directorate',
    sponsor: 'Geothermal Development Company (GDC) & Coast Water Works Development Agency',
    country: 'Kenya',
    jurisdictionKey: 'ke-soe',
    rec: 'EAC',
    sector: 'Water & sanitation',
    stage: 'structuring',
    capexUsdM: 490,
    financingGap:
      'USD 135m KES-denominated senior project debt + county off-take liquidity guarantee',
    summary:
      'Sourced from Kenya PPP Directorate Pipeline: Combines Mzima II bulk coastal water security expansion with Menengai 35MW clean baseload geothermal IPP expansion phases.',
    agendaAlignment: 'Kenya Vision 2030 · PPP Directorate Priority Water & Steam Bundle',
    recommendedOverlookedCapital: ['KEPFIC', 'Dhamana', 'ATIDI', 'Frontier Energy', 'OPEC Fund'],
    lastVerified: '2026-11-11',
    officialUrl: 'https://pppunit.go.ke',
  },
  {
    id: 'nat-ke-3',
    name: 'Kenya PPP Directorate — Galana Kulalu Food Security & Bulk Irrigation PPP',
    sourceCategory: 'National Official Agency',
    authorityName: 'National Treasury Kenya · PPP Directorate · NIA',
    sponsor: 'National Irrigation Authority (NIA Kenya)',
    country: 'Kenya',
    jurisdictionKey: 'ke-nat',
    rec: 'EAC',
    sector: 'Climate adaptation',
    stage: 'structuring',
    capexUsdM: 285,
    financingGap:
      'USD 95m bulk canal storage civil capex + solar pumping concessional tranche',
    summary:
      'Sourced from Kenya PPP Directorate Active Pipeline: Large-scale climate-resilient bulk irrigation infrastructure structuring private agro-logistics operators alongside public water works.',
    agendaAlignment: 'Kenya Bottom-Up Economic Transformation Agenda · PPP Pipeline',
    recommendedOverlookedCapital: ['EDFI AgriFI', 'KCB Green', 'Hilton Foundation', 'IFAD / Adaptation Fund', 'TDB'],
    lastVerified: '2026-11-09',
    officialUrl: 'https://pppunit.go.ke',
  },
  {
    id: 'nat-ng-1',
    name: 'Nigeria ICRC / NSIA — Lagos–Abuja Green Rail Hub & Captive Solar SEZ',
    sourceCategory: 'National Official Agency',
    authorityName: 'Infrastructure Concession Regulatory Commission (ICRC) · NSIA',
    sponsor: 'Nigeria Sovereign Investment Authority (NSIA) & Federal Ministry of Transportation',
    country: 'Nigeria',
    jurisdictionKey: 'ng-nat',
    rec: 'ECOWAS',
    sector: 'Transport / logistics',
    stage: 'feasibility',
    capexUsdM: 980,
    financingGap:
      'USD 310m Naira-guaranteed infrastructure bonds (InfraCredit) & captive solar substation debt',
    summary:
      'Sourced from Nigeria ICRC Outline Business Case (OBC) Register: Federal PPP intermodal dry-port logistics nodes paired with dedicated commercial solar mini-grid power.',
    agendaAlignment: 'Nigeria NIIMP · ICRC Federal Concession Pipeline',
    recommendedOverlookedCapital: ['InfraCredit Nigeria', 'ARM-Harith', 'IsDB', 'Afreximbank', 'Access Bank'],
    lastVerified: '2026-11-06',
    officialUrl: 'https://www.icrc.gov.ng',
  },
  {
    id: 'nat-zm-1',
    name: 'Zambia MoF / PPA — Kafue Gorge Hydro Optimization & Lusaka Bulk Water PPP',
    sourceCategory: 'National Official Agency',
    authorityName: 'Ministry of Finance & National Planning · Zambia PPP Agency',
    sponsor: 'ZESCO Limited & Lusaka Water Supply and Sanitation Company (LWSC)',
    country: 'Zambia',
    jurisdictionKey: 'zm-soe',
    rec: 'SADC',
    sector: 'Water & sanitation',
    stage: 'structuring',
    capexUsdM: 2000,
    financingGap:
      'USD 185m ZMW local-currency debt wrap (InfraZamin), solar drought diversification & water distribution capex',
    summary:
      'Sourced from Zambia MoF / Kafue Gorge Infrastructure Registry (~$2bn Upper/Lower ecosystem): Stabilizes drought-exposed hydro output with complementary utility solar and urban bulk water.',
    agendaAlignment: 'Zambia 8th National Development Plan · Energy & Water Diversification',
    recommendedOverlookedCapital: ['InfraZamin Zambia', 'BADEA', 'InfraCo Africa', 'SADC PPDF', 'PIDG TA'],
    lastVerified: '2026-11-03',
    officialUrl: 'https://www.mofnp.gov.zm',
  },
  {
    id: 'nat-gh-1',
    name: 'Ghana GIPC / MoF — Greater Accra Coastal Sanitation & Drainage Resilience',
    sourceCategory: 'National Official Agency',
    authorityName: 'Ghana Investment Promotion Centre · Ministry of Finance PID',
    sponsor: 'Ministry of Sanitation and Water Resources & Greater Accra Metropolitan Assemblies',
    country: 'Ghana',
    jurisdictionKey: 'gh-muni',
    rec: 'ECOWAS',
    sector: 'Climate adaptation',
    stage: 'feasibility',
    capexUsdM: 240,
    financingGap:
      'USD 65m grant/concessional coastal retention basins + municipal waste-to-biogas equity',
    summary:
      'Sourced from Ghana GIPC / National Investment Register: Urban flood attenuation channels, nature-based mangrove buffers, and automated faecal sludge valorization.',
    agendaAlignment: 'Ghana Infrastructure Plan · Greater Accra Climate Resilience',
    recommendedOverlookedCapital: ['Adaptation Fund', 'Hilton Foundation', 'IUCN BNCFF', 'EBID', 'Invest International DRIVE'],
    lastVerified: '2026-10-27',
    officialUrl: 'https://www.gipc.gov.gh',
  },
  {
    id: 'nat-eg-1',
    name: 'Egypt SCZONE / TSFE — Ain Sokhna Green Ammonia & Solar Desalination Package',
    sourceCategory: 'National Official Agency',
    authorityName: 'Suez Canal Economic Zone (SCZONE) · Sovereign Fund of Egypt',
    sponsor: 'Suez Canal Economic Zone (SCZONE) & The Sovereign Fund of Egypt (TSFE)',
    country: 'Egypt',
    jurisdictionKey: 'eg-nat',
    rec: 'North Africa',
    sector: 'Renewable energy',
    stage: 'transaction',
    capexUsdM: 2100,
    financingGap:
      'USD 550m shared industrial seawater desalination & green fuel export jetty capex',
    summary:
      'Sourced from Egypt SCZONE Official Pipeline: Ain Sokhna renewable-powered desalination and green ammonia export berths co-anchored by the Sovereign Fund of Egypt (TSFE).',
    agendaAlignment: 'Egypt Vision 2030 · National Desalination & Green Hydrogen Strategy',
    recommendedOverlookedCapital: ['TSFE', 'ADFD', 'IsDB', 'CDP Italy', 'EIB Global Gateway'],
    lastVerified: '2026-11-07',
    officialUrl: 'https://sczone.eg',
  },
  {
    id: 'nat-ma-1',
    name: 'Morocco MASEN — Noor Midelt II & III Solar Storage + Casablanca Desalination',
    sourceCategory: 'National Official Agency',
    authorityName: 'MASEN · Moroccan Ministry of Equipment & Water',
    sponsor: 'MASEN (Moroccan Agency for Sustainable Energy) & ONEE',
    country: 'Morocco',
    jurisdictionKey: 'ma-nat',
    rec: 'North Africa',
    sector: 'Water & sanitation',
    stage: 'transaction',
    capexUsdM: 2150,
    financingGap:
      'USD 290m long-tenor concession debt & agricultural/municipal desalination off-take wrap',
    summary:
      'Sourced from MASEN National Pipeline (>€2bn multi-phase programme): Pairs high-capacity Solar PV + BESS dispatchable power with large-scale seawater desalination combating multi-year drought.',
    agendaAlignment: 'Morocco National Water Plan 2020–2050 & Renewable Strategy',
    recommendedOverlookedCapital: ['Ithmar Capital', 'CIF', 'KfW', 'AFD', 'OPEC Fund'],
    lastVerified: '2026-11-04',
    officialUrl: 'https://www.masen.ma',
  },
  {
    id: 'nat-sn-1',
    name: 'Senegal APIX / CETUD — Dakar All-Electric BRT Phase 2 & Clean Depot Extension',
    sourceCategory: 'National Official Agency',
    authorityName: 'APIX Senegal · CETUD Urban Mobility Authority',
    sponsor: 'CETUD (Conseil Exécutif des Transports Urbains de Dakar) & APIX Senegal',
    country: 'Senegal',
    jurisdictionKey: 'sn-nat',
    rec: 'ECOWAS',
    sector: 'Transport / logistics',
    stage: 'structuring',
    capexUsdM: 148,
    financingGap:
      'EUR 45m local XOF electric-bus battery lease facility & solar microgrid depot extension',
    summary:
      'Sourced from APIX / CETUD Registry (€135m baseline Phase 1/2): Expands Sub-Saharan Africa’s flagship all-electric 18.3km Dakar BRT network with blended EAIF/FONSIS/carbon revenues.',
    agendaAlignment: 'Senegal Vision 2050 · CETUD Clean Urban Mobility',
    recommendedOverlookedCapital: ['BOAD', 'Shell Foundation', 'ACMI Article 6', 'C40 CFF', 'FONSIS'],
    lastVerified: '2026-10-31',
    officialUrl: 'https://www.cetud.sn',
  },

  // --- GLOBAL / NEPAL & SOUTH ASIA PIPELINES ---
  {
    id: 'np-ibn-1',
    name: 'Upper Karnali / Dudh Koshi Hydropower & Cross-Border Transmission Programme',
    sourceCategory: 'Global / Nepal & South Asia',
    authorityName: 'Nepal Electricity Authority (NEA) · Investment Board Nepal (IBN)',
    sponsor: 'Nepal Electricity Authority (NEA) & Investment Board Nepal (IBN)',
    country: 'Nepal',
    jurisdictionKey: 'np-nat',
    rec: 'South Asia',
    sector: 'Renewable energy',
    stage: 'structuring',
    capexUsdM: 2200,
    financingGap:
      'USD 650m syndicated MDB/ADB sovereign + NIFRA NPR local tranche & cross-border 400kV evacuation equity',
    summary:
      'Sourced from IBN & NEA Nepal Pipeline: Flagship storage and run-of-river clean hydropower with 400kV cross-border transmission export lines.',
    agendaAlignment: 'Nepal 16th Plan · Clean Energy Export & Cross-Border Grid',
    recommendedOverlookedCapital: ['ADB', 'AIIB', 'HIDCL Nepal', 'NIFRA Nepal', 'World Bank IDA'],
    lastVerified: '2026-11-22',
    officialUrl: 'https://ibn.gov.np',
  },
  {
    id: 'np-kukl-1',
    name: 'Kathmandu Valley Water Supply & NRW Modernisation (Melamchi Distribution Phase 2)',
    sourceCategory: 'Global / Nepal & South Asia',
    authorityName: 'Kathmandu Upatyaka Khanepani Limited (KUKL) · Kathmandu Metropolitan City',
    sponsor: 'Kathmandu Upatyaka Khanepani Limited (KUKL) & Kathmandu Metropolitan City',
    country: 'Nepal',
    jurisdictionKey: 'np-muni',
    rec: 'South Asia',
    sector: 'Water & sanitation',
    stage: 'feasibility',
    capexUsdM: 340,
    financingGap:
      'USD 95m ADB/JICA sovereign on-lending + TDF Nepal municipal water distribution NRW metering tranche',
    summary:
      'Sourced from KUKL / Ministry of Water Supply Nepal: Pressure-zone distribution rings, DMA smart bulk metering, and wastewater treatment upgrading across Kathmandu Valley.',
    agendaAlignment: 'Nepal Urban Water Security · KUKL Loss Reduction Compact',
    recommendedOverlookedCapital: ['ADB', 'JICA', 'Town Development Fund (TDF Nepal)', 'WaterEquity'],
    lastVerified: '2026-11-22',
    officialUrl: 'https://www.kathmanduwater.org',
  },
  {
    id: 'np-dor-1',
    name: 'East-West Highway Upgrading & Pokhara–Mugling Transport Corridor',
    sourceCategory: 'Global / Nepal & South Asia',
    authorityName: 'Department of Roads (DoR) · Ministry of Physical Infrastructure and Transport (Nepal)',
    sponsor: 'Department of Roads (DoR) / Ministry of Physical Infrastructure and Transport (Nepal)',
    country: 'Nepal',
    jurisdictionKey: 'np-nat',
    rec: 'South Asia',
    sector: 'Transport / logistics',
    stage: 'transaction',
    capexUsdM: 680,
    financingGap:
      'USD 180m climate-resilient slope stabilization, twin-lane bridge packages & safety ICT tranche',
    summary:
      'Sourced from Nepal DoR / ADB SASEC Corridor Pipeline: Dual-carriageway climate-resilient highway upgrading connecting Prithvi Highway and East-West strategic trade links.',
    agendaAlignment: 'Nepal SASEC Highway Enhancement & Disaster Resilience',
    recommendedOverlookedCapital: ['ADB', 'World Bank IDA', 'AIIB', 'India Eximbank'],
    lastVerified: '2026-11-21',
    officialUrl: 'https://dor.gov.np',
  },
  {
    id: 'in-ulb-1',
    name: 'Pune / Indore 24×7 Metered Water & Municipal Bio-CNG Programme',
    sourceCategory: 'Global / Nepal & South Asia',
    authorityName: 'Smart Cities Mission SPV · SEBI Municipal Bond Programme',
    sponsor: 'Pune / Indore Municipal Corporation (ULB) & Smart City SPV',
    country: 'India',
    jurisdictionKey: 'in-muni',
    rec: 'South Asia',
    sector: 'Water & sanitation',
    stage: 'transaction',
    capexUsdM: 320,
    financingGap:
      'INR 4.5bn SEBI-listed escrowed municipal green bonds + HUDCO/IIFCL long-tenor debt',
    summary:
      'Continuous 24×7 pressurized water supply zones paired with organic-waste Bio-CNG fueling clean urban transit buses via municipal escrow bonds and VGF/state grants.',
    agendaAlignment: 'India AMRUT 2.0 & SEBI Municipal Debt Securities Framework',
    recommendedOverlookedCapital: ['NIIF India', 'IIFCL', 'HUDCO', 'NaBFID', 'ADB'],
    lastVerified: '2026-11-21',
    officialUrl: 'https://smartcities.gov.in',
  },
];

function resolveJurisdictionLabel(official: OfficialPipelineProject): string {
  const canonKey = resolveCanonicalJurisdiction(official.jurisdictionKey);
  const J = getJurisdiction(canonKey);
  if (J && (official.country === J.country || official.country.startsWith(J.country))) {
    return J.label;
  }
  return `${official.country} — ${
    official.sourceCategory === 'AU Agenda 2063 / PIDA'
      ? 'Cross-Border / PIDA'
      : official.sourceCategory === 'Multilateral / DFI'
        ? 'Regional / DFI'
        : official.sourceCategory === 'Global / Nepal & South Asia'
          ? 'National / Sub-National'
          : 'National PPP'
  }`;
}

/**
 * Converts an official AU Agenda 2063 / DFI / National Agency / Nepal & Global
 * project into our platform's native Project format complete with lifecycle stages,
 * readiness score, sponsor/promoter, and structured bankability gaps.
 */
export function buildProjectFromOfficial(
  official: OfficialPipelineProject,
  newId: string = official.id
): Project {
  const jkey = resolveCanonicalJurisdiction(official.jurisdictionKey);
  const jLabel = resolveJurisdictionLabel(official);

  return {
    id: newId,
    jkey,
    name: official.name,
    sponsor: official.sponsor,
    sector: official.sector,
    jurisdiction: jLabel,
    stage: official.stage,
    capex: official.capexUsdM * 1e6,
    currency: 'USD',
    updated: official.lastVerified,
    readiness:
      official.stage === 'transaction'
        ? 74
        : official.stage === 'structuring'
          ? 58
          : 36,
    desc: official.summary,
    sourceCategory: official.sourceCategory,
    authorityName: official.authorityName,
    deliveryModel: official.name.toLowerCase().includes('ppp') || official.name.toLowerCase().includes('concession')
      ? 'ppp-conc'
      : 'state',
    rec: official.rec,
    agendaAlignment: official.agendaAlignment,
    financingGap: official.financingGap,
    recommendedOverlookedCapital: official.recommendedOverlookedCapital,
    stages: [
      {
        name: 'Concept & identification',
        key: 'concept',
        status: 'complete',
        activities: [
          'Official mandate listing',
          'Corridor / site definition',
          'Preliminary capex envelope',
        ],
        completedActivities: [
          'Official mandate listing',
          'Corridor / site definition',
          'Preliminary capex envelope',
        ],
        outputs: `Listed under ${official.authorityName}.`,
      },
      {
        name: 'Pre-feasibility & feasibility',
        key: 'feasibility',
        status: official.stage === 'feasibility' ? 'active' : 'complete',
        activities: [
          'Technical & E&S scoping',
          'Demand / tariff stress model',
          'Legal authority screening',
          'PPF grant application',
        ],
        completedActivities:
          official.stage === 'feasibility'
            ? ['Technical & E&S scoping']
            : [
                'Technical & E&S scoping',
                'Demand / tariff stress model',
                'Legal authority screening',
              ],
        outputs: `Financing focus: ${official.financingGap}`,
      },
      {
        name: 'Structuring & bankability',
        key: 'structuring',
        status:
          official.stage === 'structuring'
            ? 'active'
            : official.stage === 'transaction'
              ? 'complete'
              : 'pending',
        activities: [
          'Blended stack & FX hedge design',
          'Overlooked capital syndication',
          'Credit enhancement / guarantee lock',
        ],
        completedActivities:
          official.stage === 'transaction'
            ? [
                'Blended stack & FX hedge design',
                'Overlooked capital syndication',
              ]
            : [],
        outputs: `Target windows: ${official.recommendedOverlookedCapital.join(', ')}`,
      },
      {
        name: 'Transaction & close',
        key: 'transaction',
        status: official.stage === 'transaction' ? 'active' : 'pending',
        activities: [
          'Execute Mutual NDA & open data room',
          'Negotiate blended term sheet',
          'Close conditions precedent',
        ],
        completedActivities: [],
        outputs: 'Formal NDA, RFI, and term sheet execution in Deal Rooms.',
      },
      {
        name: 'Construction',
        key: 'construction',
        status: 'pending',
        activities: ['EPC mobilization', 'Disbursement milestones'],
        completedActivities: [],
        outputs: 'Implementation monitoring.',
      },
      {
        name: 'Operations',
        key: 'ops',
        status: 'pending',
        activities: ['Commissioning & revenue tracking', 'Refinancing'],
        completedActivities: [],
        outputs: 'Long-term operating yield.',
      },
    ],
    gaps: [
      {
        gap: `Primary gap: ${official.financingGap}`,
        severity: 'critical',
        stage: official.stage === 'feasibility' ? 'Feasibility' : 'Structuring',
        remedy: `Approach overlooked facilities: ${official.recommendedOverlookedCapital.slice(0, 3).join(', ')}`,
        status: 'Open',
      },
      {
        gap: 'FX revenue-to-debt currency mismatch evaluation',
        severity: 'high',
        stage: 'Structuring',
        remedy: 'Evaluate TCX swap or InfraCredit/GuarantCo/Dhamana local-currency guarantee',
        status: 'Open',
      },
      {
        gap: 'Statutory & national PPP legal clearance pack',
        severity: 'high',
        stage: 'Feasibility',
        remedy: `Verify statutory authority under ${jLabel} in Legal & fiscal`,
        status: 'In progress',
      },
    ],
  };
}

/**
 * Pre-built native Project dictionary containing all curated AU Agenda 2063,
 * Multilateral DFI (AfDB, AFC, WB, DBSA, EIB), National Official Agency (incl. IDC SA),
 * and Nepal/India/Global projects in the Capital Intelligence Project format.
 */
export const SOURCED_OFFICIAL_PROJECT_MAP: Record<string, Project> = Object.fromEntries(
  OFFICIAL_PIPELINE_PROJECTS.map((item) => [item.id, buildProjectFromOfficial(item, item.id)])
);
