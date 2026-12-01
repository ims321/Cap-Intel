import React, { useMemo, useState } from 'react';
import { Upload, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { STAGE_LABEL } from '../data/capitalData';
import {
  DELIVERY_MODELS,
  getJurisdiction,
  getLegalProfile,
  resolveCanonicalJurisdiction,
} from '../data/globalJurisdictions';
import {
  buildPrepState,
  canPublishProject,
  computeChecks,
  computeReadiness,
  CORE_PREP_DOC_TYPES,
  dataCompleteness,
  docCompleteness,
  PREP_COUNTRY_EXTRAS,
  PREP_DATA_SCHEMA,
  PREP_DOC_TYPES,
  PREP_SECTOR_EXTRAS,
  PREP_TASKS_BASE,
  prepCountryTasks,
  readinessBand,
} from '../utils/prepEngine';
import type {
  PrepDataSection,
  PrepDocRecord,
  PrepState,
  PrepTaskStatus,
  Project,
  StageKey,
  TabId,
} from '../types/capital';
import { SectionHeader } from './SharedUI';

type PrepSubTab = 'workflow' | 'data' | 'docs' | 'checks' | 'templates';

interface PreparationViewProps {
  projects: Record<string, Project>;
  activeProjectId: string;
  prepStates: Record<string, PrepState>;
  onSelectProject: (projectId: string) => void;
  onUpdatePrep: (projectId: string, nextPrep: PrepState) => void;
  onPublishProject: (projectId: string) => void;
  onNavigate: (tab: TabId) => void;
  onToast: (msg: string) => void;
}

const PREP_STAGES: StageKey[] = ['concept', 'feasibility', 'structuring', 'transaction'];

export function PreparationView({
  projects,
  activeProjectId,
  prepStates,
  onSelectProject,
  onUpdatePrep,
  onPublishProject,
  onNavigate,
  onToast,
}: PreparationViewProps) {
  const project = projects[activeProjectId] || Object.values(projects)[0];
  const [subTab, setSubTab] = useState<PrepSubTab>('workflow');
  const [dataSection, setDataSection] = useState<PrepDataSection>('Legal');
  const [docName, setDocName] = useState('');
  const [docType, setDocType] = useState(PREP_DOC_TYPES[0]);
  const [docStatus, setDocStatus] = useState<PrepDocRecord['status']>('current');
  const [docVersion, setDocVersion] = useState('1.0');

  const prep = useMemo<PrepState>(() => {
    if (!project) {
      return { tasks: [], data: { Legal: {}, Financial: {}, Technical: {}, ESG: {} }, docs: [] };
    }
    return prepStates[project.id] || buildPrepState(project);
  }, [project, prepStates]);

  const [draftSectionValues, setDraftSectionValues] = useState<Record<string, string | number> | null>(null);

  if (!project) {
    return (
      <div className="rounded-xl border border-white/10 bg-[#0b1424] p-8 text-center text-sm text-slate-400">
        No active project selected for preparation.
      </div>
    );
  }

  const score = computeReadiness(project, prep);
  const band = readinessBand(score);
  const checks = computeChecks(project, prep);
  const gate = canPublishProject(project, prep);
  const isPublished = Boolean(prep.published || project.published);
  const J = getJurisdiction(project.jkey);
  const canonJkey = resolveCanonicalJurisdiction(project.jkey);
  const legalProfile = getLegalProfile(project.jkey);

  const ringCirc = 2 * Math.PI * 36;
  const ringStroke =
    band === 'high' ? '#2dd4bf' : band === 'med' ? '#e8c36a' : '#f87171';

  const activeDataValues =
    draftSectionValues ?? (prep.data[dataSection] || {});

  const handleTaskStatusChange = (taskKey: string, nextStatus: PrepTaskStatus) => {
    const nextPrep: PrepState = {
      ...prep,
      tasks: prep.tasks.map((t) => (t.k === taskKey ? { ...t, status: nextStatus } : t)),
    };
    onUpdatePrep(project.id, nextPrep);
  };

  const handleSaveDataSection = () => {
    const nextPrep: PrepState = {
      ...prep,
      data: {
        ...prep.data,
        [dataSection]: { ...(activeDataValues || {}) },
      },
    };
    onUpdatePrep(project.id, nextPrep);
    setDraftSectionValues(null);
    onToast(`Saved ${dataSection} data sheet for ${project.name}.`);
  };

  const handleResetDataSection = () => {
    setDraftSectionValues({});
    const nextPrep: PrepState = {
      ...prep,
      data: {
        ...prep.data,
        [dataSection]: {},
      },
    };
    onUpdatePrep(project.id, nextPrep);
  };

  const handleAddDoc = () => {
    const clean = docName.trim();
    if (!clean) {
      onToast('Enter a document title before registering.');
      return;
    }
    const newDoc: PrepDocRecord = {
      id: `doc-${Date.now().toString(36)}`,
      name: clean,
      type: docType,
      status: docStatus,
      version: docVersion.trim() || '1.0',
      updated: new Date().toISOString().slice(0, 10),
    };
    onUpdatePrep(project.id, {
      ...prep,
      docs: [...prep.docs, newDoc],
    });
    setDocName('');
    onToast(`Registered "${clean}" in Document Register.`);
  };

  const handleUploadRealFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    let shaHex = '';
    try {
      const buf = await file.arrayBuffer();
      if (window.crypto?.subtle) {
        const digest = await window.crypto.subtle.digest('SHA-256', buf);
        shaHex = Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('')
          .slice(0, 16);
      }
    } catch {
      shaHex = 'local-hash';
    }
    const newDoc: PrepDocRecord = {
      id: `up-${Date.now().toString(36)}`,
      name: file.name,
      type: docType,
      status: 'current',
      version: '1.0',
      updated: new Date().toISOString().slice(0, 10),
      sha256: shaHex ? `sha256:${shaHex}` : undefined,
      fileSizeKb: Math.max(1, Math.round(file.size / 1024)),
    };
    onUpdatePrep(project.id, {
      ...prep,
      docs: [...prep.docs, newDoc],
    });
    e.target.value = '';
    onToast(`Uploaded & SHA-256 stamped "${file.name}".`);
  };

  const handleMarkDocCurrent = (idx: number) => {
    const nextDocs = prep.docs.map((d, i) =>
      i === idx
        ? { ...d, status: 'current' as const, updated: new Date().toISOString().slice(0, 10) }
        : d,
    );
    onUpdatePrep(project.id, { ...prep, docs: nextDocs });
    onToast('Document status marked Current.');
  };

  const handleApplyTemplate = (kind: 'base' | 'country' | 'sector') => {
    const source =
      kind === 'base'
        ? PREP_TASKS_BASE
        : kind === 'country'
          ? prepCountryTasks(canonJkey)
          : PREP_SECTOR_EXTRAS[project.sector] || [];
    let added = 0;
    const nextTasks = [...prep.tasks];
    source.forEach((tpl) => {
      if (!nextTasks.some((t) => t.k === tpl.k)) {
        nextTasks.push({
          ...tpl,
          status: 'not_started',
          due: '2026-12-30',
        });
        added++;
      }
    });
    onUpdatePrep(project.id, { ...prep, tasks: nextTasks });
    onToast(
      added > 0
        ? `Added ${added} missing ${kind} task(s) to workflow.`
        : `All ${kind} tasks are already present.`,
    );
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Project Preparation & Publication Gate"
        hint="Structured workflow, standardised Legal/Financial/Technical/ESG data, document register, and critical bankability checks before market release."
      />

      {/* TOP PREPARATION HEADER + SVG READINESS RING */}
      <div className="grid gap-6 rounded-xl border border-white/10 bg-[#0b1424] p-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="font-semibold uppercase tracking-wider text-teal-300">
              Preparation Desk
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className={isPublished ? 'font-semibold text-emerald-300' : 'font-medium text-amber-300'}>
              {isPublished ? 'Published to Marketplace' : 'Not yet published'}
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-slate-400">
              Sponsor / Promoter: <strong className="text-slate-200">{project.sponsor || project.authorityName || J.owner}</strong>
            </span>
          </div>

          <h3 className="font-display text-xl font-medium text-slate-100">{project.name}</h3>
          <p className="text-xs text-slate-400">
            {J.country} ({J.tierLabel}) · {project.sector} · Stage: {STAGE_LABEL[project.stage]} ·{' '}
            {DELIVERY_MODELS[project.deliveryModel || 'state']?.label || 'Public / EPC'}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <select
              aria-label="Select project for preparation"
              value={project.id}
              onChange={(e) => {
                setDraftSectionValues(null);
                onSelectProject(e.target.value);
              }}
              className="max-w-full rounded-lg border border-white/12 bg-[#07101d] px-3 py-2 text-xs text-slate-100 focus:border-teal-400/50 focus:outline-none sm:max-w-[360px]"
            >
              {Object.values(projects).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({getJurisdiction(p.jkey).country})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => onPublishProject(project.id)}
              disabled={isPublished || !gate.ok}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isPublished
                  ? 'border border-emerald-400/35 bg-emerald-400/15 text-emerald-200 cursor-default'
                  : gate.ok
                    ? 'bg-teal-400 text-slate-950 hover:bg-teal-300'
                    : 'border border-white/10 bg-white/[0.04] text-slate-400 cursor-not-allowed'
              }`}
            >
              {isPublished ? 'Published' : 'Publish to marketplace'}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('matches')}
              className="rounded-lg border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-teal-400/40 whitespace-nowrap shrink-0"
            >
              View matches
            </button>
          </div>

          <div className="text-xs text-slate-400">
            Publication gate requires readiness ≥ <span className="font-mono-num text-slate-200">60</span> and{' '}
            <span className="font-mono-num text-slate-200">0</span> failing critical checks.{' '}
            {gate.ok ? (
              <strong className="text-emerald-300">Gate met — eligible for publication.</strong>
            ) : (
              <strong className="text-amber-300">
                Blocked: {score < 60 ? `readiness ${score}/60` : 'readiness met'},{' '}
                {gate.criticalFails.length} failing critical check(s)
                {gate.criticalFails.length > 0
                  ? ` (${gate.criticalFails.map((c) => c.title).join(', ')})`
                  : ''}
                .
              </strong>
            )}
          </div>
        </div>

        {/* SVG READINESS RING */}
        <div className="flex items-center gap-5 border-t border-white/8 pt-4 lg:col-span-4 lg:justify-end lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <svg width="86" height="86" viewBox="0 0 86 86" aria-label={`Readiness score ${score} out of 100`}>
            <circle cx="43" cy="43" r="36" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
            <circle
              cx="43"
              cy="43"
              r="36"
              fill="none"
              stroke={ringStroke}
              strokeWidth="8"
              strokeLinecap="round"
              transform="rotate(-90 43 43)"
              strokeDasharray={ringCirc.toFixed(1)}
              strokeDashoffset={(ringCirc * (1 - score / 100)).toFixed(1)}
            />
            <text
              x="43"
              y="49"
              textAnchor="middle"
              fontSize="20"
              fontWeight="700"
              fill="#f1f5f9"
              className="font-mono-num"
            >
              {score}
            </text>
          </svg>
          <div>
            <div className="font-mono-num text-2xl font-bold text-slate-100">
              {score}
              <span className="text-sm font-normal text-slate-400">/100</span>
            </div>
            <div className="text-xs font-medium text-slate-300">Composite Readiness</div>
            <div className="mt-1 text-[11px] text-slate-400 tabular-nums">
              Tasks 45% · Data 30% · Docs 15% · Checks 10%
            </div>
          </div>
        </div>
      </div>

      {/* 5 SUB-TABS */}
      <div
        role="tablist"
        aria-label="Preparation sections"
        className="flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-[#081221] p-1.5"
      >
        {(
          [
            { id: 'workflow', label: `Workflow tasks (${prep.tasks.length})` },
            { id: 'data', label: `Data sheet (${dataCompleteness(prep)}%)` },
            { id: 'docs', label: `Documents (${docCompleteness(prep)}%)` },
            {
              id: 'checks',
              label: `Quality checks (${checks.filter((c) => c.status === 'pass').length}/${checks.length})`,
            },
            { id: 'templates', label: 'Templates' },
          ] as Array<{ id: PrepSubTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={subTab === tab.id}
            onClick={() => setSubTab(tab.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subTab === tab.id
                ? 'bg-teal-400 text-slate-950'
                : 'text-slate-300 hover:bg-white/[0.05] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* SUB-TAB 1: WORKFLOW TASKS */}
      {subTab === 'workflow' && (
        <div className="space-y-4">
          {PREP_STAGES.map((stageKey) => {
            const stageTasks = prep.tasks.filter((t) => t.stage === stageKey);
            if (!stageTasks.length) return null;
            const reqTasks = stageTasks.filter((t) => t.req && t.status !== 'na');
            const doneCount = reqTasks.filter((t) => t.status === 'complete').length;
            const pct = reqTasks.length ? Math.round((doneCount / reqTasks.length) * 100) : 0;

            return (
              <div key={stageKey} className="rounded-xl border border-white/10 bg-[#0b1424] p-5">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h4 className="font-display text-base font-medium text-slate-100">
                      {STAGE_LABEL[stageKey]}{' '}
                      <span className="font-sans text-xs font-normal text-slate-400">
                        · {stageTasks.length} tasks · {reqTasks.length} required
                      </span>
                    </h4>
                  </div>
                  <span className="font-mono-num text-xs font-semibold text-teal-300">
                    {pct}% required complete
                  </span>
                </div>

                <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                  <div
                    className={`h-full transition-all ${pct >= 50 ? 'bg-teal-400' : 'bg-amber-400'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-400">
                        <th className="py-2 pr-3">Task</th>
                        <th className="py-2 pr-3">Category</th>
                        <th className="py-2 pr-3">Owner</th>
                        <th className="py-2 pr-3">Due</th>
                        <th className="py-2 pr-3">Priority</th>
                        <th className="py-2 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {stageTasks.map((task) => (
                        <tr key={task.k} className="hover:bg-white/[0.02]">
                          <td className="py-2.5 pr-3 font-medium text-slate-100">{task.name}</td>
                          <td className="py-2.5 pr-3 text-slate-400">{task.cat}</td>
                          <td className="py-2.5 pr-3 text-slate-400">{task.owner}</td>
                          <td className="py-2.5 pr-3 font-mono-num text-slate-400">{task.due || '—'}</td>
                          <td className="py-2.5 pr-3">
                            <span className={task.req ? 'font-semibold text-rose-300' : 'text-slate-400'}>
                              {task.req ? 'Required' : 'Optional'}
                            </span>
                          </td>
                          <td className="py-2.5 text-right">
                            <div className="inline-flex rounded-md border border-white/10 bg-[#07101d] p-0.5">
                              {(
                                [
                                  { val: 'not_started', lbl: 'Pending' },
                                  { val: 'in_progress', lbl: 'In progress' },
                                  { val: 'complete', lbl: 'Complete' },
                                ] as Array<{ val: PrepTaskStatus; lbl: string }>
                              ).map((opt) => (
                                <button
                                  key={opt.val}
                                  type="button"
                                  onClick={() => handleTaskStatusChange(task.k, opt.val)}
                                  className={`rounded px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                                    task.status === opt.val
                                      ? opt.val === 'complete'
                                        ? 'bg-teal-400 text-slate-950'
                                        : opt.val === 'in_progress'
                                          ? 'bg-amber-400/25 text-amber-200'
                                          : 'bg-white/12 text-slate-100'
                                      : 'text-slate-400 hover:text-slate-200'
                                  }`}
                                >
                                  {opt.lbl}
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SUB-TAB 2: STANDARDISED DATA SHEET */}
      {subTab === 'data' && (
        <div className="rounded-xl border border-white/10 bg-[#0b1424] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(PREP_DATA_SCHEMA) as PrepDataSection[]).map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    setDataSection(sec);
                    setDraftSectionValues(null);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    dataSection === sec
                      ? 'bg-teal-400 text-slate-950'
                      : 'border border-white/10 bg-[#07101d] text-slate-300 hover:text-white'
                  }`}
                >
                  {sec} ({dataCompleteness(prep, sec)}%)
                </button>
              ))}
            </div>
            <span className="font-mono-num text-xs font-semibold text-teal-300">
              {dataCompleteness(prep, dataSection)}% of required fields complete
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {(PREP_DATA_SCHEMA[dataSection] || []).map((field) => (
              <div key={field.k}>
                <label
                  htmlFor={`prep-field-${field.k}`}
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  {field.label}
                  {field.req && <span className="ml-1 text-rose-300">*</span>}
                </label>
                <input
                  id={`prep-field-${field.k}`}
                  type={field.type}
                  value={activeDataValues[field.k] ?? ''}
                  onChange={(e) =>
                    setDraftSectionValues({
                      ...activeDataValues,
                      [field.k]: e.target.value,
                    })
                  }
                  placeholder={field.ph}
                  className="w-full rounded-lg border border-white/12 bg-[#07101d] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-teal-400/50 focus:outline-none"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handleSaveDataSection}
              className="rounded-lg bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300 whitespace-nowrap shrink-0"
            >
              Save {dataSection} section
            </button>
            <button
              type="button"
              onClick={handleResetDataSection}
              className="rounded-lg border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white whitespace-nowrap shrink-0"
            >
              Reset section
            </button>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: DOCUMENTS REGISTER & UPLOAD */}
      {subTab === 'docs' && (
        <div className="rounded-xl border border-white/10 bg-[#0b1424] p-6 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <h4 className="font-display text-lg font-medium text-slate-100">
                Document Register (SHA-256 Verified)
              </h4>
              <p className="mt-0.5 text-xs text-slate-400">
                {docCompleteness(prep)}% of the {CORE_PREP_DOC_TYPES.length} core preparation document types are marked Current (15% of composite readiness).
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-teal-400 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300 whitespace-nowrap shrink-0">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Upload file (SHA-256)</span>
              <input
                type="file"
                onChange={handleUploadRealFile}
                className="sr-only"
                aria-label="Upload real document file"
              />
            </label>
          </div>

          {/* Inline Add Record Form */}
          <div className="grid gap-3 rounded-xl border border-white/10 bg-[#07101d] p-4 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <label htmlFor="prep-doc-name" className="mb-1 block text-[11px] text-slate-400">
                Document Title
              </label>
              <input
                id="prep-doc-name"
                type="text"
                value={docName}
                onChange={(e) => setDocName(e.target.value)}
                placeholder="e.g. Final ESIA Screening Report"
                className="w-full rounded-lg border border-white/12 bg-[#0b1424] px-3 py-2 text-xs text-slate-100"
              />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="prep-doc-type" className="mb-1 block text-[11px] text-slate-400">
                Core Category
              </label>
              <select
                id="prep-doc-type"
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full rounded-lg border border-white/12 bg-[#0b1424] px-3 py-2 text-xs text-slate-100"
              >
                {PREP_DOC_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="prep-doc-status" className="mb-1 block text-[11px] text-slate-400">
                Status
              </label>
              <select
                id="prep-doc-status"
                value={docStatus}
                onChange={(e) => setDocStatus(e.target.value as PrepDocRecord['status'])}
                className="w-full rounded-lg border border-white/12 bg-[#0b1424] px-3 py-2 text-xs text-slate-100"
              >
                <option value="current">Current</option>
                <option value="draft">Draft</option>
                <option value="outdated">Outdated</option>
              </select>
            </div>
            <div className="sm:col-span-1">
              <label htmlFor="prep-doc-ver" className="mb-1 block text-[11px] text-slate-400">
                Ver.
              </label>
              <input
                id="prep-doc-ver"
                type="text"
                value={docVersion}
                onChange={(e) => setDocVersion(e.target.value)}
                className="w-full rounded-lg border border-white/12 bg-[#0b1424] px-2.5 py-2 text-xs text-slate-100"
              />
            </div>
            <div className="flex items-end sm:col-span-2">
              <button
                type="button"
                onClick={handleAddDoc}
                className="w-full rounded-lg border border-teal-400/40 bg-teal-400/15 px-3 py-2 text-xs font-semibold text-teal-200 hover:bg-teal-400/25 whitespace-nowrap"
              >
                + Register doc
              </button>
            </div>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {prep.docs.length === 0 ? (
              <p className="py-4 text-xs text-slate-400">No documents registered yet.</p>
            ) : (
              prep.docs.map((doc, idx) => (
                <div
                  key={doc.id || `${doc.name}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-100">{doc.name}</div>
                    <div className="mt-0.5 text-slate-400">
                      {doc.type} · v{doc.version} · updated {doc.updated}
                      {doc.sha256 ? ` · ${doc.sha256}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`font-semibold ${
                        doc.status === 'current'
                          ? 'text-emerald-300'
                          : doc.status === 'draft'
                            ? 'text-amber-300'
                            : 'text-rose-300'
                      }`}
                    >
                      {doc.status === 'current' ? 'Current' : doc.status === 'draft' ? 'Draft' : 'Outdated'}
                    </span>
                    <span className="text-slate-500">
                      {CORE_PREP_DOC_TYPES.includes(doc.type) ? 'Core' : 'Supplementary'}
                    </span>
                    {doc.status !== 'current' && (
                      <button
                        type="button"
                        onClick={() => handleMarkDocCurrent(idx)}
                        className="rounded-md border border-white/15 bg-white/[0.05] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-teal-400/40"
                      >
                        Mark current
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: AUTOMATED QUALITY CHECKS */}
      {subTab === 'checks' && (
        <div className="rounded-xl border border-white/10 bg-[#0b1424] p-6 space-y-3">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="font-display text-lg font-medium text-slate-100">
              Automated Bankability &amp; Statutory Quality Checks
            </h4>
            <span className="text-xs text-slate-400">
              Failing <strong className="text-rose-300">Critical</strong> checks block marketplace publication
            </span>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {checks.map((chk) => (
              <div key={chk.id} className="flex flex-wrap items-start justify-between gap-4 py-3 text-xs">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {chk.status === 'pass' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                    ) : chk.status === 'warn' ? (
                      <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-400 shrink-0" aria-hidden="true" />
                    )}
                    <span className="font-semibold text-slate-100">{chk.title}</span>
                    <span className="text-slate-500">·</span>
                    <span
                      className={`font-mono-num text-[11px] font-semibold uppercase ${
                        chk.sev === 'critical'
                          ? 'text-rose-300'
                          : chk.sev === 'high'
                            ? 'text-amber-300'
                            : 'text-sky-300'
                      }`}
                    >
                      {chk.sev}
                    </span>
                    <span className="text-slate-500">·</span>
                    <span className="text-slate-400">{chk.source}</span>
                  </div>
                  <p className="pl-6 text-slate-300">{chk.detail}</p>
                </div>
                <span
                  className={`font-semibold uppercase text-[11px] ${
                    chk.status === 'pass'
                      ? 'text-emerald-300'
                      : chk.status === 'warn'
                        ? 'text-amber-300'
                        : 'text-rose-300'
                  }`}
                >
                  {chk.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 5: COUNTRY / SECTOR / BASE TEMPLATES */}
      {subTab === 'templates' && (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-[#0b1424] p-5 space-y-3">
            <h4 className="font-display text-base font-medium text-slate-100">
              Country &amp; Tier Process Template ({J.country} — {J.tierLabel})
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {(PREP_COUNTRY_EXTRAS[canonJkey] || prepCountryTasks(canonJkey)).map((t) => (
                <li key={t.k}>
                  • {t.name} <span className="text-slate-500">({t.stage})</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-slate-400">{legalProfile.summary}</p>
            <button
              type="button"
              onClick={() => handleApplyTemplate('country')}
              className="rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-teal-400/45"
            >
              Add missing country tasks
            </button>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0b1424] p-5 space-y-3">
            <h4 className="font-display text-base font-medium text-slate-100">
              Sector Template ({project.sector})
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {(PREP_SECTOR_EXTRAS[project.sector] || []).length > 0 ? (
                (PREP_SECTOR_EXTRAS[project.sector] || []).map((t) => (
                  <li key={t.k}>
                    • {t.name} <span className="text-slate-500">({t.stage})</span>
                  </li>
                ))
              ) : (
                <li className="text-slate-400">No sector-specific tasks defined yet.</li>
              )}
            </ul>
            <button
              type="button"
              onClick={() => handleApplyTemplate('sector')}
              className="rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-teal-400/45"
            >
              Add missing sector tasks
            </button>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0b1424] p-5 space-y-3 md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-display text-base font-medium text-slate-100">
                  Base SOURCE-Aligned Preparation Framework
                </h4>
                <p className="mt-0.5 text-xs text-slate-400">
                  {PREP_TASKS_BASE.length} core cross-stage tasks spanning Concept, Feasibility, Structuring, and Transaction close.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleApplyTemplate('base')}
                className="rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-teal-400/45"
              >
                Re-sync missing base tasks
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
