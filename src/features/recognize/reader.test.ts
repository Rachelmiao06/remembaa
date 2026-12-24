import { test } from "node:test";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { boxesIn, linesIn, rectAround, spell, type Tensor } from "./reader/lines.ts";

test("a slanted line keeps its slant, and standing text is read from its foot up", () => {
  const flat = rectAround([[0, 0], [100, 0], [100, 20], [0, 20]]);
  assert.deepEqual([flat.w, flat.h, Math.abs(flat.turn)], [100, 20, 0]);
  const t = 0.3, at = (u: number, v: number): [number, number] => [u * Math.cos(t) - v * Math.sin(t), u * Math.sin(t) + v * Math.cos(t)];
  assert.ok(Math.abs(rectAround([at(0, 0), at(100, 0), at(100, 20), at(0, 20)]).turn - t) < 1e-6);
  const tall = rectAround([[0, 0], [20, 0], [20, 100], [0, 100]]);
  assert.ok(tall.w === 100 && Math.abs(Math.abs(tall.turn) - Math.PI / 2) < 1e-6);
});

test("patches of ink become boxes, specks do not", () => {
  const map = new Float32Array(40 * 20);
  for (let y = 5; y < 10; y++) for (let x = 4; x < 30; x++) map[y * 40 + x] = 0.9;
  map[19 * 40 + 39] = 0.9;
  const boxes = boxesIn(map, 40, 20, 2, 2);
  assert.equal(boxes.length, 1);
  assert.ok(boxes[0].w > 50 && boxes[0].h > 9 && Math.abs(boxes[0].x - 34) < 1);
});

test("a letter held over several steps is one letter, a blank between makes two", () => {
  const steps = (...best: number[]) => { const s = new Float32Array(best.length * 4); best.forEach((k, t) => { s[t * 4 + k] = 1; }); return s; };
  assert.equal(spell(steps(1, 1, 0, 1, 3, 2), ["A", "B"]).text, "AA B");
});

test("no text in the photo gives no lines", async () => {
  const lines = await linesIn({ data: new Uint8Array(64 * 64 * 4), width: 64, height: 64 }, ["A"], async (_, t): Promise<Tensor> => ({ data: new Float32Array(t.dims[2] * t.dims[3]), dims: t.dims }));
  assert.deepEqual(lines, []);
});

test("the size she is told before the download is the size of the files", async () => {
  const { FILES, CUT_FILES, MEGABYTES } = await import("./reader/open.ts");
  const total = Object.entries({ ...FILES, ...CUT_FILES }).map(([f, bytes]) => { assert.equal(statSync(new URL(`../../../public/ocr/${f}.gz`, import.meta.url)).size, bytes, f); return bytes; }).reduce((a, b) => a + b, 0);
  assert.ok(MEGABYTES >= total / 1e6 && MEGABYTES < 21);
});
