import React from 'react';
import { SectionHeader } from './SharedUI';

export function GuideView() {
  const sections = [
    {
      num: '01',
      title: 'Global Coverage & 3 Institutional Roles',
      body: 'Covers 87 countries and 480+ national, provincial/state, municipal, SOE, and SPV tiers with strict evidence separation (Mapped, Partial, Template only — zero invented rules or budgets). Switch roles cleanly between Borrower, Capital provider, and Developer / EPC in the top bar.',
    },
    {
      num: '02',
      title: 'Borrower Intake, Preparation Gate & Line-Function Desk',
      items: [
        'Preparation & Publication Gate — Borrowers track tasks, Financial/Technical/Legal/ESG data completeness, and live rules before unlocking publication (Readiness >= 60% & 0 critical statutory fails).',
        'Borrower 4-Step Intake & Line-Function Desk — Executives initiate mandates while engineers, finance, legal, and E&S officers populate verified technical/fiscal baselines with SHA-256 checksums.',
        'SA Metro Case Study (Optional) — Dedicated Johannesburg MOE ring-fencing & utility loss simulator alongside global national/subnational workflows.',
      ],
    },
    {
      num: '03',
      title: 'Developers / EPCs, Self-Profile & Consortium Builder',
      items: [
        'Global EPC Directory & Compliance — Includes South African firms (Enza Construction, Concor, Haw & Inglis, WBHO, Murray & Roberts, Aveng), Nepal hydropower EPCs, and global ECA-backed contractors with country-level compliance guides.',
        'Consortium Builder & Self-Onboarding — Pair project owners, EPCs, and capital tranches inside Workspace or self-onboard with full KYC schema parity.',
      ],
    },
    {
      num: '04',
      title: 'Scenarios A–E, PV Stress & Bi-Directional Flows Map',
      items: [
        'Fixed Map Flow Panel — Clicking any country or POI on the Flows Map updates the dedicated right-side Flow Intelligence Box without obscuring corridors.',
        'Scenarios A–E & Guided Wizard — Size grants, DFI loans, commercial debt, and Scenario E (ECA-covered local-currency loans via domestic banks) with Present Value, upfront fees, and statutory FX gates.',
      ],
    },
    {
      num: '05',
      title: 'Multi-Party Deal Rooms, Common Data Room & Audit Trail',
      items: [
        'Unified Common Data Room — Files uploaded during Borrower Intake or Line-Function Verification populate the Deal Room with SHA-256 integrity digests.',
        'Contract Builders & Unsolicited PPP Checks — Execute Mutual NDAs, Term Sheets, Close Memos, and surface statutory unsolicited-PPP competition warnings automatically.',
      ],
    },
    {
      num: '06',
      title: 'Evidence labels & Capital Guide assistant',
      body: 'Every data point displays explicit provenance (Verified current, Published programme, Open funding call, Historical precedent, Mandate match, or Inferred) and explicit Sponsor / Promoter attribution. Use the Capital Guide button (bottom-right) for contextual guidance.',
    },
  ];

  return (
    <section aria-labelledby="guide-heading" className="space-y-6">
      <SectionHeader
        title="User guide"
        hint="How Borrowers, Capital Providers, and Developers / EPCs structure, prepare, and close global infrastructure deals"
      />

      <div className="grid gap-5 md:grid-cols-2">
        {sections.map((s) => (
          <article
            key={s.num}
            className="rounded-xl border border-white/10 bg-[#0b1424] p-6"
          >
            <div className="font-mono-num text-xs font-semibold text-teal-300">
              {s.num}
            </div>
            <h3 className="mt-1.5 text-lg font-semibold text-slate-100">
              {s.title}
            </h3>
            {s.body && (
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {s.body}
              </p>
            )}
            {s.items && (
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-300">
                {s.items.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
