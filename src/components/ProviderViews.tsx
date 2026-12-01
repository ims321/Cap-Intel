import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, AlertTriangle } from 'lucide-react';
import { STAGE_LABEL } from '../data/capitalData';
import { DELIVERY_MODELS, isPPPModel } from '../data/globalJurisdictions';
import type {
  CapitalProvider,
  DeveloperProfile,
  Engagement,
  EpcContractor,
  PrepState,
  Project,
  ProviderMandate,
  Role,
  TabId,
} from '../types/capital';
import { getCurrencySymbol } from '../utils/currencies';
import { fmtM } from '../utils/finance';
import {
  buildPrepState,
  computeReadiness,
  scoreDeveloperMatch,
  scoreMandateFit,
} from '../utils/prepEngine';
import { EngagementText, ReadinessMeter, SectionHeader } from './SharedUI';

const ALL_SECTORS = [
  'Water',
  'Renewable energy',
  'Transport',
  'Climate adaptation',
  'Sanitation',
  'Health',
  'Urban infrastructure',
];

const DEV_MODELS = ['EPC', 'EPC+F', 'Concession', 'BOT', 'IPP', 'O&M'];

export function MandateView({
  mandate,
  onSaveMandate,
  onPreviewOpportunities,
}: {
  mandate: ProviderMandate;
  onSaveMandate: (m: ProviderMandate) => void;
  onPreviewOpportunities: () => void;
}) {
  const [draft, setDraft] = useState<ProviderMandate>(mandate);

  const toggleSector = (sec: string) => {
    setDraft((prev) => ({
      ...prev,
      sectors: prev.sectors.includes(sec)
        ? prev.sectors.filter((s) => s !== sec)
        : [...prev.sectors, sec],
    }));
  };

  return (
    <section aria-labelledby="mandate-heading" className="space-y-6">
      <SectionHeader
        title="My mandate & preferences"
        hint="Defines which published global infrastructure opportunities surface in your Capital Provider feed"
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSaveMandate(draft);
        }}
        className="rounded-xl border border-white/10 bg-[#0b1424] p-6"
      >
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="mandate-inst"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Institution
            </label>
            <input
              id="mandate-inst"
              type="text"
              value={draft.institution}
              onChange={(e) =>
                setDraft({ ...draft, institution: e.target.value })
              }
              className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-slate-100 focus:border-teal-400/50 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="mandate-type"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Institution type
            </label>
            <select
              id="mandate-type"
              value={draft.type}
              onChange={(e) => setDraft({ ...draft, type: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#08111e] px-3 py-2.5 text-sm text-slate-100 focus:border-teal-400/50 focus:outline-none"
            >
              <option>DFI / Multilateral</option>
              <option>Infrastructure fund</option>
              <option>Commercial bank</option>
              <option>ECA</option>
              <option>Climate fund</option>
              <option>Pension fund</option>
              <option>Sovereign wealth fund</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="mandate-ticket"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Ticket size (USD m)
            </label>
            <input
              id="mandate-ticket"
              type="text"
              value={draft.ticketSize}
              onChange={(e) =>
                setDraft({ ...draft, ticketSize: e.target.value })
              }
              className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-slate-100 focus:border-teal-400/50 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="mandate-geo"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Target geographies
            </label>
            <input
              id="mandate-geo"
              type="text"
              value={draft.geographies}
              onChange={(e) =>
                setDraft({ ...draft, geographies: e.target.value })
              }
              className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-slate-100 focus:border-teal-400/50 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Target sectors
            </span>
            <div className="flex flex-wrap gap-2">
              {ALL_SECTORS.map((sec) => {
                const active = draft.sectors.includes(sec);
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => toggleSector(sec)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-teal-400/60 bg-teal-400/15 text-teal-200'
                        : 'border-white/10 bg-white/[0.02] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {sec}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="mandate-notes"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Risk &amp; return notes
            </label>
            <textarea
              id="mandate-notes"
              rows={3}
              value={draft.notes}
              onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-slate-100 focus:border-teal-400/50 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="submit"
            className="rounded-lg bg-teal-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-teal-300 whitespace-nowrap shrink-0"
          >
            Save mandate
          </button>
          <button
            type="button"
            onClick={() => {
              onSaveMandate(draft);
              onPreviewOpportunities();
            }}
            className="rounded-lg border border-white/15 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/5 whitespace-nowrap shrink-0"
          >
            Preview matching opportunities
          </button>
        </div>
      </form>
    </section>
  );
}

export function DeveloperSelfProfileView({
  devProfile,
  epcContractors,
  onSaveDevProfile,
  onPreviewOpportunities,
}: {
  devProfile: DeveloperProfile;
  epcContractors: EpcContractor[];
  onSaveDevProfile: (next: DeveloperProfile) => void;
  onPreviewOpportunities: () => void;
}) {
  const [draft, setDraft] = useState<DeveloperProfile>(devProfile);

  const loadPresetFirm = (firmId: string) => {
    const firm = epcContractors.find((e) => e.id === firmId);
    if (!firm) return;
    setDraft({
      name: firm.name,
      type: firm.profileKind || (firm.bringsCapital ? 'EPC+developer' : 'EPC'),
      home: firm.hqCountry,
      sizeMin: firm.sizeMinUsdM ?? 20,
      sizeMax: firm.sizeMaxUsdM ?? 500,
      sectors: firm.sectors,
      models: firm.models || ['EPC', 'EPC+F'],
      geos: firm.activeRegions,
      local: firm.complianceNotes,
      esg: firm.esgNote || 'ISO 14001 / IFC Performance Standards aligned',
    });
  };

  const toggleItem = (field: 'sectors' | 'models', val: string) => {
    setDraft((prev) => ({
      ...prev,
      [field]: prev[field].includes(val)
        ? prev[field].filter((x) => x !== val)
        : [...prev[field], val],
    }));
  };

  return (
    <section aria-labelledby="devprofile-heading" className="space-y-6">
      <SectionHeader
        title="My Developer / EPC Profile & Capabilities"
        hint="Maintain your firm's turnkey scope, equity appetite, local content, and active countries so borrowers can score you cleanly into consortia"
      />

      <div className="rounded-xl border border-white/10 bg-[#0b1424] p-4">
        <label
          htmlFor="dev-preset-select"
          className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400"
        >
          Optional: Load an existing directory firm as your acting developer profile
        </label>
        <select
          id="dev-preset-select"
          defaultValue=""
          onChange={(e) => {
            if (e.target.value) loadPresetFirm(e.target.value);
          }}
          className="w-full max-w-md rounded-lg border border-white/15 bg-[#08111e] px-3 py-2 text-xs text-slate-100 focus:outline-none"
        >
          <option value="">-- Select directory contractor (e.g. Enza Construction, Scatec, Kalika) --</option>
          {epcContractors.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name} ({e.hqCountry})
            </option>
          ))}
        </select>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSaveDevProfile(draft);
        }}
        className="rounded-xl border border-white/10 bg-[#0b1424] p-6 space-y-5"
      >
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="dev-name"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Firm / Consortium Name
            </label>
            <input
              id="dev-name"
              type="text"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-slate-100 focus:border-teal-400/50 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="dev-type"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Profile Role
            </label>
            <select
              id="dev-type"
              value={draft.type}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  type: e.target.value as DeveloperProfile['type'],
                })
              }
              className="w-full rounded-lg border border-white/10 bg-[#08111e] px-3 py-2.5 text-sm text-slate-100 focus:border-teal-400/50 focus:outline-none"
            >
              <option value="EPC">EPC</option>
              <option value="Equity developer">Equity developer</option>
              <option value="EPC+developer">EPC+developer</option>
              <option value="O&M operator">O&amp;M operator</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="dev-home"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Home / HQ Country
            </label>
            <input
              id="dev-home"
              type="text"
              value={draft.home}
              onChange={(e) => setDraft({ ...draft, home: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-slate-100 focus:border-teal-400/50 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="dev-smin"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
              >
                Min Project (USD m)
              </label>
              <input
                id="dev-smin"
                type="number"
                value={draft.sizeMin}
                onChange={(e) =>
                  setDraft({ ...draft, sizeMin: Number(e.target.value) || 0 })
                }
                className="font-mono-num w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-slate-100 focus:border-teal-400/50 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="dev-smax"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
              >
                Max Project (USD m)
              </label>
              <input
                id="dev-smax"
                type="number"
                value={draft.sizeMax}
                onChange={(e) =>
                  setDraft({ ...draft, sizeMax: Number(e.target.value) || 0 })
                }
                className="font-mono-num w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-slate-100 focus:border-teal-400/50 focus:outline-none"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="dev-geos"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Operating Geographies (comma-separated)
            </label>
            <input
              id="dev-geos"
              type="text"
              value={draft.geos.join(', ')}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  geos: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-slate-100 focus:border-teal-400/50 focus:outline-none"
            />
          </div>

          <div>
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Sectors
            </span>
            <div className="flex flex-wrap gap-2">
              {ALL_SECTORS.map((sec) => {
                const active = draft.sectors.includes(sec);
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => toggleItem('sectors', sec)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-amber-400/60 bg-amber-400/15 text-amber-200'
                        : 'border-white/10 bg-white/[0.02] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {sec}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Contracting / Delivery Models
            </span>
            <div className="flex flex-wrap gap-2">
              {DEV_MODELS.map((m) => {
                const active = draft.models.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggleItem('models', m)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-teal-400/60 bg-teal-400/15 text-teal-200'
                        : 'border-white/10 bg-white/[0.02] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="dev-local"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Local Grading, CIDB / Localization &amp; Compliance Credentials
            </label>
            <textarea
              id="dev-local"
              rows={2}
              value={draft.local}
              onChange={(e) => setDraft({ ...draft, local: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-slate-100 focus:border-teal-400/50 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="dev-esg"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              E&amp;S, Health &amp; Safety Accreditation
            </label>
            <textarea
              id="dev-esg"
              rows={2}
              value={draft.esg}
              onChange={(e) => setDraft({ ...draft, esg: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-slate-100 focus:border-teal-400/50 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className="rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-300 whitespace-nowrap shrink-0"
          >
            Save developer profile
          </button>
          <button
            type="button"
            onClick={() => {
              onSaveDevProfile(draft);
              onPreviewOpportunities();
            }}
            className="rounded-lg border border-white/15 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/5 whitespace-nowrap shrink-0"
          >
            Screen Matching Projects
          </button>
        </div>
      </form>
    </section>
  );
}

export function OpportunitiesView({
  role = 'provider',
  projects,
  prepStates = {},
  mandate,
  devProfile,
  showMarketPreview = false,
  onToggleMarketPreview,
  onOpenBrief,
  onOpenEngageProject,
}: {
  role?: Role;
  projects: Record<string, Project>;
  prepStates?: Record<string, PrepState>;
  mandate: ProviderMandate;
  devProfile?: DeveloperProfile;
  showMarketPreview?: boolean;
  onToggleMarketPreview?: (val: boolean) => void;
  onOpenBrief: (projId: string) => void;
  onOpenEngageProject: (projId: string, projName: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('all');
  const [stage, setStage] = useState('all');
  const [minReadiness, setMinReadiness] = useState(0);

  const actingDeveloper: EpcContractor | null = useMemo(() => {
    if (!devProfile) return null;
    return {
      id: 'acting-dev',
      name: devProfile.name,
      hqCountry: devProfile.home,
      originRegion: 'Africa',
      category: devProfile.type,
      profileKind: devProfile.type,
      capabilities: devProfile.models.includes('BOT')
        ? ['Turnkey EPC', 'PPP / BOOT Developer']
        : ['Turnkey EPC'],
      sectors: devProfile.sectors,
      activeRegions: devProfile.geos,
      ticketCapacityUsdM: `USD ${devProfile.sizeMin}m–${devProfile.sizeMax}m`,
      sizeMinUsdM: devProfile.sizeMin,
      sizeMaxUsdM: devProfile.sizeMax,
      models: devProfile.models,
      bringsCapital: devProfile.models.some((m) => m === 'EPC+F' || m === 'BOT' || m === 'Concession'),
      capitalNote: devProfile.local,
      flagshipTrackRecord: devProfile.local,
      confidence: 'mandate',
      complianceNotes: devProfile.local,
      esgNote: devProfile.esg,
    };
  }, [devProfile]);

  const allValues = useMemo(() => Object.values(projects), [projects]);
  const unpublishedCount = useMemo(
    () => allValues.filter((p) => !p.published).length,
    [allValues]
  );

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allValues
      .map((p) => {
        const prep = prepStates[p.id] || buildPrepState(p);
        const liveReadiness = computeReadiness(p, prep);
        const fit =
          role === 'epc' && actingDeveloper
            ? scoreDeveloperMatch(p, actingDeveloper)
            : scoreMandateFit(p, mandate);
        return { p, liveReadiness, fit };
      })
      .filter(({ p, liveReadiness }) => {
        if (!showMarketPreview && !p.published) return false;
        const hay = `${p.name} ${p.sponsor || ''} ${p.sector} ${p.jurisdiction}`.toLowerCase();
        return (
          (!q || hay.includes(q)) &&
          (country === 'all' || p.jurisdiction.includes(country)) &&
          (stage === 'all' || p.stage === stage) &&
          liveReadiness >= minReadiness
        );
      })
      .sort((a, b) => b.fit.score - a.fit.score);
  }, [
    allValues,
    prepStates,
    showMarketPreview,
    search,
    country,
    stage,
    minReadiness,
    role,
    actingDeveloper,
    mandate,
  ]);

  return (
    <section aria-labelledby="opps-heading" className="space-y-6">
      <SectionHeader
        title="Market opportunities"
        hint={
          role === 'epc' && devProfile
            ? `Scored against ${devProfile.name} (${devProfile.type}) · Showing ${showMarketPreview ? 'all projects incl. unpublished drafts' : 'Publication-Gate cleared mandates'}`
            : `Scored against ${mandate.institution} · Showing ${showMarketPreview ? 'all projects incl. unpublished drafts' : 'Publication-Gate cleared mandates'}`
        }
        action={
          onToggleMarketPreview && (
            <button
              type="button"
              onClick={() => onToggleMarketPreview(!showMarketPreview)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                showMarketPreview
                  ? 'border-amber-400/50 bg-amber-400/15 text-amber-200'
                  : 'border-white/15 bg-white/[0.04] text-slate-200 hover:bg-white/10'
              }`}
            >
              {showMarketPreview ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hide {unpublishedCount} Unpublished Drafts</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Preview Unpublished Drafts ({unpublishedCount})</span>
                </>
              )}
            </button>
          )
        }
      />

      {!showMarketPreview && unpublishedCount > 0 && (
        <div className="rounded-xl border border-teal-400/20 bg-teal-400/[0.04] px-4 py-3 text-xs text-slate-300">
          Publication Gate active: <strong className="text-slate-100">{unpublishedCount}</strong> projects still in Preparation (below 60% readiness or with open critical checks) are filtered out until published by their sponsors. Use the toggle above if you want to preview early-stage drafts.
        </div>
      )}

      <div className="grid gap-3 rounded-xl border border-white/10 bg-[#0b1424] p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="opp-search"
            className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400"
          >
            Search
          </label>
          <input
            id="opp-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Project, sponsor, sector..."
            className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-teal-400/50 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="opp-country"
            className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400"
          >
            Country
          </label>
          <select
            id="opp-country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-[#08111e] px-3 py-2 text-sm text-slate-100 focus:border-teal-400/50 focus:outline-none"
          >
            <option value="all">All countries</option>
            <option>South Africa</option>
            <option>Kenya</option>
            <option>Nigeria</option>
            <option>Nepal</option>
            <option>India</option>
            <option>Zambia</option>
            <option>DRC</option>
            <option>Ghana</option>
            <option>Egypt</option>
            <option>Morocco</option>
            <option>Senegal</option>
            <option>Uganda</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="opp-stage"
            className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400"
          >
            Stage
          </label>
          <select
            id="opp-stage"
            value={stage}
            onChange={(e) => setStage(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-[#08111e] px-3 py-2 text-sm text-slate-100 focus:border-teal-400/50 focus:outline-none"
          >
            <option value="all">All stages</option>
            <option value="concept">Concept</option>
            <option value="feasibility">Feasibility</option>
            <option value="structuring">Structuring</option>
            <option value="transaction">Transaction</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="opp-ready"
            className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400"
          >
            Min. readiness
          </label>
          <select
            id="opp-ready"
            value={minReadiness}
            onChange={(e) => setMinReadiness(Number(e.target.value))}
            className="w-full rounded-lg border border-white/10 bg-[#08111e] px-3 py-2 text-sm text-slate-100 focus:border-teal-400/50 focus:outline-none"
          >
            <option value={0}>Any readiness</option>
            <option value={50}>50+</option>
            <option value={70}>70+</option>
          </select>
        </div>
      </div>

      <div className="font-mono-num text-xs text-slate-400">
        {list.length} market opportunities · click title for Executive Brief
      </div>

      {list.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2">
          {list.map(({ p, liveReadiness, fit }) => (
            <article
              key={p.id}
              className="rounded-xl border border-white/10 bg-[#0b1424] p-6 transition-colors hover:border-teal-400/35"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span>{p.jurisdiction}</span>
                    <span aria-hidden="true">·</span>
                    <span>{p.sector}</span>
                    {p.deliveryModel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{DELIVERY_MODELS[p.deliveryModel]?.short}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className={p.published ? 'text-emerald-300' : 'text-amber-300'}>
                      {p.published ? 'Published' : 'Unpublished draft'}
                    </span>
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-slate-100">
                    <button
                      type="button"
                      onClick={() => onOpenBrief(p.id)}
                      className="text-left transition-colors hover:text-teal-300"
                    >
                      {p.name}
                    </button>
                  </h3>
                  <div className="mt-1 text-xs text-slate-300">
                    <strong className="text-teal-300">Sponsor / Promoter: </strong>
                    {p.sponsor || p.authorityName || 'Public sponsor'}
                  </div>
                </div>
                <ReadinessMeter score={liveReadiness} />
              </div>

              {isPPPModel(p.deliveryModel) && p.unsolicited && (
                <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-[11px] text-amber-200">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    Unsolicited PPP structure: verify statutory competitive challenge / Swiss Challenge requirements in Legal &amp; Compliance before submitting terms.
                  </span>
                </div>
              )}

              <p className="mt-3 text-sm text-slate-300">{p.desc}</p>

              <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                <span className="text-emerald-300">
                  Fit {fit.score}/100{fit.reasons[0] ? ` · ${fit.reasons[0]}` : ''}
                </span>
              </div>

              <dl className="mt-3 grid grid-cols-3 gap-3 border-y border-white/8 py-3">
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Stage
                  </dt>
                  <dd className="mt-0.5 text-xs font-semibold text-slate-100">
                    {STAGE_LABEL[p.stage]}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Capex
                  </dt>
                  <dd className="font-mono-num mt-0.5 text-xs font-semibold text-slate-100">
                    {getCurrencySymbol(p.currency)}
                    {fmtM(p.capex)}m
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Updated
                  </dt>
                  <dd className="font-mono-num mt-0.5 text-xs font-semibold text-slate-300">
                    {p.updated}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onOpenBrief(p.id)}
                  className="rounded-lg border border-teal-400/40 bg-teal-400/12 px-3.5 py-2 text-xs font-semibold text-teal-200 hover:bg-teal-400/20 whitespace-nowrap shrink-0"
                >
                  Executive Brief
                </button>
                <button
                  type="button"
                  onClick={() => onOpenEngageProject(p.id, p.name)}
                  className="rounded-lg bg-teal-400 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300 whitespace-nowrap shrink-0"
                >
                  {role === 'epc' ? 'Submit EOI / Bid Intent' : 'Express interest'}
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-white/10 bg-[#0b1424] p-12 text-center">
          <h3 className="text-base font-semibold text-slate-100">
            No matching published opportunities
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            Broaden country/stage filters or toggle "Preview Unpublished Drafts" to view early-stage mandates in Preparation.
          </p>
        </div>
      )}
    </section>
  );
}

export function PipelineView({
  projects,
  capitalProviders,
  epcContractors = [],
  engagements,
  onNavigate,
}: {
  projects: Record<string, Project>;
  capitalProviders: CapitalProvider[];
  epcContractors?: EpcContractor[];
  engagements: Record<string, Engagement>;
  onNavigate: (tab: TabId) => void;
}) {
  const items = Object.entries(engagements).filter(
    ([, eng]) => eng.status !== 'none'
  );

  return (
    <section aria-labelledby="pipeline-heading" className="space-y-6">
      <SectionHeader
        title="My engagement pipeline"
        hint="Track active borrower counterparties, consortium bids, NDA requests, and terms across Deal Rooms"
      />

      {items.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#0b1424] p-12 text-center">
          <h3 className="text-base font-semibold text-slate-100">
            Pipeline empty
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            Express interest on matching opportunities to populate your pipeline.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map(([key, eng]) => {
            const parts = key.split('-');
            const pid = eng.pid || parts[0];
            const partyId = eng.partyId || parts.slice(1).join('-');
            const p = projects[pid];
            const c = capitalProviders.find((x) => x.id === partyId);
            const d = epcContractors.find((x) => x.id === partyId);
            const counterpartyLabel =
              c?.name || d?.name || eng.epcPartnerName || partyId;

            return (
              <div
                key={key}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0b1424] p-5"
              >
                <div>
                  <h3 className="text-base font-semibold text-slate-100">
                    {p ? p.name : pid}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {p?.sponsor ? `Sponsor: ${p.sponsor} · ` : ''}
                    {counterpartyLabel} <span aria-hidden="true">·</span>{' '}
                    <span className="font-mono-num">{eng.date}</span>
                  </p>
                  {eng.note && (
                    <p className="mt-2 text-sm text-slate-300">{eng.note}</p>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <EngagementText status={eng.status} />
                  <button
                    type="button"
                    onClick={() => onNavigate('dealroom')}
                    className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/5 whitespace-nowrap shrink-0"
                  >
                    Open deal room
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
