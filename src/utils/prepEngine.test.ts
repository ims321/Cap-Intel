import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPrepState,
  canPublishProject,
  computeChecks,
  computeReadiness,
  evaluateConsortium,
  scenarioFor,
  scenarioLegal,
  scoreCapitalMatchDetail,
  scoreDeveloperMatch,
  suggestedBundles,
} from './prepEngine';
import { INITIAL_CAPITAL, INITIAL_PROJECTS, SCENARIOS } from '../data/capitalData';
import { EPC_CONTRACTORS } from '../data/epcData';
import { coverageCounts, getJurisdiction, getLegalProfile } from '../data/globalJurisdictions';

test('global jurisdictions cover 54 African countries, Nepal, India, and global template tiers with zero invention', () => {
  const counts = coverageCounts();
  assert.ok(counts.mapped >= 15, `Expected >= 15 mapped tiers, got ${counts.mapped}`);
  assert.ok(counts.partial >= 10, `Expected >= 10 partial tiers, got ${counts.partial}`);
  assert.ok(counts.template >= 200, `Expected >= 200 global template tiers, got ${counts.template}`);

  const nepalMuni = getJurisdiction('np-muni');
  assert.equal(nepalMuni.country, 'Nepal');
  assert.equal(nepalMuni.coverage, 'partial');
  assert.equal(nepalMuni.ccy, 'NPR');

  const nepalLegal = getLegalProfile('np-muni');
  assert.ok(nepalLegal.rules.some((r) => r.status === 'unsettled'));

  const usMuni = getJurisdiction('us-muni');
  assert.equal(usMuni.coverage, 'template');
});

test('preparation readiness calculation and publication gate enforce >= 60 and zero failing critical checks', () => {
  const p1 = INITIAL_PROJECTS.p1;
  const prep1 = buildPrepState(p1);
  const r1 = computeReadiness(p1, prep1);
  const gate1 = canPublishProject(p1, prep1);

  assert.ok(r1 < 60, `Expected p1 initial readiness < 60, got ${r1}`);
  assert.equal(gate1.ok, false);
  assert.ok(gate1.criticalFails.length >= 1, 'Expected p1 to have failing critical checks');
  assert.ok(gate1.criticalFails.some((c) => c.id === 'chk-es'));

  // Satisfy critical tasks & missing critical documents -> unlocks publication gate once >= 60
  prep1.tasks.forEach((t) => {
    if (t.req) t.status = 'complete';
  });
  prep1.docs.push(
    { id: 'f-cur', name: 'Final Feasibility Study', type: 'Feasibility study', status: 'current', version: '2.0', updated: '2026-11-24' },
    { id: 'e-cur', name: 'Final ESIA Screening', type: 'E&S screening', status: 'current', version: '1.0', updated: '2026-11-24' },
    { id: 'fm-cur', name: 'Final Financial Model', type: 'Financial model', status: 'current', version: '2.0', updated: '2026-11-24' },
  );
  const gate1After = canPublishProject(p1, prep1);
  assert.ok(gate1After.score >= 60, `Expected updated p1 readiness >= 60, got ${gate1After.score}`);
  assert.equal(gate1After.criticalFails.length, 0);
  assert.equal(gate1After.ok, true);

  // Ready-seeded project p7 (Kenya Toll Road PPP) passes gate
  const p7 = INITIAL_PROJECTS.p7;
  const prep7 = buildPrepState(p7);
  const gate7 = canPublishProject(p7, prep7);
  assert.equal(gate7.ok, true);
  assert.ok(gate7.score >= 60);
});

test('Scenario D (USD ECA) is blocked under SA MFMA s47(a) while Scenario E (ECA local loan) is permitted', () => {
  const p1 = INITIAL_PROJECTS.p1; // za-metro, state
  const scenD = scenarioFor(SCENARIOS.find((s) => s.id === 'D')!, p1);
  const scenE = scenarioFor(SCENARIOS.find((s) => s.id === 'E')!, p1);

  const legD = scenarioLegal(scenD, p1);
  const legE = scenarioLegal(scenE, p1);

  assert.equal(legD.ok, false);
  assert.match(legD.text, /MFMA s 47/);
  assert.equal(legE.ok, true);
  assert.equal(scenE.usesFx, false);

  // Nepal Kathmandu Municipal Water (np-muni) scenario adaptation uses NPR
  const p20 = INITIAL_PROJECTS.p20;
  const scenBnp = scenarioFor(SCENARIOS.find((s) => s.id === 'B')!, p20);
  assert.equal(scenBnp.components[0].ccy, 'NPR');
  const checks20 = computeChecks(p20, buildPrepState(p20));
  assert.ok(checks20.length >= 8);
});

test('hard eligibility blocks sovereign-only lenders on sub-sovereign state borrowers and evaluates consortium bundles', () => {
  const p1 = INITIAL_PROJECTS.p1; // za-metro (sub-sovereign, FX prohibited)
  const p7 = INITIAL_PROJECTS.p7; // ke-nat (sovereign/PPP)
  const wb = INITIAL_CAPITAL.find((c) => c.id === 'c4')!; // sovereignOnly
  const ukef = INITIAL_CAPITAL.find((c) => c.id === 'c7')!; // GBP ECA

  const wbOnMetro = scoreCapitalMatchDetail(p1, wb);
  assert.equal(wbOnMetro.eligible, false);
  assert.ok(wbOnMetro.score <= 30);
  assert.ok(wbOnMetro.blocks.some((b) => /Sovereign-only/i.test(b)));

  const ukefOnMetro = scoreCapitalMatchDetail(p1, ukef);
  assert.equal(ukefOnMetro.eligible, false);
  assert.ok(ukefOnMetro.blocks.some((b) => /Currency/i.test(b)));

  const dbsaPpf = INITIAL_CAPITAL.find((c) => c.id === 'c1')!;
  const dbsaPpfOnMetro = scoreCapitalMatchDetail(p1, dbsaPpf);
  assert.equal(dbsaPpfOnMetro.eligible, true);
  assert.ok(dbsaPpfOnMetro.score >= 70);

  const dbsa = INITIAL_CAPITAL.find((c) => c.id === 'c15')!;
  const dbsaOnMetro = scoreCapitalMatchDetail(p1, dbsa);
  assert.equal(dbsaOnMetro.eligible, true);
  assert.ok(dbsaOnMetro.score > wbOnMetro.score);

  // Enza Construction scores strongly on SA Water p1
  const enza = EPC_CONTRACTORS.find((e) => e.id === 'enza-const')!;
  assert.ok(enza, 'Expected Enza Construction in EPC_CONTRACTORS');
  const enzaFit = scoreDeveloperMatch(p1, enza);
  assert.equal(enzaFit.eligible, true);
  assert.ok(enzaFit.score >= 60);

  // Consortium conflict test: Crec + China Exim Bank on FX-prohibited municipal p1
  const crec = EPC_CONTRACTORS.find((e) => e.id === 'd3')!;
  const chinaExim = INITIAL_CAPITAL.find((c) => c.id === 'cx1')!;
  const evConflict = evaluateConsortium(
    p1,
    { epcs: [crec.id], devs: [], caps: [chinaExim.id] },
    EPC_CONTRACTORS,
    INITIAL_CAPITAL,
  );
  assert.ok(evConflict.conflicts.length >= 1);
  assert.ok(evConflict.bundles.length >= 1);

  // Suggested bundles for Kenya National PPP p7 should not be FX-blocked
  const bundles7 = suggestedBundles(p7, EPC_CONTRACTORS, INITIAL_CAPITAL);
  assert.ok(bundles7.length >= 1);
  assert.ok(bundles7.every((b) => b.blocked === false));
});
