import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  BookOpen,
  Briefcase,
  Building2,
  ChevronDown,
  ClipboardCheck,
  Compass,
  Database,
  FolderKanban,
  FolderPlus,
  Globe2,
  Handshake,
  HardHat,
  IdCard,
  Landmark,
  Layers,
  Lock,
  Menu,
  RotateCcw,
  Scale,
  TrendingUp,
  UserCheck,
  X,
} from 'lucide-react';
import type { Role, TabId } from '../types/capital';
import { CountryTierPicker } from './CountryTierPicker';

export const TABS_BORROWER: Array<{ id: TabId; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'projects', label: 'Projects database' },
  { id: 'preparation', label: 'Preparation & gate' },
  { id: 'workspace', label: 'Workspace & consortium' },
  { id: 'legal', label: 'Legal & compliance' },
  { id: 'scenarios', label: 'Scenarios' },
  { id: 'matches', label: 'Capital matches' },
  { id: 'epcs', label: 'Developers & EPCs' },
  { id: 'dealroom', label: 'Deal rooms' },
  { id: 'capital', label: 'Capital explorer' },
  { id: 'flows', label: 'Flows' },
  { id: 'map', label: 'Flows map' },
  { id: 'publicdata', label: 'Public data' },
  { id: 'onboard', label: 'Onboard / KYC' },
  { id: 'coj', label: 'SA Metro case' },
  { id: 'guide', label: 'User guide' },
];

export const TABS_PROVIDER: Array<{ id: TabId; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'mandate', label: 'My mandate' },
  { id: 'opps', label: 'Opportunities' },
  { id: 'projects', label: 'Projects database' },
  { id: 'pipeline', label: 'My pipeline' },
  { id: 'epcs', label: 'Developers & EPCs' },
  { id: 'dealroom', label: 'Deal rooms' },
  { id: 'capital', label: 'Capital explorer' },
  { id: 'flows', label: 'Flows' },
  { id: 'map', label: 'Flows map' },
  { id: 'legal', label: 'Legal & compliance' },
  { id: 'publicdata', label: 'Public data' },
  { id: 'onboard', label: 'Onboard / KYC' },
  { id: 'coj', label: 'SA Metro case' },
  { id: 'guide', label: 'User guide' },
];

export const TABS_EPC: Array<{ id: TabId; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'devprofile', label: 'My profile & capabilities' },
  { id: 'opps', label: 'Opportunities' },
  { id: 'projects', label: 'Projects database' },
  { id: 'pipeline', label: 'My pipeline' },
  { id: 'preparation', label: 'Preparation & gate' },
  { id: 'workspace', label: 'Consortium workspace' },
  { id: 'epcs', label: 'Developers & EPCs' },
  { id: 'legal', label: 'Foreign compliance' },
  { id: 'scenarios', label: 'Scenarios' },
  { id: 'dealroom', label: 'Deal rooms' },
  { id: 'capital', label: 'Capital explorer' },
  { id: 'flows', label: 'Flows' },
  { id: 'map', label: 'Flows map' },
  { id: 'publicdata', label: 'Public data' },
  { id: 'onboard', label: 'Onboard / KYC' },
  { id: 'guide', label: 'User guide' },
];

export function getTabsForRole(role: Role): Array<{ id: TabId; label: string }> {
  if (role === 'provider') return TABS_PROVIDER;
  if (role === 'epc') return TABS_EPC;
  return TABS_BORROWER;
}

export interface WorkflowGroup {
  id: string;
  label: string;
  tabs: TabId[];
}

export function getWorkflowGroupsForRole(role: Role): WorkflowGroup[] {
  if (role === 'provider') {
    return [
      { id: 'overview', label: 'Overview', tabs: ['overview', 'guide'] },
      { id: 'mandate', label: 'Mandate & Deals', tabs: ['opps', 'mandate', 'pipeline', 'projects'] },
      { id: 'legal', label: 'Legal & KYC', tabs: ['legal', 'onboard'] },
      { id: 'market', label: 'Market & EPCs', tabs: ['capital', 'epcs'] },
      { id: 'dealroom', label: 'Deal Rooms', tabs: ['dealroom'] },
      { id: 'observatory', label: 'Observatory & Flows', tabs: ['publicdata', 'map', 'flows', 'coj'] },
    ];
  }
  if (role === 'epc') {
    return [
      { id: 'overview', label: 'Overview', tabs: ['overview', 'guide'] },
      {
        id: 'consortia',
        label: 'Opportunities & Build',
        tabs: ['opps', 'devprofile', 'projects', 'preparation', 'workspace', 'pipeline'],
      },
      { id: 'compliance', label: 'Compliance & Scenarios', tabs: ['legal', 'scenarios'] },
      { id: 'market', label: 'Directory & KYC', tabs: ['epcs', 'capital', 'onboard'] },
      { id: 'dealroom', label: 'Deal Rooms', tabs: ['dealroom'] },
      { id: 'observatory', label: 'Observatory & Flows', tabs: ['publicdata', 'map', 'flows'] },
    ];
  }
  return [
    { id: 'overview', label: 'Overview', tabs: ['overview', 'guide'] },
    { id: 'prepare', label: 'Originate & Prepare', tabs: ['projects', 'preparation', 'workspace'] },
    { id: 'structure', label: 'Structuring & Legal', tabs: ['scenarios', 'legal'] },
    { id: 'capital', label: 'Capital & Consortia', tabs: ['matches', 'epcs', 'capital', 'onboard'] },
    { id: 'dealroom', label: 'Deal Rooms', tabs: ['dealroom'] },
    { id: 'observatory', label: 'Observatory & Flows', tabs: ['publicdata', 'map', 'flows', 'coj'] },
  ];
}

const TAB_ICONS: Record<TabId, React.ComponentType<{ className?: string }>> = {
  overview: Compass,
  coj: Landmark,
  projects: FolderKanban,
  workspace: Layers,
  preparation: ClipboardCheck,
  legal: Scale,
  scenarios: TrendingUp,
  matches: Handshake,
  dealroom: Lock,
  epcs: HardHat,
  devprofile: IdCard,
  onboard: UserCheck,
  capital: Building2,
  flows: Activity,
  map: Globe2,
  mandate: Briefcase,
  opps: Compass,
  pipeline: FolderKanban,
  publicdata: Database,
  guide: BookOpen,
};

const ROLE_LABELS: Record<Role, string> = {
  borrower: 'Borrower',
  provider: 'Provider',
  epc: 'Dev / EPC',
};

interface TopNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  canGoBack: boolean;
  backLabel?: string;
  onGoBack: () => void;
  role: Role;
  onChangeRole: (role: Role) => void;
  jurisdiction: string;
  onChangeJurisdiction: (j: string) => void;
  workspaceId: string;
  availableWorkspaces: Array<{ workspaceId: string; updatedAt: string }>;
  onSwitchWorkspace: (wsId: string) => void;
  onCreateWorkspace: (wsId: string) => void;
  onResetWorkspace: () => void;
  onOpenTutorial: () => void;
}

export function TopNav({
  activeTab,
  onSelectTab,
  canGoBack,
  backLabel,
  onGoBack,
  role,
  onChangeRole,
  jurisdiction,
  onChangeJurisdiction,
  workspaceId,
  availableWorkspaces,
  onSwitchWorkspace,
  onCreateWorkspace,
  onResetWorkspace,
  onOpenTutorial,
}: TopNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const [newWsDraft, setNewWsDraft] = useState('');
  const [wsError, setWsError] = useState<string | null>(null);
  const wsMenuRef = useRef<HTMLDivElement | null>(null);

  const tabs = getTabsForRole(role);
  const tabLabelMap = new Map(tabs.map((t) => [t.id, t.label]));
  const groups = getWorkflowGroupsForRole(role);
  const activeGroup =
    groups.find((g) => g.tabs.includes(activeTab)) || groups[0];

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wsMenuRef.current && !wsMenuRef.current.contains(e.target as Node)) {
        setWorkspaceMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleCreateWsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newWsDraft.trim().replace(/\s+/g, '-');
    if (!/^[a-zA-Z0-9_-]{3,48}$/.test(cleaned)) {
      setWsError('Use 3–48 letters, numbers, hyphens, or underscores.');
      return;
    }
    setWsError(null);
    setNewWsDraft('');
    setWorkspaceMenuOpen(false);
    onCreateWorkspace(cleaned);
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060c16]/95 backdrop-blur-xl print:hidden">
        {/* Tier 1: Identity & Global Context Controls (Brand, Role, Country/Tier, Workspace, Tutorial) */}
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-3 py-2 sm:px-5 lg:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open mobile navigation menu"
              className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-2 py-1.5 text-xs font-semibold text-slate-200 hover:border-teal-400/45 lg:hidden whitespace-nowrap shrink-0"
            >
              <Menu className="h-4 w-4 text-teal-300" aria-hidden="true" />
              <span className="hidden sm:inline">Menu</span>
            </button>

            {canGoBack && (
              <button
                type="button"
                onClick={onGoBack}
                title={`Back to ${backLabel || 'previous view'} (Alt + ←)`}
                aria-label={`Back to ${backLabel || 'previous view'}`}
                className="inline-flex items-center gap-1 rounded-lg border border-teal-400/35 bg-teal-400/12 px-2 py-1.5 text-xs font-semibold text-teal-200 hover:bg-teal-400/20 whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden xl:inline">{backLabel || 'Back'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onSelectTab('overview')}
              className="font-display flex items-baseline gap-2 truncate text-sm sm:text-base font-semibold tracking-tight text-slate-100 hover:text-teal-200 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Capital Intelligence</span>
            </button>
          </div>

          {/* Right Controls: Role Switcher + Jurisdiction + Workspace + Tutorial */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Platform role switcher"
              className="hidden sm:grid grid-cols-3 gap-0.5 rounded-lg border border-white/12 bg-white/[0.03] p-0.5"
            >
              {(['borrower', 'provider', 'epc'] as Role[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onChangeRole(r)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    role === r
                      ? r === 'epc'
                        ? 'bg-amber-400/25 text-amber-200'
                        : 'bg-teal-400/25 text-teal-200'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {ROLE_LABELS[r]}
                </button>
              ))}
            </div>

            <div className="hidden md:block w-[225px] shrink-0">
              <CountryTierPicker
                compact
                value={jurisdiction}
                onChange={onChangeJurisdiction}
              />
            </div>

            {/* Workspace Isolation Switcher */}
            <div ref={wsMenuRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setWorkspaceMenuOpen((o) => !o)}
                aria-expanded={workspaceMenuOpen}
                aria-label="Workspace selector"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-teal-400/45 whitespace-nowrap shrink-0"
              >
                <span className="text-[10px] uppercase tracking-wider text-slate-400 hidden sm:inline">
                  WS:
                </span>
                <span className="font-mono-num max-w-[96px] truncate text-teal-300">
                  {workspaceId}
                </span>
                <ChevronDown className="h-3 w-3 text-slate-400" aria-hidden="true" />
              </button>

              {workspaceMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl border border-white/15 bg-[#0a1322] p-3.5 shadow-2xl z-50 space-y-3">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Isolated Client Workspaces
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Each workspace stores separate projects, prep gates, and deal rooms on disk.
                    </p>
                  </div>

                  <div className="max-h-40 space-y-1 overflow-y-auto">
                    {availableWorkspaces.map((ws) => {
                      const active = ws.workspaceId === workspaceId;
                      return (
                        <button
                          key={ws.workspaceId}
                          type="button"
                          onClick={() => {
                            setWorkspaceMenuOpen(false);
                            onSwitchWorkspace(ws.workspaceId);
                          }}
                          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                            active
                              ? 'bg-teal-400/20 text-teal-200 font-semibold'
                              : 'text-slate-300 hover:bg-white/[0.05]'
                          }`}
                        >
                          <span className="font-mono-num truncate">{ws.workspaceId}</span>
                          {active && <span className="text-[10px] text-teal-300">Active</span>}
                        </button>
                      );
                    })}
                  </div>

                  <form onSubmit={handleCreateWsSubmit} className="space-y-1.5 border-t border-white/10 pt-2.5">
                    <label htmlFor="new-ws-input" className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      New Workspace ID
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        id="new-ws-input"
                        type="text"
                        value={newWsDraft}
                        onChange={(e) => setNewWsDraft(e.target.value)}
                        placeholder="e.g. kenya-water-2026"
                        className="min-w-0 flex-1 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-100 placeholder:text-slate-500 focus:border-teal-400/50 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-lg bg-teal-400 px-2.5 py-1 text-xs font-semibold text-slate-950 hover:bg-teal-300 shrink-0"
                      >
                        <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
                        Create
                      </button>
                    </div>
                    {wsError && <div className="text-[11px] text-rose-300">{wsError}</div>}
                  </form>

                  <div className="border-t border-white/10 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setWorkspaceMenuOpen(false);
                        onResetWorkspace();
                      }}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-400/10 px-2.5 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-400/20"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Reset &ldquo;{workspaceId}&rdquo; to Seed Defaults
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenTutorial}
              className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-slate-100 transition-colors hover:bg-white/10 whitespace-nowrap shrink-0"
            >
              Tutorial
            </button>
          </div>
        </div>

        {/* Tier 2 (Desktop): Primary 6 Workflow Groups */}
        <div className="hidden lg:block border-t border-white/8 bg-[#07101d]/95">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-5 py-1.5 lg:px-6">
            <nav
              aria-label="Primary workflow navigation"
              className="flex items-center gap-1"
            >
              {groups.map((grp) => {
                const isGrpActive = activeGroup.id === grp.id;
                return (
                  <button
                    key={grp.id}
                    type="button"
                    onClick={() => {
                      if (!grp.tabs.includes(activeTab)) {
                        onSelectTab(grp.tabs[0]);
                      }
                    }}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isGrpActive
                        ? 'bg-teal-400/20 text-teal-200 border border-teal-400/40'
                        : 'border border-transparent text-slate-300 hover:bg-white/[0.05] hover:text-white'
                    }`}
                  >
                    {grp.label}
                  </button>
                );
              })}
            </nav>

            <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
              {ROLE_LABELS[role]} Workflow · {activeGroup.label}
            </span>
          </div>
        </div>

        {/* Tier 3: Contextual Sub-Tab Strip — Always visible so all module views are 1 click away */}
        <div className="border-t border-white/8 bg-[#091426]/90">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 overflow-x-auto px-3 py-1.5 sm:px-5 lg:px-6">
            <div role="tablist" aria-label={`${activeGroup.label} views`} className="flex items-center gap-1.5">
              {activeGroup.tabs.map((tabId) => {
                const isActive = activeTab === tabId;
                const Icon = TAB_ICONS[tabId] || Compass;
                const label = tabLabelMap.get(tabId) || tabId;
                return (
                  <button
                    key={tabId}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectTab(tabId)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-teal-400/18 text-teal-200 border border-teal-400/40 font-semibold'
                        : 'border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-teal-300' : 'text-slate-500'}`}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation (< lg viewports) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-[#03070f]/80 backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            aria-label="Mobile Navigation"
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-80 max-w-[85vw] flex-col border-r border-white/12 bg-[#07101d] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
              <span className="font-display text-base font-semibold text-slate-100">
                Capital Intelligence
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3 border-b border-white/10 px-4 py-3">
              <div>
                <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Platform Role
                </span>
                <div className="grid grid-cols-3 gap-0.5 rounded-lg border border-white/10 bg-white/[0.03] p-0.5">
                  {(['borrower', 'provider', 'epc'] as Role[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => onChangeRole(r)}
                      className={`rounded-md px-1.5 py-1.5 text-[11px] font-semibold transition-colors ${
                        role === r
                          ? r === 'epc'
                            ? 'bg-amber-400/20 text-amber-200'
                            : 'bg-teal-400/20 text-teal-200'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {ROLE_LABELS[r]}
                    </button>
                  ))}
                </div>
              </div>

              <CountryTierPicker
                compact
                label="Active Jurisdiction"
                value={jurisdiction}
                onChange={onChangeJurisdiction}
              />
            </div>

            <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-3">
              {groups.map((grp) => (
                <div key={grp.id} className="space-y-1">
                  <div className="px-2 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                    {grp.label}
                  </div>
                  {grp.tabs.map((tabId) => {
                    const isActive = activeTab === tabId;
                    const Icon = TAB_ICONS[tabId] || Compass;
                    const label = tabLabelMap.get(tabId) || tabId;
                    return (
                      <button
                        key={tabId}
                        type="button"
                        onClick={() => {
                          onSelectTab(tabId);
                          setMobileMenuOpen(false);
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors ${
                          isActive
                            ? 'border border-teal-400/35 bg-teal-400/15 text-teal-200'
                            : 'border border-transparent text-slate-300 hover:bg-white/[0.05] hover:text-white'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${isActive ? 'text-teal-300' : 'text-slate-400'}`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{label}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}
