#!/usr/bin/env python3
"""Run the query strategies for every test product and print compact candidate lists.
Reads test-set.json. All responses come from / go to cache/."""
import json, os, sys
from dsld import get, search

HERE = os.path.dirname(os.path.abspath(__file__))
TESTS = json.load(open(os.path.join(HERE, "test-set.json")))


def total(b):
    t = b.get("stats", {}).get("count") if isinstance(b, dict) else None
    if t is None and isinstance(b, dict):
        t = b.get("total")
        if isinstance(t, dict):
            t = t.get("value")
    return t


def row(h):
    s = h.get("_source", {})
    nc = "; ".join(n.get("display", "") for n in s.get("netContents", []) or [])
    return f"  {h['_id']:>7} {'OFF' if s.get('offMarket') else 'on '} {s.get('entryDate','')} | {s.get('brandName','')} | {s.get('fullName','')} | {nc} | {(s.get('physicalState') or {}).get('langualCodeDescription','')}"


def show(tag, status, b, n=8):
    if not isinstance(b, dict):
        print(f" [{tag}] HTTP {status} non-json: {str(b)[:120]}")
        return
    hits = b.get("hits", [])
    print(f" [{tag}] HTTP {status} total={total(b)} returned={len(hits)}")
    for h in hits[:n]:
        print(row(h))


def main():
  only = sys.argv[1:]
  for t in TESTS:
      if only and t["key"] not in only:
          continue
      print(f"\n=== {t['key']}: {t['brand']} / {t['name']} / {t.get('strength','')} / {t.get('count','')} {t.get('form','')}")
      b, n = t["brand"], t["name"]
      show("A free text: brand + name", *search(f"{b} {n}", 10))
      show("B q=name, brand filter", *search(n, 25, brand=b), n=25)
      show("C quoted name, brand filter", *search(f'"{n}"', 25, brand=b), n=25)
      show("D B + status=1 (on market)", *search(n, 25, brand=b, status=1), n=25)


if __name__ == "__main__":
    main()
