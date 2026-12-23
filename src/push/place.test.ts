import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "./place.ts";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)";
test("only Safari on the iPhone is told to add to the home screen; other places are told to open Safari", () => {
  assert.equal(placeOf(`${IPHONE} Version/26.0 Mobile/15E148 Safari/604.1`, 5, false), "safari");
  assert.equal(placeOf(`${IPHONE} Version/26.0 Mobile/15E148 Safari/604.1`, 5, true), "app");
  assert.equal(placeOf(`${IPHONE} Mobile/15E148 MicroMessenger/8.0.50 NetType/WIFI Language/zh_CN`, 5, false), "wechat");
  assert.equal(placeOf(`${IPHONE} CriOS/140.0 Mobile/15E148 Safari/604.1`, 5, false), "other-ios");
  assert.equal(placeOf(`${IPHONE} Mobile/15E148`, 5, false), "other-ios");
  assert.equal(placeOf("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/26.0 Safari/605.1.15", 5, false), "safari");
  assert.equal(placeOf("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/26.0 Safari/605.1.15", 0, false), "elsewhere");
  assert.equal(placeOf("Mozilla/5.0 (Linux; Android 15) Chrome/140 Mobile Safari/537.36 MicroMessenger/8.0", 5, false), "elsewhere");
});
