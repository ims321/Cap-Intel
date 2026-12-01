import {
  CATS,
  JURISDICTION_OPTIONS,
  SCENARIOS,
  STAGE_LABEL,
} from '../data/capitalData';
import { getLegalProfile } from '../data/globalJurisdictions';
import {
  EPC_CONTRACTORS,
  FOREIGN_EPC_COMPLIANCE_BY_JURISDICTION,
} from '../data/epcData';
import type {
  CapitalProvider,
  Engagement,
  Project,
  Role,
  TabId,
} from '../types/capital';
import type { PublicDataAiSummary } from '../types/publicData';
import { computeScenarioExtended, scoreMatch } from './finance';
import { scenarioFor } from './prepEngine';
import { resolveLegalKeyForProject } from './projectBrief';

export interface CapitalGuideContextPayload {
  activeTab: TabId;
  role: Role;
  jurisdiction: string;
  focusedCountry: string | null;
  projectName: string;
  projectId: string;
  projectStage: string;
  projectReadiness: number;
  openGaps: number;
  projectCapex: string;
  activeProjectDetail: string;
  projectsCatalogSummary: string[];
  relevantProviders: Array<{
    name: string;
    category: string;
    type: string;
    ticket: string;
    currency: string;
    stages: string[];
    geographies: string[];
    legal: string;
    overlooked?: boolean;
  }>;
  relevantEpcsSummary: string[];
  categorySummary: string;
  legalRegimesSummary: string[];
  foreignComplianceSummary: string[];
  scenariosSummary: string[];
  activeEngagementsSummary: string[];
  publicDataSummary?: PublicDataAiSummary;
  platformGuideSummary: string;
}

export function buildCapitalGuidePayload(params: {
  question: string;
  activeTab: TabId;
  role: Role;
  jurisdiction: string;
  focusedCountry: string | null;
  activeProject: Project;
  projects: Record<string, Project>;
  capitalProviders: CapitalProvider[];
  engagements: Record<string, Engagement>;
  publicDataSummary?: PublicDataAiSummary;
}): CapitalGuideContextPayload {
  const {
    question,
    activeTab,
    role,
    jurisdiction,
    focusedCountry,
    activeProject,
    projects,
    capitalProviders,
    engagements,
    publicDataSummary,
  } = params;

  const openGapsList = activeProject.gaps.filter((g) => g.status !== 'Closed');
  const activeStage = activeProject.stages.find((s) => s.status === 'active');
  const pendingActivities = activeStage
    ? activeStage.activities.filter(
        (a) => !(activeStage.completedActivities || []).includes(a)
      )
    : [];

  const topMatchesForActive = capitalProviders
    .map((p) => ({ p, score: scoreMatch(activeProject, p) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map(
      ({ p, score }) =>
        `${p.name} (${score}/100, ${p.category}, ${p.ticket} ${p.currency})`
    );

  const activeLegalKey = resolveLegalKeyForProject(activeProject);
  const activeProjectDetail = [
    `ID=${activeProject.id} | Name="${activeProject.name}" | Sponsor/Promoter="${activeProject.sponsor}" | Jurisdiction="${activeProject.jurisdiction}" (Legal key=${activeLegalKey}) | Sector=${activeProject.sector} | Delivery=${activeProject.deliveryModel || 'state'} | Published=${Boolean(activeProject.published)} | Stage=${STAGE_LABEL[activeProject.stage]} | Readiness=${activeProject.readiness}/100 | Capex=${activeProject.currency} ${(activeProject.capex / 1e6).toFixed(1)}m`,
    `Description: ${activeProject.desc}`,
    activeProject.financingGap
      ? `Primary Financing Gap: ${activeProject.financingGap}`
      : '',
    activeProject.agendaAlignment
      ? `Alignment: ${activeProject.agendaAlignment}`
      : '',
    pendingActivities.length
      ? `Pending Stage Activities (${activeStage?.name}): ${pendingActivities.join('; ')}`
      : '',
    openGapsList.length
      ? `Open Bankability Gaps: ${openGapsList.map((g) => `[${g.severity}/${g.status}] ${g.gap} -> Remedy: ${g.remedy}`).join(' | ')}`
      : 'No open bankability gaps.',
    `Top 6 Matched Providers for Active Project: ${topMatchesForActive.join(' ; ')}`,
  ]
    .filter(Boolean)
    .join('\n');

  const projectsCatalogSummary = Object.values(projects).map(
    (p) =>
      `${p.id} | ${p.name} | Sponsor=${p.sponsor} | ${p.jurisdiction} | ${p.sector} | ${STAGE_LABEL[p.stage]} | ${p.currency} ${(p.capex / 1e6).toFixed(1)}m | R=${p.readiness}/100 | Published=${Boolean(p.published)} | ${p.sourceCategory || 'Custom'}`
  );

  const tokens = question
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3);

  const rankedProviders = capitalProviders
    .map((p) => {
      const hay = `${p.name} ${p.category} ${p.type} ${p.desc} ${p.sectors.join(' ')} ${p.geographies.join(' ')} ${p.nontraditionalTag || ''} ${p.currency}`.toLowerCase();
      let qScore = 0;
      for (const tok of tokens) {
        if (hay.includes(tok)) qScore += 5;
      }
      const projCountry = activeProject.jurisdiction.split('—')[0].trim().toLowerCase();
      if (hay.includes(projCountry)) qScore += 2;
      if (p.overlooked) qScore += 1;
      return { p, qScore };
    })
    .sort((a, b) => b.qScore - a.qScore)
    .slice(0, 18)
    .map(({ p }) => ({
      name: p.name,
      category: p.category,
      type: p.type,
      ticket: p.ticket,
      currency: p.currency,
      stages: p.stages,
      geographies: p.geographies.slice(0, 5),
      legal: p.legal,
      overlooked: p.overlooked,
    }));

  const relevantEpcsSummary = EPC_CONTRACTORS.slice(0, 14).map(
    (e) =>
      `${e.name} (${e.hqCountry}, ${e.category}) | Cap=${e.ticketCapacityUsdM} | BringsCapital=${e.bringsCapital} | Capabilities=${e.capabilities.join('/')} | Regions=${e.activeRegions.slice(0, 4).join('/')}`
  );

  const categoryCounts = CATS.map((cat) => {
    const cnt = capitalProviders.filter((c) => c.category === cat).length;
    return `${cat}: ${cnt}`;
  }).join(' | ');

  const legalRegimesSummary = JURISDICTION_OPTIONS.filter((opt) => opt.coverage !== 'template')
    .slice(0, 32)
    .map((opt) => {
      const prof = getLegalProfile(opt.value);
      return `${opt.value} (${opt.label}, ${opt.coverage}): ${prof.summary} Rules: ${prof.rules
        .map((r) => `${r.q} [${r.status}, ${r.cite}]`)
        .join('; ')}`;
    });

  const foreignComplianceSummary = Object.values(FOREIGN_EPC_COMPLIANCE_BY_JURISDICTION)
    .slice(0, 14)
    .map(
      (f) =>
        `${f.countryName} (${f.jurisdictionKey}, ${f.riskLevel}): Regulator=${f.regulatorRegistration} | LocalContent=${f.localContentRule} | FX=${f.fxRepatriationRule}`
    );

  const scenariosSummary = SCENARIOS.map((s0) => {
    const sc = scenarioFor(s0, activeProject);
    const base = computeScenarioExtended(sc, 0, 0, activeProject.capex, 0.1);
    const stressed = computeScenarioExtended(sc, 15, 100, activeProject.capex, 0.1);
    const tranches = sc.components
      .map(
        (c) =>
          `${c.label}: ${c.ccy} ${(c.amount / 1e6).toFixed(1)}m${c.grant ? ' (Grant)' : ` @ ${(c.rate * 100).toFixed(1)}%, ${c.years}Y/${c.grace}Y grace`}`
      )
      .join(' + ');
    return `Scenario ${sc.id} (${sc.name}${sc.recommended ? ' - RECOMMENDED' : ''}): ${tranches} | Base PV=${activeProject.currency} ${((base.pv || 0) / 1e6).toFixed(1)}m | +15% FX / +100bps Total=${activeProject.currency} ${(stressed.total / 1e6).toFixed(1)}m (Peak Annual=${activeProject.currency} ${(stressed.annual / 1e6).toFixed(1)}m) | Est close=${sc.time}`;
  });

  const activeEngagementsSummary = Object.entries(engagements)
    .filter(([, eng]) => eng.status !== 'none')
    .slice(0, 12)
    .map(([key, eng]) => {
      const [pid, cid] = key.split('-');
      const pName = projects[pid]?.name || pid;
      const cName = capitalProviders.find((c) => c.id === cid)?.name || cid;
      return `${pName} <-> ${cName}${eng.epcPartnerName ? ` (EPC: ${eng.epcPartnerName})` : ''}: status=${eng.status} (${eng.date}) | Note: ${eng.note}`;
    });

  const platformGuideSummary = [
    'Navigation: Capital Intelligence global infrastructure finance & execution platform supporting 3 roles (Borrower, Capital provider, Developer / EPC) across National, Provincial/State, Metro, Municipal, SOE & SPV tiers in 54 African countries, Nepal, India, Americas, Europe, Asia-Pacific & Middle East (with strict Mapped / Partial / Template coverage indicators).',
    'Views: Overview (Global Hero + 3 Role Cards + 5-step Animated Explainer), Preparation Workspace (workflow tasks by country/sector/model, standardized data sheet, document register, deterministic quality checks, SVG readiness ring, and Publication Gate requiring readiness >= 60 and zero failing critical checks), Workspace (active working projects, 3-way Consortium Builder with EPC+ECA bundles & legal conflict flags, Line-Function Collaboration Desk, Pooled SPV Aggregator), Projects Database (Curated AU/AfDB/AFC/IDC/Nepal/India + live World Bank Operations API v2 feed showing explicit Sponsor/Promoter + Borrower 4-step Project Intake Wizard), Legal & Fiscal (Domestic statutory matrix + Foreign EPC Compliance), Scenarios (Interactive 5-step Wizard + Scenarios A–E + Discount Rate PV + statutory FX gates), Matches, Developers & EPC (global directory incl. Enza Construction & Nepalese/South African/global firms), Developer Self-Profile, Onboard / KYC, Public Data (SA Section 71, Kenya CRA, Nigeria FAAC, Nepal, India, Global GeoBoundaries/WDI), Deal Rooms (3-party room, unsolicited PPP warnings, Common Data Room, Q&A, Audit, SHA-256), Flows, Flows Map (fixed right-side panel so arcs are never obscured), and User Guide.',
  ].join(' ');

  return {
    activeTab,
    role,
    jurisdiction,
    focusedCountry,
    projectName: activeProject.name,
    projectId: activeProject.id,
    projectStage: STAGE_LABEL[activeProject.stage] || activeProject.stage,
    projectReadiness: activeProject.readiness,
    openGaps: openGapsList.length,
    projectCapex: `${activeProject.currency} ${(activeProject.capex / 1e6).toFixed(1)}m`,
    activeProjectDetail,
    projectsCatalogSummary,
    relevantProviders: rankedProviders,
    relevantEpcsSummary,
    categorySummary: `${capitalProviders.length} total real institutions: ${categoryCounts}`,
    legalRegimesSummary,
    foreignComplianceSummary,
    scenariosSummary,
    activeEngagementsSummary,
    publicDataSummary,
    platformGuideSummary,
  };
}
