export interface SetEntry {
  uid: string;
  at: number; // ms since epoch
  kind: 'set';
  id: string;
  made: number;
  of: number;
}

export interface LadderEntry {
  uid: string;
  at: number;
  kind: 'ladder';
  id: string;
  score: number;
  shots: number;
}

export type Entry = SetEntry | LadderEntry;

export type LogParse =
  | { status: 'ok'; entries: Entry[]; dropped: number }
  | { status: 'unreadable' }
  | { status: 'newer' };

const VERSION = 1;

export function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

const isId = (v: unknown): v is string => typeof v === 'string' && v !== '';
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;

function readEntry(v: unknown): Entry | null {
  if (!isRecord(v)) return null;
  const { uid, at, kind, id, made, of, score, shots } = v;
  if (!isId(uid) || !isId(id) || typeof at !== 'number' || !Number.isFinite(at)) return null;
  if (kind === 'set' && isCount(made) && isCount(of) && of > 0 && made <= of) {
    return { uid, at, kind, id, made, of };
  }
  if (kind === 'ladder' && typeof score === 'number' && Number.isFinite(score) && score >= 0 && isCount(shots) && shots > 0) {
    return { uid, at, kind, id, score, shots };
  }
  return null;
}

/** The JSON and its version, shared by both stored records. */
export function parseVersioned(
  raw: string,
): { status: 'ok'; data: Record<string, unknown> } | { status: 'unreadable' | 'newer' } {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { status: 'unreadable' };
  }
  if (!isRecord(data)) return { status: 'unreadable' };
  if (typeof data.v === 'number' && data.v > VERSION) return { status: 'newer' };
  return data.v === VERSION ? { status: 'ok', data } : { status: 'unreadable' };
}

export function parseLog(raw: string | null): LogParse {
  if (raw === null) return { status: 'ok', entries: [], dropped: 0 };
  const parsed = parseVersioned(raw);
  if (parsed.status !== 'ok') return { status: parsed.status };
  const stored = parsed.data.entries;
  if (!Array.isArray(stored)) return { status: 'unreadable' };
  const valid = stored.map(readEntry).filter((e): e is Entry => e !== null);
  return { status: 'ok', entries: mergeEntries([], valid), dropped: stored.length - valid.length };
}

export function serializeLog(entries: Entry[]): string {
  return JSON.stringify({ v: VERSION, entries });
}

/** Union by uid, oldest first. An entry already in `base` wins. */
export function mergeEntries(base: Entry[], incoming: Entry[]): Entry[] {
  const byUid = new Map<string, Entry>();
  for (const e of [...base, ...incoming]) if (!byUid.has(e.uid)) byUid.set(e.uid, e);
  return [...byUid.values()].sort((a, b) => a.at - b.at);
}

export function appendEntry(entries: Entry[], entry: Entry): Entry[] {
  return mergeEntries(entries, [entry]);
}

export function removeEntry(entries: Entry[], uid: string): Entry[] {
  return entries.filter((e) => e.uid !== uid);
}
