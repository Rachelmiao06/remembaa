import { test } from "node:test";
import assert from "node:assert/strict";
import { expandUpcE, fromScan, gtinKey, isGtin, readTyped } from "./barcode.ts";

test("the check digit catches one wrong digit", () => {
  assert.equal(isGtin("768990017902"), true);
  assert.equal(isGtin("768990017903"), false);
  assert.equal(isGtin("6901234567892"), true); // EAN-13
  assert.equal(isGtin("96385074"), true); // EAN-8
  assert.equal(isGtin("000000000000"), false);
  assert.equal(isGtin("12345"), false);
});

test("UPC-A, EAN-13 and GTIN-14 of one package have one key", () => {
  assert.equal(gtinKey("768990017902"), gtinKey("0768990017902"));
  assert.equal(gtinKey("768990017902"), gtinKey("00768990017902"));
  assert.equal(gtinKey("768990017903"), null);
});

test("UPC-E opens into its UPC-A", () => {
  assert.equal(expandUpcE("01234565"), "012345000065");
  assert.equal(expandUpcE("01234566"), null);
  assert.equal(fromScan("01234565", "UPCE"), "012345000065");
});

test("a QR link or a parcel label is not a product number", () => {
  assert.equal(fromScan("https://example.com", "QRCode"), null);
  assert.equal(fromScan("7 68990 01790 2", "EAN13"), "768990017902");
});

test("typed digits: right, with a slip, or just a search", () => {
  assert.deepEqual(readTyped("7 68990 01790 2"), { is: "code", digits: "768990017902" });
  assert.deepEqual(readTyped("768990017903"), { is: "slip" });
  assert.deepEqual(readTyped("1000"), { is: "other" });
  assert.deepEqual(readTyped("鱼油 1000"), { is: "other" });
});
