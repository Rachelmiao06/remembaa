// The person's own pictures of their own bottles, in this browser's IndexedDB and nowhere else. Small copies: of the photo they came
// from only the piece around the bottle is kept. An item points at what is shown with `photoId` and at that piece with `originalId`; a picture is never shown for another item.

/** `source`: a picture the person took. Checked manufacturer pictures live in product-images.ts, never here. */
export type OwnPhoto = { id: string; type: string; bytes: ArrayBuffer; width: number; height: number; source: "own-photo"; /** YYYY-MM-DD */ on: string; 
  /** Which cutter (CUTTER in sticker.ts) came to an end with it, whatever came of it. true: the first one. */ tried?: number | boolean;
  /** How often that was begun on a day. */ tries?: { on: string; n: number };
  /** On an original: where its bottle stands, in its own pixels. */ at?: Standing };
type Place = { x: number; y: number };
/** A guess where the bottle is, places on it, and places on the bottles beside it. */
export type Standing = { frame: Place & { w: number; h: number }; words: Place[]; others: Place[] };

const NAME = "pill-reminder-photos", STORE = "photos";
/** Longest side that is kept, in pixels. */
export const KEPT_EDGE = 600;
/** The same for an original, which is there to be cut again. */
export const ORIGINAL_EDGE = 1000;

const done = <T>(r: IDBRequest<T>) => new Promise<T>((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });

let opening: Promise<IDBDatabase> | null = null;
function open(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") return Promise.reject(new Error("no storage for photos here"));
  opening ??= new Promise<IDBDatabase>((ok, no) => {
    const r = indexedDB.open(NAME, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore(STORE, { keyPath: "id" }); };
    r.onsuccess = () => { r.result.onclose = () => { opening = null; }; r.result.onversionchange = () => { r.result.close(); opening = null; }; ok(r.result); };
    r.onerror = () => no(r.error);
    r.onblocked = () => no(new Error("photos are open elsewhere"));
  }).catch((e) => { opening = null; throw e; });
  return opening;
}

/** Runs in one transaction and waits until it is really on the device. */
async function write(work: (s: IDBObjectStore) => void): Promise<void> {
  const t = (await open()).transaction(STORE, "readwrite");
  work(t.objectStore(STORE));
  await new Promise<void>((ok, no) => { t.oncomplete = () => ok(); t.onerror = t.onabort = () => no(t.error); });
}
const reading = async () => (await open()).transaction(STORE).objectStore(STORE);

/** Keeps a picture (also one from a backup, under its old id) and gives its id. Fails when the device has no room or no permission. */
export async function putPhoto(photo: Omit<OwnPhoto, "id" | "source"> & { id?: string }): Promise<string> {
  const id = photo.id ?? `p-${Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("")}`;
  await write((s) => { s.put({ ...photo, id, source: "own-photo" } satisfies OwnPhoto); });
  return id;
}
export const getPhoto = async (id: string): Promise<OwnPhoto | null> => (await done<OwnPhoto | undefined>((await reading()).get(id))) ?? null;
export const deletePhoto = (id: string): Promise<void> => write((s) => { s.delete(id); });
export const allPhotos = async (): Promise<OwnPhoto[]> => done<OwnPhoto[]>((await reading()).getAll());
export const clearPhotos = (): Promise<void> => write((s) => { s.clear(); });

/** Pictures no item points at any more, older than today. Today's may still be on their way to an item. */
export const unused = (photos: Pick<OwnPhoto, "id" | "on">[], used: Set<string>, today: string): string[] =>
  photos.filter((p) => !used.has(p.id) && p.on < today).map((p) => p.id);

/** The piece around a bottle that is kept as its original: the cap and the foot are often just outside the frame. */
export function around(photo: { width: number; height: number }, f: Standing["frame"]): Standing["frame"] {
  const x = Math.max(0, f.x - f.w * 0.3), y = Math.max(0, f.y - f.h * 0.3);
  return { x, y, w: Math.min(photo.width, f.x + f.w * 1.3) - x, h: Math.min(photo.height, f.y + f.h * 1.3) - y };
}
/** The same places in a piece of the photo that was drawn `scale` times as large. */
export function standingIn(b: Standing, piece: Standing["frame"], scale: number): Standing {
  const at = (p: Place) => ({ x: (p.x - piece.x) * scale, y: (p.y - piece.y) * scale });
  return { frame: { ...at(b.frame), w: b.frame.w * scale, h: b.frame.h * scale }, words: b.words.map(at), others: b.others.map(at) };
}

/** Still a rectangle that this cutter has not finished with. A finished one is never cut twice; one that broke off is begun again, a few times a day. */
export const TRIES = 3;
export const isLeftOver = (p: Pick<OwnPhoto, "type" | "tried" | "tries">, cutter: number, today: string): boolean =>
  p.type === "image/jpeg" && Number(p.tried ?? 0) < cutter && (p.tries?.on !== today || p.tries.n < TRIES);

/** Lets go of pictures nothing points at. */
export async function tidyPhotos(used: Set<string>, today: string): Promise<void> {
  const old = unused(await allPhotos(), used, today);
  if (old.length > 0) await write((s) => { for (const id of old) s.delete(id); });
}

/** The part of a photo to keep: a frame with a bottle's proportions around `at`, as high as `high` of the photo, moved inside its edges. */
export function frameAt(photo: { width: number; height: number }, at: { x: number; y: number }, high: number, ratio = 52 / 72): { x: number; y: number; w: number; h: number } {
  const h = Math.min(photo.height, photo.width / ratio, Math.max(40, high));
  const w = h * ratio;
  const inside = (v: number, size: number, all: number) => Math.min(Math.max(0, v - size / 2), all - size);
  return { x: inside(at.x, w, photo.width), y: inside(at.y, h, photo.height), w, h };
}
