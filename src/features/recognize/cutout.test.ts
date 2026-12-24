import { test } from "node:test";
import assert from "node:assert/strict";
import { LOOK, bottleIn, cutBottle, framesIn, threeOf, type Cutter, type Hints } from "./reader/cutout.ts";

const G = 256;
/** A mask where `on` holds, in cells of 4 pixels. */
const mask = (on: (x: number, y: number) => boolean) => Float32Array.from({ length: G * G }, (_, i) => (on(i % G, (i / G) | 0) ? 8 : -8));
const size = { width: 800, height: 1000 };
const hints: Hints = { box: [200, 200, 600, 900], yes: [[400, 400], [400, 600], [400, 800]], no: [[720, 600]] };
const bottle = (x: number, y: number) => x >= 50 && x < 150 && y >= 50 && y < 225;
const at = (c: { alpha: Uint8ClampedArray }, x: number, y: number) => c.alpha[(y * 4 + 2) * size.width + x * 4 + 2];

test("the bottle stays, solid, and everything around it goes", () => {
  const c = bottleIn(mask(bottle), 0.98, size, hints)!;
  assert.deepEqual([at(c, 100, 100), at(c, 60, 60), at(c, 20, 100), at(c, 180, 100), at(c, 100, 20)], [255, 255, 0, 0, 0]);
  assert.ok(c.box.every((v, i) => Math.abs(v - [200, 200, 600, 900][i]) <= 8));
});

test("a pale label is no hole, a bite is mended, specks and splinters fall off", () => {
  const hole = (x: number, y: number) => x > 80 && x < 120 && y > 120 && y < 140, bite = (x: number, y: number) => x > 140 && y > 150 && y < 160;
  const speck = (x: number, y: number) => x < 10 && y < 10, splinter = (x: number, y: number) => y >= 42 && y < 50 && x > 64 && x < 70;
  const c = bottleIn(mask((x, y) => (bottle(x, y) && !hole(x, y) && !bite(x, y)) || speck(x, y) || splinter(x, y)), 0.98, size, hints)!;
  assert.deepEqual([at(c, 100, 130), at(c, 143, 155), at(c, 5, 5), at(c, 67, 44)], [255, 255, 0, 0]);
});

test("a strip of the table along the rim of the photo goes, a bottle that is cut off by the rim stays whole", () => {
  const cut = (x: number, y: number) => x < 100 && y >= 50 && y < 225, strip = (x: number, y: number) => x < 3 && y >= 10 && y < 60;
  const c = bottleIn(mask((x, y) => cut(x, y) || strip(x, y)), 0.98, size, { box: [0, 200, 400, 900], yes: [[200, 400], [200, 600]], no: [] })!;
  assert.deepEqual([at(c, 1, 20), at(c, 1, 120), at(c, 50, 120)], [0, 255, 255]);
});

test("what cannot be trusted is refused: unsure, only the label, the bottle beside it too, the whole scene", () => {
  assert.equal(bottleIn(mask(bottle), 0.5, size, hints), null);
  assert.equal(bottleIn(mask((x, y) => x > 80 && x < 120 && y > 90 && y < 210), 0.98, size, hints), null);
  assert.equal(bottleIn(mask((x, y) => x >= 50 && x < 190 && y >= 50 && y < 225), 0.98, size, hints), null);
  assert.equal(bottleIn(mask(() => true), 0.98, size, { ...hints, no: [] }), null);
});

test("three words, from the top to the foot", () => {
  assert.deepEqual(threeOf([5, 1, 4, 2, 3].map((y) => ({ y }))).map((w) => w.y), [1, 3, 5]);
  assert.equal(threeOf([{ y: 1 }]).length, 1);
});

/** Stands in for the model: a bottle at a fixed place on a photo of 2000 by 2000. */
const real = { x0: 800, y0: 500, x1: 1200, y1: 1500 };
function pretend() {
  let piece = { x: 0, y: 0, w: 2000, h: 2000 }, looks = 0;
  const look = (f: typeof piece) => { piece = f; looks++; const s = Math.min(1, LOOK / Math.max(f.w, f.h)); const width = Math.round(f.w * s), height = Math.round(f.h * s); return { data: new Uint8ClampedArray(width * height * 4), width, height }; };
  const model: Cutter = {
    see: async () => null,
    draw: async () => {
      const s = Math.min(1, LOOK / Math.max(piece.w, piece.h)), one = mask((x, y) => { const px = piece.x + (x * 4) / s, py = piece.y + (y * 4) / s; return px >= real.x0 && px < real.x1 && py >= real.y0 && py < real.y1; });
      const logits = new Float32Array(3 * G * G); for (const q of [0, 1, 2]) logits.set(one, q * G * G);
      return { logits, scores: Float32Array.from([0.95, 0.97, 0.5]) };
    },
  };
  return { look, model, looks: () => looks };
}
const words = [900, 1100, 1300].map((y) => ({ x: 1000, y }));
const near = (f: { x: number; y: number; w: number; h: number }) => Math.max(Math.abs(f.x - 800), Math.abs(f.y - 500), Math.abs(f.w - 400), Math.abs(f.h - 1000)) < 25;

test("a guess that ends below the cap finds the whole bottle", async () => {
  const p = pretend(), label = { frame: { x: 830, y: 850, w: 340, h: 500 }, words, others: [] };
  const [f] = await framesIn({ width: 2000, height: 2000 }, [label], p.look, p.model);
  assert.ok(near(f), JSON.stringify(f));
  const r = await cutBottle({ width: 2000, height: 2000 }, { ...label, frame: f }, p.look, p.model);
  assert.ok(r && near(r.frame));
  /* Without that first look it sees its cap cut off, and looks again further out. */
  const q = pretend(), again = await cutBottle({ width: 2000, height: 2000 }, { ...label, frame: { x: 800, y: 700, w: 400, h: 800 } }, q.look, q.model);
  assert.ok(again && near(again.frame) && q.looks() === 2, JSON.stringify(again?.frame));
});
