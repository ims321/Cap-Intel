import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import {
  COUNTRIES_LIST,
  COVERAGE,
  getJurisdiction,
  JURISDICTIONS_BY_KEY,
  resolveCanonicalJurisdiction,
} from '../data/globalJurisdictions';
import type { JurisdictionCoverage, JurisdictionOption } from '../types/capital';

const CITY_HINTS: Array<{ hint: string; jkey: string }> = [
  { hint: 'Johannesburg / Joburg Metro', jkey: 'za-metro' },
  { hint: 'Cape Town / eThekwini Metro', jkey: 'za-metro' },
  { hint: 'Nairobi City County', jkey: 'ke-muni' },
  { hint: 'Lagos State', jkey: 'ng-prov' },
  { hint: 'Abuja FCT', jkey: 'ng-nat' },
  { hint: 'Accra MMDA', jkey: 'gh-muni' },
  { hint: 'Dakar Ville', jkey: 'sn-muni' },
  { hint: 'Addis Ababa City', jkey: 'et-metro' },
  { hint: 'Kigali City', jkey: 'rw-metro' },
  { hint: 'Casablanca SDL', jkey: 'ma-spv' },
  { hint: 'Kinshasa Province', jkey: 'cd-prov' },
  { hint: 'Lusaka City Council', jkey: 'zm-muni' },
  { hint: 'Dar es Salaam City', jkey: 'tz-muni' },
  { hint: 'Kathmandu / Lalitpur / Pokhara Palika', jkey: 'np-muni' },
  { hint: 'Nepal Federal / IBN Hydropower PPP', jkey: 'np-nat' },
  { hint: 'Mumbai / Pune / Ahmedabad ULB', jkey: 'in-muni' },
  { hint: 'Maharashtra / Tamil Nadu State', jkey: 'in-prov' },
  { hint: 'New York / California Municipal', jkey: 'us-muni' },
  { hint: 'London / Manchester Local Auth', jkey: 'gb-muni' },
  { hint: 'São Paulo State', jkey: 'br-prov' },
  { hint: 'Jakarta Province', jkey: 'id-prov' },
];

const COV_ORDER: Record<JurisdictionCoverage, number> = {
  mapped: 0,
  partial: 1,
  template: 2,
};

const COV_TEXT_TONE: Record<JurisdictionCoverage, string> = {
  mapped: 'text-emerald-300',
  partial: 'text-amber-300',
  template: 'text-slate-400',
};

interface CountryTierPickerProps {
  value: string;
  onChange: (jkey: string) => void;
  compact?: boolean;
  label?: string;
}

export function CountryTierPicker({
  value,
  onChange,
  compact = false,
  label,
}: CountryTierPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const canonKey = resolveCanonicalJurisdiction(value);
  const activeJuris = getJurisdiction(canonKey);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
    }
  }, [open]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out: Array<{ j: JurisdictionOption; hint?: string }> = [];
    const seen = new Set<string>();

    if (q) {
      CITY_HINTS.filter((h) => h.hint.toLowerCase().includes(q)).forEach((h) => {
        const j = JURISDICTIONS_BY_KEY[h.jkey];
        if (j) out.push({ j, hint: h.hint });
      });
    }

    const words = q.split(/\s+/).filter(Boolean);
    const all = Object.values(JURISDICTIONS_BY_KEY);
    const countryBestRank = new Map<string, number>();
    all.forEach((j) => {
      const cur = countryBestRank.get(j.cc) ?? 9;
      const r = COV_ORDER[j.coverage] ?? 9;
      if (r < cur) countryBestRank.set(j.cc, r);
    });

    const filtered = all.filter((j) => {
      if (!words.length) return true;
      const covLabel = COVERAGE[j.coverage]?.label || '';
      const hay = `${j.label} ${j.tierLabel} ${j.region} ${j.country} ${(j.blocs || []).join(' ')} ${covLabel} ${j.ccy}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });

    filtered.sort((a, b) => {
      const ra = countryBestRank.get(a.cc) ?? 9;
      const rb = countryBestRank.get(b.cc) ?? 9;
      if (ra !== rb) return ra - rb;
      if (a.country !== b.country) return a.country.localeCompare(b.country);
      return COV_ORDER[a.coverage] - COV_ORDER[b.coverage];
    });

    filtered.forEach((j) => {
      if (!seen.has(j.key)) {
        seen.add(j.key);
        out.push({ j });
      }
    });

    return out;
  }, [query]);

  const totalCountries = COUNTRIES_LIST.length;
  const totalTiers = Object.keys(JURISDICTIONS_BY_KEY).length;

  return (
    <div ref={rootRef} className="relative">
      {label && (
        <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {label}
        </span>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select country and government tier jurisdiction"
        className={`flex w-full items-center justify-between gap-2 rounded-lg border border-white/12 bg-[#0d1728] text-left transition-colors hover:border-teal-400/45 ${
          compact ? 'max-w-[225px] px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-xs'
        }`}
      >
        <div className="min-w-0 flex-1 truncate">
          <span className="font-semibold text-slate-100">{activeJuris.country}</span>
          <span className="mx-1.5 text-slate-500">—</span>
          <span className="text-slate-300">{activeJuris.tierLabel}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className={`text-[11px] font-semibold whitespace-nowrap ${COV_TEXT_TONE[activeJuris.coverage]}`}>
            {COVERAGE[activeJuris.coverage]?.label}
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
        </div>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Search global jurisdictions"
          className={`absolute z-50 mt-1.5 w-[340px] max-w-[92vw] overflow-hidden rounded-xl border border-white/15 bg-[#091322] shadow-2xl backdrop-blur-xl ${
            compact ? 'right-0' : 'left-0 right-0 sm:w-full sm:max-w-[440px]'
          }`}
        >
          <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setOpen(false);
                if (e.key === 'Enter' && items[0]) {
                  e.preventDefault();
                  onChange(items[0].j.key);
                  setOpen(false);
                }
              }}
              placeholder={`Search ${totalCountries} countries, cities, or tiers (Nepal, Lagos, US, India ULB)…`}
              className="w-full bg-transparent text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          <div role="listbox" className="max-h-72 overflow-y-auto divide-y divide-white/[0.04]">
            {items.length === 0 ? (
              <div className="px-3 py-4 text-xs text-slate-400">
                No jurisdiction matches. Try a country name (Nepal, Brazil, USA), city (Kathmandu, Nairobi), or tier (Metro, State, SPV).
              </div>
            ) : (
              items.slice(0, 140).map((item, idx) => {
                const isSel = item.j.key === activeJuris.key;
                const prevCountry = idx > 0 ? items[idx - 1].j.country : null;
                const showGroupHeader = !item.hint && item.j.country !== prevCountry;
                return (
                  <React.Fragment key={`${item.j.key}-${item.hint || 'base'}-${idx}`}>
                    {showGroupHeader && (
                      <div className="flex items-center justify-between bg-[#0d192b] px-3 py-1.5 text-[11px] font-semibold text-slate-400">
                        <span>{item.j.country}</span>
                        <span className="font-mono-num">
                          {item.j.region} · {item.j.ccy}
                        </span>
                      </div>
                    )}
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSel}
                      onClick={() => {
                        onChange(item.j.key);
                        setOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors ${
                        isSel
                          ? 'bg-teal-400/15 text-teal-200'
                          : 'text-slate-200 hover:bg-white/[0.05]'
                      }`}
                    >
                      <span className="min-w-0 truncate">
                        {item.hint ? (
                          <>
                            <strong className="text-amber-300">{item.hint}</strong> → {item.j.country} ({item.j.tierLabel})
                          </>
                        ) : (
                          item.j.tierLabel
                        )}
                      </span>
                      <span className={`shrink-0 text-[11px] font-semibold whitespace-nowrap ${COV_TEXT_TONE[item.j.coverage]}`}>
                        {COVERAGE[item.j.coverage]?.label}
                      </span>
                    </button>
                  </React.Fragment>
                );
              })
            )}
          </div>

          <div className="border-t border-white/10 bg-[#07101c] px-3 py-1.5 text-[11px] text-slate-400">
            {totalCountries} countries · {totalTiers} gov tiers · Mapped / Partial / Template only
          </div>
        </div>
      )}
    </div>
  );
}
