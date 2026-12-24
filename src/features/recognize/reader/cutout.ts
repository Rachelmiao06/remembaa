// Cuts one bottle out of a piece of a photo: SlimSAM (Apache-2.0) is told roughly where the bottle stands and which words are on it.
// Everything here is plain arithmetic, so it can be tested without the models. Nothing is repainted: it only says how much of each pixel to keep.
import type { Pixels, Tensor } from "./lines";

/** Longest side the model looks at, and the side of the masks it gives back. */
export const LOOK = 1024;
const GRID = 256, STEP = LOOK / GRID;
/** Where the bottle is, in pixels of the picture. `yes`: words on it. `no`: words of the bottles beside it, which must stay out. */
export type Hints = { box: [number, number, number, number]; yes: [number, number][]; no: [number, number][] };
/** `alpha`: one value for each pixel. `box`: the smallest frame around the bottle. */
export type Cut = { alpha: Uint8ClampedArray<ArrayBuffer>; width: number; height: number; box: Hints["box"]; score: number };
export type Masks = { logits: Float32Array; scores: Float32Array };
export type Cutter = { see: (input: Tensor) => Promise<unknown>; draw: (seen: unknown, points: Tensor, labels: number[]) => Promise<Masks> };

const MEAN = [123.675, 116.28, 103.53], SPREAD = [58.395, 57.12, 57.375];
/** The picture in the corner of an empty square, the way the model learned it. */
export function squareOf({ data, width, height }: Pixels): Tensor {
  const all = LOOK * LOOK, out = new Float32Array(3 * all);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) for (let c = 0; c < 3; c++)
    out[c * all + y * LOOK + x] = (data[(y * width + x) * 4 + c] - MEAN[c]) / SPREAD[c];
  return { data: out, dims: [1, 3, LOOK, LOOK] };
}

/** The masks carry a fine grid pattern. Averaging each cell with its neighbours takes it away. */
function smooth(m: Float32Array, w = GRID, h = GRID): Float32Array {
  const out = new Float32Array(m.length), across = (v: number) => Math.min(w - 1, Math.max(0, v)), down = (v: number) => Math.min(h - 1, Math.max(0, v));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) sum += m[down(y + j) * GRID + across(x + i)] * (2 - Math.abs(i)) * (2 - Math.abs(j));
    out[y * GRID + x] = sum / 16;
  }
  return out;
}

/** Marks everything connected to `from` for which `open` holds. */
function flood(from: number[], open: (i: number) => boolean, w: number, h: number): Uint8Array {
  const seen = new Uint8Array(GRID * GRID), next = from.filter(open);
  for (const i of next) seen[i] = 1;
  for (let i = next.pop(); i !== undefined; i = next.pop()) {
    const x = i % GRID, y = (i / GRID) | 0;
    for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
      const k = b * GRID + a;
      if (a >= 0 && b >= 0 && a < w && b < h && !seen[k] && open(k)) { seen[k] = 1; next.push(k); }
    }
  }
  return seen;
}

/** How far each cell is from the nearest one that is `on`, counted in cells and never more than `most`. */
function away(on: Uint8Array, w: number, h: number, most: number): Uint8Array {
  const d = new Uint8Array(GRID * GRID).fill(most);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on[y * GRID + x]) {
    d[y * GRID + x] = 0;
    /* Only from the edge: the inside is 0 anyway. */
    if (x > 0 && x < w - 1 && y > 0 && y < h - 1 && on[y * GRID + x - 1] && on[y * GRID + x + 1] && on[(y - 1) * GRID + x] && on[(y + 1) * GRID + x]) continue;
    for (let j = -most; j <= most; j++) for (let i = -most; i <= most; i++) {
      const a = x + i, b = y + j, r = Math.ceil(Math.hypot(i, j));
      if (a >= 0 && b >= 0 && a < w && b < h && r < d[b * GRID + a]) d[b * GRID + a] = r;
    }
  }
  return d;
}

/** A bite out of the side, where a seal or a shine looked like the table, is filled. The corner under a cap is no bite: it is left alone. */
const BITE = 8, CORNER = 24, SPLINTER = 4;
function mend(body: Uint8Array, w: number, h: number): Uint8Array {
  const wide = away(body, w, h, BITE), rest = new Uint8Array(GRID * GRID);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) rest[y * GRID + x] = wide[y * GRID + x] >= BITE ? 1 : 0;
  const back = away(rest, w, h, BITE), out = Uint8Array.from(body), done = new Uint8Array(GRID * GRID);
  const bite = (i: number) => !body[i] && back[i] >= BITE;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * GRID + x;
    if (done[i] || !bite(i)) continue;
    const patch = flood([i], bite, w, h);
    let size = 0;
    for (let k = 0; k < patch.length; k++) if (patch[k]) { size++; done[k] = 1; }
    if (size > CORNER) for (let k = 0; k < patch.length; k++) if (patch[k]) out[k] = 1;
  }
  return out;
}

const LEAST = 0.85, ROUGH = 0.6;
/** The one bottle in a mask, whole and without specks, or null when it cannot be trusted. */
export function bottleIn(mask: Float32Array, score: number, { width, height }: { width: number; height: number }, { box, yes, no }: Hints, least = LEAST): Cut | null {
  if (score < least) return null;
  const w = Math.min(GRID, Math.ceil(width / STEP)), h = Math.min(GRID, Math.ceil(height / STEP)), m = smooth(mask);
  const cell = ([x, y]: [number, number]) => Math.min(h - 1, Math.max(0, Math.floor(y / STEP))) * GRID + Math.min(w - 1, Math.max(0, Math.floor(x / STEP)));
  const body = flood(yes.map(cell), (i) => m[i] > 0, w, h);
  if (yes.filter((p) => body[cell(p)]).length < yes.length * 0.6 || no.some((p) => body[cell(p)])) return null;
  /* What the outside cannot reach belongs to the bottle: a pale label is no hole. */
  const rim: number[] = [];
  for (let x = 0; x < w; x++) rim.push(x, (h - 1) * GRID + x);
  for (let y = 0; y < h; y++) rim.push(y * GRID, y * GRID + w - 1);
  const whole = mend(body, w, h), around = flood(rim, (i) => !whole[i], w, h);
  /* Thin splinters of the background that hang on to the outline fall off. */
  const deep = away(around, w, h, SPLINTER), core = new Uint8Array(GRID * GRID);
  /* The rim of the picture counts as outside here, or a strip along it would stay. */
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * GRID + x; core[i] = !around[i] && Math.min(deep[i], x + 1, y + 1, w - x, h - y) >= SPLINTER ? 1 : 0; }
  const round = away(core, w, h, SPLINTER), outside = Uint8Array.from(around);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (round[y * GRID + x] >= SPLINTER) outside[y * GRID + x] = 1;
  /* The outline is drawn as one calm line: the model's own edge is ragged where the bottle is as dark as the table. */
  let near: Float32Array = Float32Array.from(outside, (o) => (o ? -1 : 1));
  for (let n = 0; n < 4; n++) near = smooth(near, w, h);
  let [x0, y0, x1, y1, size] = [w, h, 0, 0, 0];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (near[y * GRID + x] > 0) { size++; x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
  /* A label or a single letter instead of the bottle, or the whole scene. */
  const share = (size * STEP * STEP) / Math.max(1, (box[2] - box[0]) * (box[3] - box[1]));
  if (share < 0.35 || size > w * h * 0.97) return null;
  const alpha = new Uint8ClampedArray(width * height), pull = (v: number, most: number) => Math.min(most, Math.max(0, v));
  for (let y = 0; y < height; y++) {
    const v = pull((y + 0.5) / STEP - 0.5, h - 1), b = Math.floor(v), dy = v - b, d = Math.min(h - 1, b + 1);
    for (let x = 0; x < width; x++) {
      const u = pull((x + 0.5) / STEP - 0.5, w - 1), a = Math.floor(u), dx = u - a, c = Math.min(w - 1, a + 1);
      const level = (near[b * GRID + a] * (1 - dx) + near[b * GRID + c] * dx) * (1 - dy) + (near[d * GRID + a] * (1 - dx) + near[d * GRID + c] * dx) * dy;
      /* A little inside the edge, so that no rim of the table stays on. */
      alpha[y * width + x] = (level * 2.4 - 0.2) * 255;
    }
  }
  return { alpha, width, height, score, box: [x0 * STEP, y0 * STEP, Math.min(width, x1 * STEP), Math.min(height, y1 * STEP)] };
}

/** Three places are enough, from the top of the label to its foot. More of them, or places that are not on it, make the answer worse. */
export function threeOf<T extends { y: number }>(words: T[]): T[] {
  const w = [...words].sort((a, b) => a.y - b.y);
  return w.length <= 3 ? w : [w[0], w[w.length >> 1], w[w.length - 1]];
}

/** Down the middle of the frame, from the cap to the foot. Pointing at the words only lost caps and dark feet. */
const spine = ([l, t, r, f]: Hints["box"]): [number, number][] => [0.12, 0.35, 0.6, 0.88].map((v) => [(l + r) / 2, t + (f - t) * v]);

/** Of the model's three answers the first is the whole thing, the second the whole thing once a frame is known; the third is only a part.
    Whatever it was asked with, the answer is held against the words: they must be on the bottle. */
async function ask(model: Cutter, seen: unknown, picture: { width: number; height: number }, hints: Hints, box: Hints["box"] | null): Promise<Cut | null> {
  const tries: [[number, number][], number[]][] = box ? [[spine(box), [1]], [hints.yes, [1, 0]]] : [[hints.yes, [0]]];
  for (const [on, order] of tries) {
    const points = [...on, ...(box ? [[box[0], box[1]], [box[2], box[3]]] : [])];
    const { logits, scores } = await model.draw(seen, { data: Float32Array.from(points.flat()), dims: [1, 1, points.length, 2] }, [...on.map(() => 1), ...(box ? [2, 3] : [])]);
    for (const q of order) {
      const c = bottleIn(logits.subarray(q * GRID * GRID, (q + 1) * GRID * GRID), scores[q], picture, hints, box ? LEAST : ROUGH);
      if (c) return c;
    }
  }
  return null;
}

export type Frame = { x: number; y: number; w: number; h: number };
type Word = { x: number; y: number };
/** One bottle on the photo: a guess where it is, the words on it, and a word of each bottle beside it. */
export type Bottle = { frame: Frame; words: Word[]; others: Word[] };
/** A piece of the photo, at most LOOK pixels long. */
export type Look = (piece: Frame) => Pixels;

const hintsIn = (piece: Frame, scale: number, frame: Frame, words: Word[], others: Word[]): Hints => {
  const at = (p: Word): [number, number] => [(p.x - piece.x) * scale, (p.y - piece.y) * scale];
  const inside = (p: Word) => p.x > piece.x && p.y > piece.y && p.x < piece.x + piece.w && p.y < piece.y + piece.h;
  return { box: [...at(frame), ...at({ x: frame.x + frame.w, y: frame.y + frame.h })], yes: threeOf(words).filter(inside).map(at), no: others.filter(inside).map(at) };
};
const frameFrom = (piece: Frame, scale: number, [a, b, c, d]: Hints["box"]): Frame => ({ x: piece.x + a / scale, y: piece.y + b / scale, w: (c - a) / scale, h: (d - b) / scale });

/** Where each bottle ends, from one look at the whole photo. The words alone do not say: they stop below the cap. */
export async function framesIn(photo: { width: number; height: number }, bottles: Bottle[], look: Look, model: Cutter): Promise<Frame[]> {
  const piece = { x: 0, y: 0, w: photo.width, h: photo.height }, picture = look(piece), scale = picture.width / photo.width;
  const seen = await model.see(squareOf(picture)), out: Frame[] = [];
  for (const b of bottles) {
    const h = hintsIn(piece, scale, b.frame, b.words, b.others);
    const rough = await ask(model, seen, picture, h, null), best = (rough && (await ask(model, seen, picture, h, rough.box))) ?? rough;
    out.push(best ? frameFrom(piece, scale, best.box) : b.frame);
  }
  return out;
}

/** The bottle itself, from a close look. Null: it could not be told apart from what stands around it, and the picture stays as it is. */
export async function cutBottle(photo: { width: number; height: number }, b: Bottle, look: Look, model: Cutter): Promise<{ cut: Cut; frame: Frame; piece: Frame } | null> {
  let frame = b.frame;
  for (let turn = 0; ; turn++) {
    const x = Math.max(0, Math.floor(frame.x - frame.w * 0.2)), y = Math.max(0, Math.floor(frame.y - frame.h * 0.2));
    const piece = { x, y, w: Math.min(photo.width, Math.ceil(frame.x + frame.w * 1.2)) - x, h: Math.min(photo.height, Math.ceil(frame.y + frame.h * 1.12)) - y };
    const picture = look(piece), scale = picture.width / piece.w, h = hintsIn(piece, scale, frame, b.words, b.others), seen = await model.see(squareOf(picture));
    const first = await ask(model, seen, picture, h, h.box);
    /* Asked again only when the frame was off: a second answer to a good frame is no better, and picks up what stands beside it. */
    const good = first && first.box.every((v, i) => Math.abs(v - h.box[i]) < 0.06 * (i % 2 ? h.box[3] - h.box[1] : h.box[2] - h.box[0]));
    const cut = first && (good ? first : (await ask(model, seen, picture, h, first.box)) ?? first);
    if (!cut) return null;
    frame = frameFrom(piece, scale, cut.box);
    /* It goes on beyond what was looked at: once more, further out. */
    const [l, t, r, f] = cut.box, more = (t < STEP && piece.y > 0) || (l < STEP && piece.x > 0) || (r > picture.width - STEP && piece.x + piece.w < photo.width - 1) || (f > picture.height - STEP && piece.y + piece.h < photo.height - 1);
    if (!more || turn === 1) return { cut, frame, piece };
  }
}
