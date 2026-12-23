import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { PRODUCT_CANVAS, PRODUCT_IMAGES, PRODUCT_IMAGE_IDS, productImage } from "./product-images.ts";
import { SUPPLEMENTS } from "./supplements.ts";

const publicFile = (src: string) => new URL(`../../public${src}`, import.meta.url);

test("every sample supplement has a product image entry", () => {
  for (const s of SUPPLEMENTS) assert.ok(productImage(s.id), `${s.id} has no image`);
  assert.deepEqual([...PRODUCT_IMAGE_IDS].sort(), SUPPLEMENTS.map((s) => s.id).sort());
});

test("each cutout exists as WebP and PNG, at the shared canvas size", () => {
  for (const id of PRODUCT_IMAGE_IDS) {
    const img = PRODUCT_IMAGES[id];
    assert.equal(img.src, `/assets/products/${id}.webp`);
    assert.ok(existsSync(publicFile(img.src)), `${img.src} is missing`);
    const png = publicFile(img.src.replace(/\.webp$/, ".png"));
    assert.ok(existsSync(png), `${id}.png is missing`);
    // PNG header: width and height are big-endian at bytes 16 and 20; colour type 6 is RGBA.
    const head = readFileSync(png).subarray(0, 26);
    assert.equal(head.readUInt32BE(16), img.width);
    assert.equal(head.readUInt32BE(20), img.height);
    assert.equal(head[25], 6, `${id}.png has no alpha channel`);
    assert.deepEqual([img.width, img.height], [PRODUCT_CANVAS.width, PRODUCT_CANVAS.height]);
  }
});

test("an image never verifies a dose", () => {
  for (const id of PRODUCT_IMAGE_IDS) assert.equal(PRODUCT_IMAGES[id].verifiesDose, false);
  assert.equal(productImage("multivitamin")?.verifiesDose, false);
});

test("provenance is recorded for every image", () => {
  for (const id of PRODUCT_IMAGE_IDS) {
    const img = PRODUCT_IMAGES[id];
    assert.equal(img.retrievedOn, "2026-12-22");
    assert.ok(img.rights.length > 20);
    assert.ok(img.match.notes.length > 20);
    if (img.source === "owner-photo") continue;
    assert.match(img.sourceUrl, /^https:\/\//);
    assert.match(img.sourcePage, /^https:\/\//);
    assert.notEqual(img.match.level, "owner-photo");
  }
});

test("an unknown id has no image", () => {
  assert.equal(productImage("not-a-supplement"), undefined);
});
