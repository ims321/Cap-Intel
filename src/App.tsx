import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getCurrencySymbol } from './utils/currencies';
import {
  CAT_DEF,
  CATS,
  INITIAL_CAPITAL,
  INITIAL_ENGAGEMENTS,
  INITIAL_MANDATE,
  INITIAL_PROJECTS,
  JURISDICTION_OPTIONS,
} from './data/capitalData';
import { COUNTRIES_LIST, getJurisdiction } from './data/globalJurisdictions';
import { EPC_CONTRACTORS } from './data/epcData';
import type {
  CapitalProvider,
  ConsortiumState,
  DeveloperProfile,
  Engagement,
  EngagementStatus,
  EpcContractor,
  ExecutedDocRecord,
  GapStatus,
  LineFunctionDept,
  LineFunctionTask,
  PrepState,
  Project,
  ProviderMandate,
  Role,
  TabId,
  UploadedProjectDoc,
} from './types/capital';
import {
  buildPrepState,
  canPublishProject,
  computeReadiness,
} from './utils/prepEngine';
import { getTabsForRole, TopNav } from './components/TopNav';
import { LandingView } from './components/LandingView';
import { CojHubView } from './components/CojHubView';
import { ProjectsView } from './components/ProjectsView';
import { WorkspaceView } from './components/WorkspaceView';
import { PreparationView } from './components/PreparationView';
import { LegalView } from './components/LegalView';
import { ScenariosView } from './components/ScenariosView';
import { MatchesView } from './components/MatchesView';
import { DealRoomView } from './components/DealRoomView';
import { EpcDirectoryView } from './components/EpcDirectoryView';
import { OnboardingKycView } from './components/OnboardingKycView';
import { CapitalExplorerView } from './components/CapitalExplorerView';
import { FlowsView } from './components/FlowsView';
import { FlowsMapView } from './components/FlowsMapView';
import {
  DeveloperSelfProfileView,
  MandateView,
  OpportunitiesView,
  PipelineView,
} from './components/ProviderViews';
import { GuideView } from './components/GuideView';
import {
  PublicDataView,
  type OriginatePublicProjectPayload,
} from './components/PublicDataView';
import type { PublicDataAiSummary, WorldBankLiveProject } from './types/publicData';
import type { PooledSpvResult } from './utils/strategyEngine';
import {
  AddProviderModal,
  EngageModal,
  TutorialModal,
} from './components/Modals';
import {
  ProjectIntakeWizardModal,
  type IntakeWizardSubmitPayload,
} from './components/ProjectIntakeWizardModal';
import { ProjectBriefModal } from './components/ProjectBriefModal';
import { CapitalGuideWidget } from './components/CapitalGuideWidget';
import { ToastBanner } from './components/SharedUI';
import { computeCanonicalAuditHash, formatTodayIso } from './utils/auditHash';

const INITIAL_CAPITAL_IDS = new Set(INITIAL_CAPITAL.map((c) => c.id));
const INITIAL_EPC_IDS = new Set(EPC_CONTRACTORS.map((e) => e.id));

const INITIAL_DEV_PROFILE: DeveloperProfile = {
  name: 'Enza Construction (Pty) Ltd',
  type: 'EPC+developer',
  home: 'South Africa',
  sizeMin: 15,
  sizeMax: 350,
  sectors: ['Water', 'Sanitation', 'Renewable energy', 'Transport'],
  models: ['EPC', 'EPC+F', 'Concession', 'BOT'],
  geos: ['South Africa', 'SADC', 'Kenya', 'Sub-Saharan Africa'],
  local:
    'CIDB Grade 9GB / 9CE · Level 1 B-BBEE South African contractor; municipal MFMA s 120 PPP & turnkey experience',
  esg: 'ISO 9001, ISO 14001, ISO 45001 certified',
};

const INITIAL_CONSORTIA: Record<string, ConsortiumState> = {
  p1: {
    epcs: ['enza-const'],
    devs: [],
    caps: ['c1', 'c7'],
    saved: null,
  },
  p2: {
    epcs: ['scatec-asa', 'enza-const'],
    devs: [],
    caps: ['c4', 'c7'],
    saved: '2026-11-20',
  },
  p21: {
    epcs: ['voith-hydro', 'kalika-np'],
    devs: [],
    caps: ['c3', 'c37'],
    saved: '2026-11-21',
  },
};

const WB_COUNTRY_TO_JKEY: Record<string, string> = {
  ZA: 'za-nat',
  ZAF: 'za-nat',
  KE: 'ke-nat',
  KEN: 'ke-nat',
  NG: 'ng-nat',
  NGA: 'ng-nat',
  NP: 'np-nat',
  NPL: 'np-nat',
  IN: 'in-nat',
  IND: 'in-nat',
  MA: 'ma-nat',
  MAR: 'ma-nat',
  EG: 'eg-nat',
  EGY: 'eg-nat',
  GH: 'gh-nat',
  GHA: 'gh-nat',
  ZM: 'zm-nat',
  ZMB: 'zm-nat',
  SN: 'sn-nat',
  SEN: 'sn-nat',
  CD: 'cd-nat',
  COD: 'cd-nat',
  UG: 'ug-nat',
  UGA: 'ug-nat',
  ET: 'et-nat',
  ETH: 'et-nat',
  RW: 'rw-nat',
  RWA: 'rw-nat',
  TZ: 'tz-nat',
  TZA: 'tz-nat',
  BR: 'br-nat',
  BRA: 'br-nat',
  ID: 'id-nat',
  IDN: 'id-nat',
};

const WORKSPACE_ID_RE = /^[a-zA-Z0-9_-]{3,48}$/;

function buildSeedPrepStates(): Record<string, PrepState> {
  const out: Record<string, PrepState> = {};
  Object.values(INITIAL_PROJECTS).forEach((p) => {
    out[p.id] = buildPrepState(p);
  });
  return out;
}

function resolveInitialWorkspaceId(): string {
  if (typeof window === 'undefined') return 'default';
  const params = new URLSearchParams(window.location.search);
  const urlWs = (params.get('ws') || '').trim();
  if (WORKSPACE_ID_RE.test(urlWs)) return urlWs;
  try {
    const saved = (window.localStorage.getItem('ci_workspace_id') || '').trim();
    if (WORKSPACE_ID_RE.test(saved)) return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'default';
}

function resolveInitialTab(): {
  tab: TabId;
  role: Role;
  intakeProjectId?: string;
  intakeDept?: LineFunctionDept;
  projectParam?: string;
} {
  if (typeof window === 'undefined') {
    return { tab: 'overview', role: 'borrower' };
  }
  const params = new URLSearchParams(window.location.search);
  const rawRole = params.get('role');
  const roleParam: Role =
    rawRole === 'provider' ? 'provider' : rawRole === 'epc' ? 'epc' : 'borrower';
  const intakeProjectId = params.get('intake') || undefined;
  const projectParam = params.get('project') || undefined;
  const rawDept = params.get('dept');
  const intakeDept =
    rawDept === 'engineering' ||
    rawDept === 'finance' ||
    rawDept === 'legal' ||
    rawDept === 'esg'
      ? rawDept
      : undefined;
  const rawTab = params.get('tab');
  const tabParam = (rawTab === 'pipelines' ? 'projects' : rawTab) as TabId | null;
  if (intakeProjectId) {
    return {
      tab: tabParam || 'workspace',
      role: 'borrower',
      intakeProjectId,
      intakeDept,
      projectParam: intakeProjectId,
    };
  }
  if (tabParam) {
    return { tab: tabParam, role: roleParam, projectParam };
  }
  if (params.get('autostart') === '1') {
    return {
      tab:
        roleParam === 'provider'
          ? 'opps'
          : roleParam === 'epc'
            ? 'projects'
            : 'workspace',
      role: roleParam,
      projectParam,
    };
  }
  return { tab: 'overview', role: roleParam, projectParam };
}

export default function App() {
  const initial = useMemo(() => resolveInitialTab(), []);

  const [workspaceId, setWorkspaceId] = useState<string>(() => resolveInitialWorkspaceId());
  const [availableWorkspaces, setAvailableWorkspaces] = useState<
    Array<{ workspaceId: string; updatedAt: string }>
  >([{ workspaceId: 'default', updatedAt: '' }]);
  const [role, setRole] = useState<Role>(initial.role);
  const [activeTab, setActiveTab] = useState<TabId>(initial.tab);
  const [tabHistory, setTabHistory] = useState<Array<{ tab: TabId; role: Role }>>([]);
  const [jurisdiction, setJurisdiction] = useState<string>('za-metro');
  const [focusedLineDept, setFocusedLineDept] = useState<LineFunctionDept | null>(
    initial.intakeDept || null
  );

  const [projects, setProjects] =
    useState<Record<string, Project>>(INITIAL_PROJECTS);
  const [workspaceProjectIds, setWorkspaceProjectIds] = useState<string[]>(() => {
    const base = ['p1', 'p2', 'p3', 'p4'];
    const targetPid = initial.intakeProjectId || initial.projectParam;
    if (targetPid && !base.includes(targetPid)) {
      return [targetPid, ...base];
    }
    return base;
  });
  const [activeProjectId, setActiveProjectId] = useState<string>(
    initial.intakeProjectId || initial.projectParam || 'p1'
  );
  const [capitalProviders, setCapitalProviders] =
    useState<CapitalProvider[]>(INITIAL_CAPITAL);
  const [epcContractors, setEpcContractors] =
    useState<EpcContractor[]>(EPC_CONTRACTORS);
  const [engagements, setEngagements] =
    useState<Record<string, Engagement>>(INITIAL_ENGAGEMENTS);
  const [mandate, setMandate] = useState<ProviderMandate>(INITIAL_MANDATE);
  const [prepStates, setPrepStates] = useState<Record<string, PrepState>>(() =>
    buildSeedPrepStates()
  );
  const [consortia, setConsortia] = useState<Record<string, ConsortiumState>>(INITIAL_CONSORTIA);
  const [devProfile, setDevProfile] = useState<DeveloperProfile>(INITIAL_DEV_PROFILE);
  const [showMarketPreview, setShowMarketPreview] = useState<boolean>(false);

  // Cross-view map & explorer integration state
  const [focusedMapCountry, setFocusedMapCountry] = useState<string | null>(
    null
  );
  const [explorerGeoSearch, setExplorerGeoSearch] = useState<string>('');
  const [publicDataSummary, setPublicDataSummary] = useState<
    PublicDataAiSummary | undefined
  >(undefined);

  // Modals & UI feedback
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [addProviderOpen, setAddProviderOpen] = useState(false);
  const [briefProjectId, setBriefProjectId] = useState<string | null>(null);
  const [engageTarget, setEngageTarget] = useState<{
    type: 'capital' | 'project' | 'epc';
    id: string;
    name: string;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const hydratedRef = useRef(false);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  const applySeedDefaults = useCallback((preserveNav = false) => {
    setProjects(INITIAL_PROJECTS);
    setWorkspaceProjectIds(['p1', 'p2', 'p3', 'p4']);
    setActiveProjectId('p1');
    setCapitalProviders(INITIAL_CAPITAL);
    setEpcContractors(EPC_CONTRACTORS);
    setEngagements(INITIAL_ENGAGEMENTS);
    setMandate(INITIAL_MANDATE);
    setPrepStates(buildSeedPrepStates());
    setConsortia(INITIAL_CONSORTIA);
    setDevProfile(INITIAL_DEV_PROFILE);
    setShowMarketPreview(false);
    setJurisdiction('za-metro');
    if (!preserveNav) {
      setRole('borrower');
      setActiveTab('overview');
    }
  }, []);

  const refreshWorkspacesList = useCallback(async () => {
    try {
      const res = await fetch('/api/workspaces');
      if (!res.ok) return;
      const json = (await res.json()) as {
        workspaces?: Array<{ workspaceId: string; updatedAt: string }>;
      };
      if (Array.isArray(json.workspaces) && json.workspaces.length > 0) {
        setAvailableWorkspaces(json.workspaces);
      }
    } catch {
      // Ignore network errors on workspace list refresh
    }
  }, []);

  const hydrateWorkspace = useCallback(
    async (wsId: string, respectUrlParams: boolean) => {
      hydratedRef.current = false;
      const params =
        typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
      const hasUrlRoleOrTab = Boolean(
        respectUrlParams && (params?.get('role') || params?.get('tab') || params?.get('autostart'))
      );
      const hasUrlProject = Boolean(
        respectUrlParams && (params?.get('intake') || params?.get('project'))
      );

      applySeedDefaults(hasUrlRoleOrTab);

      try {
        const res = await fetch(
          `/api/workspace-state?ws=${encodeURIComponent(wsId)}`,
          { headers: { 'X-Workspace-Id': wsId } }
        );
        const data = res.ok ? await res.json() : null;
        if (data) {
          if (
            !hasUrlRoleOrTab &&
            (data.role === 'borrower' || data.role === 'provider' || data.role === 'epc')
          ) {
            setRole(data.role);
          }
          if (typeof data.jurisdiction === 'string' && data.jurisdiction.trim()) {
            setJurisdiction(data.jurisdiction);
          }
          if (
            data.projects &&
            typeof data.projects === 'object' &&
            Object.keys(data.projects).length > 0
          ) {
            const mergedProjects = {
              ...INITIAL_PROJECTS,
              ...(data.projects as Record<string, Project>),
            };
            const mergedPrep = {
              ...buildSeedPrepStates(),
              ...((data.prepStates as Record<string, PrepState>) || {}),
            };
            Object.values(mergedProjects).forEach((p) => {
              if (!mergedPrep[p.id]) {
                mergedPrep[p.id] = buildPrepState(p);
              }
            });
            setProjects(mergedProjects);
            setPrepStates(mergedPrep);
          } else if (data.prepStates && typeof data.prepStates === 'object') {
            setPrepStates((prev) => ({ ...prev, ...data.prepStates }));
          }
          if (Array.isArray(data.workspaceProjectIds) && data.workspaceProjectIds.length > 0) {
            setWorkspaceProjectIds(data.workspaceProjectIds);
          }
          if (!hasUrlProject && typeof data.activeProjectId === 'string' && data.activeProjectId.trim()) {
            setActiveProjectId(data.activeProjectId);
          }
          if (
            data.engagements &&
            typeof data.engagements === 'object' &&
            Object.keys(data.engagements).length > 0
          ) {
            setEngagements({ ...INITIAL_ENGAGEMENTS, ...data.engagements });
          }
          if (data.mandate && typeof data.mandate === 'object') {
            setMandate((prev) => ({ ...prev, ...data.mandate }));
          }
          if (data.consortia && typeof data.consortia === 'object') {
            setConsortia((prev) => ({ ...prev, ...data.consortia }));
          }
          if (data.devProfile && typeof data.devProfile === 'object') {
            setDevProfile((prev) => ({ ...prev, ...data.devProfile }));
          }
          if (typeof data.showMarketPreview === 'boolean') {
            setShowMarketPreview(data.showMarketPreview);
          }
          if (Array.isArray(data.capitalProviders) && data.capitalProviders.length > 0) {
            const customOnly = (data.capitalProviders as CapitalProvider[]).filter(
              (c) => !INITIAL_CAPITAL_IDS.has(c.id)
            );
            if (customOnly.length > 0) {
              setCapitalProviders([...customOnly, ...INITIAL_CAPITAL]);
            }
          }
          if (Array.isArray(data.epcContractors) && data.epcContractors.length > 0) {
            const customEpcs = (data.epcContractors as EpcContractor[]).filter(
              (e) => !INITIAL_EPC_IDS.has(e.id)
            );
            if (customEpcs.length > 0) {
              setEpcContractors([...customEpcs, ...EPC_CONTRACTORS]);
            }
          }
        }
      } catch {
        // Non-blocking fallback to in-memory seed data
      } finally {
        hydratedRef.current = true;
      }
    },
    [applySeedDefaults]
  );

  // Hydrate persistent multi-tenant workspace state from Express backend on mount
  useEffect(() => {
    void refreshWorkspacesList();
    void hydrateWorkspace(workspaceId, true);
    // Only run initial mount hydration against starting workspaceId
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep workspaceId persisted in URL query string and localStorage for bookmarking/reloads
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem('ci_workspace_id', workspaceId);
    } catch {
      // Ignore storage errors
    }
    const url = new URL(window.location.href);
    url.searchParams.set('ws', workspaceId);
    url.searchParams.set('role', role);
    url.searchParams.set('tab', activeTab);
    if (activeProjectId) {
      url.searchParams.set('project', activeProjectId);
    }
    window.history.replaceState({}, '', `${url.pathname}?${url.searchParams.toString()}`);
  }, [workspaceId, role, activeTab, activeProjectId]);

  const handleSwitchWorkspace = async (nextWsId: string) => {
    if (!WORKSPACE_ID_RE.test(nextWsId) || nextWsId === workspaceId) return;
    setWorkspaceId(nextWsId);
    await hydrateWorkspace(nextWsId, false);
    await refreshWorkspacesList();
    showToast(`Switched to isolated workspace "${nextWsId}".`);
  };

  const handleCreateWorkspace = async (newWsId: string) => {
    if (!WORKSPACE_ID_RE.test(newWsId)) {
      showToast('Invalid workspace ID. Use 3-48 letters, numbers, hyphens, or underscores.');
      return;
    }
    hydratedRef.current = false;
    setWorkspaceId(newWsId);
    applySeedDefaults(true);
    try {
      await fetch(`/api/workspace-state?ws=${encodeURIComponent(newWsId)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Workspace-Id': newWsId,
        },
        body: JSON.stringify({
          workspaceId: newWsId,
          role,
          jurisdiction: 'za-metro',
          activeProjectId: 'p1',
          workspaceProjectIds: ['p1', 'p2', 'p3', 'p4'],
          projects: INITIAL_PROJECTS,
          engagements: INITIAL_ENGAGEMENTS,
          mandate: INITIAL_MANDATE,
          prepStates: buildSeedPrepStates(),
          consortia: INITIAL_CONSORTIA,
          devProfile: INITIAL_DEV_PROFILE,
          showMarketPreview: false,
          capitalProviders: [],
          epcContractors: [],
        }),
      });
    } finally {
      hydratedRef.current = true;
    }
    await refreshWorkspacesList();
    showToast(`Created and activated new workspace "${newWsId}".`);
  };

  const handleResetWorkspace = async () => {
    hydratedRef.current = false;
    try {
      await fetch(`/api/workspace-state?ws=${encodeURIComponent(workspaceId)}`, {
        method: 'DELETE',
        headers: { 'X-Workspace-Id': workspaceId },
      });
    } catch {
      // Proceed with local seed reset
    }
    applySeedDefaults(true);
    hydratedRef.current = true;
    await refreshWorkspacesList();
    showToast(`Reset workspace "${workspaceId}" to seed defaults.`);
  };

  // Debounced background save whenever persisted workspace state mutates
  useEffect(() => {
    if (!hydratedRef.current) return;
    const customProviders = capitalProviders.filter((c) => !INITIAL_CAPITAL_IDS.has(c.id));
    const customEpcs = epcContractors.filter((e) => !INITIAL_EPC_IDS.has(e.id));
    const timer = window.setTimeout(() => {
      void fetch(`/api/workspace-state?ws=${encodeURIComponent(workspaceId)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Workspace-Id': workspaceId,
        },
        body: JSON.stringify({
          workspaceId,
          role,
          jurisdiction,
          activeProjectId,
          workspaceProjectIds,
          projects,
          engagements,
          mandate,
          prepStates,
          consortia,
          devProfile,
          showMarketPreview,
          capitalProviders: customProviders,
          epcContractors: customEpcs,
        }),
      }).catch(() => {});
    }, 350);

    return () => window.clearTimeout(timer);
  }, [
    workspaceId,
    role,
    jurisdiction,
    activeProjectId,
    workspaceProjectIds,
    projects,
    engagements,
    mandate,
    prepStates,
    consortia,
    devProfile,
    showMarketPreview,
    capitalProviders,
    epcContractors,
  ]);

  const pushHistory = (prevTab: TabId, prevRole: Role) => {
    setTabHistory((prev) => [...prev.slice(-24), { tab: prevTab, role: prevRole }]);
  };

  const handleChangeRole = (nextRole: Role) => {
    const validTabs = getTabsForRole(nextRole).map((t) => t.id);
    const nextTab = validTabs.includes(activeTab) ? activeTab : 'overview';
    if (nextRole !== role || nextTab !== activeTab) {
      pushHistory(activeTab, role);
    }
    setRole(nextRole);
    setActiveTab(nextTab);
  };

  const handleSelectTab = (tab: TabId) => {
    if (tab !== activeTab) {
      pushHistory(activeTab, role);
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleEnterRole = (nextRole: Role, targetTab: TabId) => {
    if (nextRole !== role || targetTab !== activeTab) {
      pushHistory(activeTab, role);
    }
    setRole(nextRole);
    setActiveTab(targetTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const tabHistoryRef = useRef(tabHistory);
  tabHistoryRef.current = tabHistory;

  const handleGoBack = useCallback(() => {
    const prev = tabHistoryRef.current;
    if (prev.length === 0) return;
    const last = prev[prev.length - 1];
    setTabHistory(prev.slice(0, -1));
    setRole(last.role);
    setActiveTab(last.tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        handleGoBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleGoBack]);

  const handleAddToWorkspace = (projectId: string, openImmediately = true) => {
    setWorkspaceProjectIds((prev) =>
      prev.includes(projectId) ? prev : [projectId, ...prev]
    );
    setActiveProjectId(projectId);
    if (openImmediately) {
      handleSelectTab('workspace');
    } else {
      showToast(`Added "${projects[projectId]?.name || projectId}" to your working projects.`);
    }
  };

  const handleRemoveFromWorkspace = (projectId: string) => {
    setWorkspaceProjectIds((prev) => {
      const next = prev.filter((id) => id !== projectId);
      if (activeProjectId === projectId && next.length > 0) {
        setActiveProjectId(next[0]);
      }
      return next;
    });
    showToast(`Removed project from active workspace (still available in Projects database).`);
  };

  const handleCreateProjectFromWizard = (payload: IntakeWizardSubmitPayload) => {
    const today = formatTodayIso();
    const id = `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
    const jKey = payload.jurisdictionKey || jurisdiction;
    const jSpec = getJurisdiction(jKey);
    const jurisdictionLabel =
      JURISDICTION_OPTIONS.find((j) => j.value === jKey)?.label || jSpec.label;
    const sponsorName =
      payload.sponsor?.trim() || payload.cojEntity || jSpec.owner || jurisdictionLabel;

    const newProj: Project = {
      id,
      name: payload.name,
      sponsor: sponsorName,
      sector: payload.sector,
      jurisdiction: jurisdictionLabel,
      jkey: jKey,
      deliveryModel: payload.deliveryModel,
      unsolicited: payload.unsolicited,
      published: false,
      stage: payload.stage,
      capex: payload.capexM * 1e6,
      currency: payload.currency || jSpec.ccy || 'USD',
      updated: today,
      readiness: payload.readiness,
      desc: payload.desc,
      authorityName: payload.cojEntity || sponsorName,
      cojEntity: payload.cojEntity,
      gdsPillar: payload.gdsPillar,
      mfmaClassification: payload.mfmaClassification,
      revenueModel: payload.revenueModel,
      greenBondEligible: payload.greenBondEligible,
      wardOrNode: payload.wardOrNode,
      uploadedDocs: payload.uploadedDocs,
      lineFunctionTasks: payload.lineFunctionTasks,
      stages: [],
      gaps: payload.gaps,
    };

    const initialPrep = buildPrepState(newProj);
    setJurisdiction(jKey);
    setProjects((prev) => ({ ...prev, [id]: newProj }));
    setPrepStates((prev) => ({ ...prev, [id]: initialPrep }));
    setWorkspaceProjectIds((prev) => [id, ...prev]);
    setActiveProjectId(id);

    if (payload.autoOpenDealRoom) {
      const roomKey = `${id}-c13`;
      setEngagements((prev) => ({
        ...prev,
        [roomKey]: {
          status: 'interest',
          date: today,
          pid: id,
          partyId: 'c13',
          partyKind: 'capital',
          initiator: 'owner',
          unsolicited: payload.unsolicited,
          note: `Borrower intake room initialized with ${payload.uploadedDocs.length} SHA-256 verified file(s).`,
          qaLog: [],
          auditTrail: [
            {
              date: today,
              event: `Project originated via Borrower Intake Wizard (${payload.uploadedDocs.length} uploaded doc(s))`,
            },
          ],
        },
      }));
    }

    handleSelectTab('preparation');
    showToast(
      `Project "${payload.name}" (${getCurrencySymbol(newProj.currency)}${payload.capexM}m ${newProj.currency}) created and routed to Preparation Gate.`
    );
  };

  const handleUpdateLineFunctionTask = (
    projectId: string,
    dept: LineFunctionDept,
    updatedTask: LineFunctionTask,
    attachedDoc?: UploadedProjectDoc
  ) => {
    setProjects((prev) => {
      const proj = prev[projectId];
      if (!proj) return prev;
      const existingTasks =
        proj.lineFunctionTasks && proj.lineFunctionTasks.length > 0
          ? proj.lineFunctionTasks
          : [];
      const hasDept = existingTasks.some((t) => t.dept === dept);
      const nextTasks = hasDept
        ? existingTasks.map((t) => (t.dept === dept ? updatedTask : t))
        : [...existingTasks, updatedTask];
      const verifiedCount = nextTasks.filter(
        (t) => t.status === 'Dept Verified' || t.status === 'Executive Approved'
      ).length;
      const nextReadiness = Math.min(96, Math.max(proj.readiness, 45 + verifiedCount * 10));
      return {
        ...prev,
        [projectId]: {
          ...proj,
          lineFunctionTasks: nextTasks,
          uploadedDocs: attachedDoc
            ? [...(proj.uploadedDocs || []), attachedDoc]
            : proj.uploadedDocs,
          readiness: nextReadiness,
        },
      };
    });
    showToast(`Saved ${updatedTask.label} (${updatedTask.status}) update.`);
  };

  const handleOnboardCapitalProvider = (newProvider: CapitalProvider) => {
    setCapitalProviders((prev) => [newProvider, ...prev]);
    showToast(`KYC Verified & onboarded capital provider "${newProvider.name}".`);
  };

  const handleOnboardEpcContractor = (newEpc: EpcContractor) => {
    setEpcContractors((prev) => [newEpc, ...prev]);
    showToast(`KYC Verified & onboarded Developer / EPC "${newEpc.name}".`);
  };

  const handleOriginatePublicProject = (payload: OriginatePublicProjectPayload) => {
    const cleanSlug = payload.idHint.replace(/[^a-z0-9-]/gi, '').slice(0, 18);
    const id = projects[cleanSlug] ? `${cleanSlug}-${Date.now().toString().slice(-4)}` : cleanSlug;

    const newProj: Project = {
      id,
      name: payload.name,
      sponsor: payload.sponsor || payload.authorityName || payload.jurisdictionLabel,
      sector: payload.sector,
      jurisdiction: payload.jurisdictionLabel,
      jkey: payload.jurisdictionKey,
      deliveryModel: 'state',
      published: false,
      unsolicited: false,
      stage: payload.stage,
      capex: payload.capex,
      currency: payload.currency,
      updated: formatTodayIso(),
      readiness: payload.readiness,
      desc: payload.desc,
      authorityName: payload.authorityName,
      financingGap: payload.financingGap,
      stages: [],
      gaps: [
        {
          gap: payload.financingGap || 'Confirm statutory borrowing authority & affordability ceiling',
          severity: 'critical',
          stage: 'Structuring',
          remedy: 'Run Legal & compliance check and size blended DFI/grant stack in Scenarios',
          status: 'Open',
        },
        {
          gap: 'Technical feasibility & tariff cash-flow ring-fencing verification',
          severity: 'high',
          stage: 'Feasibility',
          remedy: 'Submit preparation grant enquiry via Matches & Deal Room',
          status: 'Open',
        },
      ],
    };

    const initialPrep = buildPrepState(newProj);
    setJurisdiction(payload.jurisdictionKey);
    setRole('borrower');
    setProjects((prev) => ({ ...prev, [id]: newProj }));
    setPrepStates((prev) => ({ ...prev, [id]: initialPrep }));
    setWorkspaceProjectIds((prev) => [id, ...prev]);
    setActiveProjectId(id);
    handleSelectTab('workspace');
    showToast(
      `Originated "${payload.name}" from live public registry into Workspace.`
    );
  };

  const handleOriginateLiveProject = (wb: WorldBankLiveProject) => {
    const jkey = WB_COUNTRY_TO_JKEY[wb.countryCode.toUpperCase()] || jurisdiction;
    const jSpec = getJurisdiction(jkey);
    const capexUsd = wb.totalCommitmentUsd > 0 ? wb.totalCommitmentUsd : 60e6;
    const sectorGuess = /water|sanit/i.test(wb.sectorName)
      ? 'Water & sanitation'
      : /energy|power|solar|hydro|elec/i.test(wb.sectorName)
        ? 'Renewable energy'
        : /transport|road|rail|port/i.test(wb.sectorName)
          ? 'Transport / logistics'
          : 'Municipal services';

    handleOriginatePublicProject({
      idHint: `wb-${wb.id.toLowerCase()}`,
      name: wb.name,
      sponsor: wb.sponsor || wb.borrower || `${wb.countryName} Implementing Authority`,
      sector: sectorGuess,
      jurisdictionKey: jkey,
      jurisdictionLabel: `${wb.countryName} — ${jSpec.tierLabel}`,
      capex: capexUsd,
      currency: 'USD',
      stage: /active|pipeline/i.test(wb.status) ? 'structuring' : 'feasibility',
      readiness: 54,
      desc: `${wb.sourceSystem || 'World Bank Operations API'} mandate (${wb.id}, ${wb.lendingInstrument || 'IPF'}). Implementing agency: ${wb.implementingAgency || wb.borrower}.`,
      authorityName: wb.implementingAgency || wb.borrower,
      financingGap: 'Assess co-financing, local-currency parallel tranche, or turnkey EPC packaging.',
    });
  };

  const handleUpdatePrep = (projectId: string, nextPrep: PrepState) => {
    const proj = projects[projectId];
    setPrepStates((prev) => ({ ...prev, [projectId]: nextPrep }));
    if (proj) {
      const nextReadiness = computeReadiness(proj, nextPrep);
      setProjects((prev) => ({
        ...prev,
        [projectId]: {
          ...prev[projectId],
          readiness: nextReadiness,
          updated: new Date().toISOString().slice(0, 10),
        },
      }));
    }
  };

  const handlePublishProject = (projectId: string) => {
    const proj = projects[projectId];
    if (!proj) return;
    const prep = prepStates[projectId] || buildPrepState(proj);
    const gate = canPublishProject(proj, prep);
    if (!gate.ok) {
      showToast(
        `Publication gate blocked (${gate.score}/100 readiness, ${gate.criticalFails.length} failing critical check(s)).`
      );
      return;
    }
    setPrepStates((prev) => ({
      ...prev,
      [projectId]: { ...prep, published: true },
    }));
    setProjects((prev) => ({
      ...prev,
      [projectId]: {
        ...prev[projectId],
        published: true,
        prepPublished: true,
        readiness: gate.score,
      },
    }));
    showToast(`Published "${proj.name}" to Capital & Developer Opportunities market feed.`);
  };

  const handleUpdateConsortium = (projectId: string, next: ConsortiumState) => {
    setConsortia((prev) => ({ ...prev, [projectId]: next }));
  };

  const handleProposeConsortium = (projectId: string) => {
    const proj = projects[projectId];
    if (!proj) return;
    const cons = consortia[projectId] || { epcs: [], devs: [], caps: [], saved: null };
    const epcId = cons.epcs[0] || cons.devs[0];
    const capId = cons.caps[0] || 'c13';
    const epcObj = epcContractors.find((e) => e.id === epcId);
    const capObj = capitalProviders.find((c) => c.id === capId);
    const today = new Date().toISOString().slice(0, 10);

    setConsortia((prev) => ({
      ...prev,
      [projectId]: { ...cons, saved: today },
    }));

    const roomKey = `${projectId}-${capId}`;
    setEngagements((prev) => {
      const existing = prev[roomKey];
      return {
        ...prev,
        [roomKey]: {
          ...existing,
          status:
            existing?.status && existing.status !== 'none' ? existing.status : 'interest',
          date: today,
          pid: projectId,
          partyId: capId,
          partyKind: 'capital',
          initiator: 'owner',
          unsolicited: Boolean(proj.unsolicited),
          epcPartnerId: epcObj?.id,
          epcPartnerName: epcObj?.name,
          note: `Consortium proposed: ${epcObj?.name || 'EPC Lead'} + ${capObj?.name || capId} for ${proj.name}.`,
          qaLog: existing?.qaLog || [],
          auditTrail: [
            ...(existing?.auditTrail || []),
            {
              date: today,
              event: `Consortium proposed (${epcObj?.name || 'EPC'} + ${capObj?.name || capId})`,
            },
          ],
        },
      };
    });

    handleSelectTab('dealroom');
    showToast(
      `Consortium (${epcObj?.name || 'EPC'} + ${capObj?.name || 'Capital'}) proposed in Deal Room.`
    );
  };

  const handleAddEpcToConsortium = (epc: EpcContractor) => {
    const pid = activeProjectId;
    const current = consortia[pid] || { epcs: [], devs: [], caps: [], saved: null };
    if (!current.epcs.includes(epc.id)) {
      setConsortia((prev) => ({
        ...prev,
        [pid]: { ...current, epcs: [...current.epcs, epc.id] },
      }));
    }
    if (!workspaceProjectIds.includes(pid)) {
      setWorkspaceProjectIds((prev) => [pid, ...prev]);
    }
    showToast(`Added ${epc.name} to Consortium Builder for "${projects[pid]?.name || pid}".`);
  };

  const handleAddCapToConsortium = (cap: CapitalProvider) => {
    const pid = activeProjectId;
    const current = consortia[pid] || { epcs: [], devs: [], caps: [], saved: null };
    if (!current.caps.includes(cap.id)) {
      setConsortia((prev) => ({
        ...prev,
        [pid]: { ...current, caps: [...current.caps, cap.id] },
      }));
    }
    if (!workspaceProjectIds.includes(pid)) {
      setWorkspaceProjectIds((prev) => [pid, ...prev]);
    }
    showToast(`Added ${cap.name} to Consortium Builder for "${projects[pid]?.name || pid}".`);
  };

  const handleToggleActivity = (
    projectId: string,
    stageKey: string,
    activity: string
  ) => {
    setProjects((prev) => {
      const proj = prev[projectId];
      if (!proj) return prev;
      const updatedStages = proj.stages.map((s) => {
        if (s.key !== stageKey) return s;
        const curr = s.completedActivities || [];
        const next = curr.includes(activity)
          ? curr.filter((a) => a !== activity)
          : [...curr, activity];
        return { ...s, completedActivities: next };
      });
      return {
        ...prev,
        [projectId]: {
          ...proj,
          stages: updatedStages,
          readiness: Math.min(98, proj.readiness + 2),
        },
      };
    });
  };

  const handleCycleGapStatus = (projectId: string, gapIndex: number) => {
    const order: GapStatus[] = ['Open', 'In progress', 'Closed'];
    setProjects((prev) => {
      const proj = prev[projectId];
      if (!proj) return prev;
      const updatedGaps = proj.gaps.map((g, i) => {
        if (i !== gapIndex) return g;
        const nextStatus = order[(order.indexOf(g.status) + 1) % order.length];
        return { ...g, status: nextStatus };
      });
      const closedCount = updatedGaps.filter((g) => g.status === 'Closed').length;
      const readinessBump = closedCount * 6;
      return {
        ...prev,
        [projectId]: {
          ...proj,
          gaps: updatedGaps,
          readiness: Math.min(96, Math.max(15, 36 + readinessBump)),
        },
      };
    });
  };

  const handleAddProvider = (input: {
    name: string;
    category: string;
    type: string;
    ticket: string;
    geographies: string;
    sectors: string;
    desc: string;
  }) => {
    const ci = CATS.indexOf(input.category);
    const D = Object.values(CAT_DEF).find((d) => d.c === ci) || CAT_DEF.PE;
    const geos = input.geographies
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const secs = input.sectors
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newProvider: CapitalProvider = {
      id: `c${capitalProviders.length + 1}u`,
      name: input.name,
      category: input.category,
      type: input.type,
      desc: input.desc || D.d,
      ticket: input.ticket,
      currency: 'Multi',
      stages: D.stg,
      sectors: secs.length ? secs : ['Energy'],
      confidence: 'mandate',
      legal: D.legal,
      source: 'User-submitted — pending verification',
      verified: formatTodayIso(),
      geographies: geos.length ? geos : ['Africa'],
    };

    setCapitalProviders((prev) => [newProvider, ...prev]);
    showToast(`Added "${input.name}" to Capital Explorer.`);
  };

  const handleImportProviders = (imported: CapitalProvider[]) => {
    if (!imported.length) {
      showToast('No valid provider rows found in CSV.');
      return;
    }
    setCapitalProviders((prev) => [...imported, ...prev]);
    showToast(`Imported ${imported.length} providers from CSV.`);
  };

  const handleSubmitEngage = (
    action: 'interest' | 'eoi' | 'nda' | 'rfi',
    note: string
  ) => {
    if (!engageTarget) return;
    const today = formatTodayIso();
    const isEpcBid = engageTarget.type === 'epc' || (engageTarget.type === 'project' && role === 'epc');
    const matchedEpc = isEpcBid
      ? epcContractors.find((e) =>
          engageTarget.type === 'epc'
            ? e.id === engageTarget.id
            : e.name.toLowerCase() === devProfile.name.toLowerCase()
        )
      : undefined;

    const pid = engageTarget.type === 'capital' ? activeProjectId : engageTarget.id;
    const partyId =
      engageTarget.type === 'capital'
        ? engageTarget.id
        : isEpcBid
          ? matchedEpc?.id || 'enza-const'
          : 'c13';
    const key = `${pid}-${partyId}`;

    const nextStatus: EngagementStatus =
      action === 'nda' ? 'nda' : action === 'eoi' ? 'eoi' : 'interest';
    const label =
      action === 'nda'
        ? 'NDA & common data room requested'
        : action === 'eoi'
          ? 'EOI / Consortium bid intent submitted'
          : action === 'rfi'
            ? 'Information request submitted'
            : 'Interest expressed';

    setEngagements((prev) => {
      const existing = prev[key];
      const proj = projects[pid];
      return {
        ...prev,
        [key]: {
          ...existing,
          status: nextStatus,
          date: today,
          pid,
          partyId,
          partyKind: isEpcBid ? 'developer' : 'capital',
          initiator: engageTarget.type === 'project' ? 'party' : 'owner',
          unsolicited: Boolean(proj?.unsolicited),
          epcPartnerId: isEpcBid ? partyId : existing?.epcPartnerId,
          epcPartnerName: isEpcBid
            ? matchedEpc?.name || devProfile.name
            : existing?.epcPartnerName,
          note: note || label,
          qaLog: existing?.qaLog || [],
          auditTrail: [
            ...(existing?.auditTrail || []),
            { date: today, event: `${label} (${engageTarget.name})` },
          ],
        },
      };
    });

    showToast(`${label} for ${engageTarget.name}.`);
  };

  const handleExecuteDealDocument = (
    key: string,
    record: ExecutedDocRecord,
    nextStatus?: EngagementStatus
  ) => {
    const labels: Record<EngagementStatus, string> = {
      none: 'Reset',
      interest: 'Interest expressed',
      eoi: 'EOI / Bid Intent recorded',
      nda: 'Mutual NDA signed & common data room unlocked',
      data: 'Common Data Room unlocked',
      terms: 'Indicative Term Sheet issued',
      closed: 'Signed Financial Close recorded',
    };

    const hashPayload = {
      docKind: record.docKind,
      referenceCode: record.referenceCode,
      signatory: record.signatory,
      counterpartyRep: record.counterpartyRep,
      governingLaw: record.governingLaw,
      executedAt: record.executedAt,
      contentDigest: '',
    };

    const digest = computeCanonicalAuditHash(hashPayload);
    const stampedRecord: ExecutedDocRecord = { ...record, auditHash: digest };

    setEngagements((prev) => {
      const existing = prev[key];
      if (!existing) return prev;
      const updatedStatus = nextStatus || existing.status;
      const eventText = `${record.title} (${record.referenceCode}) executed by ${record.signatory} · ${digest.slice(0, 19)}…`;
      return {
        ...prev,
        [key]: {
          ...existing,
          status: updatedStatus,
          date: record.executedAt,
          executedDocs: {
            ...(existing.executedDocs || {}),
            [record.docKind]: stampedRecord,
          },
          auditTrail: [
            ...(existing.auditTrail || []),
            { date: record.executedAt, event: eventText },
          ],
        },
      };
    });

    void fetch('/api/audit/hash-document', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(hashPayload),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { sha256?: string } | null) => {
        if (data?.sha256 && data.sha256 !== digest) {
          setEngagements((prev) => {
            const existing = prev[key];
            if (!existing?.executedDocs?.[record.docKind]) return prev;
            return {
              ...prev,
              [key]: {
                ...existing,
                executedDocs: {
                  ...existing.executedDocs,
                  [record.docKind]: {
                    ...existing.executedDocs[record.docKind]!,
                    auditHash: data.sha256,
                  },
                },
              },
            };
          });
        }
      })
      .catch(() => {});

    if (nextStatus) {
      showToast(`${labels[nextStatus]} (${record.referenceCode})`);
    } else {
      showToast(`Document ${record.referenceCode} stamped & logged to audit trail.`);
    }
  };

  const handleCreatePooledSpv = (pool: PooledSpvResult, selectedProjects: Project[]) => {
    const id = `pool-${Date.now().toString().slice(-5)}`;
    const first = selectedProjects[0];
    const allSameSector =
      selectedProjects.length > 0 &&
      selectedProjects.every((p) => p.sector === first?.sector);

    const pooledProj: Project = {
      id,
      name: `Pooled SPV Bond (${selectedProjects.length} Authorities · $${pool.totalPoolUsdM.toFixed(0)}m)`,
      sponsor: `Pooled Municipal SPV (${selectedProjects.map((p) => p.sponsor || p.authorityName || p.name).slice(0, 2).join(' + ')})`,
      sector: allSameSector && first ? first.sector : 'Water & sanitation',
      jurisdiction: 'Regional Pooled SPV (Multi-Authority)',
      jkey: first?.jkey || jurisdiction,
      deliveryModel: 'ppp-avail',
      published: false,
      unsolicited: false,
      stage: 'structuring',
      capex: Math.round(pool.totalPoolUsdM * 1e6),
      currency: 'USD',
      updated: formatTodayIso(),
      readiness: Math.min(92, Math.max(45, pool.averageReadiness + 10)),
      authorityName: `Pooled Municipal SPV · ${selectedProjects.map((p) => p.authorityName || p.name).join(' + ')}`,
      financingGap: `Structure ${pool.firstLossGuaranteePct}% GuarantCo/ATIDI first-loss credit wrap to lock -${pool.couponCompressionBps} bps coupon compression ($${pool.projectedAnnualDebtSavingsUsdM.toFixed(2)}m/yr annual debt savings).`,
      desc: `Pooled multi-authority bond SPV consolidating ${selectedProjects.map((p) => p.name).join(', ')}. ${pool.recommendedVehicle}.`,
      stages: [],
      gaps: [
        {
          gap: 'Execute Inter-Municipal / Multi-Sponsor SPV Pooling Agreement',
          severity: 'critical',
          stage: 'Structuring',
          remedy: pool.structuringSteps[0] || 'Adopt harmonized SPV pooling resolution across constituent councils.',
          status: 'Open',
        },
        {
          gap: `Secure ${pool.firstLossGuaranteePct}% Partial Credit Guarantee (GuarantCo / ATIDI / InfraCredit)`,
          severity: 'high',
          stage: 'Structuring',
          remedy: pool.structuringSteps[1] || 'Submit pooled bond dossier for partial credit wrap.',
          status: 'Open',
        },
      ],
    };

    const initialPrep = buildPrepState(pooledProj);
    setProjects((prev) => ({ ...prev, [id]: pooledProj }));
    setPrepStates((prev) => ({ ...prev, [id]: initialPrep }));
    setWorkspaceProjectIds((prev) => [id, ...prev]);
    setActiveProjectId(id);
    showToast(
      `Created Pooled SPV Mandate ($${pool.totalPoolUsdM.toFixed(1)}m USD · -${pool.couponCompressionBps} bps).`
    );
  };

  const handleAssignDealRoomEpc = (
    key: string,
    epcId: string,
    epcName: string
  ) => {
    const today = formatTodayIso();
    setEngagements((prev) => {
      const existing = prev[key];
      if (!existing) return prev;
      return {
        ...prev,
        [key]: {
          ...existing,
          epcPartnerId: epcId,
          epcPartnerName: epcName,
          auditTrail: [
            ...(existing.auditTrail || []),
            {
              date: today,
              event: `Consortium Lead Developer / EPC assigned: ${epcName}`,
            },
          ],
        },
      };
    });
    showToast(`Assigned ${epcName} as consortium EPC lead in Deal Room.`);
  };

  const handleAddDataRoomDoc = (
    key: string,
    doc: { folder: string; name: string }
  ) => {
    const today = formatTodayIso();
    const roleName =
      role === 'borrower'
        ? 'Borrower PMO'
        : role === 'epc'
          ? 'EPC Consortium'
          : mandate.institution;
    setEngagements((prev) => {
      const existing = prev[key];
      if (!existing) return prev;
      return {
        ...prev,
        [key]: {
          ...existing,
          customDataRoomDocs: [
            ...(existing.customDataRoomDocs || []),
            {
              folder: doc.folder,
              name: doc.name,
              uploadedBy: roleName,
              status: 'Uploaded',
            },
          ],
          auditTrail: [
            ...(existing.auditTrail || []),
            {
              date: today,
              event: `Common Data Room entry (${doc.folder}/${doc.name}) by ${roleName}`,
            },
          ],
        },
      };
    });
    showToast(`Registered "${doc.name}" in shared Common Data Room.`);
  };

  const handleUploadDataRoomFile = async (
    key: string,
    folder: string,
    file: File
  ) => {
    if (file.size > 2 * 1024 * 1024) {
      showToast('Upload failed: maximum file size is 2 MB per document.');
      return;
    }
    const today = formatTodayIso();
    const roleName =
      role === 'borrower'
        ? 'Borrower PMO'
        : role === 'epc'
          ? 'EPC Consortium'
          : mandate.institution;
    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      let binary = '';
      for (let i = 0; i < bytes.length; i += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      }
      const contentBase64 = window.btoa(binary);
      const res = await fetch(
        `/api/workspace-docs?ws=${encodeURIComponent(workspaceId)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Workspace-Id': workspaceId,
          },
          body: JSON.stringify({
            fileName: file.name,
            mimeType: file.type || 'application/octet-stream',
            contentBase64,
          }),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to upload document.');
      }

      setEngagements((prev) => {
        const existing = prev[key];
        if (!existing) return prev;
        return {
          ...prev,
          [key]: {
            ...existing,
            customDataRoomDocs: [
              ...(existing.customDataRoomDocs || []),
              {
                folder,
                name: json.name || file.name,
                uploadedBy: roleName,
                status: 'SHA-256 Verified',
                docId: json.docId,
                sha256: json.sha256,
                sizeBytes: json.sizeBytes,
                downloadUrl: json.downloadUrl,
              },
            ],
            auditTrail: [
              ...(existing.auditTrail || []),
              {
                date: today,
                event: `Uploaded file "${json.name || file.name}" (${folder}) · sha256:${String(json.sha256 || '').slice(0, 12)}…`,
              },
            ],
          },
        };
      });
      showToast(`Uploaded "${file.name}" (${Math.max(1, Math.round(file.size / 1024))} KB) to encrypted Deal Room storage.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to upload document.');
    }
  };

  const handleLoadStarterPack = (key: string) => {
    const today = formatTodayIso();
    const eng = engagements[key];
    const pid = eng?.pid || key.split('-')[0];
    const proj = projects[pid];
    const jur = (proj?.jurisdiction || '').toLowerCase();
    const prefix = jur.includes('kenya')
      ? 'Kenya-PPP2021'
      : jur.includes('nigeria')
        ? 'Nigeria-ICRC'
        : jur.includes('nepal')
          ? 'Nepal-IBN'
          : jur.includes('india')
            ? 'India-DEA'
            : jur.includes('senegal') || jur.includes('drc') || jur.includes('ohada')
              ? 'OHADA-PPP'
              : 'ZA-MFMA';

    const starterDocs = [
      {
        folder: '01-Mandate & Legal',
        name: `${prefix}-Statutory-Borrowing-Authority-Resolution.pdf`,
        uploadedBy: 'Borrower PMO',
        status: 'Starter Template',
      },
      {
        folder: '02-Technical & EPC',
        name: `${prefix}-FIDIC-Silver-EPC-Feasibility-Summary.pdf`,
        uploadedBy: 'Chief Engineer',
        status: 'Starter Template',
      },
      {
        folder: '03-Financial',
        name: `${prefix}-RingFenced-Escrow-DSCR-Model.xlsx`,
        uploadedBy: 'Municipal Treasury',
        status: 'Starter Template',
      },
      {
        folder: '04-E&S',
        name: `${prefix}-IFC-PerfStandards-ESIA-Clearance.pdf`,
        uploadedBy: 'E&S Officer',
        status: 'Starter Template',
      },
    ];

    setEngagements((prev) => {
      const existing = prev[key];
      if (!existing) return prev;
      return {
        ...prev,
        [key]: {
          ...existing,
          customDataRoomDocs: [...(existing.customDataRoomDocs || []), ...starterDocs],
          auditTrail: [
            ...(existing.auditTrail || []),
            {
              date: today,
              event: `Loaded 4-document ${prefix} regional Common Data Room starter index`,
            },
          ],
        },
      };
    });
    showToast(`Loaded 4 regional starter files (${prefix}) into Common Data Room.`);
  };

  const handleInviteEpcFromDirectory = (epc: EpcContractor) => {
    const today = formatTodayIso();
    const targetEntry =
      Object.entries(engagements).find(
        ([k, eng]) => eng.status !== 'none' && k.startsWith(`${activeProjectId}-`)
      ) || Object.entries(engagements).find(([, eng]) => eng.status !== 'none');

    if (targetEntry) {
      handleAssignDealRoomEpc(targetEntry[0], epc.id, epc.name);
      handleSelectTab('dealroom');
      return;
    }

    const newKey = `${activeProjectId}-c13`;
    setEngagements((prev) => ({
      ...prev,
      [newKey]: {
        status: 'interest',
        date: today,
        pid: activeProjectId,
        partyId: 'c13',
        partyKind: 'capital',
        initiator: 'owner',
        note: `Consortium transaction room opened with ${epc.name}`,
        epcPartnerId: epc.id,
        epcPartnerName: epc.name,
        qaLog: [],
        auditTrail: [
          {
            date: today,
            event: `Deal room initialized with EPC consortium partner ${epc.name}`,
          },
        ],
      },
    }));
    showToast(`Opened 3-party Deal Room with ${epc.name}.`);
    handleSelectTab('dealroom');
  };

  const handlePostDealMessage = (key: string, text: string) => {
    const today = formatTodayIso();
    setEngagements((prev) => {
      const existing = prev[key];
      if (!existing) return prev;
      const author =
        role === 'borrower'
          ? 'Borrower PMO'
          : role === 'epc'
            ? existing.epcPartnerName || 'EPC Consortium Lead'
            : mandate.institution;
      return {
        ...prev,
        [key]: {
          ...existing,
          qaLog: [
            ...(existing.qaLog || []),
            {
              id: `msg-${Date.now()}`,
              author,
              authorRole: role,
              date: today,
              text,
            },
          ],
        },
      };
    });
    showToast('Q&A entry posted to deal room.');
  };

  const activeProject = projects[activeProjectId] || Object.values(projects)[0];
  const engagementCount = Object.values(engagements).filter(
    (e) => e.status !== 'none'
  ).length;
  const lastHistoryEntry = tabHistory[tabHistory.length - 1];
  const backLabel = lastHistoryEntry
    ? getTabsForRole(lastHistoryEntry.role).find((t) => t.id === lastHistoryEntry.tab)
        ?.label
    : undefined;

  return (
    <div className="flex min-h-screen flex-col bg-[#060c16] text-slate-100">
      <TopNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        canGoBack={tabHistory.length > 0}
        backLabel={backLabel}
        onGoBack={handleGoBack}
        role={role}
        onChangeRole={handleChangeRole}
        jurisdiction={jurisdiction}
        onChangeJurisdiction={setJurisdiction}
        workspaceId={workspaceId}
        availableWorkspaces={availableWorkspaces}
        onSwitchWorkspace={(id) => void handleSwitchWorkspace(id)}
        onCreateWorkspace={(id) => void handleCreateWorkspace(id)}
        onResetWorkspace={() => void handleResetWorkspace()}
        onOpenTutorial={() => setTutorialOpen(true)}
      />

      <main className="mx-auto w-full max-w-[1400px] flex-1 px-6 py-8">
        {activeTab === 'overview' && (
          <LandingView
            projectCount={Object.keys(projects).length}
            providerCount={capitalProviders.length}
            epcCount={epcContractors.length}
            engagementCount={engagementCount}
            countryCount={COUNTRIES_LIST.length}
            onNavigate={handleSelectTab}
            onEnterRole={handleEnterRole}
            onFocusMapCountry={(countryKey) => {
              setFocusedMapCountry(countryKey);
              handleSelectTab('map');
            }}
            onOpenProjectWorkspace={(projId) => {
              setRole('borrower');
              handleAddToWorkspace(projId, true);
            }}
            onOpenProjectBrief={(projId) => setBriefProjectId(projId)}
            onOpenTutorial={() => setTutorialOpen(true)}
          />
        )}

        {activeTab === 'coj' && (
          <CojHubView
            projects={projects}
            onSelectProjectWorkspace={(projId) => {
              setRole('borrower');
              handleAddToWorkspace(projId, true);
            }}
            onNavigate={handleSelectTab}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectsView
            projects={projects}
            prepStates={prepStates}
            workspaceProjectIds={workspaceProjectIds}
            activeProjectId={activeProjectId}
            role={role}
            jurisdiction={jurisdiction}
            capitalProviders={capitalProviders}
            epcContractors={epcContractors}
            onOpenBrief={(id) => setBriefProjectId(id)}
            onAddToWorkspace={(id, openNow = true) => handleAddToWorkspace(id, openNow)}
            onOpenPreparation={(id) => {
              setActiveProjectId(id);
              handleSelectTab('preparation');
            }}
            onViewMatches={(id) => {
              setActiveProjectId(id);
              handleSelectTab('matches');
            }}
            onOpenEngageProject={(id, name) =>
              setEngageTarget({ type: 'project', id, name })
            }
            onExploreProviderKeyword={(providerKeyword) => {
              setExplorerGeoSearch(providerKeyword);
              handleSelectTab('capital');
            }}
            onOpenNewProject={() => {
              if (role === 'borrower') setNewProjectOpen(true);
            }}
            onOriginateLiveProject={handleOriginateLiveProject}
            onNavigate={handleSelectTab}
          />
        )}

        {activeTab === 'preparation' && (
          <PreparationView
            projects={projects}
            activeProjectId={activeProjectId}
            prepStates={prepStates}
            onSelectProject={setActiveProjectId}
            onUpdatePrep={handleUpdatePrep}
            onPublishProject={handlePublishProject}
            onNavigate={handleSelectTab}
            onToast={showToast}
          />
        )}

        {activeTab === 'workspace' && (
          <WorkspaceView
            role={role}
            projects={projects}
            prepStates={prepStates}
            consortia={consortia}
            workspaceProjectIds={workspaceProjectIds}
            activeProjectId={activeProjectId}
            focusedLineDept={focusedLineDept}
            onSelectProject={(id) => {
              setFocusedLineDept(null);
              setActiveProjectId(id);
            }}
            onRemoveFromWorkspace={handleRemoveFromWorkspace}
            capitalProviders={capitalProviders}
            epcContractors={epcContractors}
            onOpenBrief={(id) => setBriefProjectId(id)}
            onOpenNewProject={() => {
              if (role === 'borrower') setNewProjectOpen(true);
            }}
            onToggleActivity={handleToggleActivity}
            onCycleGapStatus={handleCycleGapStatus}
            onUpdateLineFunctionTask={handleUpdateLineFunctionTask}
            onUpdateConsortium={handleUpdateConsortium}
            onProposeConsortium={handleProposeConsortium}
            onNavigate={handleSelectTab}
            onToast={showToast}
            onCreatePooledSpv={handleCreatePooledSpv}
          />
        )}

        {activeTab === 'epcs' && (
          <EpcDirectoryView
            epcContractors={epcContractors}
            activeProject={activeProject}
            jurisdiction={jurisdiction}
            onNavigate={handleSelectTab}
            onInviteEpc={handleInviteEpcFromDirectory}
            onAddToConsortium={handleAddEpcToConsortium}
            onOpenOnboard={() => handleSelectTab('onboard')}
          />
        )}

        {activeTab === 'devprofile' && (
          <DeveloperSelfProfileView
            devProfile={devProfile}
            epcContractors={epcContractors}
            onSaveDevProfile={(next) => {
              setDevProfile(next);
              showToast(`Developer / EPC profile saved for ${next.name}.`);
            }}
            onPreviewOpportunities={() => handleSelectTab('opps')}
          />
        )}

        {activeTab === 'onboard' && (
          <OnboardingKycView
            onOnboardCapitalProvider={handleOnboardCapitalProvider}
            onOnboardEpcContractor={handleOnboardEpcContractor}
            onNavigate={handleSelectTab}
          />
        )}

        {activeTab === 'legal' && (
          <LegalView
            jurisdiction={jurisdiction}
            onChangeJurisdiction={setJurisdiction}
            defaultSubTab={role === 'epc' ? 'foreign' : 'domestic'}
          />
        )}

        {activeTab === 'scenarios' && (
          <ScenariosView
            activeProject={activeProject}
            jurisdiction={jurisdiction}
            onNavigate={handleSelectTab}
          />
        )}

        {activeTab === 'matches' && activeProject && (
          <MatchesView
            project={activeProject}
            capitalProviders={capitalProviders}
            engagements={engagements}
            onOpenEngage={(capId, capName) =>
              setEngageTarget({ type: 'capital', id: capId, name: capName })
            }
            onAddToConsortium={handleAddCapToConsortium}
            onNavigate={handleSelectTab}
          />
        )}

        {activeTab === 'dealroom' && (
          <DealRoomView
            projects={projects}
            capitalProviders={capitalProviders}
            epcContractors={epcContractors}
            engagements={engagements}
            role={role}
            onExecuteDocument={handleExecuteDealDocument}
            onPostMessage={handlePostDealMessage}
            onAssignEpcPartner={handleAssignDealRoomEpc}
            onAddDataRoomDoc={handleAddDataRoomDoc}
            onUploadDataRoomFile={handleUploadDataRoomFile}
            onLoadStarterPack={handleLoadStarterPack}
          />
        )}

        {activeTab === 'capital' && (
          <CapitalExplorerView
            providers={capitalProviders}
            initialSearch={explorerGeoSearch}
            onClearInitialSearch={() => setExplorerGeoSearch('')}
            onOpenAddProvider={() => setAddProviderOpen(true)}
            onOpenOnboard={() => handleSelectTab('onboard')}
            onImportProviders={handleImportProviders}
          />
        )}

        {activeTab === 'flows' && (
          <FlowsView jurisdiction={jurisdiction} onNavigate={handleSelectTab} />
        )}

        {activeTab === 'map' && (
          <FlowsMapView
            providers={capitalProviders}
            focusedCountry={focusedMapCountry}
            onFocusCountry={setFocusedMapCountry}
            onExploreProvidersForCountry={(countryName) => {
              setExplorerGeoSearch(countryName);
              handleSelectTab('capital');
            }}
            onInspectLegalForJurisdiction={(jKey) => {
              setJurisdiction(jKey);
              handleSelectTab('legal');
            }}
            onOpenProjectWorkspace={(projId) => {
              setRole('borrower');
              handleAddToWorkspace(projId, true);
            }}
          />
        )}

        {activeTab === 'mandate' && (
          <MandateView
            mandate={mandate}
            onSaveMandate={(m) => {
              setMandate(m);
              showToast('Capital provider mandate preferences saved.');
            }}
            onPreviewOpportunities={() => handleSelectTab('opps')}
          />
        )}

        {activeTab === 'opps' && (
          <OpportunitiesView
            role={role}
            projects={projects}
            prepStates={prepStates}
            mandate={mandate}
            devProfile={devProfile}
            showMarketPreview={showMarketPreview}
            onToggleMarketPreview={setShowMarketPreview}
            onOpenBrief={(id) => setBriefProjectId(id)}
            onOpenEngageProject={(projId, projName) =>
              setEngageTarget({ type: 'project', id: projId, name: projName })
            }
          />
        )}

        {activeTab === 'pipeline' && (
          <PipelineView
            projects={projects}
            capitalProviders={capitalProviders}
            epcContractors={epcContractors}
            engagements={engagements}
            onNavigate={handleSelectTab}
          />
        )}

        {activeTab === 'publicdata' && (
          <PublicDataView
            jurisdiction={jurisdiction}
            onChangeJurisdiction={setJurisdiction}
            onOriginateProject={handleOriginatePublicProject}
            onCheckLegal={(jKey) => {
              setJurisdiction(jKey);
              handleSelectTab('legal');
            }}
            onNavigate={handleSelectTab}
            onUpdateAiSummary={setPublicDataSummary}
          />
        )}

        {activeTab === 'guide' && <GuideView />}
      </main>

      <footer className="border-t border-white/10 px-6 py-6 text-center text-xs text-slate-500">
        Capital Intelligence · Global Infrastructure Funding &amp; Consortium Platform · Live
        public data sourced from South Africa National Treasury Municipal Money API, openAFRICA,
        World Bank Open Data &amp; IATI / AfDB registries. Analytical outputs are decision
        support, not a formal legal opinion or claim of committed capital.
      </footer>

      <CapitalGuideWidget
        activeTab={activeTab}
        role={role}
        activeProject={activeProject}
        projects={projects}
        capitalProviders={capitalProviders}
        engagements={engagements}
        jurisdiction={jurisdiction}
        focusedCountry={focusedMapCountry}
        publicDataSummary={publicDataSummary}
        onNavigate={handleSelectTab}
      />

      {role === 'borrower' && (
        <ProjectIntakeWizardModal
          open={newProjectOpen}
          jurisdiction={jurisdiction}
          onClose={() => setNewProjectOpen(false)}
          onCreate={handleCreateProjectFromWizard}
        />
      )}

      <AddProviderModal
        open={addProviderOpen}
        onClose={() => setAddProviderOpen(false)}
        onAdd={handleAddProvider}
      />

      <EngageModal
        target={engageTarget}
        onClose={() => setEngageTarget(null)}
        onSubmit={handleSubmitEngage}
      />

      <TutorialModal
        open={tutorialOpen}
        onClose={() => setTutorialOpen(false)}
      />

      <ProjectBriefModal
        project={briefProjectId ? projects[briefProjectId] || null : null}
        prepState={briefProjectId ? prepStates[briefProjectId] : undefined}
        capitalProviders={capitalProviders}
        onClose={() => setBriefProjectId(null)}
        onOpenWorkspace={(id) => {
          setRole('borrower');
          handleAddToWorkspace(id, true);
        }}
        onViewMatches={(id) => {
          setRole('borrower');
          setActiveProjectId(id);
          handleSelectTab('matches');
        }}
        onNavigateTab={(tab) => {
          handleSelectTab(tab);
        }}
      />

      <ToastBanner message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
