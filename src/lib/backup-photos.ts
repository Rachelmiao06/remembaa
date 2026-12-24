// The person's own pictures on their way into a backup file and out of it. Browser only: the pictures live in IndexedDB.
import { getPhoto, putPhoto, type OwnPhoto } from "./photos.ts";
import type { Photos } from "./backup.ts";
import { picturesOfItem, type State } from "./store.ts";

const idsOf = (s: State) => [...new Set(Object.values(s.items).flatMap(picturesOfItem))];

const asDataUrl = (p: OwnPhoto) => new Promise<string>((ok, no) => {
  const r = new FileReader();
  r.onload = () => ok(r.result as string);
  r.onerror = () => no(r.error);
  r.readAsDataURL(new Blob([p.bytes], { type: p.type }));
});

/** The pictures the list points at. `missing`: how many could not be read, so the person can be told. */
export async function picturesOf(s: State): Promise<{ photos: Photos; missing: number }> {
  const photos: Photos = {};
  let missing = 0;
  for (const id of idsOf(s)) {
    try {
      const p = await getPhoto(id);
      if (p) photos[id] = await asDataUrl(p); else missing += 1;
    } catch { missing += 1; }
  }
  return { photos, missing };
}

/** Keeps the pictures of a backup under their old ids, before the records point at them. Gives how many could not be kept. */
export async function keepPictures(state: State, photos: Photos, on: string): Promise<number> {
  let failed = 0;
  for (const id of idsOf(state)) {
    const url = photos[id];
    if (!url) continue;
    try {
      if (await getPhoto(id)) continue;
      const bytes = Uint8Array.from(atob(url.slice(url.indexOf(",") + 1)), (c) => c.charCodeAt(0));
      const type = url.slice(5, url.indexOf(";"));
      const seen = await createImageBitmap(new Blob([bytes], { type }));
      await putPhoto({ id, type, bytes: bytes.buffer, width: seen.width, height: seen.height, on });
      seen.close();
    } catch { failed += 1; }
  }
  return failed;
}
