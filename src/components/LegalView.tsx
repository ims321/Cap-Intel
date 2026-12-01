import React, { useMemo, useState } from 'react';
import {
  COVERAGE,
  coverageCounts,
  getCanonicalJurisdictions,
  getJurisdiction,
  getLegalProfile,
  LEGAL_STATUS_LABELS,
  REGIONS,
} from '../data/globalJurisdictions';
import { getForeignComplianceGuide } from '../data/epcData';
import type { CoverageLevel } from '../types/capital';
import { CountryTierPicker } from './CountryTierPicker';
import { LegalStatusText, SectionHeader } from './SharedUI';

interface LegalViewProps {
  jurisdiction: string;
  onChangeJurisdiction: (j: string) => void;
  defaultSubTab?: 'domestic' | 'foreign' | 'matrix';
}

const COV_TONE: Record<CoverageLevel, string> = {
  mapped: 'border-emerald-400/30 bg-emerald-400/[0.06] text-emerald-200',
  partial: 'border-amber-400/30 bg-amber-400/[0.06] text-amber-200',
  template: 'border-slate-400/25 bg-white/[0.03] text-slate-300',
};

export function LegalView({
  jurisdiction,
  onChangeJurisdiction,
  defaultSubTab = 'domestic',
}: LegalViewProps) {
  const [subTab, setSubTab] = useState<'domestic' | 'foreign' | 'matrix'>(defaultSubTab);
  const [matrixSearch, setMatrixSearch] = useState('');
  const [matrixRegion, setMatrixRegion] = useState('all');
  const [matrixCoverage, setMatrixCoverage] = useState<'all' | CoverageLevel>('all');

  const jSpec = useMemo(() => getJurisdiction(jurisdiction), [jurisdiction]);
  const data = useMemo(() => getLegalProfile(jurisdiction), [jurisdiction]);
  const foreignData = useMemo(
    () => getForeignComplianceGuide(jurisdiction),
    [jurisdiction]
  );
  const counts = useMemo(() => coverageCounts(), []);
  const canonicalAll = useMemo(() => getCanonicalJurisdictions(), []);

  const filteredMatrix = useMemo(() => {
    const q = matrixSearch.trim().toLowerCase();
    return canonicalAll.filter((j) => {
      const regOk = matrixRegion === 'all' || j.region === matrixRegion;
      const covOk = matrixCoverage === 'all' || j.coverage === matrixCoverage;
      const qOk =
        !q ||
        `${j.country} ${j.label} ${j.ppp.law} ${j.fxCite} ${j.owner}`
          .toLowerCase()
          .includes(q);
      return regOk && covOk && qOk;
    });
  }, [canonicalAll, matrixSearch, matrixRegion, matrixCoverage]);

  const riskTone: Record<string, string> = {
    Streamlined: 'text-emerald-300',
    'Moderate Complexity': 'text-amber-300',
    'High Localization': 'text-rose-300',
    'Verify with Counsel': 'text-slate-300',
  };

  const covMeta = COVERAGE[jSpec.coverage];

  return (
    <section aria-labelledby="legal-heading" className="space-y-6">
      <SectionHeader
        title="Legal, Fiscal & Foreign EPC Compliance"
        hint={`Global Country × Tier matrix (${counts.total} jurisdictions: ${counts.mapped} Mapped, ${counts.partial} Partial, ${counts.template} Template only — zero fabricated citations)`}
        action={
          <div className="w-72 max-w-full">
            <CountryTierPicker
              value={jurisdiction}
              onChange={onChangeJurisdiction}
            />
          </div>
        }
      />

      {/* Statutory Coverage & PPP Honest Provenance Banner */}
      <div className={`rounded-xl border p-4 sm:p-5 ${COV_TONE[jSpec.coverage]}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider">
              <span>{covMeta.label}</span>
              <span aria-hidden="true">·</span>
              <span>{jSpec.label}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{jSpec.ccy}</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{covMeta.desc}</p>
            <p className="mt-2 text-xs text-slate-300">
              <strong className="text-slate-100">PPP Framework:</strong> {jSpec.ppp.law} ({jSpec.ppp.unit}) · Unsolicited bids:{' '}
              <span className="font-semibold text-amber-300">{jSpec.ppp.unsolicited}</span> — {jSpec.ppp.note}
            </p>
          </div>
          <div className="text-right text-xs">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              FX Debt Regime
            </div>
            <div className="mt-0.5 font-semibold text-slate-100">
              {jSpec.fx === 'prohibited'
                ? 'Prohibited (Direct Borrower)'
                : jSpec.fx === 'approval'
                  ? 'Prior Approval Required'
                  : jSpec.fx === 'allowed'
                    ? 'Permitted'
                    : 'Unsettled — Verify'}
            </div>
            <div className="font-mono-num mt-0.5 text-[11px] text-slate-400">
              {jSpec.fxCite}
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div
        role="tablist"
        aria-label="Legal and regulatory sections"
        className="flex flex-wrap gap-2 border-b border-white/10 pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'domestic'}
          onClick={() => setSubTab('domestic')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            subTab === 'domestic'
              ? 'bg-teal-400 text-slate-950'
              : 'border border-white/12 bg-[#0b1424] text-slate-300 hover:text-white'
          }`}
        >
          01. Domestic Tier Authority ({jSpec.country})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'foreign'}
          onClick={() => setSubTab('foreign')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            subTab === 'foreign'
              ? 'bg-amber-300 text-slate-950'
              : 'border border-white/12 bg-[#0b1424] text-slate-300 hover:text-white'
          }`}
        >
          02. Foreign EPC &amp; Contractor Compliance
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'matrix'}
          onClick={() => setSubTab('matrix')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            subTab === 'matrix'
              ? 'bg-sky-300 text-slate-950'
              : 'border border-white/12 bg-[#0b1424] text-slate-300 hover:text-white'
          }`}
        >
          03. Global Coverage Matrix ({counts.total})
        </button>
      </div>

      {subTab === 'domestic' && (
        <>
          <div className="rounded-xl border border-amber-300/25 bg-amber-300/[0.06] p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              Statutory Summary · {jSpec.label}
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
              {data.summary}
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0b1424]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="w-[22%] px-4 py-3">Authority Question</th>
                  <th className="w-[18%] px-4 py-3">Status</th>
                  <th className="px-4 py-3">Authority, Citation &amp; Note</th>
                  <th className="w-[12%] px-4 py-3 text-right">Reviewed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6">
                {data.rules.map((r) => (
                  <tr key={r.q} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3.5 font-semibold text-slate-100">
                      {r.q}
                    </td>
                    <td className="px-4 py-3.5">
                      <LegalStatusText status={r.status} />
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {LEGAL_STATUS_LABELS[r.status]}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-mono-num text-xs text-teal-300">
                        {r.authority ? `${r.authority} · ` : ''}
                        {r.cite}
                      </div>
                      <p className="mt-1 text-sm text-slate-200">{r.note}</p>
                    </td>
                    <td className="font-mono-num px-4 py-3.5 text-right text-xs text-slate-400">
                      {r.reviewed}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {subTab === 'foreign' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-white/10 bg-[#0b1424] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  Foreign Service Provider &amp; EPC Compliance Briefing · {foreignData.countryName}
                </div>
                <p className="mt-1 text-sm text-slate-300">
                  Contractor licensing, local equity/content rules, FX repatriation, and Permanent Establishment tax guidance for international EPCs &amp; developers.
                </p>
              </div>
              <div className="text-right">
                <div className="text-[11px] uppercase tracking-wider text-slate-500">
                  Compliance Profile
                </div>
                <div
                  className={`text-sm font-semibold ${
                    riskTone[foreignData.riskLevel] || 'text-slate-200'
                  }`}
                >
                  {foreignData.riskLevel}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-[#0b1424] p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                01. Contractor Licensing &amp; Regulatory Grading
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {foreignData.regulatorRegistration}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0b1424] p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                02. Local Content &amp; Joint Venture Quotas
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {foreignData.localContentRule}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0b1424] p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                03. FX Controls &amp; Profit / Debt Repatriation
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {foreignData.fxRepatriationRule}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0b1424] p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-300">
                04. Corporate Tax, PE Rules &amp; Withholding Tax
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {foreignData.taxAndPeRule}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0b1424] p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                05. PPP &amp; Public Procurement Legislation
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {foreignData.pppProcurementAct}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0b1424] p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                06. Expatriate Permits &amp; Engineering Standards
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {foreignData.workPermitsAndStandards}
              </p>
              <div className="font-mono-num mt-3 text-[11px] text-slate-500">
                Verified: {foreignData.reviewed}
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'matrix' && (
        <div className="space-y-4">
          <div className="grid gap-3 rounded-xl border border-white/10 bg-[#0b1424] p-4 sm:grid-cols-3">
            <input
              type="search"
              aria-label="Filter global jurisdiction coverage matrix"
              value={matrixSearch}
              onChange={(e) => setMatrixSearch(e.target.value)}
              placeholder="Search country, tier, statute (e.g. Nepal, India, MFMA)..."
              className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-teal-400/50 focus:outline-none"
            />
            <select
              aria-label="Filter matrix by region"
              value={matrixRegion}
              onChange={(e) => setMatrixRegion(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#08111e] px-3 py-2 text-xs text-slate-100 focus:outline-none"
            >
              <option value="all">All global regions</option>
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter matrix by mapping coverage"
              value={matrixCoverage}
              onChange={(e) => setMatrixCoverage(e.target.value as 'all' | CoverageLevel)}
              className="w-full rounded-lg border border-white/10 bg-[#08111e] px-3 py-2 text-xs text-slate-100 focus:outline-none"
            >
              <option value="all">All coverage tiers ({counts.total})</option>
              <option value="mapped">Mapped ({counts.mapped})</option>
              <option value="partial">Partial ({counts.partial})</option>
              <option value="template">Template only ({counts.template})</option>
            </select>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0b1424]">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-3">Country &amp; Tier</th>
                  <th className="px-4 py-3">Region</th>
                  <th className="px-4 py-3">Coverage</th>
                  <th className="px-4 py-3">FX Borrowing</th>
                  <th className="px-4 py-3">PPP Law / Unsolicited</th>
                  <th className="px-4 py-3 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {filteredMatrix.slice(0, 80).map((j) => (
                  <tr key={j.key} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-2.5">
                      <div className="font-semibold text-slate-100">{j.label}</div>
                      <div className="text-[11px] text-slate-400">{j.owner}</div>
                    </td>
                    <td className="px-4 py-2.5 text-slate-300">{j.region}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`font-semibold ${
                          j.coverage === 'mapped'
                            ? 'text-emerald-300'
                            : j.coverage === 'partial'
                              ? 'text-amber-300'
                              : 'text-slate-400'
                        }`}
                      >
                        {COVERAGE[j.coverage].label}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-300">
                      <div className="font-mono-num">{j.fx}</div>
                      <div className="text-[10px] text-slate-500">{j.fxCite}</div>
                    </td>
                    <td className="px-4 py-2.5 text-slate-300">
                      <div>{j.ppp.law}</div>
                      <div className="text-[10px] text-amber-300">
                        Unsolicited: {j.ppp.unsolicited}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          onChangeJurisdiction(j.key);
                          setSubTab('domestic');
                        }}
                        className="rounded border border-teal-400/40 bg-teal-400/10 px-2.5 py-1 text-[11px] font-semibold text-teal-200 hover:bg-teal-400/20 whitespace-nowrap"
                      >
                        Select
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredMatrix.length > 80 && (
            <p className="text-xs text-slate-400">
              Showing first 80 of {filteredMatrix.length} matching tier records. Narrow search or region to view specific entries.
            </p>
          )}
        </div>
      )}

      <div className="rounded-xl border border-white/10 bg-[#0b1424] p-5">
        <h3 className="text-sm font-semibold text-amber-300">
          Compliance &amp; Governance Boundary
        </h3>
        <p className="mt-1.5 text-sm text-slate-300">
          Capital Intelligence surfaces statutory borrowing caps, central-bank FX restrictions,
          and foreign contractor localization requirements without fabricating rules on unmapped
          tiers. Tiers marked <strong className="text-slate-100">Template only</strong> or rules
          marked <strong className="text-slate-100">Unsettled</strong> must be verified with local
          counsel before financial close.
        </p>
      </div>
    </section>
  );
}
