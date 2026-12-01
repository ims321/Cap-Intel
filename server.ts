import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import {
  fetchLiveGlobalProjects,
  getCountryPublicDetail,
  getPublicCountriesOverview,
  getSouthAfricaMunicipalities,
  getSouthAfricaMunicipalityDetail,
  SA_DEMARCATION_CODE_RE,
  SUPPORTED_COUNTRY_ISO3,
} from './server/publicData.ts';
import {
  computeDocumentAuditHash,
  deleteWorkspaceState,
  listWorkspaces,
  loadPlatformState,
  readUploadedArtifact,
  sanitizeWorkspaceId,
  savePlatformState,
  saveUploadedArtifact,
} from './server/stateStore.ts';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Sliding-window per-IP rate limiter for AI endpoints (max 25 calls per 60s)
const aiRateWindow = new Map<string, number[]>();
function checkAiRateLimit(ip: string): boolean {
  const now = Date.now();
  const recent = (aiRateWindow.get(ip) || []).filter((ts) => now - ts < 60_000);
  if (recent.length >= 25) {
    aiRateWindow.set(ip, recent);
    return false;
  }
  recent.push(now);
  aiRateWindow.set(ip, recent);
  return true;
}

// 1-hour cache for live spot FX rates from open.er-api.com (no API key required)
interface FxCacheSnapshot {
  fetchedAt: string;
  expiresAt: number;
  rates: Record<string, number>;
  status: 'live' | 'cached-fallback';
}
let fxCache: FxCacheSnapshot | null = null;

async function fetchLiveSpotFxRates(): Promise<FxCacheSnapshot> {
  const now = Date.now();
  if (fxCache && fxCache.expiresAt > now) {
    return fxCache;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch('https://open.er-api.com/v6/latest/USD', {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as {
        result?: string;
        rates?: Record<string, number>;
      };
      if (json.result === 'success' && json.rates && typeof json.rates.ZAR === 'number') {
        fxCache = {
          fetchedAt: new Date().toISOString(),
          expiresAt: now + 60 * 60 * 1000,
          rates: json.rates,
          status: 'live',
        };
        return fxCache;
      }
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // Fall through to cached or baseline fallback
  }
  if (fxCache) {
    return { ...fxCache, status: 'cached-fallback' };
  }
  return {
    fetchedAt: new Date().toISOString(),
    expiresAt: now + 5 * 60 * 1000,
    rates: { ZAR: 17.85, KES: 128.4, EUR: 0.925, NGN: 1585, GHS: 15.1, NPR: 135.4, INR: 84.5 },
    status: 'cached-fallback',
  };
}

function getWorkspaceIdFromReq(req: express.Request): string {
  const raw =
    (typeof req.header('x-workspace-id') === 'string' && req.header('x-workspace-id')) ||
    (typeof req.query.ws === 'string' && req.query.ws) ||
    'default';
  return sanitizeWorkspaceId(raw);
}

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Persistent Multi-Workspace State & Deal Room Document Storage Endpoints
  app.get('/api/workspaces', async (_req, res) => {
    try {
      const workspaces = await listWorkspaces();
      res.json({ workspaces });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to list workspaces.',
      });
    }
  });

  app.get('/api/workspace-state', async (req, res) => {
    try {
      const workspaceId = getWorkspaceIdFromReq(req);
      const state = await loadPlatformState(workspaceId);
      res.json(
        state || { version: 1, workspaceId, updatedAt: new Date().toISOString() }
      );
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Invalid workspace request.',
      });
    }
  });

  app.put('/api/workspace-state', async (req, res) => {
    try {
      const workspaceId = getWorkspaceIdFromReq(req);
      const payload = req.body && typeof req.body === 'object' ? req.body : {};
      const saved = await savePlatformState(payload, workspaceId);
      res.json(saved);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to persist workspace state.';
      res.status(400).json({ error: msg });
    }
  });

  app.delete('/api/workspace-state', async (req, res) => {
    try {
      const workspaceId = getWorkspaceIdFromReq(req);
      await deleteWorkspaceState(workspaceId);
      res.json({ ok: true, workspaceId });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Failed to reset workspace.',
      });
    }
  });

  app.post('/api/workspace-docs', async (req, res) => {
    try {
      const workspaceId = getWorkspaceIdFromReq(req);
      const { fileName = '', mimeType = 'application/octet-stream', contentBase64 = '' } =
        req.body || {};
      if (!String(fileName).trim() || !String(contentBase64).trim()) {
        res.status(400).json({ error: 'fileName and base64 file content are required.' });
        return;
      }
      const meta = await saveUploadedArtifact({
        workspaceId,
        fileName: String(fileName),
        mimeType: String(mimeType),
        contentBase64: String(contentBase64),
      });
      res.json({
        ...meta,
        downloadUrl: `/api/workspace-docs/${encodeURIComponent(meta.docId)}?ws=${encodeURIComponent(workspaceId)}`,
      });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Failed to store uploaded file.',
      });
    }
  });

  app.get('/api/workspace-docs/:docId', async (req, res) => {
    try {
      const workspaceId = getWorkspaceIdFromReq(req);
      const found = await readUploadedArtifact(workspaceId, req.params.docId);
      if (!found) {
        res.status(404).json({ error: 'Uploaded document not found in workspace.' });
        return;
      }
      res.setHeader('Content-Type', found.meta.mimeType || 'application/octet-stream');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${found.meta.name.replace(/"/g, '')}"`
      );
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.send(found.data);
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Invalid document download request.',
      });
    }
  });

  app.post('/api/audit/hash-document', (req, res) => {
    const {
      docKind = '',
      referenceCode = '',
      signatory = '',
      counterpartyRep = '',
      governingLaw = '',
      executedAt = '',
      date = '',
      contentDigest = '',
    } = req.body || {};
    const digest = computeDocumentAuditHash({
      referenceCode: String(referenceCode),
      docKind: String(docKind),
      signatory: String(signatory),
      counterpartyRep: String(counterpartyRep),
      governingLaw: String(governingLaw),
      executedAt: String(executedAt || date),
      contentDigest: String(contentDigest),
    });
    res.json({ sha256: digest, auditHash: digest });
  });

  // Live Spot FX + Indicative Sovereign Yield Curve & TCX FX Swap Benchmark Signals endpoint
  app.get('/api/corridor-signals', async (_req, res) => {
    const fxSnap = await fetchLiveSpotFxRates();
    const r = fxSnap.rates;
    const zar = typeof r.ZAR === 'number' ? r.ZAR : 17.85;
    const kes = typeof r.KES === 'number' ? r.KES : 128.4;
    const eur = typeof r.EUR === 'number' && r.EUR > 0 ? r.EUR : 0.925;
    const ngn = typeof r.NGN === 'number' ? r.NGN : 1585;
    const ghs = typeof r.GHS === 'number' ? r.GHS : 15.1;
    const npr = typeof r.NPR === 'number' ? r.NPR : 135.4;

    const fxTag = fxSnap.status === 'live' ? 'Live spot' : 'Cached ref';

    res.json({
      updatedAt: fxSnap.fetchedAt,
      fxSourceStatus: fxSnap.status,
      fxSourceLabel:
        fxSnap.status === 'live'
          ? 'Open Exchange Rates Spot API (USD base)'
          : 'Cached Reference Spot FX (upstream offline)',
      curveSourceStatus: 'indicative-benchmark',
      curveSourceNote:
        'Sovereign 10Y yields & TCX swap spreads reflect indicative baseline curves (verify executable quotes with lender desk).',
      fxRates: [
        { pair: 'USD/ZAR', rate: zar.toFixed(2), deltaPct: fxTag, source: fxSnap.status },
        { pair: 'USD/KES', rate: kes.toFixed(2), deltaPct: fxTag, source: fxSnap.status },
        { pair: 'EUR/ZAR', rate: (zar / eur).toFixed(2), deltaPct: fxTag, source: fxSnap.status },
        { pair: 'USD/NGN', rate: ngn.toFixed(0), deltaPct: fxTag, source: fxSnap.status },
        { pair: 'USD/GHS', rate: ghs.toFixed(2), deltaPct: fxTag, source: fxSnap.status },
        { pair: 'USD/NPR', rate: npr.toFixed(1), deltaPct: fxTag, source: fxSnap.status },
      ],
      yieldCurves: [
        { country: 'South Africa', iso3: 'ZAF', benchmarkLabel: 'SAGB 10Y (Indicative)', yield10yPct: 10.15, dfiConcessionalPct: 6.45, commercialLocalPct: 11.15 },
        { country: 'Kenya', iso3: 'KEN', benchmarkLabel: 'IFB 10Y (Indicative)', yield10yPct: 13.4, dfiConcessionalPct: 6.7, commercialLocalPct: 14.2 },
        { country: 'Nigeria', iso3: 'NGA', benchmarkLabel: 'FGN 10Y (Indicative)', yield10yPct: 18.6, dfiConcessionalPct: 7.1, commercialLocalPct: 19.4 },
        { country: 'Nepal', iso3: 'NPL', benchmarkLabel: 'NRB Dev Bond (Indicative)', yield10yPct: 8.95, dfiConcessionalPct: 2.1, commercialLocalPct: 10.6 },
        { country: 'India', iso3: 'IND', benchmarkLabel: 'IGB 10Y (Indicative)', yield10yPct: 6.85, dfiConcessionalPct: 5.15, commercialLocalPct: 8.65 },
        { country: 'United States', iso3: 'USA', benchmarkLabel: 'UST 10Y (Indicative)', yield10yPct: 4.18, dfiConcessionalPct: 5.4, commercialLocalPct: 6.85 },
      ],
      fxSwapSpreads: [
        { currency: 'ZAR', tcxSwapBps: 155, tenor: '10Y XCCY' },
        { currency: 'KES', tcxSwapBps: 390, tenor: '7Y XCCY' },
        { currency: 'NGN', tcxSwapBps: 740, tenor: '5Y NDF/Swap' },
        { currency: 'NPR', tcxSwapBps: 310, tenor: 'INR-pegged FX Desk' },
        { currency: 'ZMW', tcxSwapBps: 520, tenor: '7Y XCCY' },
        { currency: 'EGP', tcxSwapBps: 610, tenor: '5Y Swap' },
      ],
      liveWindows: [
        {
          id: 'sig-1',
          country: 'South Africa',
          countryKey: 'ZAF',
          headline: 'NT Budget Facility for Infrastructure (BFI) Window',
          signalType: 'Public Call',
          impact: 'On-budget co-funding for R50m–R500m municipal water & transit packages',
          urgency: 'High',
        },
        {
          id: 'sig-2',
          country: 'Nepal',
          countryKey: 'Nepal',
          headline: 'HIDCL / NIFRA Cross-Border Hydropower & Transmission Syndication',
          signalType: 'DFI + NPR Blend',
          impact: 'FITTA 2075 & IBN PPP framework enabling NPR/USD blended packages for clean power & water',
          urgency: 'Active',
        },
        {
          id: 'sig-3',
          country: 'Kenya',
          countryKey: 'Kenya',
          headline: 'County Climate Resilience & Geothermal Blending Desk',
          signalType: 'DFI Liquidity',
          impact: 'AFD & KfW expanding EUR concessional windows for county water & NRW',
          urgency: 'Active',
        },
        {
          id: 'sig-4',
          country: 'India',
          countryKey: 'India',
          headline: 'NaBFID & DEA Viability Gap Funding (VGF) Window',
          signalType: 'Public / Bond',
          impact: 'Long-tenor INR project finance + SEBI-listed ULB municipal bond refinancing',
          urgency: 'Moderate',
        },
      ],
    });
  });

  // Live Global & African Multi-Source Infrastructure Pipeline Feed (World Bank + IATI/AfDB)
  app.get('/api/live-projects', async (req, res) => {
    try {
      const country = typeof req.query.country === 'string' ? req.query.country : undefined;
      const payload = await fetchLiveGlobalProjects(country);
      res.json(payload);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to query live global project registries.';
      res.status(502).json({ error: msg });
    }
  });

  // Live Public Sub-National & Municipal Fiscal Data Endpoints
  app.get('/api/public-data/countries', async (_req, res) => {
    try {
      const payload = await getPublicCountriesOverview();
      res.json(payload);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to load public country coverage metrics.';
      res.status(502).json({ error: msg });
    }
  });

  app.get('/api/public-data/south-africa/municipalities', async (_req, res) => {
    try {
      const payload = await getSouthAfricaMunicipalities();
      res.json(payload);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to load South Africa municipal Treasury API data.';
      res.status(502).json({ error: msg });
    }
  });

  app.get('/api/public-data/south-africa/municipality/:code', async (req, res) => {
    const code = String(req.params.code || '').trim().toUpperCase();
    if (!SA_DEMARCATION_CODE_RE.test(code)) {
      res.status(400).json({ error: 'Invalid South African municipal demarcation code.' });
      return;
    }
    try {
      const payload = await getSouthAfricaMunicipalityDetail(code);
      res.json(payload);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to load municipality detailed financial breakdown.';
      res.status(502).json({ error: msg });
    }
  });

  app.get('/api/public-data/country/:iso3', async (req, res) => {
    const iso3 = String(req.params.iso3 || '').trim().toUpperCase();
    if (!SUPPORTED_COUNTRY_ISO3.has(iso3)) {
      res.status(400).json({ error: 'Unsupported country ISO3 code.' });
      return;
    }
    try {
      const payload = await getCountryPublicDetail(iso3);
      res.json(payload);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to load country public subnational & project dataset.';
      res.status(502).json({ error: msg });
    }
  });

  // AI Optimal Capital Routing & Hidden Gems Advisor (Server-side Gemini API)
  app.post('/api/map-advisor', async (req, res) => {
    if (!checkAiRateLimit(req.ip || 'unknown')) {
      res.status(429).json({ error: 'Rate limit reached. Please wait a minute before retrying.' });
      return;
    }
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Please add your API key in Settings > Secrets to run AI corridor optimization.',
      });
      return;
    }

    const {
      targetCountry = 'South Africa',
      sector = 'Water & sanitation',
      stage = 'feasibility',
      priority = 'Lowest Cost / Blended',
      historicalFlows = [],
      candidateProviders = [],
    } = req.body || {};

    if (String(targetCountry).length > 80 || String(sector).length > 80) {
      res.status(400).json({ error: 'Invalid target country or sector parameter.' });
      return;
    }

    try {
      const prompt = [
        `You are an institutional infrastructure capital strategist advising on global emerging and municipal infrastructure financing (across Africa's 54 countries, Nepal, India, Asia-Pacific, Europe, Middle East, and the Americas).`,
        `User Preferences:`,
        `- Target Country: ${targetCountry}`,
        `- Sector: ${sector}`,
        `- Project Lifecycle Stage: ${stage}`,
        `- Optimization Priority: ${priority}`,
        `Historical Flow Context (illustrative corridors): ${JSON.stringify(historicalFlows).slice(0, 2200)}`,
        `Available Providers Sample: ${JSON.stringify(candidateProviders).slice(0, 3000)}`,
        `Task: Recommend 3 optimal capital routing corridors (each linking a source market key from [USA, CAN, GBR, DEU, FRA, CHN, JPN, KOR, India, Nepal, SGP, AUS, NLD, SWE, NOR, CHE, ESP, ITA, ARE, SAU, QAT, ZAF, Brazil] to the target country key) and 3 under-utilized "hidden gem" facilities (preparation funds, local-currency guarantee desks, ECA Scenario E structures, or climate/endowment catalytic windows) suited to this stage and priority.`,
        `Be concise, grounded in municipal/provincial/sovereign borrowing reality (e.g. FX mismatch risk, MFMA/PFMA/FITTA/SEBI constraints), and never invent fake dollar commitments.`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'Return strict structured JSON matching the schema. Keep rationales crisp and institutional.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              strategySummary: {
                type: Type.STRING,
                description: '2-sentence executive synthesis of the recommended capital routing strategy.',
              },
              optimalRoutes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    fromKey: {
                      type: Type.STRING,
                      description: 'Source market key such as USA, DEU, FRA, GBR, NLD, SWE, ZAF, JPN, CHN, ARE',
                    },
                    toKey: {
                      type: Type.STRING,
                      description: 'Target country key such as ZAF, Kenya, Nigeria, DRC, Zambia, Ghana, Senegal',
                    },
                    instrumentType: {
                      type: Type.STRING,
                      description: 'One of dfi, commercial, eca, grant',
                    },
                    corridorTitle: { type: Type.STRING },
                    rationale: { type: Type.STRING },
                    estimatedTimeline: { type: Type.STRING },
                  },
                },
              },
              hiddenGems: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    providerName: { type: Type.STRING },
                    category: { type: Type.STRING },
                    whyOverlooked: { type: Type.STRING },
                    actionableNextStep: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to generate AI corridor advice.';
      res.status(502).json({ error: message });
    }
  });

  // Live Official Portal Discovery (AU Agenda 2063, PIDA, DFI, National Agencies & Overlooked Funds)
  app.post('/api/official-search', async (req, res) => {
    if (!checkAiRateLimit(req.ip || 'unknown')) {
      res.status(429).json({ error: 'Rate limit reached. Please wait a minute before retrying.' });
      return;
    }
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Configure it in Settings > Secrets to search live AU, DFI, and national infrastructure portals.',
      });
      return;
    }

    const {
      query = '',
      scope = 'projects',
      country = 'Africa',
      sector = 'All infrastructure sectors',
    } = req.body || {};

    if (!String(query).trim() || String(query).length > 500) {
      res.status(400).json({ error: 'Please enter a valid search query (1–500 characters).' });
      return;
    }

    try {
      const prompt =
        scope === 'capital'
          ? [
              `Search official institutional portals for overlooked, non-traditional, concessional, local-currency, municipal preparation, Arab/Islamic DFI, or climate/blended infrastructure funding windows.`,
              `Focus query: "${query}"`,
              `Target geography: ${country} | Sector: ${sector}.`,
              `List specific named facilities, ticket sizes, eligibility rules, and open application/contact channels with official URLs found via search.`,
            ].join('\n')
          : [
              `Search official AUDA-NEPAD PIDA, multilateral DFI (AfDB, World Bank, ADB, AIIB, DBSA, EIB, IFC), and national government PPP / infrastructure portal listings (including South Africa, Kenya, Nigeria, Nepal IBN, and India DEA/NIP).`,
              `Focus query: "${query}"`,
              `Target geography: ${country} | Sector: ${sector}.`,
              `Summarize real official listed projects or tender windows, sponsor/promoter, implementing agency, indicative capex/stage, and cite official institutional portals.`,
            ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'Be concise, factual, and institutional. Cite verified official portals returned by Google Search. Do not invent non-existent programmes or ticket commitments.',
          tools: [{ googleSearch: {} }],
        },
      });

      const rawChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = rawChunks
        .map((c) => c.web)
        .filter((w): w is { uri: string; title?: string } => Boolean(w?.uri))
        .slice(0, 8)
        .map((w) => ({
          title: w.title || w.uri,
          uri: w.uri,
        }));

      res.json({
        answer: (response.text ?? '').trim(),
        sources,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to query official portals.';
      res.status(502).json({ error: message });
    }
  });

  // Multi-turn Gemini Capital Guide Chatbot (Role-based system instructions + Search Grounding)
  app.post('/api/capital-chat', async (req, res) => {
    if (!checkAiRateLimit(req.ip || 'unknown')) {
      res.status(429).json({ error: 'Rate limit reached. Please wait a minute before retrying.' });
      return;
    }
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Please add your API key in Settings > Secrets to use the Capital Guide.',
      });
      return;
    }

    const {
      message = '',
      history = [],
      persona = 'borrower',
      mode = 'standard',
      useSearch = true,
      context = {},
    } = req.body || {};

    const cleanMessage = String(message).trim();
    if (!cleanMessage || cleanMessage.length > 2000) {
      res.status(400).json({ error: 'Please enter a message (1–2000 characters).' });
      return;
    }

    const model =
      mode === 'fast' ? 'gemini-3.1-flash-lite' : 'gemini-4-hydrogen';

    const personaInstructions: Record<string, string> = {
      borrower:
        'You are the Capital Intelligence Borrower PMO Advisor. Help municipalities, provinces/states, utilities, and sovereign agencies globally (across all 54 African countries, Nepal, India, Asia-Pacific, Europe, Middle East, and the Americas) prepare bankable projects to readiness >= 60, clear critical quality checks, assemble EPC/ECA consortiums, evaluate blended Scenarios A-E, verify statutory borrowing rules, and match with stage-appropriate capital.',
      provider:
        'You are the Capital Intelligence Provider Mandate Analyst. Help DFIs, ECAs, pension funds, sovereign wealth funds, and commercial lenders screen published and in-preparation global infrastructure deals, evaluate readiness scores, assess legal borrowing capacity, and structure NDA-gated data room and term-sheet engagements.',
      epc:
        'You are the Capital Intelligence Developer, EPC & Consortium Compliance Strategist. Help global EPC contractors, turnkey operators, and PPP/BOOT developers identify consortium opportunities, structure Vendor / ECA financing (including Scenario E local-currency on-lending), and navigate foreign contractor registration, local-content thresholds, FX repatriation, and PPP unsolicited proposal compliance.',
      legal:
        'You are the Capital Intelligence Legal, Fiscal & Foreign EPC Compliance Specialist. Explain Mapped, Partial, and Template-only statutory borrowing frameworks across national, provincial/state, and municipal tiers plus foreign EPC compliance (CIDB, NCA, COREN, SEBI/DEA, FITTA 2019, LGOA 2074). Always distinguish verified statutory rules from unsettled or template-only checklists, and note this is decision support, not a legal opinion.',
    };

    const selectedPersona =
      personaInstructions[String(persona)] || personaInstructions.borrower;

    const systemInstruction = [
      selectedPersona,
      'You are embedded inside the Capital Intelligence Platform and must be able to accurately answer questions about ANYTHING on the app: projects (including Sponsor / Promoter), preparation readiness & publication gates, consortium builder, capital providers, EPCs/developers, foreign compliance rules, financing scenarios A-E, legal rules, impact modeling, deal room templates, the flows redirection simulator, or platform navigation.',
      `Current UI State: active tab="${context.activeTab || 'overview'}", role="${context.role || 'borrower'}", jurisdiction="${context.jurisdiction || 'za-muni'}", focused map country="${context.focusedCountry || 'none'}".`,
      context.platformGuideSummary
        ? `PLATFORM ARCHITECTURE & NAVIGATION:\n${context.platformGuideSummary}`
        : '',
      context.activeProjectDetail
        ? `ACTIVE PROJECT DETAIL:\n${context.activeProjectDetail}`
        : context.projectName
          ? `Active project: "${context.projectName}" | Stage: ${context.projectStage || 'unknown'} | Readiness: ${context.projectReadiness ?? 'n/a'}/100 | Open gaps: ${context.openGaps ?? 'n/a'} | Capex: ${context.projectCapex || 'n/a'}.`
          : '',
      Array.isArray(context.projectsCatalogSummary) && context.projectsCatalogSummary.length
        ? `ALL PROJECTS IN DATABASE (${context.projectsCatalogSummary.length} total):\n${context.projectsCatalogSummary.join('\n')}`
        : '',
      context.categorySummary ? `CAPITAL PROVIDERS CATALOG:\n${context.categorySummary}` : '',
      Array.isArray(context.relevantProviders) && context.relevantProviders.length
        ? `RELEVANT MATCHED INSTITUTIONAL CAPITAL PROVIDERS:\n${JSON.stringify(context.relevantProviders)}`
        : '',
      Array.isArray(context.relevantEpcsSummary) && context.relevantEpcsSummary.length
        ? `GLOBAL DEVELOPERS, EPCs & TURNKEY OPERATORS:\n${context.relevantEpcsSummary.join('\n')}`
        : '',
      Array.isArray(context.legalRegimesSummary) && context.legalRegimesSummary.length
        ? `STATUTORY LEGAL REGIMES:\n${context.legalRegimesSummary.join('\n')}`
        : '',
      Array.isArray(context.foreignComplianceSummary) && context.foreignComplianceSummary.length
        ? `FOREIGN EPC & DEVELOPER COMPLIANCE GUIDANCE:\n${context.foreignComplianceSummary.join('\n')}`
        : '',
      Array.isArray(context.scenariosSummary) && context.scenariosSummary.length
        ? `FINANCING SCENARIOS A-E:\n${context.scenariosSummary.join('\n')}`
        : '',
      Array.isArray(context.activeEngagementsSummary) && context.activeEngagementsSummary.length
        ? `ACTIVE DEAL ROOM ENGAGEMENTS:\n${context.activeEngagementsSummary.join('\n')}`
        : '',
      context.publicDataSummary
        ? `LIVE PUBLIC FISCAL & MUNICIPAL OBSERVATORY:\n${JSON.stringify(context.publicDataSummary)}`
        : '',
      'Guidelines: Be concrete, institutional, and accurate to the app data above. Cite specific project IDs/names, sponsors/promoters, provider names, EPC firms, ticket sizes, statutory sections, and scenario metrics when answering. Never invent non-existent figures or claim committed capital. If Google Search is enabled and live external portal facts are retrieved, weave them cleanly alongside in-app facts.',
    ]
      .filter(Boolean)
      .join('\n\n');

    const formattedHistory = Array.isArray(history)
      ? history
          .filter(
            (h): h is { role: 'user' | 'model'; text: string } =>
              Boolean(h) &&
              (h.role === 'user' || h.role === 'model') &&
              typeof h.text === 'string' &&
              h.text.trim().length > 0
          )
          .slice(-16)
          .map((h) => ({
            role: h.role,
            parts: [{ text: h.text }],
          }))
      : [];

    try {
      const enableSearchTool = Boolean(useSearch) && model === 'gemini-4-hydrogen';
      const chat = ai.chats.create({
        model,
        history: formattedHistory,
        config: {
          systemInstruction,
          ...(enableSearchTool ? { tools: [{ googleSearch: {} }] } : {}),
        },
      });

      const response = await chat.sendMessage({ message: cleanMessage });
      const rawChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = rawChunks
        .map((c) => c.web)
        .filter((w): w is { uri: string; title?: string } => Boolean(w?.uri))
        .slice(0, 6)
        .map((w) => ({
          title: w.title || w.uri,
          uri: w.uri,
        }));

      res.json({
        reply: (response.text ?? '').trim(),
        sources,
        modelUsed: model,
      });
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : 'Failed to generate chat response.';
      res.status(502).json({ error: errMsg });
    }
  });

  const httpServer = http.createServer(app);

  if (!isProd) {
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    if (hmrDisabled) {
      // Serve a zero-WebSocket /@vite/client shim when HMR is disabled so Vite
      // does not attempt a background WebSocket connection (e.g. :24678) behind
      // reverse proxies while still supporting CSS injection and module helpers.
      const noHmrViteClient = `
const sheetsMap = new Map();
const linkSheetsMap = new Map();
if (typeof document !== "undefined") {
  document.querySelectorAll("style[data-vite-dev-id]").forEach((el) => {
    sheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
}
let lastInsertedStyle;
export function updateStyle(id, content) {
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.setAttribute("data-vite-dev-id", id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement("afterend", style);
    }
    lastInsertedStyle = style;
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll(\`link[rel="stylesheet"][data-vite-dev-id="\${CSS.escape(id)}"]\`).forEach((el) => el.remove());
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    decline() {},
    invalidate() {},
    dispose() {},
    prune() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== "." && url[0] !== "/") return url;
  const pathname = url.replace(/[?#].*$/, "");
  const { search, hash } = new URL(url, "http://vite.dev");
  return \`\${pathname}?\${queryToInject}\${search ? "&" + search.slice(1) : ""}\${hash || ""}\`;
}
const BaseEl = typeof HTMLElement !== "undefined" ? HTMLElement : class {};
export class ErrorOverlay extends BaseEl {}
`.trimStart();

      app.get('/@vite/client', (_req, res) => {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.send(noHmrViteClient);
      });
    }

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: hmrDisabled
        ? { middlewareMode: true, hmr: false }
        : { middlewareMode: true, hmr: { server: httpServer }, ws: { server: httpServer } },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Capital Intelligence server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
