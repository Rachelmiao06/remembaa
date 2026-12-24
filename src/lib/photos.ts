// The person's own pictures of their own bottles, in this browser's IndexedDB and nowhere else. Small copies: the photo they came
// from is not kept. An item points at its picture with `photoId`; a picture is never shown for another item.

/** `source`: a picture the person took. Checked manufacturer pictures live in product-images.ts, never here. */
export type OwnPhoto = { id: string; type: string; bytes: ArrayBuffer; width: number; height: number; source: "own-photo"; /** YYYY-MM-DD */ on: string; /** Its background was taken away, or that was tried and did not work. */ tried?: boolean };

const NAME = "pill-reminder-photos", STORE = "photos";
/** Longest side that is kept, in pixels. */
export const KEPT_EDGE = 600;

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
