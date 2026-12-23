#!/usr/bin/env python3
"""Reads results.json (from match.py) and prints: ingredient rows of the best label,
and what differs between label versions of the same product + count."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(os.path.join(HERE, "results.json")))


def fmt(r):
    q = "" if r["quantity"] is None else f"{r['operator'] or ''}{r['quantity']:g} {r['unit']}".replace("=", "")
    dv = f" ({r['dvPercent']:g}% DV)" if r["dvPercent"] is not None else ""
    forms = f" [{'; '.join(r['forms'])}]" if r["forms"] else ""
    return f"{'  ' * r['depth']}{r['name']}: {q or 'NO AMOUNT'}{dv}{forms}"


def sig(f):
    return {r["name"]: (r["quantity"], r["unit"]) for r in f["rows"]}


def main():
    for k in (sys.argv[1:] or R):
        r = R[k]
        labs = list(r["labels"].values())
        if not labs:
            print(f"\n## {k}: no label fetched ({r['bestLevel']})"); continue
        f = labs[0]
        print(f"\n## {k}: {f['id']} {f['brand']} {f['name']} {f['net']} entered {f['entryDate']} off={f['offMarket']}")
        print("   serving:", f["servingSizes"], "| per container:", f["servingsPerContainer"])
        for row in f["rows"][: (60 if len(sys.argv) > 1 else 14)]:
            print("   ", fmt(row))
        print("   other:", ", ".join(f["otherIngredients"])[:200])
        for g in labs[1:]:
            lv = next((c["level"] for c in r["candidates"] if c["id"] == g["id"]), "?")
            a, b = sig(f), sig(g)
            diff = [f"{n}: {b.get(n)} -> {a.get(n)}" for n in sorted(set(a) | set(b)) if a.get(n) != b.get(n)]
            print(f"   vs {g['id']} ({lv}, {g['entryDate']}, off={g['offMarket']}, {g['net']}, upc {g['upc']}, ver {g['versionCode']}): {len(diff)} row differences")
            for d in diff[:8]: print("        ", d)
            if (g["directions"] != f["directions"]): print("         directions then:", g["directions"])


if __name__ == "__main__":
    main()
