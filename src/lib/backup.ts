// A copy of everything the person recorded, in one file they keep themselves, and the way back in.
// Pure, apart from the browser's own cryptography. Nothing here writes to the device: store.ts does, and keeps
// what was there before. Rules: a file is explained before it is used, and adding a file never changes a record
// that is already on this phone.
import { momentsOf, slotsOf } from "./day.ts";
import { slotId, type IntakeLog, type IntakeRecord, type Slot } from "./intake.ts";
import { labelOf, sameLabel } from "./label.ts";
import { parseSaved } from "./recovery.ts";
import { isUntouched } from "./resume.ts";
import { hydrate, type ItemState, type State } from "./store.ts";
import { SUPPLEMENTS } from "./supplements.ts";

export const APP = "jidemie";
export const FORMAT = 1;
/** Larger than any real backup. A film picked by mistake is not read into memory. */
export const MAX_BYTES = 60_000_000;

/** The person's own pictures, by key, as data URLs. */
export type Photos = Record<string, string>;
type Content = { state: Partial<State>; photos?: Photos };
type Locked = { salt: string; iv: string; rounds: number; data: string };
type BackupFile = { app: typeof APP; format: number; exportedAt: string } & (Content | { locked: Locked });

export type Backup = { exportedAt: string; state: State; photos: Photos };
export type ReadError = "not-a-backup" | "newer-version" | "damaged" | "needs-password" | "wrong-password" | "no-crypto";
export type ReadResult = { ok: true; backup: Backup } | { ok: false; error: ReadError };

export const fileName = (today: string) => `记得咩备份-${today}.json`;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** What is saved about this page or this phone only, and never about the person. */
const PASSING = ["demo", "saveFailed", "recovery", "reminderDay", "view", "cardId", "momentId", "remindIndex", "log", "phoneSeen", "phoneOfferOff"] as const;

function contentOf(s: State, photos: Photos): Content {
  const state: Partial<State> = { ...s };
  for (const k of PASSING) delete state[k];
  return { state, ...(Object.keys(photos).length ? { photos } : {}) };
}

// ---------------------------------------------------------------------------
// Password. AES-GCM with a key from PBKDF2, both the browser's own. Only on a secure address (https, or the app).
// ---------------------------------------------------------------------------

const ROUNDS = 600_000;
export const canLock = () => typeof globalThis.crypto?.subtle?.deriveKey === "function";

function toBase64(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i += 0x8000) out += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(out);
}
const fromBase64 = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

async function keyFrom(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password.normalize("NFC")), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

/** The text of a backup file. With a password, everything but the day it was made is unreadable without it. */
export async function makeBackup(s: State, exportedAt: string, options: { password?: string; photos?: Photos } = {}): Promise<string> {
  const head = { app: APP, format: FORMAT, exportedAt } as const;
  const content = contentOf(s, options.photos ?? {});
  if (!options.password) return JSON.stringify({ ...head, ...content } satisfies BackupFile);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await keyFrom(options.password, salt, ROUNDS);
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(content)));
  return JSON.stringify({ ...head, locked: { salt: toBase64(salt), iv: toBase64(iv), rounds: ROUNDS, data: toBase64(new Uint8Array(data)) } } satisfies BackupFile);
}

export async function readBackup(text: string, today: string, password?: string): Promise<ReadResult> {
  const no = (error: ReadError): ReadResult => ({ ok: false, error });
  let file: unknown;
  try { file = JSON.parse(text); } catch { return no("not-a-backup"); }
  if (!isObj(file) || file.app !== APP || typeof file.format !== "number") return no("not-a-backup");
  if (file.format > FORMAT) return no("newer-version");
  if (typeof file.exportedAt !== "string" || Number.isNaN(Date.parse(file.exportedAt))) return no("damaged");
  let content: unknown = file;
  if ("locked" in file) {
    const l = file.locked;
    if (!isObj(l) || ![l.salt, l.iv, l.data].every((x) => typeof x === "string") || typeof l.rounds !== "number" || l.rounds < 1 || l.rounds > 5_000_000) return no("damaged");
    if (!canLock()) return no("no-crypto");
    if (!password) return no("needs-password");
    try {
      const key = await keyFrom(password, fromBase64(l.salt as string), l.rounds);
      const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromBase64(l.iv as string) }, key, fromBase64(l.data as string));
      content = JSON.parse(new TextDecoder().decode(plain));
    } catch { return no("wrong-password"); }
  }
  if (!isObj(content) || !isObj(content.state)) return no("damaged");
  try {
    const saved = parseSaved(JSON.stringify(content.state));
    if (!saved) return no("damaged");
    const state = hydrate(saved, today);
    slotsOf(state);
    const photos = isObj(content.photos) ? Object.fromEntries(Object.entries(content.photos).filter((x): x is [string, string] => typeof x[1] === "string" && /^data:image\/(png|jpeg|webp);base64,/.test(x[1]))) : {};
    return { ok: true, backup: { exportedAt: file.exportedAt, state: { ...state, recovery: null, reminderDay: null }, photos } };
  } catch { return no("damaged"); }
}

// ---------------------------------------------------------------------------
// What is in it, and what it would change
// ---------------------------------------------------------------------------

const daysOf = (log: IntakeLog) => Object.keys(log).filter((d) => Object.keys(log[d]).length > 0).sort();
const recordsIn = (log: IntakeLog) => Object.values(log).reduce((n, day) => n + Object.keys(day).length, 0);
/** Only a supplement of the list, or one that was recorded. The untouched samples every state carries are neither. */
const named = (s: State) => Object.values(s.items).filter((it) => it.included).map((it) => it.name);

export type Contents = { names: string[]; records: number; days: number; first: string | null; last: string | null; health: boolean };

export function contentsOf(s: State): Contents {
  const days = daysOf(s.intake);
  return {
    names: s.onboarded || s.extras.length ? named(s).filter((n) => s.onboarded || s.extras.includes(n)) : [],
    records: recordsIn(s.intake), days: days.length, first: days[0] ?? null, last: days.at(-1) ?? null,
    health: s.meds !== null || s.medsNote.trim() !== "" || Object.keys(s.profile.context ?? {}).length > 0,
  };
}

export type Changes = {
  /** In the file and not on this phone. */
  newNames: string[];
  newRecords: number;
  /** On both, and not the same. This phone's stays. */
  different: number;
  /** On this phone and not in the file: what replacing would take away. */
  onlyHere: number;
  /** Supplements on this phone and not in the file. */
  onlyHereNames: string[];
};

/** Which item of `here` each item of `file` is. A typed one is the same when name and label agree; otherwise it gets a number of its own. */
function idsFor(here: State, file: State): { to: Map<string, string>; fresh: Set<string> } {
  const to = new Map<string, string>();
  const fresh = new Set<string>();
  const taken = [here, file].flatMap((s) => [...Object.keys(s.items), ...Object.values(s.intake).flatMap((d) => Object.keys(d).map(slotId)), ...s.past.flatMap((p) => p.slots.map((x) => x.id))]);
  let next = Math.max(0, ...taken.map((id) => Number(/^extra-(\d+)$/.exec(id)?.[1] ?? 0))) + 1;
  const used = new Set<string>();
  for (const [id, it] of Object.entries(file.items)) {
    if (!it.custom) { to.set(id, id); continue; }
    const same = Object.entries(here.items).find(([k, x]) => {
      if (!x.custom || used.has(k) || x.name.trim() !== it.name.trim()) return false;
      const [a, b] = [labelOf(x), labelOf(it)];
      return !a || !b || sameLabel(a, b);
    });
    const mine = same ? same[0] : `extra-${next++}`;
    if (!same) fresh.add(mine);
    used.add(mine);
    to.set(id, mine);
  }
  return { to, fresh };
}

/** The ids that are taken more than once a day: there, two records on one day are two times. */
const severalOf = (here: State, file: State, to: Map<string, string>) => new Set([
  ...SUPPLEMENTS.filter((x) => x.perDay === 2).map((x) => x.id),
  ...Object.keys(here.items).filter((id) => momentsOf(here.items[id]).length > 1),
  ...Object.keys(file.items).filter((id) => momentsOf(file.items[id]).length > 1).map((id) => to.get(id) ?? id),
]);
const sameRecord = (a: IntakeRecord, b: IntakeRecord) => a.mark === b.mark && a.at === b.at;
const moveSlot = (slot: string, to: Map<string, string>) => `${slot.slice(0, slot.indexOf(":"))}:${to.get(slotId(slot)) ?? slotId(slot)}`;

/** Adds the file's records where this phone has none. The same supplement recorded the same day at another time is not a second dose. */
function mergeRecords(here: IntakeLog, file: IntakeLog, to: Map<string, string>, several: Set<string>) {
  const intake: IntakeLog = { ...here };
  let added = 0, different = 0;
  const met = new Set<string>();
  for (const [date, marks] of Object.entries(file)) {
    const day = { ...here[date] };
    for (const [slot, rec] of Object.entries(marks)) {
      const key = moveSlot(slot, to);
      const id = slotId(key);
      const there = here[date]?.[key];
      const elsewhere = there ? undefined : Object.keys(here[date] ?? {}).find((k) => slotId(k) === id);
      if (there) { met.add(`${date} ${key}`); if (!sameRecord(there, rec)) different += 1; }
      else if (elsewhere && !several.has(id)) { met.add(`${date} ${elsewhere}`); different += 1; }
      else { day[key] = rec; added += 1; }
    }
    if (Object.keys(day).length) intake[date] = day;
  }
  return { intake, added, different, onlyHere: recordsIn(here) - met.size };
}

export function changesFrom(here: State, file: State): Changes {
  const { to } = idsFor(here, file);
  const r = mergeRecords(here.intake, file.intake, to, severalOf(here, file, to));
  const listed = new Set(contentsOf(here).names);
  const inFile = new Set(contentsOf(file).names);
  return {
    newNames: contentsOf(file).names.filter((n) => !listed.has(n)),
    newRecords: r.added, different: r.different, onlyHere: r.onlyHere,
    onlyHereNames: [...listed].filter((n) => !inFile.has(n)),
  };
}

/** Lists of the file's days before this phone's routine began, so its history keeps what each of those days consisted of. */
function pastWith(here: State, file: State, to: Map<string, string>): Pick<State, "past" | "routineSince"> {
  const move = (slots: Slot[]) => slots.map((x) => ({ ...x, id: to.get(x.id) ?? x.id }));
  if (!file.routineSince) return { past: here.past, routineSince: here.routineSince };
  if (!here.routineSince) return { past: file.past.map((p) => ({ ...p, slots: move(p.slots) })), routineSince: file.routineSince };
  const began = here.routineSince;
  if (file.routineSince >= began) return { past: here.past, routineSince: began };
  const earlier = file.past.filter((p) => p.until < began).map((p) => ({ ...p, slots: move(p.slots) }));
  const last = file.past.find((p) => p.until >= began)?.slots ?? slotsOf(file);
  return { past: [...earlier, { until: began, slots: move(last) }, ...here.past], routineSince: file.routineSince };
}

/**
 * Everything of this phone, plus what only the file has. A phone that is still in setup has no settings of its own yet:
 * the file is the start there, and what was already added in setup comes along.
 */
export function mergeStates(here: State, file: State): State {
  if (!here.onboarded && file.onboarded) {
    const items = isUntouched(here) ? {} : Object.fromEntries(Object.entries(here.items).filter(([, x]) => x.included));
    return { ...mergeStates(file, { ...here, items, intake: {}, past: [], routineSince: null }), backedUpOn: here.backedUpOn ?? file.backedUpOn };
  }
  const { to, fresh } = idsFor(here, file);
  const items: Record<string, ItemState> = { ...here.items };
  const extras = [...here.extras];
  const overrides = { ...here.overrides };
  /** Items whose description comes from the file. */
  const brought = new Map<string, string>();
  for (const [from, it] of Object.entries(file.items)) {
    const id = to.get(from) as string;
    const mine = items[id];
    if (!fresh.has(id) && mine && (mine.included && (here.onboarded || mine.custom) || !it.included)) continue;
    let name = it.name;
    if (it.custom && it.included) {
      while (extras.includes(name)) name = `${name}（备份）`;
      extras.push(name);
    }
    items[id] = { ...it, name };
    brought.set(from, id);
    if (file.overrides[from]) overrides[id] = file.overrides[from];
  }
  return {
    ...here, items, extras, overrides,
    intake: mergeRecords(here.intake, file.intake, to, severalOf(here, file, to)).intake,
    ...pastWith(here, file, to),
    onboarded: here.onboarded || file.onboarded,
    meds: here.meds ?? file.meds, thinner: here.thinner ?? file.thinner, bp: here.bp ?? file.bp,
    medsNote: here.medsNote.trim() ? here.medsNote : file.medsNote,
    profile: mergeProfile(here.profile, file.profile, brought),
  };
}

/** Tables by supplement take only the supplements brought in; other tables and lists take only what is missing; a single answer stays this phone's. */
function mergeProfile(here: State["profile"], file: State["profile"], brought: Map<string, string>): State["profile"] {
  const out: Record<string, unknown> = { ...here };
  for (const [key, theirs] of Object.entries(file)) {
    const mine = out[key];
    if (mine === undefined) { out[key] = theirs; continue; }
    if (key === "sharing" || key === "needsReview") continue;
    if (key === "familyNote") { if (!String(mine).trim()) out[key] = theirs; continue; }
    if (Array.isArray(mine) && Array.isArray(theirs)) {
      const have = new Set(mine.map((x) => JSON.stringify(x)));
      out[key] = [...mine, ...theirs.filter((x) => !have.has(JSON.stringify(x)))];
    } else if (isObj(mine) && isObj(theirs)) {
      const next: Record<string, unknown> = { ...mine };
      for (const [k, v] of Object.entries(theirs)) {
        if (key === "context") { if (!(k in next)) next[k] = v; }
        else if (brought.has(k)) next[brought.get(k) as string] = v;
      }
      out[key] = next;
    }
  }
  return out as State["profile"];
}
