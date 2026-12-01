import {
  COVERAGE,
  DELIVERY_MODELS,
  geoFit,
  geoHit,
  getJurisdiction,
  getLegalProfile,
  isPPPModel,
  LEGAL_STATUS_LABELS,
  resolveCanonicalJurisdiction,
} from '../data/globalJurisdictions';
import { getCurrencySpec, getCurrencySymbol } from './currencies';
import type {
  CapitalProvider,
  ConsortiumState,
  EpcContractor,
  FinancingScenario,
  PrepCheck,
  PrepDataSection,
  PrepDataValues,
  PrepDocRecord,
  PrepState,
  PrepTask,
  PrepTaskStatus,
  Project,
  ProviderMandate,
  StageKey,
} from '../types/capital';

export interface PrepTaskTemplate {
  k: string;
  stage: StageKey;
  name: string;
  cat: PrepTask['cat'];
  owner: string;
  req: boolean;
  auth?: boolean;
  ppp?: boolean;
}

export const PREP_TASKS_BASE: PrepTaskTemplate[] = [
  { k: 'c1', stage: 'concept', name: 'Needs & demand assessment', cat: 'Technical', owner: 'Project team', req: true },
  { k: 'c2', stage: 'concept', name: 'Preliminary options analysis', cat: 'Technical', owner: 'Project team', req: true },
  { k: 'c3', stage: 'concept', name: 'Site identification & land status', cat: 'Technical', owner: 'Planning & GIS', req: true },
  { k: 'c4', stage: 'concept', name: 'Institutional & delivery mapping', cat: 'Governance', owner: 'Project sponsor', req: true },
  { k: 'c5', stage: 'concept', name: 'Stakeholder mapping', cat: 'Governance', owner: 'Project sponsor', req: false },
  { k: 'c6', stage: 'concept', name: 'Concept note & project brief', cat: 'Governance', owner: 'Project sponsor', req: true },

  { k: 'f1', stage: 'feasibility', name: 'Technical feasibility study', cat: 'Technical', owner: 'Engineering advisor', req: true },
  { k: 'f2', stage: 'feasibility', name: 'Demand & affordability analysis', cat: 'Financial', owner: 'Financial advisor', req: true },
  { k: 'f3', stage: 'feasibility', name: 'Capex & opex estimate', cat: 'Financial', owner: 'Engineering advisor', req: true },
  { k: 'f4', stage: 'feasibility', name: 'Financial model', cat: 'Financial', owner: 'Financial advisor', req: true },
  { k: 'f5', stage: 'feasibility', name: 'E&S screening', cat: 'ESG', owner: 'E&S specialist', req: true },
  { k: 'f6', stage: 'feasibility', name: 'Climate risk screening', cat: 'ESG', owner: 'E&S specialist', req: false },
  { k: 'f7', stage: 'feasibility', name: 'Legal feasibility', cat: 'Legal', owner: 'Legal counsel', req: true },
  { k: 'f8', stage: 'feasibility', name: 'Procurement strategy options', cat: 'Procurement', owner: 'Supply chain', req: false },
  { k: 'f9', stage: 'feasibility', name: 'Land & resettlement status', cat: 'Legal', owner: 'Legal counsel', req: false },

  { k: 's1', stage: 'structuring', name: 'Delivery model selection', cat: 'Governance', owner: 'Project sponsor', req: true },
  { k: 's2', stage: 'structuring', name: 'Risk allocation matrix', cat: 'Governance', owner: 'Transaction advisor', req: true },
  { k: 's3', stage: 'structuring', name: 'Tariff / revenue model', cat: 'Financial', owner: 'Financial advisor', req: true },
  { k: 's4', stage: 'structuring', name: 'Bankability gap register', cat: 'Financial', owner: 'Transaction advisor', req: true },
  { k: 's5', stage: 'structuring', name: 'Borrowing headroom & fiscal check', cat: 'Legal', owner: 'CFO / Treasury', req: true },
  { k: 's6', stage: 'structuring', name: 'Procurement documents', cat: 'Procurement', owner: 'Supply chain', req: true },
  { k: 's7', stage: 'structuring', name: 'E&S management plan', cat: 'ESG', owner: 'E&S specialist', req: true },
  { k: 's8', stage: 'structuring', name: 'Insurance & security structure', cat: 'Legal', owner: 'Legal counsel', req: false },

  { k: 't1', stage: 'transaction', name: 'Data room assembly', cat: 'Governance', owner: 'Transaction advisor', req: true },
  { k: 't2', stage: 'transaction', name: 'Information memorandum', cat: 'Financial', owner: 'Transaction advisor', req: true },
  { k: 't3', stage: 'transaction', name: 'Lender / investor engagement', cat: 'Financial', owner: 'Project sponsor', req: true },
  { k: 't4', stage: 'transaction', name: 'Due diligence responses', cat: 'Legal', owner: 'Legal counsel', req: true },
  { k: 't5', stage: 'transaction', name: 'Term sheet negotiation', cat: 'Legal', owner: 'Project sponsor', req: true },
  { k: 't6', stage: 'transaction', name: 'Conditions precedent plan', cat: 'Legal', owner: 'Legal counsel', req: true },
  { k: 't7', stage: 'transaction', name: 'Board / council approval', cat: 'Governance', owner: 'Accounting officer', req: true },
];

export const PREP_COUNTRY_EXTRAS: Record<string, PrepTaskTemplate[]> = {
  'za-muni': [
    { k: 'za1', stage: 'transaction', name: 'Council resolution authorising long-term debt, signed by mayor (MFMA s 46(2))', cat: 'Legal', owner: 'Municipal manager', req: true, auth: true },
    { k: 'za2', stage: 'structuring', name: 'Confirm all proposed debt is Rand-denominated and not FX-indexed (MFMA s 47(a))', cat: 'Legal', owner: 'CFO', req: true },
    { k: 'za3', stage: 'concept', name: 'SDBIP & IDP alignment confirmation', cat: 'Governance', owner: 'Planning', req: true },
    { k: 'za4', stage: 'feasibility', name: 'AGSA audit outcome review', cat: 'Financial', owner: 'CFO', req: true },
    { k: 'za5', stage: 'transaction', name: 'Publish s 46(3) information statement >= 21 days before council meeting; invite NT & provincial treasury comment', cat: 'Legal', owner: 'Accounting officer', req: true },
  ],
  'za-metro': [
    { k: 'zm1', stage: 'transaction', name: 'Council resolution authorising long-term debt (MFMA s 46(2))', cat: 'Legal', owner: 'City manager', req: true, auth: true },
    { k: 'zm2', stage: 'structuring', name: 'Debt-service ratio & affordability check (MFMA Circular 71)', cat: 'Financial', owner: 'CFO', req: true },
    { k: 'zm3', stage: 'concept', name: 'Metro spatial & IDP alignment', cat: 'Governance', owner: 'Planning', req: true },
    { k: 'zm4', stage: 'transaction', name: 'Publish s 46(3) information statement >= 21 days before council meeting', cat: 'Legal', owner: 'Accounting officer', req: true },
  ],
  'za-prov': [
    { k: 'zp1', stage: 'transaction', name: 'Provincial borrowing approval (Act 48 of 1996) / Loan Coordinating Committee', cat: 'Legal', owner: 'Provincial treasury', req: true, auth: true },
    { k: 'zp2', stage: 'feasibility', name: 'Treasury Approval I — PPP feasibility study (TR16)', cat: 'Legal', owner: 'Provincial PPP unit', req: true },
  ],
  'za-nat': [
    { k: 'zn1', stage: 'transaction', name: 'Fiscal framework & debt sustainability sign-off (PFMA ss 66, 71)', cat: 'Legal', owner: 'National Treasury', req: true, auth: true },
    { k: 'zn2', stage: 'structuring', name: 'Budget vote & appropriation alignment', cat: 'Governance', owner: 'Budget office', req: true },
  ],
  'za-soe': [
    { k: 'zs1', stage: 'transaction', name: 'PFMA s 66 borrowing approval (Minister of Finance for Schedule 3 entities)', cat: 'Legal', owner: 'Accounting authority', req: true, auth: true },
    { k: 'zs2', stage: 'structuring', name: 'TR16 Treasury Approvals I, IIA, IIB, III (where a PPP)', cat: 'Legal', owner: 'National Treasury PPP Unit', req: true },
    { k: 'zs3', stage: 'concept', name: 'Shareholder compact & corporate plan alignment', cat: 'Governance', owner: 'Board', req: true },
  ],
  'ke-nat': [
    { k: 'kn1', stage: 'structuring', name: 'PPP Committee approval of feasibility study (PPP Act 2021)', cat: 'Legal', owner: 'PPP Directorate', req: true, auth: true },
    { k: 'kn2', stage: 'structuring', name: 'National Treasury approval of fiscal commitments & contingent liabilities', cat: 'Financial', owner: 'National Treasury', req: true },
    { k: 'kn3', stage: 'concept', name: 'Project listed in the national PPP pipeline', cat: 'Governance', owner: 'PPP Directorate', req: true },
  ],
  'ke-muni': [
    { k: 'ke1', stage: 'transaction', name: 'County assembly approval and national government guarantee (Constitution Art. 212)', cat: 'Legal', owner: 'County executive', req: true, auth: true },
    { k: 'ke2', stage: 'structuring', name: 'County debt ceiling check (<= 20% of audited revenue)', cat: 'Financial', owner: 'County treasury', req: true },
    { k: 'ke3', stage: 'transaction', name: 'PPP disclosure & contingent liability register entry', cat: 'Legal', owner: 'PPP unit', req: false },
  ],
  'ke-spv': [
    { k: 'kes1', stage: 'structuring', name: 'Government support measures approved by National Treasury (PPP Act 2021)', cat: 'Financial', owner: 'SPV / contracting authority', req: false },
  ],
  'gh-nat': [
    { k: 'gh1', stage: 'transaction', name: 'Parliamentary approval of financing agreement (Constitution Art. 181)', cat: 'Legal', owner: 'Ministry of Finance', req: true, auth: true },
    { k: 'gh2', stage: 'structuring', name: 'PPP Office appraisal and Cabinet approval (Act 1039)', cat: 'Legal', owner: 'PPP Office', req: true },
  ],
  'gh-muni': [
    { k: 'ghm1', stage: 'transaction', name: 'Assembly resolution and Minister of Finance approval of MMDA borrowing (PFM Act 2016, Act 921)', cat: 'Legal', owner: 'MMDA Coordinating Director', req: true, auth: true },
    { k: 'ghm2', stage: 'feasibility', name: 'Project included in MMDA medium-term development plan and composite budget', cat: 'Governance', owner: 'MMDA Planning Officer', req: true },
    { k: 'ghm3', stage: 'structuring', name: 'PPP Office screening under Act 1039 (if a PPP)', cat: 'Governance', owner: 'PPP Office', req: false },
  ],
  'ng-nat': [
    { k: 'ng1', stage: 'feasibility', name: 'ICRC Outline Business Case compliance certificate', cat: 'Legal', owner: 'Federal MDA / ICRC', req: true },
    { k: 'ng2', stage: 'transaction', name: 'ICRC Full Business Case certificate and FEC approval', cat: 'Legal', owner: 'Federal MDA', req: true, auth: true },
    { k: 'ng3', stage: 'structuring', name: 'DMO / National Assembly approval for federal borrowing or guarantee', cat: 'Financial', owner: 'Debt Management Office', req: false },
  ],
  'ng-prov': [
    { k: 'ngs1', stage: 'transaction', name: 'State House of Assembly resolution approving borrowing / PPP commitment (Fiscal Responsibility Act Part X)', cat: 'Legal', owner: 'State Ministry of Finance', req: true, auth: true },
    { k: 'ngs2', stage: 'structuring', name: 'DMO sub-national debt limit check; Federal approval & guarantee for any external loan', cat: 'Financial', owner: 'State Ministry of Finance', req: true },
    { k: 'ngs3', stage: 'feasibility', name: 'Outline business case cleared by State PPP office (e.g. Lagos Office of PPP)', cat: 'Governance', owner: 'State PPP office', req: true },
  ],
  'sn-nat': [
    { k: 'sn1', stage: 'feasibility', name: 'UNOCAPPP opinion on prior assessment (évaluation préalable)', cat: 'Legal', owner: 'Autorité contractante', req: true },
    { k: 'sn2', stage: 'transaction', name: 'Ministry of Finance approval and public-debt committee clearance', cat: 'Legal', owner: 'Ministry of Finance', req: true, auth: true },
  ],
  'sn-muni': [
    { k: 'snm1', stage: 'transaction', name: 'Central-government (tutelle) approval of borrowing by the collectivité', cat: 'Legal', owner: 'Secrétaire général de la Ville', req: true, auth: true },
    { k: 'snm2', stage: 'structuring', name: 'Confirm WAEMU / Ministry of Finance position before bond or external loan', cat: 'Financial', owner: 'Receveur municipal', req: true },
  ],
  'cd-prov': [
    { k: 'dr1', stage: 'transaction', name: 'Central government authorisation for provincial borrowing (LOFIP mapping)', cat: 'Legal', owner: 'Provincial governor', req: true, auth: true },
    { k: 'dr2', stage: 'structuring', name: 'Provincial fiscal capacity assessment', cat: 'Financial', owner: 'Provincial treasury', req: true },
  ],
  'zm-muni': [
    { k: 'zmz1', stage: 'transaction', name: 'Ministerial consent for local authority borrowing (Local Government Act 2019)', cat: 'Legal', owner: 'Council secretary', req: true, auth: true },
    { k: 'zmz2', stage: 'structuring', name: 'Local authority fiscal capacity & escrow assessment', cat: 'Financial', owner: 'Treasurer', req: true },
  ],
  'et-metro': [
    { k: 'etm1', stage: 'transaction', name: 'Federal Ministry of Finance approval of city borrowing / on-lending & sovereign guarantee', cat: 'Legal', owner: 'City Bureau of Finance', req: true, auth: true },
    { k: 'etm2', stage: 'structuring', name: 'FX availability and debt-restructuring constraints confirmed with MoF', cat: 'Financial', owner: 'City Bureau of Finance', req: true },
  ],
  'rw-metro': [
    { k: 'rwm1', stage: 'transaction', name: 'MINECOFIN authorisation of City of Kigali borrowing', cat: 'Legal', owner: 'City Finance Department', req: true, auth: true },
  ],
  'ma-spv': [
    { k: 'mas1', stage: 'transaction', name: 'Convention de financement signed by state, region and commune shareholders', cat: 'Legal', owner: 'SDL Director General', req: true, auth: true },
    { k: 'mas2', stage: 'structuring', name: 'Ministry of the Interior visa on commune contributions', cat: 'Governance', owner: 'Commune', req: true },
  ],
  'tz-muni': [
    { k: 'tzm1', stage: 'transaction', name: 'Ministerial approval of council borrowing (Local Government Finances Act, Cap. 290)', cat: 'Legal', owner: 'City Director', req: true, auth: true },
  ],
  'in-muni': [
    { k: 'inm1', stage: 'transaction', name: 'State government sanction for ULB borrowing / bond issue under state municipal act', cat: 'Legal', owner: 'Municipal Commissioner', req: true, auth: true },
    { k: 'inm2', stage: 'structuring', name: 'Credit rating obtained; SEBI eligibility confirmed (positive net worth in 3 yrs; no default)', cat: 'Financial', owner: 'Chief Accounts & Finance Officer', req: true },
    { k: 'inm3', stage: 'structuring', name: 'Escrow of pledged revenues and debenture trustee appointed (revenue bond)', cat: 'Financial', owner: 'Chief Accounts & Finance Officer', req: true },
    { k: 'inm4', stage: 'feasibility', name: 'Standing committee / general body resolution approving project & funding plan', cat: 'Governance', owner: 'Municipal Secretary', req: true },
  ],
  'in-prov': [
    { k: 'ins1', stage: 'transaction', name: 'Union consent under Art. 293(3) within net borrowing ceiling', cat: 'Legal', owner: 'State Finance Department', req: true, auth: true },
    { k: 'ins2', stage: 'structuring', name: 'State FRBM Act headroom check (deficit, debt and guarantee limits)', cat: 'Financial', owner: 'State Finance Department', req: true },
    { k: 'ins3', stage: 'feasibility', name: 'DEA screening for externally aided project (if MDB funding)', cat: 'Governance', owner: 'State Planning / Finance', req: false },
  ],
  'in-spv': [
    { k: 'isp1', stage: 'transaction', name: 'SPV board approval and promoter (state / ULB) consents for borrowing or guarantees', cat: 'Legal', owner: 'SPV CEO / Company Secretary', req: true, auth: true },
    { k: 'isp2', stage: 'structuring', name: 'VGF application to Empowered Committee (if competitively bid PPP)', cat: 'Financial', owner: 'SPV CFO', req: false },
    { k: 'isp3', stage: 'structuring', name: 'State guarantee counted against state FRBM guarantee limit (if any)', cat: 'Financial', owner: 'State Finance Department', req: false },
  ],
  'np-nat': [
    { k: 'npn1', stage: 'transaction', name: 'Investment Board Nepal (IBN) / PPP & Investment Act 2019 PDA & MoF fiscal clearance', cat: 'Legal', owner: 'IBN / Line Ministry', req: true, auth: true },
    { k: 'npn2', stage: 'structuring', name: 'Nepal Rastra Bank (NRB) foreign loan & FX repatriation clearance (FITTA 2019)', cat: 'Financial', owner: 'Sponsor / MoF', req: true },
    { k: 'npn3', stage: 'feasibility', name: 'Public Procurement Act 2063 / IBN competitive bidding dossier & EIA clearance (EPA 2076)', cat: 'Procurement', owner: 'Contracting authority', req: true },
  ],
  'np-prov': [
    { k: 'npp1', stage: 'transaction', name: 'Provincial Assembly budget endorsement & National Natural Resources and Fiscal Commission ceiling check', cat: 'Legal', owner: 'Provincial MoF', req: true, auth: true },
    { k: 'npp2', stage: 'feasibility', name: 'Confirm provincial vs federal PPP approval split (PPP & Investment Act 2019)', cat: 'Governance', owner: 'Provincial Planning Commission', req: true },
  ],
  'np-muni': [
    { k: 'npm1', stage: 'transaction', name: 'Municipal Assembly / Palika resolution & Town Development Fund (TDF) / MoF on-lending consent (LGOA 2074)', cat: 'Legal', owner: 'Chief Administrative Officer', req: true, auth: true },
    { k: 'npm2', stage: 'structuring', name: 'Intergovernmental borrowing ceiling & revenue-escrow affordability check', cat: 'Financial', owner: 'Palika Finance Section', req: true },
  ],
};

export function prepCountryTasks(jkey?: string): PrepTaskTemplate[] {
  const canon = resolveCanonicalJurisdiction(jkey);
  const own = PREP_COUNTRY_EXTRAS[canon];
  if (own && own.length) return own;
  const J = getJurisdiction(canon);
  const covLabel = COVERAGE[J.coverage]?.label || 'Template only';
  return [
    {
      k: 'tp1',
      stage: 'concept',
      name: `Legal mapping with local counsel: borrowing power, approving authority and FX rule for ${J.tierLabel} (${covLabel})`,
      cat: 'Legal',
      owner: 'Legal adviser',
      req: true,
      auth: true,
    },
    {
      k: 'tp2',
      stage: 'feasibility',
      name: 'Confirm whether a sovereign guarantee or on-lending from the national treasury is required',
      cat: 'Financial',
      owner: 'Finance department',
      req: true,
    },
    {
      k: 'tp3',
      stage: 'structuring',
      name: 'Identify national/sub-national PPP law, PPP unit and unsolicited-proposal treatment (if PPP)',
      cat: 'Governance',
      owner: 'Project sponsor',
      req: false,
    },
  ];
}

export const PREP_SECTOR_EXTRAS: Record<string, PrepTaskTemplate[]> = {
  'Water & sanitation': [
    { k: 'w1', stage: 'feasibility', name: 'Water-loss baseline audit (NRW)', cat: 'Technical', owner: 'Water specialist', req: true },
    { k: 'w2', stage: 'feasibility', name: 'Water use licence / abstraction permit status', cat: 'Legal', owner: 'Legal counsel', req: true },
    { k: 'w3', stage: 'structuring', name: 'NRW reduction & revenue enhancement plan', cat: 'Financial', owner: 'Utility', req: true },
    { k: 'w4', stage: 'feasibility', name: 'Sanitation & effluent compliance assessment', cat: 'ESG', owner: 'E&S specialist', req: false },
  ],
  'Renewable energy': [
    { k: 'e1', stage: 'feasibility', name: 'Grid connection & capacity study', cat: 'Technical', owner: 'Utility / TSO', req: true },
    { k: 'e2', stage: 'feasibility', name: 'Energy yield assessment', cat: 'Technical', owner: 'Technical advisor', req: true },
    { k: 'e3', stage: 'structuring', name: 'Offtake / PPA term sheet', cat: 'Financial', owner: 'Transaction advisor', req: true },
    { k: 'e4', stage: 'feasibility', name: 'Environmental authorisation status', cat: 'ESG', owner: 'E&S specialist', req: true },
  ],
  'Transport / logistics': [
    { k: 'tr1', stage: 'feasibility', name: 'Traffic demand model', cat: 'Technical', owner: 'Transport planner', req: true },
    { k: 'tr2', stage: 'feasibility', name: 'Route / alignment & land acquisition plan', cat: 'Technical', owner: 'Engineering advisor', req: true },
    { k: 'tr3', stage: 'feasibility', name: 'Road safety audit', cat: 'ESG', owner: 'Safety auditor', req: false },
    { k: 'tr4', stage: 'structuring', name: 'Fare / revenue model & collection plan', cat: 'Financial', owner: 'Financial advisor', req: true },
  ],
  'Ports & logistics': [
    { k: 'po1', stage: 'feasibility', name: 'Port demand & container traffic forecast', cat: 'Technical', owner: 'Transport planner', req: true },
    { k: 'po2', stage: 'feasibility', name: 'Marine, hydrographic & geotechnical surveys', cat: 'Technical', owner: 'Engineering advisor', req: true },
    { k: 'po3', stage: 'structuring', name: 'Concession tariff, throughput guarantee & revenue-share model', cat: 'Financial', owner: 'Transaction advisor', req: true },
  ],
  'Municipal services': [
    { k: 'm1', stage: 'feasibility', name: 'Service delivery baseline', cat: 'Technical', owner: 'Municipal planning', req: true },
    { k: 'm2', stage: 'feasibility', name: 'Asset condition assessment', cat: 'Technical', owner: 'Engineering advisor', req: true },
    { k: 'm3', stage: 'structuring', name: 'O&M model & lifecycle cost plan', cat: 'Financial', owner: 'Municipal manager', req: true },
  ],
  'Climate adaptation': [
    { k: 'cl1', stage: 'feasibility', name: 'Climate vulnerability assessment', cat: 'ESG', owner: 'Climate specialist', req: true },
    { k: 'cl2', stage: 'feasibility', name: 'Adaptation options appraisal', cat: 'Technical', owner: 'Technical advisor', req: true },
    { k: 'cl3', stage: 'structuring', name: 'MRV plan (measurement, reporting, verification)', cat: 'ESG', owner: 'Climate specialist', req: true },
  ],
};

export function prepModelExtras(project: Project): PrepTaskTemplate[] {
  const J = getJurisdiction(project.jkey);
  const law = J.ppp?.law || 'national PPP law';
  if (isPPPModel(project.deliveryModel)) {
    return [
      {
        k: 'pp1',
        stage: 'feasibility',
        name: `PPP feasibility study & approval — value for money, affordability, risk transfer (${law})`,
        cat: 'Financial',
        owner: 'PPP unit / transaction advisor',
        req: true,
        ppp: true,
      },
      {
        k: 'pp2',
        stage: 'structuring',
        name: 'Fiscal commitments & contingent liabilities assessment',
        cat: 'Financial',
        owner: 'Ministry of Finance / treasury',
        req: true,
      },
      {
        k: 'pp3',
        stage: 'structuring',
        name: 'Developer & EPC market sounding (log every contact for probity)',
        cat: 'Governance',
        owner: 'Transaction advisor',
        req: false,
      },
      {
        k: 'pp4',
        stage: 'transaction',
        name: 'Competitive procurement of the private partner (RFQ / RFP)',
        cat: 'Legal',
        owner: 'Contracting authority',
        req: true,
      },
    ];
  }
  const ex: PrepTaskTemplate[] = [
    {
      k: 'ep1',
      stage: 'structuring',
      name: 'EPC procurement strategy & local-content requirements',
      cat: 'Governance',
      owner: 'Procurement',
      req: true,
    },
  ];
  if (project.deliveryModel === 'sovguar') {
    ex.push({
      k: 'sg1',
      stage: 'structuring',
      name: 'Sovereign guarantee / on-lending approval request',
      cat: 'Legal',
      owner: 'Ministry of Finance',
      req: true,
    });
  }
  return ex;
}

export interface PrepDataField {
  k: string;
  label: string;
  type: 'text' | 'number';
  req: boolean;
  ph: string;
}

export const PREP_DATA_SCHEMA: Record<PrepDataSection, PrepDataField[]> = {
  Legal: [
    { k: 'legalEntity', label: 'Legal entity & mandate', type: 'text', req: true, ph: 'e.g. Municipality / Utility established under Local Govt Act' },
    { k: 'borrowingAuthority', label: 'Borrowing authority basis', type: 'text', req: true, ph: 'e.g. MFMA s 46 / PPP Act 2021 / LGOA 2074' },
    { k: 'approvalPath', label: 'Approval path', type: 'text', req: true, ph: 'Council / Board resolution → National Treasury approval' },
    { k: 'securityConstraints', label: 'Security / pledge constraints', type: 'text', req: false, ph: 'What may be pledged and what assets are protected' },
    { k: 'disputes', label: 'Material disputes / litigation', type: 'text', req: false, ph: 'None / describe' },
  ],
  Financial: [
    { k: 'capex', label: 'Capex (project currency m)', type: 'number', req: true, ph: '420' },
    { k: 'fundingSources', label: 'Indicative funding sources', type: 'text', req: true, ph: 'Grant + concessional + commercial' },
    { k: 'tariffModel', label: 'Tariff / revenue model', type: 'text', req: true, ph: 'Cost-reflective? Last reviewed?' },
    { k: 'collectionRate', label: 'Revenue collection rate (%)', type: 'number', req: true, ph: '85' },
    { k: 'existingDebt', label: 'Existing debt & guarantees', type: 'text', req: false, ph: 'Outstanding long-term debt' },
    { k: 'fxShare', label: 'Foreign-currency share of proposed debt (%)', type: 'number', req: false, ph: '0–100' },
  ],
  Technical: [
    { k: 'designStatus', label: 'Design status', type: 'text', req: true, ph: 'Concept / preliminary / detailed' },
    { k: 'capacity', label: 'Capacity / output', type: 'text', req: true, ph: 'e.g. 45 Ml/day or 120 MW' },
    { k: 'technology', label: 'Technology / solution', type: 'text', req: false, ph: 'Treatment upgrade + DMA telemetry / Solar + BESS' },
    { k: 'siteStatus', label: 'Site & land status', type: 'text', req: true, ph: 'Owned / state land allocated / to be acquired' },
    { k: 'omArrangement', label: 'O&M arrangement', type: 'text', req: false, ph: 'In-house / contracted / concessionaire' },
  ],
  ESG: [
    { k: 'esScreenStatus', label: 'E&S screening status', type: 'text', req: true, ph: 'Not started / screening / full ESIA' },
    { k: 'climateRisk', label: 'Climate risk assessment', type: 'text', req: true, ph: 'Flood, drought, heat, GLOF exposure' },
    { k: 'safeguards', label: 'Safeguards standards applied', type: 'text', req: false, ph: 'IFC Performance Standards / AfDB ISS / national law' },
    { k: 'stakeholderEngagement', label: 'Stakeholder engagement', type: 'text', req: false, ph: 'Consultations completed, grievance mechanism' },
  ],
};

export const PREP_DOC_TYPES = [
  'Feasibility study',
  'Financial model',
  'E&S screening',
  'Legal opinion',
  'Procurement plan',
  'Information memorandum',
  'Tariff study',
  'Water-loss audit',
  'Grid connection study',
];

export const CORE_PREP_DOC_TYPES = [
  'Feasibility study',
  'Financial model',
  'E&S screening',
  'Legal opinion',
  'Procurement plan',
  'Information memorandum',
];

type PrepSeedProfile = 'concept' | 'feas' | 'feas2' | 'struct' | 'ready' | 'new';

/**
 * Mapped directly to `capitalData.ts` project IDs (p1..p21) + illustrative official pipeline IDs.
 */
const V7_PREP_PROFILE: Record<string, PrepSeedProfile> = {
  p1: 'feas',
  p2: 'ready',
  p3: 'concept',
  p4: 'feas2',
  p5: 'feas2',
  p6: 'feas2',
  p7: 'ready',
  p8: 'ready',
  p9: 'concept',
  p10: 'feas2',
  p11: 'struct',
  p12: 'struct',
  p13: 'struct',
  p14: 'concept',
  p15: 'feas2',
  p16: 'feas2',
  p17: 'ready',
  p18: 'ready',
  p19: 'struct',
  p20: 'feas2',
  p21: 'ready',
};

// [legalEntity, borrowingAuthority, approvalPath, fundingSources, fxShare, designStatus, esScreenStatus, tariffModel?, collectionRate?]
const V7_SEED: Record<string, string[]> = {
  p1: ['Metropolitan municipality / municipal utility (Category A)', 'MFMA s 46', 's 46(3) notice (21 days) -> council resolution -> agreement signed by accounting officer', 'Grant + concessional + commercial (all ZAR); green bond option', '0', 'Preliminary', 'ESIA scoping', '', '78'],
  p2: ['Metropolitan municipal power utility (Category A)', 'MFMA s 33 & s 120 / Embedded IPP PPA', 'Council public participation (s 33) -> National Treasury views -> IPP PPA award', 'IPP developer equity + ZAR commercial banks + DFIs', '10', 'Feasibility complete', 'ESIA complete (Category B)', 'Wheeling / PPA tariff indexed to CPI', '89'],
  p3: ['Metropolitan development agency (Category A)', 'MFMA s 46 / NT BFI conditional grant', 'IDP alignment -> council approval -> BFI & PTNG window', 'BFI national grant + municipal contribution', '0', 'Concept draft', 'Not started', '', '74'],
  p4: ['Municipal waste utility under MFMA s 120 PPP', 'MFMA s 120; Municipal PPP Regs 2005', 'Reg 16 feasibility -> Provincial & National Treasury views -> Council award', 'BOT sponsor equity + ZAR debt + carbon credits', '0', 'Pre-feasibility', 'Screening in progress', 'Electricity wheeling & gate-fee schedule', '81'],
  p5: ['Lagos State Government via waterways authority (LASWA)', 'Lagos State PPP Law 2011 (concession)', 'State PPP office -> State Executive Council -> House of Assembly (fiscal commitments)', 'Concessionaire equity + NGN bank debt + DFI', '15', 'Pre-feasibility', 'Screening in progress', '', '82'],
  p6: ['Nairobi City County', 'Constitution Art. 212 (guarantee + assembly approval)', 'County treasury -> County Executive -> County Assembly -> National Treasury guarantee', 'Concessional DFI loan with national guarantee + grant', '0', 'Concept design', 'Screening in progress', '', '76'],
  p7: ['State corporation (KeNHA) as contracting authority', 'PPP Act 2021 — concession; no direct government borrowing', 'PPP Directorate -> PPP Committee -> Cabinet', 'Sponsor equity 25% + senior debt (DFI / commercial / ECA-covered)', '25', 'Preliminary design complete', 'ESIA complete (Category A)', 'Indexed toll schedule', '95'],
  p8: ['National utility (Senelec) as offtaker; Ministry of Energy as authority', 'Loi n° 2021-23 — IPP; no direct government borrowing', 'UNOCAPPP opinion -> Ministry of Finance -> contract award', 'IPP equity 25% + DFI senior debt', '20', 'Feasibility complete', 'ESIA complete (Category B)', '25-year PPA, EUR-indexed tariff', '92'],
  p9: ['Ville de Dakar (collectivité territoriale)', 'Code général des collectivités territoriales — tutelle approval', 'Conseil municipal -> Ministry of Finance / Interior', 'Grants + concessional climate finance', '0', 'Concept', 'Not started', '', '70'],
  p10: ['Accra Metropolitan Assembly (MMDA)', 'Local Governance Act 2016 (Act 936); PPP Act 2020 (Act 1039)', 'Assembly -> PPP Office -> Ministry of Finance', 'Concessionaire equity + GHS bank debt', '10', 'Pre-feasibility', 'Screening in progress', '', '79'],
  p11: ['Addis Ababa City Administration (AAWSA)', 'Proclamation No. 361/2003 — to be mapped', 'City -> Federal Ministry of Finance (on-lending / guarantee)', 'Sovereign MDB loan on-lent to the city', '60', 'Feasibility complete', 'ESIA in progress', 'Stepwise tariff reform', '84'],
  p12: ['City of Kigali', 'MINECOFIN authorisation for city borrowing', 'City council -> MINECOFIN', 'Concessional DFI + city budget', '0', 'Feasibility complete', 'ESIA complete', 'Serviced plot lease recovery', '88'],
  p13: ['Casablanca SDL (local development company)', 'Loi organique n° 113-14 (SDL)', 'SDL board -> shareholders -> Ministry of the Interior visa', 'State + commune contributions + DFI loan', '30', 'Preliminary design', 'ESIA complete', 'Farebox + municipal availability grant', '86'],
  p14: ['Kinshasa city-province water service (REGIDESO)', 'Unsettled — LOFIP 2011 to be mapped', 'Provincial assembly -> central government authorisation', 'Sovereign MDB grant/loan; USD-linked tariffs', '100', 'Concept', 'Not started', '', '68'],
  p15: ['Dar es Salaam City Council', 'Local Government Finances Act (Cap. 290)', 'Council -> Minister responsible for local government', 'Concessional MDB loan + national budget', '0', 'Pre-feasibility', 'Screening in progress', '', '75'],
  p16: ['Lusaka City Council', 'Local Government Act No. 2 of 2019', 'Council -> Minister (consent)', 'Availability-payment PPP; council revenue escrow', '0', 'Pre-feasibility', 'Not started', '', '77'],
  p17: ['Municipal Corporation (ULB)', 'State municipal corporation act; SEBI Municipal Debt Securities Regulations 2015', 'Standing committee -> general body -> state government sanction -> SEBI listing', 'Municipal bonds (escrowed) + state & central grants + ULB contribution', '0', 'Detailed design complete', 'ESIA complete', 'Ring-fenced volumetric water tariff', '91'],
  p18: ['State infrastructure SPV (company)', 'Companies Act 2013; state PPP framework', 'SPV board -> state cabinet -> VGF Empowered Committee', 'Concessionaire equity + INR bank debt + VGF', '0', 'Feasibility complete', 'ESIA complete', 'Regulated rail-freight & warehousing concession tariff', '94'],
  p19: ['Smart City SPV (state/ULB 50:50)', 'Companies Act 2013; Smart Cities Mission guidelines', 'SPV board -> ULB -> state government', 'Developer equity + INR debt; SPV land and waste supply', '0', 'Preliminary design', 'ESIA in progress', 'Municipal Bio-CNG bus fleet offtake contract', '86'],
  p20: ['KUKL / Kathmandu Valley Municipal Water Utility', 'LGOA 2074 (2017) & Town Development Fund Act; MoF on-lending', 'Palika assembly -> TDF / MoF on-lending agreement', 'ADB / JICA concessional on-lending + TDF NPR loan + municipal equity', '25', 'Pre-feasibility complete', 'IEE / ESIA scoping in progress', 'Volumetric household & bulk commercial tariff', '82'],
  p21: ['Nepal Electricity Authority (NEA) & Investment Board Nepal (IBN) SPV', 'PPP & Investment Act 2075 (2019); FITTA 2019', 'IBN Board -> MoF Fiscal Clearance -> NRB FX Loan Approval -> PPA execution', 'Sponsor equity + HIDCL/NIFRA NPR syndicate + ADB/IFC USD co-finance', '30', 'Feasibility & Grid Study complete', 'ESIA approved (EPA 2076 & IFC PS)', 'Seasonal domestic PPA + India cross-border export tariff', '93'],
};

function addDaysIso(baseIso: string, days: number): string {
  const d = new Date(baseIso);
  if (Number.isNaN(d.getTime())) return '2026-12-15';
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function buildSeedData(project: Project): PrepDataValues {
  const capexM = String(Math.round((project.capex || 0) / 1e6));
  const seed = V7_SEED[project.id];
  if (project.prepDataOverride) {
    return JSON.parse(JSON.stringify(project.prepDataOverride)) as PrepDataValues;
  }
  if (!seed) {
    const J = getJurisdiction(project.jkey);
    return {
      Legal: {
        legalEntity: project.sponsor || J.owner,
        borrowingAuthority: J.ppp?.law || J.fxCite || '',
        approvalPath: '',
        securityConstraints: '',
        disputes: 'None',
      },
      Financial: {
        capex: capexM,
        fundingSources: '',
        tariffModel: project.revenueModel || '',
        collectionRate: '',
        existingDebt: '',
        fxShare: J.fx === 'prohibited' && !isPPPModel(project.deliveryModel) ? '0' : '',
      },
      Technical: {
        designStatus: project.stage === 'concept' ? 'Concept' : 'Pre-feasibility',
        capacity: '',
        technology: '',
        siteStatus: '',
        omArrangement: '',
      },
      ESG: {
        esScreenStatus: 'Not started',
        climateRisk: '',
        safeguards: '',
        stakeholderEngagement: '',
      },
    };
  }
  return {
    Legal: {
      legalEntity: seed[0],
      borrowingAuthority: seed[1],
      approvalPath: seed[2],
      securityConstraints: project.id === 'p7' ? 'Toll revenue assigned to concessionaire' : '',
      disputes: 'None',
    },
    Financial: {
      capex: capexM,
      fundingSources: seed[3],
      tariffModel: seed[7] || project.revenueModel || '',
      collectionRate: seed[8] || '',
      existingDebt: isPPPModel(project.deliveryModel) ? 'n/a (SPV)' : '',
      fxShare: seed[4],
    },
    Technical: {
      designStatus: seed[5],
      capacity:
        project.id === 'p7'
          ? '175 km dual carriageway'
          : project.id === 'p8'
            ? '120 MWp Solar + 60 MWh BESS'
            : project.id === 'p2'
              ? '80 MW Solar PV + 120 MWh BESS'
              : project.id === 'p21'
                ? '635 MW peaking hydro + 400 kV line'
                : '',
      technology: project.id === 'p2' || project.id === 'p8' ? 'Utility PV + Li-ion BESS' : '',
      siteStatus: V7_PREP_PROFILE[project.id] === 'ready' ? 'Allocated / reserve confirmed' : 'Municipality / state site',
      omArrangement: isPPPModel(project.deliveryModel) ? 'Concessionaire / IPP O&M' : '',
    },
    ESG: {
      esScreenStatus: seed[6],
      climateRisk: V7_PREP_PROFILE[project.id] === 'ready' ? 'Flood, heat & resilience assessment complete' : '',
      safeguards: V7_PREP_PROFILE[project.id] === 'ready' ? 'IFC Performance Standards' : '',
      stakeholderEngagement: V7_PREP_PROFILE[project.id] === 'ready' ? 'Public consultations held' : '',
    },
  };
}

export function buildPrepState(project: Project): PrepState {
  const jkey = resolveCanonicalJurisdiction(project.jkey);
  const lists: PrepTaskTemplate[][] = [
    PREP_TASKS_BASE,
    prepCountryTasks(jkey),
    PREP_SECTOR_EXTRAS[project.sector] || [],
    prepModelExtras(project),
  ];

  const tasks: PrepTask[] = [];
  const seenKeys = new Set<string>();
  lists.forEach((group) => {
    group.forEach((t) => {
      if (seenKeys.has(t.k)) return;
      seenKeys.add(t.k);
      tasks.push({
        ...t,
        status: 'not_started',
        due: addDaysIso('2026-12-01', tasks.length * 7),
      });
    });
  });

  const prof: PrepSeedProfile =
    V7_PREP_PROFILE[project.id] ||
    (project.published || project.prepPublished || project.readiness >= 65
      ? 'ready'
      : project.stage === 'structuring'
        ? 'struct'
        : project.stage === 'feasibility'
          ? 'feas2'
          : 'concept');

  tasks.forEach((t) => {
    if (prof === 'ready') {
      if (t.stage !== 'transaction') t.status = 'complete';
      if (t.k === 'pp3') t.status = 'in_progress';
      // Transaction authorisation tasks marked complete for already-published SPV concessions unless explicitly pending
      if (t.stage === 'transaction' && (t.k === 'inm1' || t.k === 'isp1')) t.status = 'complete';
    } else if (prof === 'struct') {
      if (t.stage === 'concept' || t.stage === 'feasibility') t.status = 'complete';
      if (t.stage === 'structuring' && /^s[12]$/.test(t.k)) t.status = 'complete';
      if (t.auth && t.stage !== 'concept') t.status = 'in_progress';
    } else if (prof === 'feas') {
      if (t.stage === 'concept') t.status = 'complete';
      if (t.k === 'f1') t.status = 'complete';
      if (t.k === 'f5' || t.k === 's5') t.status = 'in_progress';
    } else if (prof === 'feas2') {
      if (t.stage === 'concept') t.status = 'complete';
      if (['f1', 'e1'].includes(t.k)) t.status = 'complete';
      if (t.k === 'e3' || t.k === 'f5') t.status = 'in_progress';
    } else if (prof === 'concept') {
      if (t.stage === 'concept' && !t.auth) t.status = 'complete';
      if (t.k === 'po1' || t.k === 'tp1') t.status = 'in_progress';
    } else {
      if (t.k === 'c1') t.status = 'complete';
    }
  });

  const allDocs = (when: string): PrepDocRecord[] =>
    CORE_PREP_DOC_TYPES.map((type, idx) => ({
      id: `${project.id}-doc-${idx + 1}`,
      name: `${type}`,
      type,
      status: 'current',
      version: `1.${idx}`,
      updated: when,
    }));

  let docs: PrepDocRecord[];
  if (project.id === 'p1') {
    // Deliberately omit E&S screening and Legal opinion so automated checks flag missing critical docs
    docs = [
      { id: 'p1-doc-1', name: 'Concept note & pre-feasibility scoping', type: 'Feasibility study', status: 'draft', version: '1.2', updated: '2026-09-12' },
      { id: 'p1-doc-2', name: 'Demand estimate (preliminary)', type: 'Tariff study', status: 'draft', version: '0.9', updated: '2026-09-28' },
      { id: 'p1-doc-3', name: 'Draft financial model', type: 'Financial model', status: 'draft', version: '0.3', updated: '2026-10-19' },
    ];
  } else if (prof === 'ready') {
    docs = allDocs('2026-11-18');
  } else if (prof === 'struct') {
    docs = allDocs('2026-10-20').slice(0, 3);
  } else {
    docs = [];
  }

  // Merge user-uploaded docs from the wizard or data room if present
  if (Array.isArray(project.uploadedDocs) && project.uploadedDocs.length > 0) {
    project.uploadedDocs.forEach((u, idx) => {
      const guessedType =
        CORE_PREP_DOC_TYPES.find((ct) => u.name.toLowerCase().includes(ct.split(' ')[0].toLowerCase())) ||
        'Information memorandum';
      if (!docs.some((d) => d.name === u.name)) {
        docs.push({
          id: u.id || `${project.id}-up-${idx}`,
          name: u.name,
          type: guessedType,
          status: 'current',
          version: '1.0',
          updated: u.uploadedAt.slice(0, 10),
        });
      }
    });
  }

  return {
    tasks,
    data: buildSeedData(project),
    docs,
  };
}

export function dataCompleteness(prep: PrepState, section?: PrepDataSection): number {
  const secs: PrepDataSection[] = section
    ? [section]
    : (Object.keys(PREP_DATA_SCHEMA) as PrepDataSection[]);
  let total = 0;
  let filled = 0;
  secs.forEach((s) => {
    const schema = PREP_DATA_SCHEMA[s] || [];
    schema
      .filter((f) => f.req)
      .forEach((f) => {
        total++;
        const v = (prep.data[s] || {})[f.k];
        if (v !== undefined && String(v).trim() !== '') filled++;
      });
  });
  return total ? Math.round((filled / total) * 100) : 0;
}

export function docCompleteness(prep: PrepState): number {
  const current = CORE_PREP_DOC_TYPES.filter((rt) =>
    prep.docs.some((d) => d.type === rt && d.status === 'current'),
  ).length;
  return Math.round((current / CORE_PREP_DOC_TYPES.length) * 100);
}

function fmtCapexSimple(amount: number, currency: string): string {
  const sym = getCurrencySymbol(currency || 'USD');
  const abs = Math.abs(amount);
  if (abs >= 1e9) return `${sym}${(amount / 1e9).toFixed(2)}bn`;
  return `${sym}${(amount / 1e6).toFixed(1)}m`;
}

export function computeChecks(project: Project, prep: PrepState): PrepCheck[] {
  const J = getJurisdiction(project.jkey);
  const d = prep.data;
  const out: PrepCheck[] = [];
  const taskByKey = (k: string) => prep.tasks.find((t) => t.k === k);

  const capexVal = Number((d.Financial || {}).capex) || 0;
  out.push({
    id: 'chk-capex',
    sev: 'critical',
    title: 'Capex captured',
    status: capexVal > 0 ? 'pass' : 'fail',
    source: 'Financial',
    detail:
      capexVal > 0
        ? `${fmtCapexSimple(capexVal * 1e6, project.currency)} recorded in standardised data sheet.`
        : 'No capex recorded in Financial section.',
  });

  const fd = prep.docs.find((x) => x.type === 'Feasibility study');
  out.push({
    id: 'chk-feas',
    sev: 'critical',
    title: 'Feasibility study on file',
    status: fd && fd.status === 'current' ? 'pass' : fd ? 'warn' : 'fail',
    source: 'Documents',
    detail: fd
      ? `Current status: ${fd.status} (v${fd.version}).`
      : 'No feasibility study registered in the Document Register.',
  });

  const es = prep.docs.find((x) => x.type === 'E&S screening');
  out.push({
    id: 'chk-es',
    sev: 'critical',
    title: 'E&S screening complete',
    status: es && es.status === 'current' ? 'pass' : 'fail',
    source: 'ESG',
    detail: es
      ? `Current status: ${es.status} (v${es.version}).`
      : 'Required E&S screening / ESIA document missing prior to lender engagement.',
  });

  const authTask = taskByKey('s5');
  out.push({
    id: 'chk-headroom',
    sev: 'critical',
    title: isPPPModel(project.deliveryModel)
      ? 'Fiscal space / affordability confirmed'
      : 'Borrowing headroom confirmed',
    status:
      authTask && authTask.status === 'complete'
        ? 'pass'
        : authTask && authTask.status === 'in_progress'
          ? 'warn'
          : 'fail',
    source: 'Legal',
    detail: authTask
      ? `Task "${authTask.name}" is ${authTask.status.replace('_', ' ')}.`
      : 'Legal & fiscal borrowing headroom check not started.',
  });

  const cr = Number((d.Financial || {}).collectionRate) || 0;
  out.push({
    id: 'chk-collection',
    sev: 'medium',
    title: isPPPModel(project.deliveryModel)
      ? 'Revenue / offtake collection evidence >= 85%'
      : 'Revenue collection rate >= 85%',
    status: cr >= 85 ? 'pass' : cr > 0 ? 'warn' : 'fail',
    source: 'Financial',
    detail: cr > 0 ? `${cr}% collection efficiency recorded.` : 'Revenue collection rate not yet captured.',
  });

  const tm = taskByKey('s3');
  out.push({
    id: 'chk-tariff',
    sev: 'high',
    title: 'Tariff / revenue model in place',
    status: tm && tm.status === 'complete' ? 'pass' : 'warn',
    source: 'Financial',
    detail: 'Cost-reflective tariff & affordability evidence required for credit comfort.',
  });

  const fxRaw = (d.Financial || {}).fxShare;
  const fx = Number(fxRaw) || 0;
  if (J.fx === 'prohibited' && !isPPPModel(project.deliveryModel)) {
    out.push({
      id: 'chk-fx',
      sev: 'critical',
      title: 'Foreign-currency debt not proposed',
      status: fx > 0 ? 'fail' : 'pass',
      source: 'Legal',
      detail:
        fx > 0
          ? `${fx}% FX debt recorded — prohibited for ${J.label} (${J.fxCite}).`
          : `All proposed debt is in ${J.ccy}, compliant with ${J.fxCite}.`,
    });
  } else {
    out.push({
      id: 'chk-fx',
      sev: 'high',
      title: 'FX exposure within tolerance',
      status: fx <= 30 ? 'pass' : fx <= 50 ? 'warn' : 'fail',
      source: 'Financial',
      detail:
        fxRaw !== undefined && String(fxRaw).trim() !== ''
          ? `${fx}% of proposed debt in foreign currency${isPPPModel(project.deliveryModel) ? ' (SPV level)' : ''}.`
          : 'FX share of proposed debt not captured.',
    });
  }

  const council = prep.tasks.find((t) => t.auth);
  if (council) {
    out.push({
      id: 'chk-stat-auth',
      sev: 'critical',
      title: 'Statutory authorisation recorded',
      status:
        council.status === 'complete'
          ? 'pass'
          : council.stage === 'transaction'
            ? 'warn'
            : 'fail',
      source: 'Legal',
      detail: `"${council.name}": ${council.status.replace('_', ' ')}${
        council.stage === 'transaction' ? ' (required at transaction close — warning prior)' : ''
      }.`,
    });
  }

  if (isPPPModel(project.deliveryModel)) {
    const pp = taskByKey('pp1');
    out.push({
      id: 'chk-ppp-feas',
      sev: 'critical',
      title: 'PPP feasibility approval on file',
      status: pp && pp.status === 'complete' ? 'pass' : 'fail',
      source: 'Legal',
      detail: pp
        ? `"${pp.name}": ${pp.status.replace('_', ' ')}.`
        : 'PPP feasibility & Value-for-Money task missing.',
    });

    const fc = taskByKey('pp2');
    out.push({
      id: 'chk-ppp-fccl',
      sev: 'high',
      title: 'Fiscal commitments & contingent liabilities assessed',
      status: fc && fc.status === 'complete' ? 'pass' : 'warn',
      source: 'Financial',
      detail: 'Government support guarantees, minimum revenue commitments, and termination formulas must be quantified.',
    });
  }

  out.push({
    id: 'chk-model',
    sev: 'medium',
    title: 'Delivery model recorded',
    status: project.deliveryModel ? 'pass' : 'warn',
    source: 'Technical',
    detail: project.deliveryModel
      ? DELIVERY_MODELS[project.deliveryModel]?.label || 'Recorded'
      : 'Select State-funded EPC, Sovereign-guaranteed, or PPP delivery model.',
  });

  return out;
}

export function computeReadiness(project: Project, prep: PrepState): number {
  const reqTasks = prep.tasks.filter((t) => t.req && t.status !== 'na');
  const taskScore = reqTasks.length
    ? reqTasks.filter((t) => t.status === 'complete').length / reqTasks.length
    : 0;
  const dataScore = dataCompleteness(prep) / 100;
  const docScore = docCompleteness(prep) / 100;
  const checks = computeChecks(project, prep);
  const checkScore = checks.length
    ? checks.filter((c) => c.status === 'pass').length / checks.length
    : 0;

  return Math.round(
    (taskScore * 0.45 + dataScore * 0.30 + docScore * 0.15 + checkScore * 0.10) * 100,
  );
}

export function canPublishProject(
  project: Project,
  prep: PrepState,
): { ok: boolean; score: number; criticalFails: PrepCheck[] } {
  const score = computeReadiness(project, prep);
  const checks = computeChecks(project, prep);
  const criticalFails = checks.filter((c) => c.sev === 'critical' && c.status === 'fail');
  return {
    ok: score >= 60 && criticalFails.length === 0,
    score,
    criticalFails,
  };
}

export function readinessBand(score: number): 'high' | 'med' | 'low' {
  return score >= 70 ? 'high' : score >= 45 ? 'med' : 'low';
}

export function projectUsdMillions(project: Project): number {
  const spec = getCurrencySpec(project.currency || 'USD');
  return (project.capex || 0) / spec.perUsd / 1e6;
}

export function parseTicketUsdMillions(
  ticketStr?: string,
): { min: number; max: number } | null {
  const t = String(ticketStr || '');
  const mc = t.match(
    /\b(ZAR|KES|NGN|GHS|EGP|MAD|XOF|XAF|ETB|TZS|UGX|ZMW|RWF|CDF|INR|NPR|USD|EUR|GBP|JPY|BRL|IDR)\b/,
  );
  const ccy = mc ? mc[1] : /R\d/.test(t) ? 'ZAR' : /₹/.test(t) ? 'INR' : 'USD';
  const nums = Array.from(t.matchAll(/([\d.]+)\s*(bn|m)/gi)).map(
    (m) => Number(m[1]) * (m[2].toLowerCase() === 'bn' ? 1000 : 1),
  );
  if (!nums.length) return null;
  const k = 1 / (getCurrencySpec(ccy).perUsd || 1);
  if (/up to/i.test(t)) return { min: 0, max: nums[0] * k };
  return { min: nums[0] * k, max: (nums[1] || nums[0]) * k };
}

const SECTOR_KEYS: Record<string, string[]> = {
  'Water & sanitation': ['water', 'sanitation'],
  'Renewable energy': ['energy', 'renewable', 'climate'],
  'Transport / logistics': ['transport', 'roads', 'logistics', 'rail'],
  'Ports & logistics': ['ports', 'transport', 'logistics'],
  'Municipal services': ['water', 'sanitation', 'roads', 'municipal', 'buildings', 'social'],
  'Climate adaptation': ['climate', 'water', 'adaptation'],
};

export function sectorFit(projectSector: string, candidateSectors: string[]): boolean {
  const keys = SECTOR_KEYS[projectSector] || [String(projectSector).toLowerCase()];
  return (candidateSectors || []).some((s) =>
    keys.some((k) => String(s).toLowerCase().includes(k)),
  );
}

export function isSovereignOnlyProvider(c: CapitalProvider): boolean {
  return Boolean(c.sovereignOnly);
}

export function isEcaProvider(c: CapitalProvider): boolean {
  return /ECA/.test(c.type || '') || c.category === 'Export credit agencies';
}

export function isGrantLikeProvider(c: CapitalProvider): boolean {
  return /Grant|preparation/i.test(c.type || '');
}

export function isDebtLikeProvider(c: CapitalProvider): boolean {
  return /debt|ECA|credit/i.test(`${c.type || ''} ${c.category || ''}`);
}

export function isForeignCcyForJurisdiction(
  c: CapitalProvider,
  projectJkey?: string,
): boolean {
  const J = getJurisdiction(projectJkey);
  const cc = String(c.currency || '');
  return Boolean(cc) && !/Multi|Local|—|-/i.test(cc) && !cc.includes(J.ccy);
}

export interface MatchDetail {
  score: number;
  eligible: boolean;
  reasons: string[];
  neg: string[];
  blocks: string[];
}

export function scoreCapitalMatchDetail(
  project: Project,
  capital: CapitalProvider,
): MatchDetail {
  const J = getJurisdiction(project.jkey);
  const reasons: string[] = [];
  const neg: string[] = [];
  const blocks: string[] = [];
  let score = 0;

  const g = geoFit(capital.geographies, J.country);
  if (!g) {
    blocks.push(`Geography: mandate does not list ${J.country} or its region`);
  }
  if (isSovereignOnlyProvider(capital) && !J.sovereign) {
    blocks.push(
      'Sovereign-only window; this borrower is sub-sovereign (requires central on-lending or a sovereign guarantee)',
    );
  }
  if (
    !isGrantLikeProvider(capital) &&
    isDebtLikeProvider(capital) &&
    isForeignCcyForJurisdiction(capital, project.jkey) &&
    J.fx === 'prohibited' &&
    !isPPPModel(project.deliveryModel)
  ) {
    blocks.push(
      `Currency: ${capital.currency} debt to this borrower is prohibited (${J.fxCite}). Use an ECA-covered ${J.ccy} loan via a local bank (Scenario E) or PPP SPV`,
    );
  }

  if (capital.stages.includes(project.stage)) {
    score += 25;
    reasons.push(`Active at ${project.stage} stage`);
  } else {
    neg.push(`Not typically active at ${project.stage} stage`);
  }

  if (sectorFit(project.sector, capital.sectors)) {
    score += 20;
    reasons.push('Sector mandate match');
  } else {
    neg.push('Primary sector outside stated focus');
  }

  if (g > 0) {
    score += Math.round(7.5 * g);
    reasons.push(
      g === 2
        ? `Explicitly covers ${J.country}`
        : `Covers ${geoHit(capital.geographies, J.country)} (${J.country})`,
    );
  }

  const ticket = parseTicketUsdMillions(capital.ticketIndicative || capital.ticket);
  const capUsd = projectUsdMillions(project);
  if (ticket && capUsd > 0) {
    const fits = isGrantLikeProvider(capital)
      ? ticket.min <= Math.max(5, capUsd * 0.15)
      : ticket.max >= capUsd * 0.05 && ticket.min <= capUsd;
    if (fits) {
      score += 15;
      reasons.push(
        `Indicative ticket fits ${isGrantLikeProvider(capital) ? 'preparation scale' : 'capex'} (~$${capUsd.toFixed(0)}m)`,
      );
    } else {
      neg.push('Indicative ticket range misaligned with capex scale');
    }
  }

  const evScore: Record<string, number> = {
    verified: 10,
    open: 10,
    published: 7,
    precedent: 5,
    mandate: 4,
    inferred: 2,
  };
  const ev = evScore[capital.confidence] ?? 2;
  score += ev;
  if (ev <= 2) neg.push('Evidence pending independent verification');

  if (['concept', 'feasibility'].includes(project.stage) && isGrantLikeProvider(capital)) {
    score += 10;
    reasons.push('Catalytic preparation / grant window for early stage');
  }
  if (isEcaProvider(capital) && ['structuring', 'transaction'].includes(project.stage)) {
    score += 5;
    reasons.push('ECA cover relevant during EPC & equipment procurement');
  }
  if (
    isForeignCcyForJurisdiction(capital, project.jkey) &&
    isDebtLikeProvider(capital) &&
    !blocks.length
  ) {
    if (isPPPModel(project.deliveryModel)) {
      neg.push(`${capital.currency} debt sits at SPV level — requires tariff FX indexation or TCX swap`);
    } else if (J.fx === 'approval') {
      neg.push(`Foreign-currency borrowing requires approval (${J.fxCite})`);
    } else if (J.fx === 'unsettled') {
      score -= 15;
      neg.push(`FX borrowing authority for ${J.tierLabel} is unsettled — confirm with local counsel`);
    }
  }
  if (
    isDebtLikeProvider(capital) &&
    !isForeignCcyForJurisdiction(capital, project.jkey) &&
    String(capital.currency || '').includes(J.ccy)
  ) {
    score += 6;
    reasons.push(`Lends directly in project currency (${J.ccy})`);
  }

  score = Math.max(0, Math.min(98, score));
  if (blocks.length) score = Math.min(score, 30);

  return {
    score: Math.round(score),
    eligible: blocks.length === 0,
    reasons,
    neg,
    blocks,
  };
}

function inferEpcSizeBounds(epc: EpcContractor): [number, number] {
  if (typeof epc.sizeMinUsdM === 'number' && typeof epc.sizeMaxUsdM === 'number') {
    return [epc.sizeMinUsdM, epc.sizeMaxUsdM];
  }
  const parsed = parseTicketUsdMillions(epc.ticketCapacityUsdM);
  if (parsed) return [parsed.min || 10, parsed.max || 1000];
  return [10, 1000];
}

function inferEpcModels(epc: EpcContractor): string[] {
  if (epc.models && epc.models.length) return epc.models;
  const models = new Set<string>();
  epc.capabilities.forEach((cap) => {
    if (cap === 'Turnkey EPC') models.add('EPC');
    if (cap === 'Vendor / ECA Financing') models.add('EPC+F');
    if (cap === 'PPP / BOOT Developer' || cap === 'Co-Investment Equity') {
      models.add('Concession');
      models.add('BOT');
      models.add('IPP');
    }
    if (cap === 'O&M Operator') models.add('O&M');
  });
  return Array.from(models);
}

export function scoreDeveloperMatch(project: Project, epc: EpcContractor): MatchDetail {
  const J = getJurisdiction(project.jkey);
  const M = DELIVERY_MODELS[project.deliveryModel || 'state'] || DELIVERY_MODELS.state;
  const reasons: string[] = [];
  const neg: string[] = [];
  const blocks: string[] = [];
  let score = 0;

  const isEPC =
    /EPC/.test(epc.profileKind || '') ||
    epc.capabilities.includes('Turnkey EPC');
  const isEq =
    /developer/i.test(epc.profileKind || '') ||
    epc.capabilities.includes('PPP / BOOT Developer') ||
    epc.capabilities.includes('Co-Investment Equity');
  const isOM =
    epc.profileKind === 'O&M operator' ||
    epc.capabilities.includes('O&M Operator');

  if (sectorFit(project.sector, epc.sectors)) {
    score += 25;
    reasons.push('Sector track record');
  } else {
    blocks.push('No verified track record in project sector');
  }

  const [sizeMin, sizeMax] = inferEpcSizeBounds(epc);
  const cap = projectUsdMillions(project);
  if (cap >= sizeMin && cap <= sizeMax) {
    score += 20;
    reasons.push(
      `Project size (~$${cap.toFixed(0)}m) fits range ($${sizeMin}m–$${sizeMax >= 1000 ? `${(sizeMax / 1000).toFixed(1)}bn` : `${sizeMax}m`})`,
    );
  } else if (cap >= sizeMin * 0.5 && cap <= sizeMax * 1.5) {
    score += 8;
    neg.push('Project scale is near edge of usual delivery ticket');
  } else {
    neg.push('Project scale outside usual range');
  }

  const epcModels = inferEpcModels(epc);
  const modelHit = epcModels.some((m) => M.devModels.includes(m));
  if (M.ppp) {
    if (isEq && modelHit) {
      score += 25;
      reasons.push(`Delivers ${M.short} as equity sponsor`);
    } else if (isEPC) {
      score += 12;
      reasons.push('Can execute turnkey EPC package under the SPV');
    } else if (isOM) {
      score += 8;
      reasons.push('Can serve as long-term O&M operator for the SPV');
    } else {
      neg.push('Delivery model mismatch');
    }
  } else {
    if (isEPC && epcModels.some((m) => m === 'EPC' || m === 'EPC+F')) {
      score += 25;
      reasons.push(
        project.deliveryModel === 'sovguar' && epcModels.includes('EPC+F')
          ? 'EPC+F with ECA-backed buyer finance'
          : 'Turnkey EPC execution capability',
      );
    } else if (isOM) {
      score += 8;
      reasons.push('Post-construction O&M support');
    } else {
      neg.push('Pure equity sponsor not required for state-funded EPC contract');
    }
  }

  const g = Math.max(
    geoFit(epc.activeRegions, J.country),
    geoFit([epc.hqCountry], J.country) >= 2 ? 2 : 0,
  );
  if (g === 2) {
    score += 15;
    reasons.push(`Active track record / domicile in ${J.country}`);
  } else if (g > 0) {
    score += g >= 1.5 ? 9 : 5;
    reasons.push(`Regional footprint covering ${geoHit(epc.activeRegions, J.country) || J.region} (${J.country})`);
  } else {
    neg.push(`No listed track record in ${J.country} or ${J.region}`);
  }

  const early = ['concept', 'feasibility'].includes(project.stage);
  const late = ['structuring', 'transaction'].includes(project.stage);
  if (isEq && M.ppp) {
    if (early || project.stage === 'structuring') {
      score += 15;
      reasons.push('Equity sponsors engage from concept/feasibility on PPP structures');
    } else {
      score += 8;
    }
  } else if (isEPC) {
    if (late) {
      score += 15;
      reasons.push('EPC tendering aligns with structuring / transaction stage');
    } else {
      score += 3;
      neg.push('Early for EPC turnkey tender — best suited to preliminary costing / consortium alignment');
    }
  } else if (isOM && late) {
    score += 10;
  }

  if (epc.confidence === 'inferred') score -= 3;
  score = Math.max(0, Math.min(98, score));
  if (blocks.length) score = Math.min(score, 30);

  return {
    score: Math.round(score),
    eligible: blocks.length === 0,
    reasons,
    neg,
    blocks,
  };
}

export interface ConsortiumEvaluation {
  devs: EpcContractor[];
  caps: CapitalProvider[];
  dS: Array<{ d: EpcContractor; m: MatchDetail }>;
  cS: Array<{ c: CapitalProvider; m: MatchDetail }>;
  conflicts: string[];
  warns: string[];
  gaps: Array<{ sev: 'critical' | 'high' | 'medium'; t: string }>;
  bundles: string[];
  score: number;
}

export function evaluateConsortium(
  project: Project,
  consortium: ConsortiumState | undefined,
  epcs: EpcContractor[],
  capitals: CapitalProvider[],
): ConsortiumEvaluation {
  const J = getJurisdiction(project.jkey);
  const devIds = consortium
    ? Array.from(new Set([...(consortium.epcs || []), ...(consortium.devs || [])]))
    : [];
  const capIds = consortium?.caps || [];
  const devs = devIds
    .map((id) => epcs.find((d) => d.id === id))
    .filter((x): x is EpcContractor => Boolean(x));
  const caps = capIds
    .map((id) => capitals.find((c) => c.id === id))
    .filter((x): x is CapitalProvider => Boolean(x));

  const conflicts: string[] = [];
  const warns: string[] = [];
  const gaps: Array<{ sev: 'critical' | 'high' | 'medium'; t: string }> = [];
  const bundles: string[] = [];

  const dS = devs.map((d) => ({ d, m: scoreDeveloperMatch(project, d) }));
  const cS = caps.map((c) => ({ c, m: scoreCapitalMatchDetail(project, c) }));

  cS.forEach(({ c, m }) => m.blocks.forEach((b) => conflicts.push(`${c.name}: ${b}`)));
  dS.forEach(({ d, m }) => m.blocks.forEach((b) => conflicts.push(`${d.name}: ${b}`)));

  caps.filter(isEcaProvider).forEach((c) => {
    const fxDebt = isForeignCcyForJurisdiction(c, project.jkey);
    if (
      fxDebt &&
      J.fx === 'prohibited' &&
      !isPPPModel(project.deliveryModel) &&
      !conflicts.some((x) => x.startsWith(c.name))
    ) {
      conflicts.push(
        `${c.name}: foreign-currency ECA debt for ${J.label} is prohibited (${J.fxCite}). Consider Scenario E (ECA-covered ${J.ccy} loan via local bank).`,
      );
    }
    if (fxDebt && J.fx === 'approval' && !isPPPModel(project.deliveryModel)) {
      warns.push(`${c.name}: foreign-currency borrowing requires approval (${J.fxCite}).`);
    }
    if (fxDebt && isPPPModel(project.deliveryModel)) {
      warns.push(`${c.name}: FX debt sits at SPV level — tariff/PPA indexation or TCX swap required.`);
    }
    const linked = devs.filter((d) => (d.ecaSupport || []).includes(c.id));
    if (linked.length) {
      linked.forEach((d) =>
        bundles.push(`${d.name} + ${c.name} — home-country ECA export cover aligns with contractor scope`),
      );
    } else if (c.hqCountry && !devs.some((d) => d.hqCountry.includes(c.hqCountry!))) {
      warns.push(
        `${c.name} typically requires ${c.hqCountry} export content — no ${c.hqCountry} contractor selected in consortium.`,
      );
    }
  });

  const hasEPC = devs.some(
    (d) => /EPC/.test(d.profileKind || '') || d.capabilities.includes('Turnkey EPC'),
  );
  const hasEq = devs.some(
    (d) =>
      /developer/i.test(d.profileKind || '') ||
      d.capabilities.includes('PPP / BOOT Developer') ||
      d.capabilities.includes('Co-Investment Equity'),
  );
  const hasOM = devs.some(
    (d) => d.profileKind === 'O&M operator' || d.capabilities.includes('O&M Operator'),
  );

  if (!hasEPC) gaps.push({ sev: 'high', t: 'No Turnkey EPC contractor selected' });
  if (isPPPModel(project.deliveryModel) && !hasEq) {
    gaps.push({
      sev: 'critical',
      t: `${DELIVERY_MODELS[project.deliveryModel || 'ppp-conc'].label} requires an equity developer / concessionaire SPV lead`,
    });
  }
  if (!isPPPModel(project.deliveryModel) && hasEq && !hasEPC) {
    warns.push(
      'Equity developer selected without an EPC contractor on a state-funded delivery model (unless restructured as a PPP).',
    );
  }
  if (!caps.length) {
    gaps.push({ sev: 'critical', t: 'No capital provider selected' });
  } else if (!caps.some((c) => isDebtLikeProvider(c) || /Equity/.test(c.type))) {
    gaps.push({
      sev: 'high',
      t: 'No senior debt or equity facility selected — only grants / guarantees in stack',
    });
  }
  if (
    ['concept', 'feasibility'].includes(project.stage) &&
    !caps.some(isGrantLikeProvider)
  ) {
    gaps.push({
      sev: 'high',
      t: 'No preparation grant / technical assistance facility selected for an early-stage project',
    });
  }
  if (!hasOM) {
    gaps.push({ sev: 'medium', t: 'No dedicated O&M operator selected yet (optional prior to tender)' });
  }
  if (isPPPModel(project.deliveryModel)) {
    warns.push(
      `PPP statutory probity: private partner must be procured under ${J.ppp?.law || 'host PPP law'}. Consortium assembly here is pre-market planning only.`,
    );
  }

  const legalProfile = getLegalProfile(project.jkey);
  legalProfile.rules
    .filter((r) => r.status === 'approval')
    .slice(0, 2)
    .forEach((r) => {
      gaps.push({
        sev: 'medium',
        t: `Approval required: ${r.q}${r.authority ? ` — ${r.authority}` : ''}`,
      });
    });

  const avg = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
  let score = Math.round(
    0.45 * avg(dS.map((x) => x.m.score)) +
      0.45 * avg(cS.map((x) => x.m.score)) +
      (bundles.length ? 10 : 0),
  );
  if (!devs.length || !caps.length) score = Math.round(score * 0.6);
  score -= conflicts.length * 15;
  score -= gaps.filter((g) => g.sev === 'critical').length * 10;
  score = Math.max(0, Math.min(100, score));

  return { devs, caps, dS, cS, conflicts, warns, gaps, bundles, score };
}

export interface SuggestedEpcBundle {
  d: EpcContractor;
  c: CapitalProvider;
  score: number;
  blocked: boolean;
}

export function suggestedBundles(
  project: Project,
  epcs: EpcContractor[],
  capitals: CapitalProvider[],
): SuggestedEpcBundle[] {
  const J = getJurisdiction(project.jkey);
  const out: SuggestedEpcBundle[] = [];
  epcs
    .filter((d) => (d.ecaSupport || []).length > 0)
    .map((d) => ({ d, m: scoreDeveloperMatch(project, d) }))
    .filter((x) => x.m.eligible)
    .sort((a, b) => b.m.score - a.m.score)
    .slice(0, 6)
    .forEach(({ d, m }) => {
      (d.ecaSupport || []).forEach((cid) => {
        const c = capitals.find((x) => x.id === cid);
        if (!c) return;
        const blocked =
          isForeignCcyForJurisdiction(c, project.jkey) &&
          J.fx === 'prohibited' &&
          !isPPPModel(project.deliveryModel);
        out.push({ d, c, score: m.score, blocked });
      });
    });
  return out.slice(0, 6);
}

export function scenarioFor(sc: FinancingScenario, project: Project): FinancingScenario {
  const J = getJurisdiction(project.jkey);
  const pc = project.currency || J.ccy || 'USD';
  const comps = sc.components.map((c) => {
    const share = c.share ?? c.amount / 420e6;
    const isOrigFx = Boolean(c.fx || c.ccy !== 'ZAR');
    const ccy = isOrigFx ? (c.ccy && c.ccy !== 'ZAR' ? c.ccy : 'USD') : pc;
    const fx = isOrigFx && ccy !== pc;
    return {
      ...c,
      share,
      ccy,
      fx,
      amount: Math.round(share * project.capex),
    };
  });
  return {
    ...sc,
    components: comps,
    usesFx: comps.some((c) => c.fx),
    hardCcyLocal: sc.components.some((c) => Boolean(c.fx || c.ccy !== 'ZAR')) && !comps.some((c) => c.fx),
  };
}

export function scenarioLegal(
  sc: FinancingScenario,
  project: Project,
): { ok: boolean; text: string } {
  const J = getJurisdiction(project.jkey);
  const rules = getLegalProfile(project.jkey).rules || [];
  const fxRule = rules.find((r) => /Foreign-currency/i.test(r.q));
  const main = rules[0];
  if (sc.usesFx) {
    if (isPPPModel(project.deliveryModel)) {
      return {
        ok: true,
        text: `FX debt sits with the private SPV rather than the ${J.level.toLowerCase()} borrower. Revenue/tariff indexation or TCX swap required.`,
      };
    }
    if (J.fx === 'prohibited') {
      return {
        ok: false,
        text: `Not permitted for ${J.label}: ${fxRule ? fxRule.note : 'foreign-currency borrowing prohibited'} (${J.fxCite}). Consider Scenario E (ECA-covered local loan).`,
      };
    }
    if (J.fx === 'approval') {
      return {
        ok: true,
        text: `Approval required: ${fxRule?.authority || 'National Ministry of Finance / Treasury'} (${fxRule ? fxRule.cite : J.fxCite}).`,
      };
    }
    return {
      ok: true,
      text: 'Foreign-currency borrowing authority unsettled for this tier — verify with counsel before relying on USD/EUR tranches.',
    };
  }
  if (!main) return { ok: true, text: 'No statutory rule mapped for this tier yet.' };
  const label = LEGAL_STATUS_LABELS[main.status] || LEGAL_STATUS_LABELS.unsettled;
  return {
    ok: true,
    text: `${label}: ${main.authority ? `${main.authority} · ` : ''}${main.cite}.`,
  };
}

export function scoreMandateFit(
  project: Project,
  mandate: ProviderMandate,
): MatchDetail {
  const J = getJurisdiction(project.jkey);
  const reasons: string[] = [];
  const neg: string[] = [];
  const blocks: string[] = [];
  let score = 30;

  const geos = (mandate.geographies || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const g = geoFit(geos, J.country);
  const hit = geoHit(geos, J.country);
  if (g === 2) {
    score += 25;
    reasons.push(`${J.country} explicitly in mandate`);
  } else if (g > 0) {
    score += Math.round(12 * g);
    reasons.push(`Mandate covers ${hit} (${J.country})`);
  } else {
    neg.push(`${J.country} not listed in mandate geographies`);
  }

  if ((mandate.sectors || []).some((s) => sectorFit(project.sector, [s]))) {
    score += 25;
    reasons.push('Target sector aligns with mandate');
  } else {
    neg.push('Sector outside mandate priorities');
  }

  const normalizedTicket = `USD ${(mandate.ticketSize || '').replace(/\s+/g, '').replace('–', 'm–')}m`;
  const t = parseTicketUsdMillions(normalizedTicket);
  const cap = projectUsdMillions(project);
  if (t && cap > 0 && t.max >= cap * 0.05) {
    score += 10;
    reasons.push('Ticket scale provides meaningful capex coverage');
  }
  if (['structuring', 'transaction'].includes(project.stage)) {
    score += 10;
    reasons.push('Stage matches commercial credit / equity execution');
  }

  return {
    score: Math.min(98, Math.round(score)),
    eligible: true,
    reasons,
    neg,
    blocks,
  };
}
