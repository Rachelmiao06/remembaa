import assert from "node:assert/strict";
import { test } from "node:test";
import { hrefOf, viewOf, type View2 } from "../features/journal2/view.ts";
import { SUPPLEMENTS } from "./supplements.ts";

const at = (query: string) => viewOf(new URLSearchParams(query));

test("a link opens the page of every sample and of a typed supplement", () => {
  for (const x of SUPPLEMENTS) assert.deepEqual(at(`s=${x.id}`), { name: "article", id: x.id });
  assert.deepEqual(at("s=extra-12"), { name: "article", id: "extra-12" });
});

test("anything else opens the Journal's index", () => {
  for (const q of ["", "s=nothing", "s=extra-", "v=whatever", "s=../omega"]) assert.deepEqual(at(q), { name: "index" });
});

test("the address of a view opens that view", () => {
  const views: View2[] = [{ name: "index" }, { name: "article", id: "extra-3" }, { name: "calendar" }, { name: "about" }, { name: "about", part: "medicines" }, { name: "about", part: "context" }, { name: "article", id: "omega", check: true }, { name: "family" }, { name: "family-preview" }, { name: "review" }, { name: "add" }];
  for (const v of views) assert.deepEqual(at(hrefOf(v).split("?")[1] ?? ""), v);
});
