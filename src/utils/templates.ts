import { getForeignComplianceGuide } from '../data/epcData';
import type {
  CapitalProvider,
  DealDocumentKind,
  DeliveryModelKey,
  EngagementStatus,
  OfficialPipelineProject,
  Project,
} from '../types/capital';
import { formatTodayIso } from './auditHash';

export interface DocumentBuilderParams {
  tariffRate?: string;
  offtakerName?: string;
  ldCapPct?: number;
  perfBondPct?: number;
  localJvPct?: number;
  epcPartnerName?: string;
}

export interface DocumentContext {
  project: Project;
  provider: CapitalProvider;
  signatory?: string;
  signatoryTitle?: string;
  counterpartyRep?: string;
  governingLaw?: string;
  customTerms?: string;
  confidentialityYears?: number;
  dataRoomFileName?: string;
  date?: string;
  builderParams?: DocumentBuilderParams;
}

export interface MarketPrecedentProfile {
  regionKey:
    | 'south_africa'
    | 'kenya'
    | 'nigeria'
    | 'nepal'
    | 'india'
    | 'ohada_francophone'
    | 'global_multilateral';
  marketRegion: string;
  precedentBenchmark: string;
  rateReference: string;
  statutoryAuthorityChain: string;
  escrowAndCreditSupport: string;
  offtakePrecedentClause: string;
  terminationAndStepIn: string;
  fxAndRepatriationRule: string;
  disputeForum: string;
  pppApprovalGate: string;
}

export interface GeneratedDocument {
  docKind: DealDocumentKind;
  title: string;
  subtitle: string;
  referenceCode: string;
  executionLabel: string;
  targetNextStatus?: EngagementStatus;
  governingLawDefault: string;
  marketRegion: string;
  precedentBenchmark: string;
  estimatedPages: number;
  clauses: Array<{ heading: string; body: string }>;
  checklist: string[];
  plainText: string;
}

export function resolveMarketPrecedentProfile(
  jurisdiction: string,
  sector = 'Infrastructure',
  deliveryModel?: DeliveryModelKey
): MarketPrecedentProfile {
  const j = jurisdiction.toLowerCase();

  if (j.includes('south africa')) {
    return {
      regionKey: 'south_africa',
      marketRegion: 'South Africa (MFMA / PFMA / NT TR16 Standard)',
      precedentBenchmark:
        'South African National Treasury Standardised PPP Provisions (TR16), REIPPPP Implementation Agreement & Municipal Direct Agreement Precedent',
      rateReference: '3M JIBAR + concessional / commercial margin (ZAR fixed/swap overlay)',
      statutoryAuthorityChain:
        'Municipal Finance Management Act No. 56 of 2003 (ss 33, 46(2)/(3) 21-day public & National Treasury information notice, s 47(a) ZAR-only municipal debt prohibition, s 120 PPP Feasibility & Treasury Views & Recommendations) or PFMA s 66 / Treasury Regulation 16',
      escrowAndCreditSupport:
        'Dedicated Ring-Fenced Utility Revenue Collection Account (MFMA s 48 permissible security) cascading via Priority Waterfall to: (1) Approved O&M & Bulk Purchases, (2) Senior Debt Service & 6-month DSRA, (3) Maintenance Reserve Account, before general municipal revenue transfers; eligible for DBSA Infrastructure Fund / GuarantCo partial credit wrap',
      offtakePrecedentClause:
        'Structured after NT TR16 & Eskom/Municipal Direct Agreement: two-tier Capacity / Availability Payment plus metered volumetric charge; Deemed Output / Deemed Availability relief where municipal/Eskom grid or bulk inlet interruption is attributable to the Contracting Authority',
      terminationAndStepIn:
        'Tripartite Direct Agreement granting Senior Lenders 90-day Standstill & Pre-Termination Cure Period, Statutory Step-In Rights for a Substitute Entity (CIDB Grade 9GB/9CE), and NT Standardised Termination Compensation (100% Senior Debt + Breakage Costs on Institution Default; Market Value / Adjusted Debt on Private Party Default)',
      fxAndRepatriationRule:
        'ZAR-denominated municipal debt strictly enforced under MFMA s 47(a); any imported OEM turbine/electromechanical equipment priced in EUR/USD/CNY hedged via SARB Authorised Dealer cross-currency swap or TCX on-lending into ZAR',
      disputeForum:
        'AFSA (Arbitration Foundation of Southern Africa) Commercial Arbitration seated in Johannesburg under the Arbitration Act 42 of 1965 (or High Court of South Africa, Gauteng Local Division, for interim relief)',
      pppApprovalGate:
        'NT TR16 Stages: Treasury Approval I (Feasibility Study & VfM/PSC), Treasury Approval IIA/IIB (Procurement Bid Docs & Preferred Bidder), Treasury Approval III (Final PPP Agreement Affordability, Risk Transfer & Contingent Liability Sign-Off), plus CIDB 9 & B-BBEE Level verification',
    };
  }

  if (j.includes('kenya')) {
    return {
      regionKey: 'kenya',
      marketRegion: 'Kenya (PPP Act 2021 / PFMA 2012 / KPLC & Water PPA Standard)',
      precedentBenchmark:
        'Kenya PPP Directorate Standard Project Agreement (PPP Act No. 14 of 2021) & KPLC / County Water Offtake PPA Precedent',
      rateReference: 'SOFR / EURIBOR + DFI margin (or CBK 182-day T-Bill + spread for KES tranches)',
      statutoryAuthorityChain:
        'Public Private Partnerships Act No. 14 of 2021 (PPP Directorate & PPP Committee approvals), Constitution of Kenya Art. 212 & Public Finance Management Act 2012 (20% county debt ceiling & National Treasury guarantee clearance), plus Section 28 Government Support Measures (GSM)',
      escrowAndCreditSupport:
        'Irrevocable Revolving Standby Letter of Credit (minimum 4 months capacity charges) paired with Ring-Fenced Offtaker Escrow Collection Account, County Revenue Intercept / CRA Equitable Share alignment, and ATI / MIGA / GuarantCo liquidity backstop',
      offtakePrecedentClause:
        'Modelled on Kenya Standard Offtake PPA: monthly Billing of Capacity/Availability Charge plus Variable Volumetric Output, explicit Deemed Generated Energy / Deemed Availability compensation during transmission curtailment or bulk-offtaker outage beyond grace hours',
      terminationAndStepIn:
        'Lenders’ Direct Agreement under Kenyan PPP Act providing 120-day Cure & Step-In Period, GoK Section 28 Letter of Support enforceable via Attorney General Legal Opinion, and tiered Termination Sum protecting 100% Senior Debt on Political / Authority Default',
      fxAndRepatriationRule:
        'Tariff USD/EUR indexation where approved by EPRA/WASREB, or KES tariff hedged through TCX / Dhamana Credit Guarantee Facility; unrestricted principal and dividend repatriation via CBK Authorised Commercial Banks',
      disputeForum:
        'Nairobi Centre for International Arbitration (NCIA) or LCIA London Arbitration for international project finance tranches (Arbitration Act Cap. 49)',
      pppApprovalGate:
        'PPP Node Feasibility Report -> PPP Directorate Technical Review -> PPP Committee Determination -> National Treasury Fiscal Commitment & Contingent Liabilities (FCCL) Unit Sign-Off -> Cabinet / County Assembly Approval -> AG Legal Opinion',
    };
  }

  if (j.includes('nigeria')) {
    return {
      regionKey: 'nigeria',
      marketRegion: 'Nigeria (ICRC Act / FRA Part X / InfraCredit & ISPO Precedent)',
      precedentBenchmark:
        'ICRC National Policy on PPP (OBC/FBC), NBET / Utility Escrow Waterfall & InfraCredit Partial Credit Guarantee Bond Precedent',
      rateReference: 'FGN 10Y / NIBOR + InfraCredit wrapped spread (NGN) or SOFR + ECA/DFI margin',
      statutoryAuthorityChain:
        'Infrastructure Concession Regulatory Commission (ICRC) Act 2005, Fiscal Responsibility Act (FRA Part X), Debt Management Office (DMO) Subnational Borrowing Guidelines, State House of Assembly Resolution & Irrevocable Standing Payment Order (ISPO)',
      escrowAndCreditSupport:
        'FAAC Statutory Allocation Irrevocable Standing Payment Order (ISPO) for State guarantees or Ring-Fenced Utility Revenue Escrow managed by an SEC-registered Trustee, paired with InfraCredit NGN Partial Credit Guarantee & PENCOM pension fund eligibility',
      offtakePrecedentClause:
        'Availability-based Concession / NBET-style Put-Call Option Agreement (PCOA) & Minimum Revenue Guarantee (MRG) protecting debt service against technical grid/distribution losses and collection shortfalls',
      terminationAndStepIn:
        'Direct Agreement granting Senior Lenders / Guarantee Provider 90-day Standstill and Substitution Rights (ICRC Act s 11 compliant), plus Put-Call Option termination buyout covering Senior Debt Principal + Accrued Interest',
      fxAndRepatriationRule:
        'CBN Certificate of Capital Importation (CCI) mandatory at equity/debt inflow to guarantee official window FX debt service & dividend repatriation; strong preference for InfraCredit NGN domestic bond wrap to eliminate FX mismatch',
      disputeForum:
        'Lagos Court of Arbitration (LCA) or ICC Arbitration under the Arbitration and Mediation Act 2023',
      pppApprovalGate:
        'ICRC Outline Business Case (OBC) Certificate of Compliance -> BPP Procurement Clearance -> Full Business Case (FBC) Certificate -> Federal Executive Council (FEC) or State Executive Council & House of Assembly Approval -> DMO Debt Sustainability Sign-Off',
    };
  }

  if (j.includes('nepal')) {
    return {
      regionKey: 'nepal',
      marketRegion: 'Nepal (IBN PDA / NEA PPA / FITTA 2075 / LGOA 2074 Standard)',
      precedentBenchmark:
        'Investment Board Nepal (IBN) Project Development Agreement (PDA), NEA Take-or-Pay Hydro/Solar PPA & HIDCL/NIFRA Syndication Precedent',
      rateReference: 'NRB Base Rate + NPR Consortium Spread / USD SOFR + IFC-ADB Concessional Blended Margin',
      statutoryAuthorityChain:
        'Public Private Partnership & Investment Act 2075 (2019), Foreign Investment & Technology Transfer Act (FITTA 2075), Electricity Act 2049, Electricity Regulatory Commission (ERC) Rules, and Local Government Operation Act 2074 (for Palika / TDF sub-projects)',
      escrowAndCreditSupport:
        'Tripartite Escrow & Trust Retention Account (TRA) funded by NEA monthly energy invoices or Town Development Fund (TDF) Municipal On-Lending Guarantee, backed by NIFRA / HIDCL domestic consortium tranche & IFC/ADB foreign debt cover',
      offtakePrecedentClause:
        'Modelled on NEA Standard Hydro/Renewable PPA: Seasonal Dry-Month (Magh–Jestha) vs Wet-Month Tariff schedule, 3% escalation regime (up to 8 years), Take-or-Pay obligation with Deemed Generation Indemnity upon NEA transmission evacuation constraint',
      terminationAndStepIn:
        '30-year BOOT Concession (or generation license term) with Encumbrance-Free Handover Protocol under Electricity Act s 10; 120-day Lender Substitution & Step-In Direct Agreement requiring ERC/DoED consent prior to termination',
      fxAndRepatriationRule:
        'Mandatory prior Nepal Rastra Bank (NRB) & DoI/IBN Foreign Loan Registration under FITTA 2075 & Foreign Exchange Regulation Act; hedging reserve (NRB Hedging Regulation 2079) required for USD-denominated senior loans servicing NPR tariffs',
      disputeForum:
        'Nepal Council of Arbitration (NEPCA) in Kathmandu for domestic NPR tranches; SIAC Singapore / UNCITRAL Rules for international USD/DFI project finance tranches',
      pppApprovalGate:
        'IBN / Municipal PPP Unit Screening -> Survey & Generation License (DoED) -> ERC Tariff & PPA Approval -> IBN / Council Project Development Agreement (PDA) Approval -> NRB FX Loan & Repatriation Clearance',
    };
  }

  if (j.includes('india')) {
    return {
      regionKey: 'india',
      marketRegion: 'India (DEA MCA / SEBI ULB Bond / NaBFID & VGF Standard)',
      precedentBenchmark:
        'Department of Economic Affairs (DEA) Model Concession Agreement (MCA), Tripartite Substitution & Escrow Agreement & SEBI Municipal Debt Securities (ILMDS) Precedent',
      rateReference: 'SBI 1Y MCLR / T-Bill Linked Benchmark (INR) + NaBFID / State Bank Spread',
      statutoryAuthorityChain:
        'Constitution Art. 293(3) (State FRBM & Central Consent where applicable), State Municipal Corporation Acts, SEBI (Issue and Listing of Municipal Debt Securities) Regulations 2015, DEA Viability Gap Funding (VGF) Scheme Guidelines',
      escrowAndCreditSupport:
        'Ring-Fenced ULB/SPV Escrow Collection Account sweeping dedicated property-tax, user-fee, and state finance commission transfers under a SEBI-registered Debenture Trustee, maintaining a pre-funded 2-quarter DSRA & Interest Service Reserve Account (ISRA)',
      offtakePrecedentClause:
        'Structured after DEA Model Concession Agreement / Hybrid Annuity Model (HAM): Semi-annual O&M + Annuity Payments or SECI/DISCOM PPA Tariff with Change-in-Law pass-through and Payment Security Fund',
      terminationAndStepIn:
        'Standard Tripartite Substitution Agreement between Concessionaire, Authority, and Lenders’ Representative granting 180-day Cure & Nominated Company Substitution Rights, plus DEA MCA Termination Payment (90–100% Debt Due on Authority Default)',
      fxAndRepatriationRule:
        'RBI External Commercial Borrowing (ECB) Master Direction & Automatic/Approval Route caps for foreign debt; municipal & state sub-sovereign ULBs predominantly issue INR-denominated Green Municipal Bonds to eliminate FX risk',
      disputeForum:
        'Institutional Arbitration seated in New Delhi / Mumbai under the Arbitration and Conciliation Act 1996 (as amended) or SAROD (Society for Affordable Redressal of Disputes) tiered conciliation prior to tribunal',
      pppApprovalGate:
        'DEA PPP Appraisal Committee (PPPAC) / State PPP Cell -> State Cabinet & VGF Empowered Committee (if VGF <=20% requested) -> Model Concession & Substitution Agreement Clearance -> SEBI/Stock Exchange In-Principle Approval for Municipal Bonds',
    };
  }

  if (
    j.includes('ohada') ||
    j.includes('drc') ||
    j.includes('congo') ||
    j.includes('senegal') ||
    j.includes('ivoire') ||
    j.includes('cote d') ||
    j.includes('cameroon') ||
    j.includes('benin') ||
    j.includes('togo') ||
    j.includes('gabon') ||
    j.includes('mali') ||
    j.includes('burkina') ||
    j.includes('niger') ||
    j.includes('guinea')
  ) {
    return {
      regionKey: 'ohada_francophone',
      marketRegion: 'OHADA / WAEMU / CEMAC Civil-Law PPP Framework',
      precedentBenchmark:
        'OHADA Uniform Acts (AUSCGIE & Security Act), CARPA / UNOCAPPP Standard PPP Concession & WAEMU/CEMAC Regional FX Protocol',
      rateReference: 'BCEAO / BEAC Policy Benchmark or EURIBOR + AFD / BOAD / EIB Concessional Margin',
      statutoryAuthorityChain:
        'National PPP Law (e.g. DRC Law 18/016, Senegal Law 2021-23, Cameroon Law 2006/012), OHADA Uniform Act on Commercial Companies (AUSCGIE) & Security Interests (*Acte uniforme portant organisation des sûretés*), plus Ministerial *Tutelle* Visa for decentralised collectivities',
      escrowAndCreditSupport:
        'Pledged *Compte Séquestre* (Escrow Account) & Assignment of Receivables (*Cession de Créances*) perfected in the OHADA RCCM Security Register, reinforced by BOAD / GuarantCo / ATIDI Political Risk & Payment Guarantee',
      offtakePrecedentClause:
        'Public Service Delegation (*Délégation de Service Public* / Concession / Affermage) ensuring Financial Equilibrium (*Équilibre Financier du Contrat*), *Fait du Prince* compensation, and tariff indexation approved by sectoral regulator',
      terminationAndStepIn:
        '*Accord Direct* (Direct Agreement) granting Senior Lenders step-in & substitution rights (*Droit de Substitution*) following an 90-day Cure Notice, and contractual *Indemnité de Résiliation* protecting 100% of unamortized Senior Debt',
      fxAndRepatriationRule:
        'WAEMU (XOF) / CEMAC (XAF) CFA Franc pegged to EUR via BCEAO / BEAC with statutory FX domiciliation (CEMAC Reg. 02/18/CEMAC/UMAC/CM); non-CFA jurisdictions (e.g. DRC) require BCC Foreign Loan Registration and onshore/offshore retention exemption',
      disputeForum:
        'CCJA (Common Court of Justice and Arbitration of OHADA in Abidjan) or ICC Arbitration seated in Paris / Geneva for international DFI/ECA syndicated facilities',
      pppApprovalGate:
        'PPP Unit (UNOCAPPP / CARPA) Feasibility & Value-for-Money Opinion -> Ministry of Finance Budget Sustainability Visa -> Procurement Authority No-Objection -> Council of Ministers / Local Authority *Tutelle* Approval',
    };
  }

  return {
    regionKey: 'global_multilateral',
    marketRegion: `${jurisdiction} (LMA / FIDIC / Equator Principles Global Standard)`,
    precedentBenchmark:
      'LMA / APLMA Project Finance Common Terms & Intercreditor Agreement, FIDIC Silver Book EPC & IFC/Equator Principles IV Baseline',
    rateReference: 'SOFR / EURIBOR + DFI / ECA / Commercial Syndicated Margin (subject to host base rate)',
    statutoryAuthorityChain:
      `Applicable ${jurisdiction} Public Finance, Municipal / Sub-National Borrowing & PPP Statute (${deliveryModel ? `Delivery Model: ${deliveryModel}` : sector}) verified by local transaction counsel`,
    escrowAndCreditSupport:
      'Onshore/Offshore Trust & Retention Waterfall funding Priority O&M, Senior Debt Service, 6-month Debt Service Reserve Account (DSRA), and Major Maintenance Reserve prior to Equity Distributions; eligible for MIGA / GuarantCo / ECA cover',
    offtakePrecedentClause:
      'Long-term Availability or Take-or-Pay Offtake Agreement sized to maintain Minimum DSCR >= 1.25x (1.15x lock-up / 1.05x default) with semi-annual CPI/FX pass-through and Deemed Availability indemnity',
    terminationAndStepIn:
      'Standard LMA/MDB Tripartite Direct Agreement affording Senior Lenders 90–120 days Cure & Step-In Rights to appoint a Substitute Concessionaire, and Termination Compensation covering 100% Senior Debt + Hedging Breakage on Authority Default',
    fxAndRepatriationRule:
      'Debt-service currency matched to tariff currency wherever possible; where hard-currency OEM/ECA tranches exceed 25% of senior debt, execute long-tenor TCX or commercial XCCY swap and register central bank debt repatriation approvals prior to Financial Close',
    disputeForum:
      'ICC / LCIA / UNCITRAL International Arbitration in a mutually agreed New York Convention seat (paired with host-country statutory court jurisdiction where sovereign law requires)',
    pppApprovalGate:
      'Treasury / Ministry of Finance Affordability & Contingent Liability Sign-Off -> Sector Regulator Tariff Approval -> Competitive / Compliant PPP Tender Award -> Final Legal & ESIA/ESAP Clearance',
  };
}

export function matchComplianceKeyFromJurisdiction(jurisdiction: string): string {
  const j = jurisdiction.toLowerCase();
  if (j.includes('south africa') && j.includes('metro')) return 'za-metro';
  if (j.includes('south africa') && (j.includes('national') || j.includes('provincial'))) return 'za-nat';
  if (j.includes('south africa')) return 'za-muni';
  if (j.includes('kenya')) return 'ke-county';
  if (j.includes('nigeria')) return 'ng-state';
  if (j.includes('nepal')) return 'np-nat';
  if (j.includes('india')) return 'in-muni';
  if (j.includes('zambia')) return 'zm-muni';
  if (j.includes('ghana')) return 'gh-nat';
  if (j.includes('drc') || j.includes('congo')) return 'drc-prov';
  if (j.includes('uganda')) return 'ug-nat';
  if (j.includes('tanzania')) return 'tz-nat';
  if (j.includes('rwanda')) return 'rw-nat';
  if (j.includes('ethiopia')) return 'et-nat';
  if (j.includes('senegal')) return 'sn-nat';
  if (j.includes('ivoire') || j.includes('cote d')) return 'ci-nat';
  if (j.includes('cameroon')) return 'cm-nat';
  if (j.includes('morocco')) return 'ma-nat';
  if (j.includes('egypt')) return 'eg-nat';
  if (j.includes('tunisia')) return 'tn-nat';
  if (j.includes('botswana')) return 'bw-nat';
  if (j.includes('namibia')) return 'na-nat';
  if (j.includes('mozambique')) return 'mz-nat';
  if (j.includes('angola')) return 'ao-nat';
  if (j.includes('zimbabwe')) return 'zw-nat';
  return 'af-continental';
}

export function defaultGoverningLawForJurisdiction(jurisdiction: string): string {
  const j = jurisdiction.toLowerCase();
  if (j.includes('south africa')) {
    return 'Laws of the Republic of South Africa (MFMA Act 56 of 2003 / PFMA / NT TR16)';
  }
  if (j.includes('kenya')) {
    return 'Laws of the Republic of Kenya (PFMA 2012 & PPP Act No. 14 of 2021)';
  }
  if (j.includes('zambia')) {
    return 'Laws of the Republic of Zambia (PPP Act & Local Government Act 2019)';
  }
  if (j.includes('drc') || j.includes('congo')) {
    return 'Laws of the Democratic Republic of the Congo (OHADA & PPP Law 18/016)';
  }
  if (j.includes('nigeria')) {
    return 'Laws of the Federal Republic of Nigeria (ICRC Act 2005 & Fiscal Responsibility Act)';
  }
  if (j.includes('nepal')) {
    return 'Laws of Nepal (PPP & Investment Act 2075, FITTA 2075, LGOA 2074 & Public Procurement Act 2063)';
  }
  if (j.includes('india')) {
    return 'Laws of India (Contract Act 1872, State Municipal / DEA MCA Frameworks & Arbitration Act 1996)';
  }
  if (j.includes('united states')) {
    return 'Applicable US State / Municipal Bond & P3 Law';
  }
  if (j.includes('united kingdom')) {
    return 'Laws of England & Wales (Procurement Act 2023 / Local Government Finance)';
  }
  if (j.includes('brazil')) {
    return 'Laws of the Federative Republic of Brazil (PPP Law 11.079/2004 & Concessions Law 8.987/1995)';
  }
  if (j.includes('indonesia')) {
    return 'Laws of the Republic of Indonesia (Perpres 38/2015 PPP Regulation)';
  }
  return 'Applicable Host Jurisdiction Law & ICC / LCIA / UNCITRAL Arbitration';
}

function formatCapexLine(project: Project): string {
  const millions = (project.capex / 1e6).toFixed(1);
  return `${project.currency === 'ZAR' ? 'ZAR ' : `${project.currency} `}${millions}m`;
}

function estimateA4Pages(clauses: Array<{ heading: string; body: string }>): number {
  const wordCount = clauses.reduce(
    (sum, c) => sum + `${c.heading} ${c.body}`.trim().split(/\s+/).length,
    0
  );
  return Math.max(3, Math.ceil((wordCount + 140) / 360));
}

export function generateDealDocument(
  kind: DealDocumentKind,
  ctx: DocumentContext
): GeneratedDocument {
  const dateStr = ctx.date || formatTodayIso();
  const signatory = ctx.signatory?.trim() || 'Municipal / Sponsor Accounting Officer';
  const signatoryTitle =
    ctx.signatoryTitle?.trim() || 'Authorized Accounting Officer / Project Director';
  const counterpartyRep =
    ctx.counterpartyRep?.trim() || `${ctx.provider.name} Investment & Structuring Desk`;
  const govLaw =
    ctx.governingLaw?.trim() || defaultGoverningLawForJurisdiction(ctx.project.jurisdiction);
  const years = ctx.confidentialityYears || 3;
  const capexStr = formatCapexLine(ctx.project);
  const refPrefix = kind.toUpperCase().slice(0, 4);
  const referenceCode = `CI-${refPrefix}-${ctx.project.id.toUpperCase()}-${ctx.provider.id.toUpperCase()}`;
  const precedent = resolveMarketPrecedentProfile(
    ctx.project.jurisdiction,
    ctx.project.sector,
    ctx.project.deliveryModel
  );
  const openGapsList = ctx.project.gaps
    .filter((g) => g.status !== 'Closed')
    .map((g, i) => `  (${i + 1}) [${g.severity.toUpperCase()} · ${g.stage}] ${g.gap} — Action: ${g.remedy}`);
  const openGapsBlock =
    openGapsList.length > 0
      ? openGapsList.join('\n')
      : '  All initial preparation and statutory gaps have been marked Closed.';
  const compGuide = getForeignComplianceGuide(ctx.project.jkey || ctx.project.jurisdiction);

  const finalize = (doc: {
    title: string;
    subtitle: string;
    executionLabel: string;
    targetNextStatus?: EngagementStatus;
    clauses: Array<{ heading: string; body: string }>;
    checklist: string[];
    plainHeader: string;
  }): GeneratedDocument => {
    const estimatedPages = estimateA4Pages(doc.clauses);
    return {
      docKind: kind,
      title: doc.title,
      subtitle: doc.subtitle,
      referenceCode,
      executionLabel: doc.executionLabel,
      targetNextStatus: doc.targetNextStatus,
      governingLawDefault: govLaw,
      marketRegion: precedent.marketRegion,
      precedentBenchmark: precedent.precedentBenchmark,
      estimatedPages,
      clauses: doc.clauses,
      checklist: doc.checklist,
      plainText: formatPlainText(
        doc.plainHeader,
        referenceCode,
        dateStr,
        precedent,
        doc.clauses,
        signatory,
        signatoryTitle,
        counterpartyRep,
        ctx.provider.name
      ),
    };
  };

  if (kind === 'nda') {
    const clauses = [
      {
        heading: 'ARTICLE 1 · PARTIES, RECITALS & TRANSACTION PURPOSE',
        body: `This Mutual Non-Disclosure, Anti-Circumvention & Permissioned Data Room Access Agreement ("Agreement") is entered into on ${dateStr} (Ref: ${referenceCode}) between:\n(a) Disclosing Sponsor / Authority: "${ctx.project.sponsor || ctx.project.authorityName || ctx.project.jurisdiction}" ("Project Authority"), acting for the "${ctx.project.name}" infrastructure mandate (${ctx.project.sector}, indicative Capex ${capexStr}, current readiness ${ctx.project.readiness}/100);\n(b) Counterparty Capital / Technical Institution: "${ctx.provider.name}" (${ctx.provider.category} · ${ctx.provider.type}; Mandate Ticket: ${ctx.provider.ticket} in ${ctx.provider.currency}), acting solely for institutional due diligence, blended finance structuring, or consortium evaluation ("Permitted Purpose").`,
      },
      {
        heading: 'ARTICLE 2 · DEFINITION OF CONFIDENTIAL INFORMATION & VIRTUAL DATA ROOM INVENTORY',
        body: `Confidential Information encompasses all non-public materials uploaded to Folders 01–05 of the Capital Intelligence Deal Room under reference ${referenceCode}, including: (i) statutory council resolutions, treasury authorisations, and legal opinions; (ii) engineering feasibility reports, FEED schematics, BOQs, non-revenue water (NRW) / generation resource logs, and EPC pricing schedules; (iii) 15–25 year financial models, tariff affordability curves, and municipal/utility revenue ledgers; and (iv) all 3-party written Q&A clarifications between Borrower, Capital Provider, and Consortium Lead EPC.`,
      },
      {
        heading: 'ARTICLE 3 · PERMITTED RECIPIENTS & BACK-TO-BACK CONFIDENTIALITY CHAIN',
        body: `Each Receiving Party may disclose Confidential Information strictly on a need-to-know basis to its "Permitted Representatives", defined as: (a) officers, credit & investment committee members, risk/compliance teams; (b) DFI co-lenders, Export Credit Agencies (ECAs), partial credit guarantors (e.g., GuarantCo, ATIDI, MIGA, InfraCredit), and hedging desks (TCX); and (c) Independent Lender’s Technical, Legal, Tax, and Environmental & Social (E&S) Advisors, provided each external advisor is bound by written confidentiality obligations no less stringent than this Agreement for ${years} years from execution.`,
      },
      {
        heading: 'ARTICLE 4 · PUBLIC-SECTOR AUDIT, PARLIAMENTARY & STATUTORY TRANSPARENCY CARVE-OUT',
        body: `In alignment with ${precedent.statutoryAuthorityChain}, nothing in this Agreement restricts mandatory statutory disclosure or inspection required by: (i) the National Treasury / Ministry of Finance, PPP Directorate, or Debt Management Office; (ii) the Auditor-General, Parliamentary Public Accounts Committee, or Municipal/County/Provincial Council; or (iii) binding procurement disclosure rules, Access to Information statutes, or court orders under ${govLaw}, provided the Receiving Party receives prompt written notice where legally permissible.`,
      },
      {
        heading: 'ARTICLE 5 · ANTI-CORRUPTION, SANCTIONS SCREENING & INTEGRITY COVENANTS',
        body: `Both Parties represent and warrant that neither they nor their beneficial owners are listed under UN Security Council, OFAC, EU, African Union, World Bank Group cross-debarment, or host Treasury Restricted Supplier sanctions lists. Each Party undertakes to comply with host anti-bribery statutes and MDB integrity compliance standards throughout technical diligence and procurement.`,
      },
      {
        heading: 'ARTICLE 6 · INFORMATION SECURITY, DATA SOVEREIGNTY & DESTRUCTION PROTOCOL',
        body: `Data Room files carry cryptographic SHA-256 integrity digests. Within 30 calendar days of written termination of discussions or non-award, the Receiving Party shall permanently expunge soft copies or certify archival retention strictly required by prudential banking regulation or internal audit retention rules (kept confidential under Article 3).`,
      },
      {
        heading: 'ARTICLE 7 · NO REPRESENTATION ON COMMITTED CAPITAL & NON-BINDING STATUS',
        body: `Execution of this Agreement unlocks read/download permissions across all Data Room folders and activates formal 3-party Q&A, but creates zero legally binding obligation on "${ctx.provider.name}" to commit capital, underwrite guarantees, or issue a binding term sheet, nor obligates the Project Authority to award financing or a PPP/EPC contract outside statutory procurement law.`,
      },
      {
        heading: 'ARTICLE 8 · GOVERNING LAW, PRECEDENT BENCHMARK & DISPUTE RESOLUTION',
        body: `Precedent Basis: ${precedent.precedentBenchmark}.\nGoverning Law: ${govLaw}.\nDispute Forum: ${precedent.disputeForum}.${ctx.customTerms ? `\nSchedule A · Special Provisions: ${ctx.customTerms}` : ''}`,
      },
    ];

    return finalize({
      title: `Mutual Non-Disclosure & Data Room Access Agreement (${precedent.marketRegion.split('(')[0].trim()})`,
      subtitle: `${ctx.project.name} ↔ ${ctx.provider.name} · ${capexStr}`,
      executionLabel: 'Execute NDA & Open Data Room',
      targetNextStatus: 'nda',
      clauses,
      checklist: [
        `Embeds statutory National Treasury, Council & Auditor-General carve-outs under ${precedent.marketRegion}`,
        `Preserves World Bank / DFI / Treasury cross-debarment & AML integrity representations`,
        `Activates immediate permissioned access to Data Room Folders 01–05 & cryptographic SHA-256 Q&A logging`,
      ],
      plainHeader: `MUTUAL NON-DISCLOSURE, ANTI-CIRCUMVENTION & DATA ROOM ACCESS AGREEMENT (${precedent.marketRegion.toUpperCase()})`,
    });
  }

  if (kind === 'termsheet') {
    const tranchesGuess =
      ctx.project.capex > 250e6
        ? 'Blended Senior DFI + Export Credit / Local Commercial + First-Loss / VGF Mezzanine Tranche'
        : 'Concessional DFI / Municipal Bond Senior Tranche paired with Local-Currency Guarantee or Preparation Grant';
    const clauses = [
      {
        heading: 'ARTICLE 1 · TRANSACTION OVERVIEW & MARKET PRECEDENT STRUCTURE',
        body: `This Indicative Financing Term Sheet (${referenceCode}, dated ${dateStr}) sets out principal commercial and legal parameters upon which "${ctx.provider.name}" (${ctx.provider.category} — ${ctx.provider.type}) is prepared to evaluate debt/guarantee/equity participation for "${ctx.project.name}".\n- Borrower / SPV Sponsor: ${ctx.project.sponsor || ctx.project.authorityName || ctx.project.jurisdiction}\n- Sector & Lifecycle Stage: ${ctx.project.sector} (Stage: ${ctx.project.stage.toUpperCase()}, Readiness: ${ctx.project.readiness}/100)\n- Total Indicative Capex: ${capexStr} | Target Institutional Ticket: ${ctx.provider.ticket} (${ctx.provider.currency})\n- Precedent Structuring Model: ${precedent.precedentBenchmark}`,
      },
      {
        heading: 'ARTICLE 2 · PROPOSED CAPITAL STACK, TENOR, GRACE PERIOD & REPAYMENT PROFILE',
        body: `- Facility Type: ${tranchesGuess} aligned with ${ctx.provider.type}.\n- Target Tenor & Grace: 12 to 20 years door-to-door maturity including 24–36 months Construction Availability / Grace Period, sculpted or annuity amortization matching underlying concession/asset life.\n- Pricing & Benchmark Rate: ${precedent.rateReference} plus risk-adjusted institutional margin, commitment fee (35–50 bps p.a. undrawn), and upfront appraisal/structuring fee subject to Credit Committee approval.`,
      },
      {
        heading: 'ARTICLE 3 · CURRENCY MATCHING, FX HEDGING & CREDIT ENHANCEMENT WATERFALL',
        body: `- FX Protocol: ${precedent.fxAndRepatriationRule}\n- Hedging Trigger: Where foreign-currency senior debt exceeds 25% of total debt service and tariffs are collected locally, parties shall implement a cross-currency swap (TCX / commercial swap bank) or domestic guarantee wrap (GuarantCo / InfraCredit / Dhamana).\n- Security & Cash Waterfall: ${precedent.escrowAndCreditSupport}`,
      },
      {
        heading: 'ARTICLE 4 · FINANCIAL COVENANTS, DSRA RESERVES & DISTRIBUTION LOCK-UP',
        body: `- Historic & Forward DSCR: Minimum Senior Debt Service Coverage Ratio (DSCR) of 1.25x (1.15x equity distribution lock-up trigger; 1.05x event of default).\n- Loan Life Coverage Ratio (LLCR): >= 1.35x across primary financing tenor.\n- Reserve Accounts: Pre-funded 6-month Debt Service Reserve Account (DSRA) at COD plus Major Maintenance Reserve Account (MMRA) sized via Lender’s Independent Engineer schedule.\n- Negative Pledge: Zero pari-passu or super-senior indebtedness without Intercreditor Agent consent.`,
      },
      {
        heading: 'ARTICLE 5 · STATUTORY BORROWING AUTHORITY & GOVERNMENT APPROVAL GATES',
        body: `- Governing Statutory Framework: ${precedent.statutoryAuthorityChain}\n- Required Approval Sequence: ${precedent.pppApprovalGate}\n- Provider Legal Constraint Alignment: ${ctx.provider.legal}`,
      },
      {
        heading: 'ARTICLE 6 · CONDITIONS PRECEDENT (CPs) & OPEN BANKABILITY GAP REMEDIATION',
        body: `First financial drawdown shall remain strictly conditional upon:\n(a) Closing all open project bankability gaps prior to Financial Close:\n${openGapsBlock}\n(b) Executed Turnkey EPC Contract (FIDIC Silver Book / equivalent wrap) and O&M Agreement;\n(c) Lender’s Independent Technical, Legal, Insurance, and IFC Performance Standards / Equator Principles IV E&S Action Plan (ESAP) sign-offs.`,
      },
      {
        heading: 'ARTICLE 7 · LENDERS’ DIRECT AGREEMENT, STEP-IN & TERMINATION COMPENSATION',
        body: `${precedent.terminationAndStepIn}`,
      },
      {
        heading: 'ARTICLE 8 · NON-BINDING NATURE, EXCLUSIVITY & GOVERNING LAW',
        body: `Except for Exclusivity/Costs/Confidentiality, this Term Sheet is an indicative expression of interest subject to final Credit Committee approval, statutory municipal/cabinet clearances under ${govLaw}, and definitive documentation. Dispute Resolution: ${precedent.disputeForum}.${ctx.customTerms ? `\nSchedule A · Commercial Riders & Margin Notes: ${ctx.customTerms}` : ''}`,
      },
    ];

    return finalize({
      title: `Indicative Blended Financing Term Sheet (${precedent.marketRegion.split('(')[0].trim()})`,
      subtitle: `${ctx.project.name} · ${ctx.provider.name} · ${capexStr}`,
      executionLabel: 'Issue Indicative Term Sheet & Advance Stage',
      targetNextStatus: 'terms',
      clauses,
      checklist: [
        `Embeds ${precedent.marketRegion} statutory approvals & FX restrictions directly into CPs`,
        'Locks Minimum 1.25x DSCR, 6-month DSRA & Escrow Cashflow Waterfall',
        `Maps all ${ctx.project.gaps.filter((g) => g.status !== 'Closed').length} open bankability gaps into binding pre-close deliverables`,
      ],
      plainHeader: `INDICATIVE BLENDED FINANCING TERM SHEET (${precedent.marketRegion.toUpperCase()})`,
    });
  }

  if (kind === 'ppa_offtake') {
    const offtaker =
      ctx.builderParams?.offtakerName?.trim() ||
      `${ctx.project.sponsor || ctx.project.authorityName || ctx.project.jurisdiction} Ring-Fenced Utility / Offtaker`;
    const tariff =
      ctx.builderParams?.tariffRate?.trim() ||
      `${ctx.project.currency} indexed two-part Capacity/Availability + Volumetric tariff`;
    const isEnergy = /energy|power|solar|hydro|grid|geothermal/i.test(ctx.project.sector);
    const clauses = [
      {
        heading: 'ARTICLE 1 · CONCESSION / OFFTAKE SCOPE & PRECEDENT DESIGNATION',
        body: `This Heads of Terms establishes the bankable ${isEnergy ? 'Power Purchase & Grid Connection Agreement (PPA)' : 'Bulk Water / Municipal Offtake & Availability Concession Agreement'} ("Offtake Agreement", Ref: ${referenceCode}) between the Project SPV implementing "${ctx.project.name}" (Capex ${capexStr}) and "${offtaker}", structured for senior project finance bankability with "${ctx.provider.name}".\n- Benchmark Precedent: ${precedent.precedentBenchmark}`,
      },
      {
        heading: 'ARTICLE 2 · TARIFF ARCHITECTURE, TAKE-OR-PAY & DEEMED AVAILABILITY RELIEF',
        body: `- Contracted Tariff Benchmark: ${tariff}.\n- Regional Tariff Mechanics: ${precedent.offtakePrecedentClause}\n- Take-or-Pay Floor: Offtaker commits to minimum 85% contractual capacity / availability payment regardless of downstream demand fluctuation, with Deemed Output / Deemed Generation invoicing triggered if SPV asset is available but curtailed due to transmission outage, bulk network non-intake, or Contracting Authority delay.\n- Indexation & Pass-Through: Semi-annual adjustment weighted between host CPI (O&M component) and contracted Debt/FX basket, plus full pass-through of Force Majeure Political Risk and Change-in-Law taxes/royalties.`,
      },
      {
        heading: 'ARTICLE 3 · RING-FENCED ESCROW COLLECTION ACCOUNT & PRIORITY CASH WATERFALL',
        body: `${precedent.escrowAndCreditSupport}\nMonthly Waterfall Order (administered by Escrow Agent Bank):\n  Tier 1: Statutory Taxes, Royalties & Pass-Through Bulk Levies;\n  Tier 2: Approved O&M Contractor Fees & Insurance Premiums;\n  Tier 3: Senior Debt Interest, Hedging Settlements & Scheduled Principal (${ctx.provider.name} & co-lenders);\n  Tier 4: Replenishment of 6-month DSRA & Major Maintenance Reserve;\n  Tier 5: Guarantee Provider Fees (GuarantCo / ATIDI / MIGA / InfraCredit);\n  Tier 6: Surplus Distribution to Equity / Municipal General Fund (subject to DSCR >= 1.25x lock-up test).`,
      },
      {
        heading: 'ARTICLE 4 · PAYMENT SECURITY PACKAGE & LIQUIDITY BACKSTOPS',
        body: `- Billing & Payment Cycle: 30-day invoice settlement with late-payment default interest (SOFR/JIBAR/Base + 300 bps).\n- Revolving Standby LC / Escrow Buffer: Offtaker maintains an irrevocable Revolving Letter of Credit equal to 3–6 months of peak Capacity Payments issued by an investment-grade commercial bank or guaranteed under Section 28 Government Support / National Treasury / ISPO / TDF facility.`,
      },
      {
        heading: 'ARTICLE 5 · FORCE MAJEURE ALLOCATION (POLITICAL VS NATURAL)',
        body: `- Political Force Majeure & Change-in-Law (Expropriation, Discriminatory Regulatory Freeze, FX Transfer Restriction, Blockade, National Grid Failure): Treated as Authority-allocated events suspending SPV performance obligations while preserving Capacity / Deemed Availability debt-service payments.\n- Natural Force Majeure: Insurable risks covered under All-Risk Property & Business Interruption (DSU/ALOP) policies; extended Natural FM (>180 days) entitles termination compensation protecting Senior Debt.`,
      },
      {
        heading: 'ARTICLE 6 · LENDERS’ DIRECT AGREEMENT, STEP-IN RIGHTS & TERMINATION SUMS',
        body: `${precedent.terminationAndStepIn}`,
      },
      {
        heading: 'ARTICLE 7 · METERING, DISPUTE EXPERT & GOVERNING LAW',
        body: `Independent Check Metering calibrated quarterly; technical tariff disputes referred to an Independent Expert within 21 days prior to formal arbitration under ${precedent.disputeForum}. Governing Law: ${govLaw}.${ctx.customTerms ? `\nSchedule A · Specific Offtake Riders: ${ctx.customTerms}` : ''}`,
      },
    ];

    return finalize({
      title: `Bankable PPA / Municipal Offtake & Escrow Heads of Terms (${precedent.marketRegion.split('(')[0].trim()})`,
      subtitle: `${ctx.project.name} · Offtaker: ${offtaker}`,
      executionLabel: 'Execute Offtake & Escrow Pack',
      clauses,
      checklist: [
        `Adopts ${precedent.marketRegion} Deemed Availability / Take-or-Pay & Tariff Indexation precedent`,
        'Establishes 6-tier Escrow Collection Waterfall & 6-month DSRA ahead of general budget transfers',
        'Integrates Direct Agreement Step-In Period & Senior Debt Termination Sum formula',
      ],
      plainHeader: `BANKABLE PPA / MUNICIPAL OFFTAKE & ESCROW HEADS OF TERMS (${precedent.marketRegion.toUpperCase()})`,
    });
  }

  if (kind === 'epc_wrap') {
    const epcPartner =
      ctx.builderParams?.epcPartnerName?.trim() || 'Lead Turnkey EPC Consortium';
    const ldCap = ctx.builderParams?.ldCapPct ?? 15;
    const perfBond = ctx.builderParams?.perfBondPct ?? 12;
    const clauses = [
      {
        heading: 'ARTICLE 1 · FIXED-PRICE, DATE-CERTAIN TURNKEY EPC SCOPE (FIDIC SILVER BOOK WRAP)',
        body: `This Turnkey Engineering, Procurement & Construction (EPC) Completion Wrap & Security Term Sheet (${referenceCode}, dated ${dateStr}) governs lump-sum turnkey delivery of "${ctx.project.name}" (Total Capex ${capexStr}, Sector: ${ctx.project.sector}) by "${epcPartner}", structured for Senior Lender & ECA bankability by "${ctx.provider.name}".\n- Contract Form: FIDIC Conditions of Contract for EPC/Turnkey Projects (Silver Book 2017 Edition) adapted for host statutory compliance (${precedent.marketRegion}).`,
      },
      {
        heading: 'ARTICLE 2 · SINGLE-POINT COMPLETION WRAP & SPLIT ONSHORE / OFFSHORE COORDINATION',
        body: `Where tax, customs, or Export Credit Agency (ECA) eligibility requires splitting procurement into an Offshore Supply Agreement (OEM turbines, solar PV, SCADA, treatment membranes in EUR/USD/CNY/JPY) and an Onshore Civil & Erection Agreement (local currency civil works), "${epcPartner}" and its parent sponsor shall execute an Umbrella Coordination & Wrap Agreement establishing joint-and-several liability, zero interface gaps, cross-default, and an unconditional Parent Company Guarantee (PCG) covering 100% of Contract Price.`,
      },
      {
        heading: 'ARTICLE 3 · PERFORMANCE SECURITY, ADVANCE PAYMENT & RETENTION PACKAGE',
        body: `- Performance Bank Guarantee (FIDIC Sub-Clause 4.2): Unconditional, irrevocable on-demand bank guarantee equal to ${perfBond}% of total Contract Price, issued by an internationally rated bank (minimum A- / local Tier-1 acceptable to ${ctx.provider.name}), valid until Taking-Over Certificate (reduction to 50% permitted during 24-month Defects Notification Period).\n- Advance Payment Bond: 100% dollar-for-dollar on-demand bank guarantee covering mobilization advance, amortizing pro-rata against certified milestones.\n- Retention Money: 5% cash retention (or approved Retention Bond) released 50% at Taking-Over and 50% at Performance Certificate.`,
      },
      {
        heading: 'ARTICLE 4 · DELAY & PERFORMANCE LIQUIDATED DAMAGES (FIDIC SUB-CLAUSE 8.7 & 12)',
        body: `- Delay Liquidated Damages: Fixed daily rate calculated to cover 100% of Interest During Construction (IDC), O&M fixed mobilization standby, and PPA delay penalties per day past Time for Completion.\n- Minimum Performance Guarantees: Contractor warrants rated throughput, net electrical/hydraulic efficiency, and environmental discharge quality prior to Taking-Over.\n- Aggregate LD Cap: Total Delay + Performance LDs capped at ${ldCap}% of Contract Price (${Math.round(ldCap * 0.65)}% Delay LDs / ${Math.round(ldCap * 0.35)}% Performance LDs), with overall Aggregate Limitation of Liability (FIDIC Sub-Clause 17.6) set at 100% of Contract Price (carving out fraud, wilful default, IP indemnity, and insurance proceeds).`,
      },
      {
        heading: 'ARTICLE 5 · HOST CONTRACTOR LICENSING, LOCAL CONTENT & JOINT VENTURE MANDATES',
        body: `- Licensing & Registration: ${compGuide.regulatorRegistration}\n- Localization & Subcontracting: ${compGuide.localContentRule}\n- Tax & Permanent Establishment Protection: ${compGuide.taxAndPeRule}`,
      },
      {
        heading: 'ARTICLE 6 · MILESTONE PAYMENT SCHEDULE & LENDERS’ INDEPENDENT ENGINEER SIGN-OFF',
        body: `Monthly/Milestone Applications for Payment (FIDIC Clause 14) shall only be disbursed from the Senior Debt / Escrow Construction Account upon dual certification by Employer’s Representative and Lenders’ Independent Engineer (IE), verifying physical % completion, test certificates, E&S ESAP compliance, and zero unapproved variation orders (>2% Contingency cap).`,
      },
      {
        heading: 'ARTICLE 7 · FORCE MAJEURE, STEP-IN DIRECT AGREEMENT & DISPUTE ADJUDICATION',
        body: `Contractor executes a Direct Agreement with "${ctx.provider.name}" waiving set-off and permitting Lender Step-In/Cure on Employer insolvency or SPV termination. Disputes follow DAB (Dispute Avoidance/Adjudication Board) 84-day adjudication prior to international/domestic arbitration (${precedent.disputeForum}) under ${govLaw}.${ctx.customTerms ? `\nSchedule A · Technical Scope & Performance Riders: ${ctx.customTerms}` : ''}`,
      },
    ];

    return finalize({
      title: `FIDIC Silver Book Turnkey EPC Wrap & Security Term Sheet (${precedent.marketRegion.split('(')[0].trim()})`,
      subtitle: `${ctx.project.name} · EPC Lead: ${epcPartner}`,
      executionLabel: 'Approve EPC Completion Wrap',
      clauses,
      checklist: [
        `Enforces ${perfBond}% On-Demand Performance Guarantee & ${ldCap}% Delay/Performance LD Cap`,
        `Integrates ${compGuide.countryName} contractor licensing, localization & split onshore/offshore tax guardrails`,
        'Mandates Lenders’ Independent Engineer drawdown certificates & 24-month Defects Notification Period',
      ],
      plainHeader: `FIDIC SILVER BOOK TURNKEY EPC COMPLETION WRAP & SECURITY TERM SHEET (${precedent.marketRegion.toUpperCase()})`,
    });
  }

  if (kind === 'ppp_gate') {
    const localJvPct = ctx.builderParams?.localJvPct ?? 30;
    const jvSufficient = localJvPct >= 30;

    const clauses = [
      {
        heading: 'ARTICLE 1 · STATUTORY PPP PROCUREMENT & TREASURY APPROVAL GATE OVERVIEW',
        body: `Pre-Tender, Fiscal Commitment & Foreign Consortium Compliance Dossier (${referenceCode}, dated ${dateStr}) for "${ctx.project.name}" (${ctx.project.jurisdiction}, Capex ${capexStr}, Delivery Model: ${ctx.project.deliveryModel || 'PPP / Turnkey'}), reviewed for "${ctx.provider.name}".\n- Benchmark Approval Pipeline: ${precedent.pppApprovalGate}`,
      },
      {
        heading: 'ARTICLE 2 · HOST STATUTORY BORROWING & CONCESSION AUTHORITY CHECK',
        body: `- Primary Statutory Basis: ${precedent.statutoryAuthorityChain}\n- Governing PPP Procurement Statute: ${compGuide.pppProcurementAct}\n- Counterparty Mandate Alignment: ${ctx.provider.legal}`,
      },
      {
        heading: 'ARTICLE 3 · FOREIGN CONTRACTOR REGISTRATION & LOCAL JV THRESHOLD AUDIT',
        body: `- Host Engineering / Construction Licensing Authority: ${compGuide.regulatorRegistration}\n- Local Content, Subcontracting & Domestic Preference Rule: ${compGuide.localContentRule}\n- Proposed Consortium Domestic JV / Subcontract Share: ${localJvPct}% — Gate Assessment: ${jvSufficient ? 'PASSES typical 30% domestic JV/subcontract benchmark (confirm sector/CIDB/tender-specific threshold in RFP)' : 'BELOW 30% BENCHMARK — Consortium must increase domestic JV equity or accredited local subcontracting allocation to >=30% prior to bid submission.'}`,
      },
      {
        heading: 'ARTICLE 4 · FOREIGN EXCHANGE REPATRIATION, DEBT DOMICILIATION & PE TAX REGIME',
        body: `- Central Bank FX & Debt Registration Rule: ${compGuide.fxRepatriationRule}\n- Cross-Border Debt Service Safeguard: ${precedent.fxAndRepatriationRule}\n- Corporate Income Tax, Permanent Establishment (PE) & Withholding Tax: ${compGuide.taxAndPeRule}`,
      },
      {
        heading: 'ARTICLE 5 · UNSOLICITED PROPOSALS (USP) & SWISS-CHALLENGE COMPLIANCE',
        body: `${ctx.project.unsolicited ? 'ACTIVE FLAG — THIS MANDATE IS STRUCTURED AS AN UNSOLICITED PROPOSAL (USP): ' : 'STANDARD COMPETITIVE / SOLICITED TENDER PATH (USP safeguards included for completeness): '}Under ${compGuide.pppProcurementAct}, any privately initiated / unsolicited consortium proposal must undergo independent Treasury/PPP Unit Value-for-Money verification and open competitive Swiss Challenge or public counter-tender (typically 30–60 days notice) with transparent bid-cost reimbursement rules to survive judicial and Auditor-General scrutiny.`,
      },
      {
        heading: 'ARTICLE 6 · EXPATRIATE MOBILIZATION, E&S SAFEGUARDS & COMPLIANCE RISK RATING',
        body: `- Work Permits, Labour & Host Technical Standards: ${compGuide.workPermitsAndStandards}\n- E&S / Climate Safeguards: IFC Performance Standards 1–8 & host Environmental Impact Assessment (EIA) Record of Decision required before Financial Close.\n- Jurisdictional Compliance Complexity Classification: ${compGuide.riskLevel} (Last Statutory Review: ${compGuide.reviewed}).${ctx.customTerms ? `\nSchedule A · Counsel Observations & Conditions: ${ctx.customTerms}` : ''}`,
      },
    ];

    return finalize({
      title: `Statutory PPP Approval & Foreign EPC Local-JV Gate Dossier (${compGuide.countryName})`,
      subtitle: `${compGuide.countryName} · Local JV Share: ${localJvPct}% · ${compGuide.riskLevel}`,
      executionLabel: 'Certify PPP & Compliance Gate',
      clauses,
      checklist: [
        `Audits statutory pipeline against ${precedent.marketRegion} Treasury & PPP Unit approvals`,
        jvSufficient
          ? `Local JV allocation (${localJvPct}%) meets baseline >=30% localization benchmark`
          : `ACTION REQUIRED: Raise Local JV share from ${localJvPct}% to >=30% to clear host threshold`,
        `Confirms ${compGuide.countryName} contractor licensing, PE/WHT tax structure & central bank FX repatriation path`,
      ],
      plainHeader: `STATUTORY PPP APPROVAL & FOREIGN EPC LOCAL-JV GATE DOSSIER (${compGuide.countryName.toUpperCase()})`,
    });
  }

  if (kind === 'rfi') {
    const clauses = [
      {
        heading: 'ARTICLE 1 · INSTITUTIONAL COUNTERPARTY SCREENING & MANDATE ALIGNMENT',
        body: `Structured Request for Information (RFI, Ref: ${referenceCode}, dated ${dateStr}) exchanged between "${ctx.project.sponsor || ctx.project.authorityName || ctx.project.jurisdiction}" (Mandate: "${ctx.project.name}", Sector: ${ctx.project.sector}, Capex: ${capexStr}) and "${ctx.provider.name}" (${ctx.provider.category} · ${ctx.provider.type}).\n- Regional Benchmark Context: ${precedent.precedentBenchmark}`,
      },
      {
        heading: 'ARTICLE 2 · CAPITAL FACILITY PARAMETERS & ELIGIBILITY QUESTIONNAIRE',
        body: `Please confirm in writing ahead of formal NDA / Data Room diligence:\n  1. Ticket Appetite: Indicative commitment capacity within ${ctx.provider.ticket} (${ctx.provider.currency}) and openness to co-lending / syndicated B-loan / parallel DFI tranche structures.\n  2. Statutory Mandate Constraints: Exact applicability of "${ctx.provider.legal}" regarding sovereign guarantees, municipal/subnational on-lending, or PPP SPV ring-fencing under ${precedent.statutoryAuthorityChain}.\n  3. Concessionality & Hedging: Appetite for early-stage Project Preparation Facility (PPF) grant funding (Project stage: ${ctx.project.stage}) and local-currency TCX/guarantee swaps.`,
      },
      {
        heading: 'ARTICLE 3 · BORROWER READINESS DISCLOSURE & OPEN BANKABILITY GAPS',
        body: `Current Capital Intelligence Readiness Score: ${ctx.project.readiness}/100 (Stage: ${ctx.project.stage.toUpperCase()}).\nOpen Bankability & Governance Items Requiring Resolution:\n${openGapsBlock}`,
      },
      {
        heading: 'ARTICLE 4 · ANTICIPATED TIMELINE, GOVERNANCE & NEXT STEPS',
        body: `Target Sequence: (i) Complete RFI screening within 10 business days; (ii) Execute Mutual NDA under ${govLaw} to unlock Folders 01–05; (iii) Convene joint technical & financial diligence call with Project Authority, ${ctx.provider.name}, and Consortium Lead EPC.${ctx.customTerms ? `\nSchedule A · Specific Diligence Questions: ${ctx.customTerms}` : ''}`,
      },
    ];

    return finalize({
      title: `Institutional Request for Information (RFI) & Mandate Screening Pack`,
      subtitle: `${ctx.project.name} · ${ctx.provider.name}`,
      executionLabel: 'Log RFI in Audit Trail',
      clauses,
      checklist: [
        'Confirms exact statutory eligibility, ticket sizing & currency appetite before diligence spend',
        `Maps all ${ctx.project.gaps.length} project bankability items transparently against ${ctx.provider.name} criteria`,
      ],
      plainHeader: `INSTITUTIONAL REQUEST FOR INFORMATION & MANDATE SCREENING PACK (${precedent.marketRegion.toUpperCase()})`,
    });
  }

  if (kind === 'closememo') {
    const clauses = [
      {
        heading: 'ARTICLE 1 · FINANCIAL CLOSE DECLARATION & COMMITTED CAPITAL STRUCTURE',
        body: `Financial Close & First Drawdown Confirmation Memorandum (${referenceCode}, dated ${dateStr}) confirming satisfaction of Conditions Precedent between:\n- Borrower / Project Authority: ${ctx.project.sponsor || ctx.project.authorityName || ctx.project.jurisdiction} ("${ctx.project.name}", Final Financial Close Capex ${capexStr});\n- Senior / Blended Capital Provider: ${ctx.provider.name} (${ctx.provider.type}, Mandate Ticket ${ctx.provider.ticket} · ${ctx.provider.currency});\n- Precedent Standard: ${precedent.precedentBenchmark}.`,
      },
      {
        heading: 'ARTICLE 2 · SATISFACTION OF STATUTORY & TREASURY CONDITIONS PRECEDENT',
        body: `Project Legal Counsel, Municipal/Sponsor Accounting Officer, and Lenders’ Legal Counsel formally certify that all statutory approvals under ${precedent.statutoryAuthorityChain} and ${govLaw} have been obtained in full force and effect, including:\n  (i) Binding Council / Cabinet / PPP Committee authorization and Treasury Views & Recommendations;\n  (ii) Executed Project Agreement / Concession / PPA (${precedent.offtakePrecedentClause.slice(0, 120)}...);\n  (iii) Executed Lenders’ Direct Agreement (${precedent.terminationAndStepIn.slice(0, 120)}...).`,
      },
      {
        heading: 'ARTICLE 3 · TECHNICAL, EPC COMPLETION WRAP & ENVIRONMENTAL CP CLEARANCE',
        body: `Lenders’ Independent Engineer (IE) and Environmental & Social Consultant confirm: (a) unconditional Turnkey EPC Contract + Performance Bond & Parent Company Guarantee executed; (b) Host EIA / ESIA & IFC Performance Standards ESAP baseline cleared; and (c) initial land/wayleave servitude & grid/bulk interconnection permits registered.`,
      },
      {
        heading: 'ARTICLE 4 · ESCROW FUNDING, DSRA, FX REGISTRATION & FIRST DISBURSEMENT NOTICE',
        body: `Security Agent confirms perfection of all collateral and Trust/Escrow Retention Accounts (${precedent.escrowAndCreditSupport.slice(0, 140)}...), Central Bank FX Loan Registration (${precedent.fxAndRepatriationRule.slice(0, 110)}...), and equity/grant pro-rata contribution prior to First Disbursement Notice.`,
      },
      {
        heading: 'ARTICLE 5 · POST-CLOSE COVENANTS & ONGOING AUDIT REPORTING',
        body: `Borrower / SPV covenants to deliver quarterly Independent Engineer Construction Progress Reports, semi-annual DSCR Compliance Certificates (>=1.25x), and annual audited IFRS financial statements to ${ctx.provider.name} throughout construction and operations.${ctx.customTerms ? `\nSchedule A · Conditions Subsequent (CS): ${ctx.customTerms}` : ''}`,
      },
    ];

    return finalize({
      title: `Mandate & Financial Close Memorandum (${precedent.marketRegion.split('(')[0].trim()})`,
      subtitle: `${ctx.project.name} · ${ctx.provider.name}`,
      executionLabel: 'Record Signed Financial Close',
      targetNextStatus: 'closed',
      clauses,
      checklist: [
        `Certifies full ${precedent.marketRegion} statutory, Treasury & Central Bank FX CP satisfaction`,
        'Verifies EPC Security Package, E&S ESAP & Direct Agreement execution prior to first drawdown',
        'Records immutable Financial Close audit timestamp & SHA-256 verification digest',
      ],
      plainHeader: `MANDATE & FINANCIAL CLOSE MEMORANDUM (${precedent.marketRegion.toUpperCase()})`,
    });
  }

  // Data room document substantive institutional template
  const docName = ctx.dataRoomFileName || 'Municipal Council Resolution Draft.pdf';
  const lower = docName.toLowerCase();
  const docTypeClauses = lower.includes('council') || lower.includes('mandate') || lower.includes('resolution')
    ? [
        {
          heading: 'ARTICLE 1 · AUTHORIZING RESOLUTION & STATUTORY MANDATE BASIS',
          body: `Draft Governing Council / Board / Ministerial Resolution prepared for "${ctx.project.name}" (${ctx.project.jurisdiction}, Capex ${capexStr}) satisfying ${precedent.statutoryAuthorityChain}.`,
        },
        {
          heading: 'ARTICLE 2 · MULTI-YEAR CAPITAL APPROPRIATION & RING-FENCED REVENUE PLEDGE',
          body: `Confirms multi-year capital budget inclusion, public participation & National Treasury / Ministry notice windows, and authorization for ring-fenced utility escrow waterfall allocation (${precedent.escrowAndCreditSupport.slice(0, 180)}...) in favour of ${ctx.provider.name}.`,
        },
        {
          heading: 'ARTICLE 3 · ACCOUNTING OFFICER DELEGATIONS & SIGNATORY SPECIMENS',
          body: `Designates ${signatory} (${signatoryTitle}) to execute financing, escrow, and Direct Agreement instruments subject to ${govLaw} compliance certificates.`,
        },
      ]
    : lower.includes('nrw') || lower.includes('technical') || lower.includes('feed') || lower.includes('boq')
      ? [
          {
            heading: 'ARTICLE 1 · ENGINEERING FEED SCOPE & TECHNICAL BASELINE',
            body: `Technical Engineering, District Metered Area (DMA) / Generation Resource & Bill of Quantities (BOQ) dossier for "${ctx.project.name}" (${ctx.project.sector}, Total Capex ${capexStr}).`,
          },
          {
            heading: 'ARTICLE 2 · EFFICIENCY GAINS, PERFORMANCE GUARANTEES & O&M LIFECYCLE',
            body: `Establishes pre-intervention baseline vs post-commissioning KPIs, FIDIC Silver Book Performance Guarantee metrics, 20-year lifecycle replacement capex schedule, and Owner’s / Lenders’ Independent Engineer verification gates.`,
          },
          {
            heading: 'ARTICLE 3 · CLIMATE RESILIENCE & HOST ENGINEERING STANDARDS',
            body: `Incorporates extreme-weather/hydrology stress scenarios and host standards (${compGuide.workPermitsAndStandards}).`,
          },
        ]
      : lower.includes('tariff') || lower.includes('financial') || lower.includes('model')
        ? [
            {
              heading: 'ARTICLE 1 · 20-YEAR FINANCIAL MODEL & TARIFF AFFORDABILITY ARCHITECTURE',
              body: `Financial Cashflow & Debt Sizing Summary for "${ctx.project.name}" (${capexStr}) benchmarked for ${ctx.provider.name} Credit Committee review (${precedent.rateReference}).`,
            },
            {
              heading: 'ARTICLE 2 · BLENDED SOURCES & USES AND COVERAGE RATIOS (DSCR / LLCR)',
              body: `Models concessional DFI, grant/VGF, commercial local-currency debt, and EPC vendor tranches to sustain Minimum DSCR >= 1.25x, Project IRR, Equity IRR, and household tariff affordability within social willingness-to-pay limits.`,
            },
            {
              heading: 'ARTICLE 3 · DOWNSIDE SENSITIVITY MATRIX (+200 BPS RATE / +25% FX / -15% DEMAND)',
              body: `Demonstrates liquidity buffer sufficiency across 6-month DSRA and TCX/Guarantee overlays (${precedent.fxAndRepatriationRule}).`,
            },
          ]
        : [
            {
              heading: 'ARTICLE 1 · ENVIRONMENTAL & SOCIAL (E&S) SAFEGUARDS BASELINE',
              body: `E&S Screening & Action Plan (ESAP) for "${ctx.project.name}" (${ctx.project.jurisdiction}) aligned with IFC Performance Standards 1–8, Equator Principles IV, and host Environmental Impact Assessment rules.`,
            },
            {
              heading: 'ARTICLE 2 · LAND ACQUISITION, STAKEHOLDER ENGAGEMENT & BIODIVERSITY MITIGATION',
              body: `Maps land/wayleave status, Resettlement Action Plan (RAP / Livelihood Restoration if applicable), labour/OHS (ISO 45001) rules, and Grievance Redress Mechanism (GRM) operationalized prior to construction.`,
            },
            {
              heading: 'ARTICLE 3 · GREEN BOND / CLIMATE TAXONOMY VERIFICATION',
              body: `Documents mitigation/adaptation metrics required for ICMA Green Bond Principles & DFI climate finance attribution.`,
            },
          ];

  const clauses = [
    ...docTypeClauses,
    {
      heading: 'ARTICLE 4 · DATA ROOM DILIGENCE VERIFICATION & Q&A PROTOCOL',
      body: `Counterparty (${ctx.provider.name}) reviewers should log formal technical, legal, or financial Q&A items referencing ${referenceCode} and ${precedent.marketRegion}.${ctx.customTerms ? `\nSchedule A · Reviewer Annotation: ${ctx.customTerms}` : ''}`,
    },
  ];

  return finalize({
    title: docName,
    subtitle: `Data Room Substantive Brief · ${ctx.project.name} (${precedent.marketRegion.split('(')[0].trim()})`,
    executionLabel: 'Mark Document Reviewed',
    clauses,
    checklist: [
      `Aligned with ${precedent.marketRegion} DFI & Credit Committee diligence expectations`,
      'Ready for local quantitative figures, legal schedules & cryptographic sign-off',
    ],
    plainHeader: `COMMON DATA ROOM SUBSTANTIVE DOCUMENT: ${docName.toUpperCase()}`,
  });
}

function formatPlainText(
  header: string,
  referenceCode: string,
  dateStr: string,
  precedent: MarketPrecedentProfile,
  clauses: Array<{ heading: string; body: string }>,
  signatory: string,
  signatoryTitle: string,
  counterpartyRep: string,
  providerName: string
): string {
  const lines = [
    header,
    `Reference: ${referenceCode} | Date: ${dateStr}`,
    `Market Jurisdiction Profile: ${precedent.marketRegion}`,
    `Precedent Benchmark: ${precedent.precedentBenchmark}`,
    '='.repeat(72),
    '',
    ...clauses.flatMap((c) => [c.heading, c.body, '']),
    'EXECUTION & SIGNATURES',
    '-'.repeat(40),
    `For Project Authority / Borrower: ${signatory} (${signatoryTitle})`,
    `For Capital Counterparty (${providerName}): ${counterpartyRep}`,
    '',
    'Generated via Capital Intelligence Platform — Substantial Precedent Draft (Verify with Local Transaction Counsel)',
  ];
  return lines.join('\n');
}

export type OverlookedSegment =
  | 'all'
  | 'overlooked'
  | 'municipal'
  | 'local_ccy'
  | 'gulf_south_south'
  | 'philanthropic_climate';

export function matchesOverlookedSegment(
  c: CapitalProvider,
  segment: OverlookedSegment
): boolean {
  if (segment === 'all') return true;
  if (segment === 'overlooked') return Boolean(c.overlooked);
  const tag = `${c.nontraditionalTag || ''} ${c.desc} ${c.name} ${c.category}`.toLowerCase();
  if (segment === 'municipal') {
    return (
      tag.includes('municipal') ||
      tag.includes('sub-sovereign') ||
      tag.includes('prep') ||
      c.stages.includes('concept')
    );
  }
  if (segment === 'local_ccy') {
    return (
      tag.includes('local-currency') ||
      tag.includes('fx hedge') ||
      tag.includes('guarantee') ||
      tag.includes('pension') ||
      c.type === 'Guarantee / risk'
    );
  }
  if (segment === 'gulf_south_south') {
    return (
      tag.includes('gulf') ||
      tag.includes('arab') ||
      tag.includes('islamic') ||
      tag.includes('south-south') ||
      tag.includes('badea') ||
      tag.includes('isdb') ||
      tag.includes('opec') ||
      tag.includes('exim')
    );
  }
  if (segment === 'philanthropic_climate') {
    return (
      c.category === 'Endowments & foundations' ||
      c.category === 'Climate & guarantee facilities' ||
      tag.includes('carbon') ||
      tag.includes('philanthrop') ||
      tag.includes('nature')
    );
  }
  return true;
}

export function filterOfficialPipelines(
  list: OfficialPipelineProject[],
  filters: {
    search?: string;
    sourceCategory?: string;
    rec?: string;
    sector?: string;
    stage?: string;
  }
): OfficialPipelineProject[] {
  const q = (filters.search || '').trim().toLowerCase();
  return list.filter((item) => {
    const hay = `${item.name} ${item.country} ${item.authorityName} ${item.sector} ${item.summary} ${item.agendaAlignment}`.toLowerCase();
    return (
      (!q || hay.includes(q)) &&
      (!filters.sourceCategory ||
        filters.sourceCategory === 'all' ||
        item.sourceCategory === filters.sourceCategory) &&
      (!filters.rec || filters.rec === 'all' || item.rec === filters.rec) &&
      (!filters.sector ||
        filters.sector === 'all' ||
        item.sector.toLowerCase().includes(filters.sector.toLowerCase())) &&
      (!filters.stage || filters.stage === 'all' || item.stage === filters.stage)
    );
  });
}
