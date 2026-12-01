import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { computeCanonicalAuditHash } from '../src/utils/auditHash.ts';

export interface PersistedPlatformState {
  version: number;
  workspaceId?: string;
  updatedAt: string;
  role?: 'borrower' | 'provider' | 'epc';
  jurisdiction?: string;
  activeProjectId?: string;
  workspaceProjectIds?: string[];
  projects?: Record<string, unknown>;
  capitalProviders?: unknown[];
  epcContractors?: unknown[];
  engagements?: Record<string, unknown>;
  mandate?: unknown;
  prepStates?: Record<string, unknown>;
  consortia?: Record<string, unknown>;
  devProfile?: unknown;
  showMarketPreview?: boolean;
}

export interface UploadedArtifactMeta {
  docId: string;
  workspaceId: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  uploadedAt: string;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const WORKSPACES_DIR = path.join(DATA_DIR, 'workspaces');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const LEGACY_STATE_FILE = path.join(DATA_DIR, 'platform-state.json');

export const WORKSPACE_ID_RE = /^[a-zA-Z0-9_-]{3,48}$/;
export const DOC_ID_RE = /^[a-zA-Z0-9_-]{6,64}$/;

export function sanitizeWorkspaceId(raw?: string | null): string {
  const cleaned = String(raw || '').trim();
  if (!cleaned) return 'default';
  if (!WORKSPACE_ID_RE.test(cleaned)) {
    throw new Error('Invalid workspace identifier. Use 3-48 alphanumeric, hyphen, or underscore characters.');
  }
  return cleaned;
}

function resolveConfinedPath(baseDir: string, targetName: string): string {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, targetName);
  if (
    resolvedTarget !== resolvedBase &&
    !resolvedTarget.startsWith(resolvedBase + path.sep)
  ) {
    throw new Error('Path traversal rejected.');
  }
  return resolvedTarget;
}

function workspaceFilePath(workspaceId: string): string {
  const safeId = sanitizeWorkspaceId(workspaceId);
  return resolveConfinedPath(WORKSPACES_DIR, `${safeId}.json`);
}

export function computeDocumentAuditHash(record: {
  referenceCode?: string;
  docKind?: string;
  signatory?: string;
  counterpartyRep?: string;
  governingLaw?: string;
  executedAt?: string;
  contentDigest?: string;
}): string {
  return computeCanonicalAuditHash(record);
}

export async function listWorkspaces(): Promise<
  Array<{ workspaceId: string; updatedAt: string }>
> {
  await fs.mkdir(WORKSPACES_DIR, { recursive: true });
  const entries = await fs.readdir(WORKSPACES_DIR, { withFileTypes: true });
  const out: Array<{ workspaceId: string; updatedAt: string }> = [];

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
    const id = entry.name.slice(0, -5);
    if (!WORKSPACE_ID_RE.test(id)) continue;
    try {
      const raw = await fs.readFile(workspaceFilePath(id), 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedPlatformState>;
      out.push({
        workspaceId: id,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      });
    } catch {
      out.push({ workspaceId: id, updatedAt: '' });
    }
  }

  if (!out.some((w) => w.workspaceId === 'default')) {
    out.unshift({ workspaceId: 'default', updatedAt: new Date().toISOString() });
  }

  return out.sort((a, b) =>
    a.workspaceId === 'default' ? -1 : b.workspaceId === 'default' ? 1 : a.workspaceId.localeCompare(b.workspaceId)
  );
}

export async function loadPlatformState(
  rawWorkspaceId?: string | null
): Promise<PersistedPlatformState | null> {
  const workspaceId = sanitizeWorkspaceId(rawWorkspaceId);
  const filePath = workspaceFilePath(workspaceId);
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw) as PersistedPlatformState;
    if (!parsed || typeof parsed !== 'object') return null;
    return { ...parsed, workspaceId };
  } catch {
    if (workspaceId === 'default') {
      try {
        const legacyRaw = await fs.readFile(LEGACY_STATE_FILE, 'utf8');
        const legacyParsed = JSON.parse(legacyRaw) as PersistedPlatformState;
        if (legacyParsed && typeof legacyParsed === 'object') {
          return { ...legacyParsed, workspaceId: 'default' };
        }
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function savePlatformState(
  incoming: Partial<PersistedPlatformState>,
  rawWorkspaceId?: string | null
): Promise<PersistedPlatformState> {
  const workspaceId = sanitizeWorkspaceId(rawWorkspaceId || incoming.workspaceId);
  await fs.mkdir(WORKSPACES_DIR, { recursive: true });
  const targetFile = workspaceFilePath(workspaceId);
  const existing = (await loadPlatformState(workspaceId)) || {
    version: 1,
    workspaceId,
    updatedAt: new Date().toISOString(),
  };

  // Auto-stamp canonical SHA-256 verification digest onto any executed Deal Room documents
  const mergedEngagements =
    incoming.engagements !== undefined ? incoming.engagements : existing.engagements;

  if (mergedEngagements && typeof mergedEngagements === 'object') {
    for (const engVal of Object.values(mergedEngagements)) {
      if (engVal && typeof engVal === 'object' && 'executedDocs' in engVal) {
        const docs = (engVal as { executedDocs?: Record<string, Record<string, unknown>> })
          .executedDocs;
        if (docs && typeof docs === 'object') {
          for (const docRec of Object.values(docs)) {
            if (docRec && typeof docRec === 'object' && !docRec.auditHash) {
              docRec.auditHash = computeDocumentAuditHash({
                referenceCode: String(docRec.referenceCode || ''),
                docKind: String(docRec.docKind || ''),
                signatory: String(docRec.signatory || ''),
                counterpartyRep: String(docRec.counterpartyRep || ''),
                governingLaw: String(docRec.governingLaw || ''),
                executedAt: String(docRec.executedAt || ''),
              });
            }
          }
        }
      }
    }
  }

  const nextState: PersistedPlatformState = {
    ...existing,
    ...incoming,
    workspaceId,
    engagements: mergedEngagements,
    version: 1,
    updatedAt: new Date().toISOString(),
  };

  const tmpFile = `${targetFile}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(nextState, null, 2), 'utf8');
  await fs.rename(tmpFile, targetFile);
  return nextState;
}

export async function deleteWorkspaceState(rawWorkspaceId?: string | null): Promise<void> {
  const workspaceId = sanitizeWorkspaceId(rawWorkspaceId);
  const targetFile = workspaceFilePath(workspaceId);
  await fs.rm(targetFile, { force: true });
  if (workspaceId === 'default') {
    await fs.rm(LEGACY_STATE_FILE, { force: true });
  }
}

export async function saveUploadedArtifact(params: {
  workspaceId?: string | null;
  fileName: string;
  mimeType: string;
  contentBase64: string;
}): Promise<UploadedArtifactMeta> {
  const workspaceId = sanitizeWorkspaceId(params.workspaceId);
  const safeBaseName = path.basename(params.fileName || 'document.bin').replace(/[^a-zA-Z0-9._ -]/g, '_').slice(0, 120) || 'document.bin';
  const buffer = Buffer.from(params.contentBase64, 'base64');
  if (buffer.length === 0) {
    throw new Error('Uploaded document is empty.');
  }
  if (buffer.length > 2 * 1024 * 1024) {
    throw new Error('Uploaded document exceeds the 2 MB storage limit.');
  }

  const docId = `doc_${crypto.randomBytes(10).toString('hex')}`;
  const wsUploadDir = resolveConfinedPath(UPLOADS_DIR, workspaceId);
  await fs.mkdir(wsUploadDir, { recursive: true });

  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
  const meta: UploadedArtifactMeta = {
    docId,
    workspaceId,
    name: safeBaseName,
    mimeType: String(params.mimeType || 'application/octet-stream').slice(0, 100),
    sizeBytes: buffer.length,
    sha256,
    uploadedAt: new Date().toISOString().slice(0, 10),
  };

  const binPath = resolveConfinedPath(wsUploadDir, `${docId}.bin`);
  const metaPath = resolveConfinedPath(wsUploadDir, `${docId}.meta.json`);
  const tmpBin = `${binPath}.${crypto.randomUUID()}.tmp`;
  const tmpMeta = `${metaPath}.${crypto.randomUUID()}.tmp`;

  await fs.writeFile(tmpBin, buffer);
  await fs.rename(tmpBin, binPath);
  await fs.writeFile(tmpMeta, JSON.stringify(meta, null, 2), 'utf8');
  await fs.rename(tmpMeta, metaPath);

  return meta;
}

export async function readUploadedArtifact(
  rawWorkspaceId: string | null | undefined,
  rawDocId: string
): Promise<{ meta: UploadedArtifactMeta; data: Buffer } | null> {
  const workspaceId = sanitizeWorkspaceId(rawWorkspaceId);
  const docId = String(rawDocId || '').trim();
  if (!DOC_ID_RE.test(docId)) {
    throw new Error('Invalid document identifier.');
  }
  const wsUploadDir = resolveConfinedPath(UPLOADS_DIR, workspaceId);
  const binPath = resolveConfinedPath(wsUploadDir, `${docId}.bin`);
  const metaPath = resolveConfinedPath(wsUploadDir, `${docId}.meta.json`);
  try {
    const [metaRaw, data] = await Promise.all([
      fs.readFile(metaPath, 'utf8'),
      fs.readFile(binPath),
    ]);
    const meta = JSON.parse(metaRaw) as UploadedArtifactMeta;
    return { meta, data };
  } catch {
    return null;
  }
}
