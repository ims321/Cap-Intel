export type Role = 'borrower' | 'provider' | 'epc';

export type TabId =
  | 'overview'
  | 'coj'
  | 'projects'
  | 'workspace'
  | 'preparation'
  | 'legal'
  | 'scenarios'
  | 'matches'
  | 'dealroom'
  | 'epcs'
  | 'devprofile'
  | 'onboard'
  | 'capital'
  | 'flows'
  | 'map'
  | 'mandate'
  | 'opps'
  | 'pipeline'
  | 'publicdata'
  | 'guide';

export type StageKey =
  | 'concept'
  | 'feasibility'
  | 'structuring'
  | 'transaction'
  | 'construction'
  | 'ops';

export type ConfidenceLevel =
  | 'verified'
  | 'published'
  | 'open'
  | 'precedent'
  | 'mandate'
  | 'inferred';

export type EngagementStatus =
  | 'none'
  | 'interest'
  | 'eoi'
  | 'nda'
  | 'data'
  | 'terms'
  | 'closed';

export type DeliveryModelKey =
  | 'state'
  | 'sovguar'
  | 'ppp-conc'
  | 'ppp-avail'
  | 'ppp-bot'
  | 'ppp-ipp';

export type CoverageLevel = 'mapped' | 'partial' | 'template';

export type JurisdictionCoverage = CoverageLevel;

export interface JurisdictionOption {
  key: string;
  canonicalKey?: string;
  cc: string;
  country: string;
  region: string;
  tier?: string;
  tierLabel: string;
  label: string;
  level: string;
  ccy: string;
  coverage: CoverageLevel;
  blocs: string[];
}

export type SeverityLevel = 'critical' | 'high' | 'medium' | 'low';

export type GapStatus = 'Open' | 'In progress' | 'Closed';

export interface InstitutionKycRecord {
  registrationNumber: string;
  leiOrSwift?: string;
  regulatoryAuthority: string;
  uboAttested: boolean;
  sanctionsScreened: boolean;
  amlDocName?: string;
  amlDocHash?: string;
  contactEmail?: string;
  onboardedByUser?: boolean;
  onboardedAt?: string;
}

export interface EpcKycRecord extends InstitutionKycRecord {
  cidbGrade?: string;
  isoCertifications?: string[];
  beeOrLocalStatus?: string;
  bondingInsurer?: string;
  auditedTurnoverUsdM?: number;
}

export interface CapitalProvider {
  id: string;
  name: string;
  category: string;
  type: string;
  desc: string;
  ticket: string;
  ticketIndicative?: string;
  currency: string;
  stages: StageKey[];
  sectors: string[];
  confidence: ConfidenceLevel;
  legal: string;
  source: string;
  verified: string | null;
  geographies: string[];
  hqCountry?: string;
  overlooked?: boolean;
  nontraditionalTag?: string;
  officialUrl?: string;
  sovereignOnly?: boolean;
  kyc?: InstitutionKycRecord;
}

export type EpcCapability =
  | 'Turnkey EPC'
  | 'PPP / BOOT Developer'
  | 'Vendor / ECA Financing'
  | 'Co-Investment Equity'
  | 'O&M Operator';

export interface EpcContractor {
  id: string;
  name: string;
  hqCountry: string;
  originRegion: 'Africa' | 'Europe' | 'Asia-Pacific' | 'Middle East' | 'Americas';
  category: string;
  profileKind?: 'EPC' | 'Equity developer' | 'EPC+developer' | 'O&M operator';
  capabilities: EpcCapability[];
  sectors: string[];
  activeRegions: string[];
  ticketCapacityUsdM: string;
  sizeMinUsdM?: number;
  sizeMaxUsdM?: number;
  models?: string[];
  ecaSupport?: string[];
  bringsCapital: boolean;
  capitalNote: string;
  flagshipTrackRecord: string;
  confidence: ConfidenceLevel;
  complianceNotes: string;
  esgNote?: string;
  officialUrl?: string;
  kyc?: EpcKycRecord;
}

export interface ForeignComplianceGuide {
  jurisdictionKey: string;
  countryName: string;
  coverage?: CoverageLevel;
  regulatorRegistration: string;
  localContentRule: string;
  fxRepatriationRule: string;
  taxAndPeRule: string;
  pppProcurementAct: string;
  workPermitsAndStandards: string;
  riskLevel: 'Streamlined' | 'Moderate Complexity' | 'High Localization' | 'Verify with Counsel';
  reviewed: string;
}

export interface ProjectStage {
  name: string;
  key: StageKey;
  status: 'complete' | 'active' | 'pending';
  activities: string[];
  outputs: string;
  completedActivities?: string[];
}

export interface ProjectGap {
  gap: string;
  severity: SeverityLevel;
  stage: string;
  remedy: string;
  status: GapStatus;
}

export type LineFunctionDept = 'engineering' | 'finance' | 'legal' | 'esg';

export type LineFunctionStatus =
  | 'Requested'
  | 'Drafted'
  | 'Dept Verified'
  | 'Executive Approved';

export interface LineFunctionTask {
  dept: LineFunctionDept;
  label: string;
  assigneeRole: string;
  assigneeName: string;
  dueDate: string;
  status: LineFunctionStatus;
  requestedFields: Array<{
    key: string;
    label: string;
    value: string;
    unit?: string;
    placeholder?: string;
  }>;
  notes?: string;
  updatedAt?: string;
}

export interface UploadedProjectDoc {
  id: string;
  name: string;
  folder: string;
  sizeBytes: number;
  mimeType: string;
  sha256: string;
  uploadedAt: string;
  uploadedBy: string;
}

export type PrepTaskStatus = 'not_started' | 'in_progress' | 'complete' | 'na';

export interface PrepTask {
  k: string;
  stage: StageKey;
  name: string;
  cat: 'Technical' | 'Financial' | 'Legal' | 'Governance' | 'ESG' | 'Procurement';
  owner: string;
  req: boolean;
  status: PrepTaskStatus;
  due: string;
  auth?: boolean;
  ppp?: boolean;
  notes?: string;
}

export interface PrepDocRecord {
  id: string;
  name: string;
  type: string;
  status: 'current' | 'draft' | 'expired' | 'outdated';
  version: string;
  updated: string;
  sha256?: string;
  fileSizeKb?: number;
}

export type PrepDataSection = 'Legal' | 'Financial' | 'Technical' | 'ESG';

export type PrepDataValues = Record<PrepDataSection, Record<string, string | number>>;

export interface PrepState {
  tasks: PrepTask[];
  data: PrepDataValues;
  docs: PrepDocRecord[];
  published?: boolean;
}

export interface PrepCheck {
  id: string;
  sev: 'critical' | 'high' | 'medium';
  title: string;
  detail: string;
  status: 'pass' | 'fail' | 'warn';
  source: 'Legal' | 'Financial' | 'Technical' | 'ESG' | 'Documents';
}

export interface ConsortiumState {
  epcs: string[];
  devs: string[];
  caps: string[];
  saved?: string | null;
}

export interface DeveloperProfile {
  name: string;
  type: 'EPC' | 'Equity developer' | 'EPC+developer' | 'O&M operator';
  home: string;
  sizeMin: number;
  sizeMax: number;
  sectors: string[];
  models: string[];
  geos: string[];
  local: string;
  esg: string;
}

export interface Project {
  id: string;
  name: string;
  sponsor: string;
  sector: string;
  jurisdiction: string;
  jkey?: string;
  deliveryModel?: DeliveryModelKey;
  published?: boolean;
  unsolicited?: boolean;
  stage: StageKey;
  capex: number;
  currency: string;
  updated: string;
  readiness: number;
  desc: string;
  stages: ProjectStage[];
  gaps: ProjectGap[];
  sourceCategory?: OfficialPipelineSource;
  authorityName?: string;
  rec?:
    | 'SADC'
    | 'EAC'
    | 'ECOWAS'
    | 'COMESA'
    | 'ECCAS'
    | 'North Africa'
    | 'Continental'
    | 'Global'
    | 'South Asia';
  agendaAlignment?: string;
  financingGap?: string;
  recommendedOverlookedCapital?: string[];
  cojEntity?: string;
  gdsPillar?: string;
  mfmaClassification?: string;
  revenueModel?: string;
  greenBondEligible?: boolean;
  wardOrNode?: string;
  uploadedDocs?: UploadedProjectDoc[];
  lineFunctionTasks?: LineFunctionTask[];
  prepDataOverride?: PrepDataValues;
  prepPublished?: boolean;
  epcPartnerId?: string;
}

export interface DealRoomMessage {
  id: string;
  author: string;
  authorRole?: Role;
  date: string;
  text: string;
}

export type DealDocumentKind =
  | 'nda'
  | 'rfi'
  | 'termsheet'
  | 'closememo'
  | 'dataroom_doc'
  | 'ppa_offtake'
  | 'epc_wrap'
  | 'ppp_gate';

export interface ExecutedDocRecord {
  docKind: DealDocumentKind;
  title: string;
  signatory: string;
  signatoryTitle: string;
  counterpartyRep: string;
  governingLaw: string;
  executedAt: string;
  referenceCode: string;
  auditHash?: string;
}

export interface Engagement {
  status: EngagementStatus;
  date: string;
  note: string;
  initiator?: 'owner' | 'party';
  partyKind?: 'capital' | 'developer';
  unsolicited?: boolean;
  epcPartnerId?: string;
  epcPartnerName?: string;
  customDataRoomDocs?: Array<{
    folder: string;
    name: string;
    uploadedBy: string;
    status: string;
    docId?: string;
    sha256?: string;
    sizeBytes?: number;
    downloadUrl?: string;
  }>;
  qaLog?: DealRoomMessage[];
  auditTrail?: { date: string; event: string }[];
  executedDocs?: Partial<Record<DealDocumentKind, ExecutedDocRecord>>;
  pid?: string;
  party?: 'capital' | 'developer';
  partyId?: string;
  hist?: Array<{ d: string; s: string }>;
}

export type OfficialPipelineSource =
  | 'AU Agenda 2063 / PIDA'
  | 'Multilateral / DFI'
  | 'National Official Agency'
  | 'Global / Nepal & South Asia';

export interface OfficialPipelineProject {
  id: string;
  name: string;
  sponsor: string;
  sourceCategory: OfficialPipelineSource;
  authorityName: string;
  country: string;
  jurisdictionKey: string;
  rec:
    | 'SADC'
    | 'EAC'
    | 'ECOWAS'
    | 'COMESA'
    | 'ECCAS'
    | 'North Africa'
    | 'Continental'
    | 'Global'
    | 'South Asia';
  sector: string;
  stage: StageKey;
  capexUsdM: number;
  financingGap: string;
  summary: string;
  agendaAlignment: string;
  recommendedOverlookedCapital: string[];
  lastVerified: string;
  officialUrl?: string;
}

export type LegalRuleStatus =
  | 'prohibition'
  | 'conditional'
  | 'approval'
  | 'allowed'
  | 'unsettled';

export interface LegalRule {
  q: string;
  status: LegalRuleStatus;
  authority?: string;
  cite: string;
  note: string;
  reviewed: string;
}

export interface JurisdictionLegalProfile {
  summary: string;
  rules: LegalRule[];
}

export interface ScenarioComponent {
  label: string;
  amount: number;
  rate: number;
  years: number;
  grace: number;
  ccy: string;
  fl?: number;
  grant?: boolean;
  share?: number;
  fee?: number;
  fx?: boolean;
}

export interface FinancingScenario {
  id: string;
  name: string;
  desc: string;
  components: ScenarioComponent[];
  legal: string;
  time: string;
  recommended?: boolean;
  usesFx?: boolean;
  hardCcyLocal?: boolean;
  inferred?: boolean;
}

export interface ScenarioResult {
  annual: number;
  total: number;
  fxExposed: number;
  debt: number;
  grant: number;
  interest: number;
  fees?: number;
  pv?: number;
}

export type FlowInstrumentType = 'dfi' | 'commercial' | 'eca' | 'grant';

export interface FlowArc {
  from: string;
  to: string;
  vol: number;
  type: FlowInstrumentType;
  sector?: string;
}

export interface FlowInstrumentShare {
  name: string;
  pct: number;
  color: string;
}

export interface FlowDriver {
  title: string;
  text: string;
}

export interface TransactionRecord {
  project: string;
  country: string;
  providers: string;
  structure: string;
  amount: string;
  year: string;
  status: 'Closed' | 'Implementation' | 'Preparation';
}

export interface ProviderMandate {
  institution: string;
  type: string;
  ticketSize: string;
  geographies: string;
  sectors: string[];
  notes: string;
}
