#!/usr/bin/env python3
"""Matching procedure: photo-style input (brand, name, strength, count, form) -> DSLD
candidates, each with a reasoned match level. No scores are invented: every level is a rule.

Levels (first rule that applies):
  exact-label        name, form, count and strength all agree, and no newer label with the
                     same name + count exists. Still NOT verified: the person checks the bottle.
  different-version  name, form, count, strength agree, but a newer label of it exists
                     (or this one is off market while a newer one is on market).
  different-count    name, form and strength agree; the package count differs.
  same-brand         the brand matches, the product (name, strength or form) does not.
  none               nothing under this brand (or the brand itself is unknown to DSLD).

  python3 match.py            # all products in test-set.json -> results.json
  python3 match.py omega mag  # some
"""
import json, os, re, sys
from dsld import search, label, get

HERE = os.path.dirname(os.path.abspath(__file__))
FILLER = set("multi multivitamin multivitamins multiple whole food formula supplement dietary softgels softgel "
             "capsules capsule tablets tablet caps veggie vegetarian vitamin the and of for a mg mcg iu "
             "liquid mini usp".split())
FLAVOR = set("lemon orange strawberry cherry berry grape mint peach mango unflavored flavor original natural "
             "citrus raspberry lime tropical fruit".split())
FORMS = {"tablet": ["Tablet or Pill"], "capsule": ["Capsule", "Softgel Capsule"], "softgel": ["Softgel Capsule", "Capsule"],
         "gummy": ["Gummy or Jelly"], "liquid": ["Liquid"], "powder": ["Powder"]}
STRENGTH = re.compile(r"(\d[\d,]*\.?\d*)\s*(mg|mcg|iu|g|billion)\b", re.I)


def strengths(text):
    return {(m.group(1).replace(",", ""), m.group(2).lower()) for m in STRENGTH.finditer(text or "")}


def tokens(name, brand=""):
    """Significant tokens of brand + name (DSLD often moves a sub-brand such as "Vitamin Code"
    into brandName), plus flavours and strengths."""
    s = ((brand or "") + " " + (name or "")).lower().replace("’", "'")
    st = strengths(s)
    s = STRENGTH.sub(" ", s)
    s = re.sub(r"\bwom[ae]n'?s?\b", "women", s)
    s = re.sub(r"\bm[ae]n'?s\b", "men", s)
    s = re.sub(r"'s\b", "", s)
    toks = re.findall(r"[a-z0-9]+\+?", s.replace("-", " ").replace("/", " "))
    out, flav = set(), set()
    for t in toks:
        if re.fullmatch(r"\d{3,}", t):           # bare "200" in "Theanine 200": a strength without unit
            st.add((t, ""))
        elif t in FLAVOR:
            flav.add(t)
        elif t not in FILLER:
            out.add(t)
    return out, flav, st


def strength_agrees(a, b):
    """True/False/None(unknown). Numbers must meet; units must meet when both are given."""
    if not a or not b:
        return None
    return any(x[0] == y[0] and (not x[1] or not y[1] or x[1] == y[1]) for x in a for y in b)


def count_of(src):
    for n in src.get("netContents") or []:
        u = (n.get("unit") or "").lower()
        if not re.search(r"oz|ml|gram|pound|ounce|lb", u):
            return n.get("quantity")
    return None


def total(b):
    t = (b.get("stats") or {}).get("count")
    if t is None:
        t = b.get("total")
        t = t.get("value") if isinstance(t, dict) else t
    return t


def retrieve(brand, name):
    """Brand filter + name as query (all statuses, then on-market only), then the quoted
    phrase (finds labels that print the name anywhere, e.g. in a statement)."""
    seen, log = {}, []
    for tag, q, extra in (("name+brand", name, {}), ("name+brand on-market", name, {"status": 1}),
                          ("quoted+brand", f'"{name}"', {})):
        s, b = search(q, 100, brand=brand, **extra)
        hits = b.get("hits", []) if isinstance(b, dict) else []
        log.append({"query": tag, "http": s, "total": total(b) if isinstance(b, dict) else None, "returned": len(hits)})
        for h in hits:
            seen.setdefault(h["_id"], h["_source"])
            if tag == "quoted+brand":
                seen[h["_id"]]["_phrase"] = True
    return seen, log


def classify(t, seen):
    qn, qf, qs = tokens(t["name"], t["brand"])
    qs |= strengths(t.get("strength", ""))
    cands = []
    for i, s in seen.items():
        cn, cf, cs = tokens(s.get("fullName", ""), s.get("brandName", ""))
        name_same = qn == cn
        via = "name"
        flavor_ok = not (qf and cf and not (qf & cf))
        st = strength_agrees(qs, cs)
        form = (s.get("physicalState") or {}).get("langualCodeDescription", "")
        form_ok = form in FORMS.get(t.get("form", ""), [form])
        why = []
        if not name_same: why.append("name differs")
        if not flavor_ok: why.append("flavour differs")
        if st is False: why.append("strength in the name differs")
        if not form_ok: why.append(f"form differs ({form})")
        cands.append({"id": int(i), "brand": s.get("brandName"), "name": s.get("fullName"), "count": count_of(s),
                      "net": "; ".join(n.get("display", "") for n in s.get("netContents") or []), "form": form,
                      "offMarket": bool(s.get("offMarket")), "entryDate": s.get("entryDate", ""),
                      "same": not why, "via": via, "why": why, "strengthInName": st,
                      "overlap": len(qn & cn) / max(1, len(qn | cn))})
    same = [c for c in cands if c["same"]]
    if not same and len(tokens(t["name"])[0]) >= 3:
        # Fallback: no label carries this name, but some print the exact phrase somewhere on the
        # label (DSLD files BioSil's "Advanced Collagen Generator" under "Hair - Skin - Nails").
        # Only for names of three or more significant words; such a candidate is never "exact-label".
        for c in cands:
            if seen[str(c["id"])].get("_phrase") and c["why"] == ["name differs"]:
                c["same"], c["via"], c["why"] = True, "phrase", []
        same = [c for c in cands if c["same"]]
    for c in same:
        if c["count"] == t.get("count"):
            newer = [o for o in same if o["count"] == c["count"] and o is not c and
                     ((o["offMarket"], o["entryDate"]) < (c["offMarket"], "") or
                      (o["offMarket"] == c["offMarket"] and o["entryDate"] > c["entryDate"]))]
            c["level"] = "different-version" if (newer or c["via"] == "phrase") else "exact-label"
        else:
            c["level"] = "different-count"
    for c in cands:
        c.setdefault("level", "same-brand")
    order = {"exact-label": 0, "different-version": 1, "different-count": 2, "same-brand": 3}
    cands.sort(key=lambda c: (order[c["level"]], c["offMarket"], -c["overlap"], c["entryDate"] and -int(c["entryDate"].replace("-", ""))))
    return cands


def flat_rows(rows, depth=0):
    for r in rows or []:
        q = (r.get("quantity") or [{}])[0]
        dv = (q.get("dailyValueTargetGroup") or [{}])[0]
        yield {"name": r.get("name"), "depth": depth, "category": r.get("category"), "group": r.get("ingredientGroup"),
               "operator": q.get("operator"), "quantity": q.get("quantity"), "unit": q.get("unit"),
               "perServingOf": f"{q.get('servingSizeQuantity')} {q.get('servingSizeUnit')}" if q else None,
               "dvPercent": dv.get("percent"), "dvNote": dv.get("footnote"), "notes": r.get("notes") or "",
               "forms": [((f.get("prefix") or "") + " " + f.get("name", "")).strip() for f in r.get("forms") or []]}
        yield from flat_rows(r.get("nestedRows"), depth + 1)


def facts(b):
    """The parts of a label the app would use."""
    st = b.get("statements") or []
    pick = lambda pre: [s["notes"].replace("\r\n", " ").strip() for s in st if s["type"].startswith(pre)]
    rel = {}
    for r in b.get("labelRelationships") or []:
        rel[r["type"]] = rel.get(r["type"], 0) + 1
    rows = list(flat_rows(b.get("ingredientRows")))
    return {"id": b["id"], "brand": b.get("brandName"), "name": b.get("fullName"), "upc": b.get("upcSku"),
            "versionCode": b.get("productVersionCode"), "entryDate": b.get("entryDate"), "offMarket": bool(b.get("offMarket")),
            "events": b.get("events"), "net": [n.get("display") for n in b.get("netContents") or []],
            "form": (b.get("physicalState") or {}).get("langualCodeDescription"),
            "servingsPerContainer": b.get("servingsPerContainer"),
            "servingSizes": [{k: s.get(k) for k in ("minQuantity", "maxQuantity", "unit", "minDailyServings", "maxDailyServings", "notes")} for s in b.get("servingSizes") or []],
            "rows": rows, "blendsWithoutAmounts": [r["name"] for r in rows if r["depth"] > 0 and r["quantity"] in (None, 0) and r["category"] not in ("fat", "sugars")][:40],
            "otherIngredients": [i.get("name") for i in (b.get("otheringredients") or {}).get("ingredients") or []],
            "directions": pick("Suggested"), "warnings": pick("Precautions"), "storage": pick("Storage"),
            "pdf": f"https://api.ods.od.nih.gov/dsld/s3/pdf/{b['id']}.pdf" if b.get("pdf") else None,
            "thumbnail": b.get("thumbnail") or None, "page": f"https://dsld.od.nih.gov/label/{b['id']}",
            "relationships": rel, "relatedIds": [r["labelId"] for r in b.get("labelRelationships") or []]}


def run(t, detail=True):
    seen, log = retrieve(t["brand"], t["name"])
    cands = classify(t, seen)
    levels = {}
    for c in cands:
        levels[c["level"]] = levels.get(c["level"], 0) + 1
    best = cands[0]["level"] if cands else "none"
    out = {"input": t, "queries": log, "bestLevel": best, "levelCounts": levels,
           "candidates": [c for c in cands if c["level"] != "same-brand"][:40] + [c for c in cands if c["level"] == "same-brand"][:5],
           "labels": {}}
    if detail:
        want = [c["id"] for c in cands if c["level"] == "exact-label"][:1] + \
               [c["id"] for c in cands if c["level"] == "different-version"][:3] + \
               [c["id"] for c in cands if c["level"] == "different-count"][:2]
        for i in want:
            s, b = label(i)
            if s == 200 and isinstance(b, dict):
                out["labels"][str(i)] = facts(b)
    return out


def main():
    tests = json.load(open(os.path.join(HERE, "test-set.json")))
    only = sys.argv[1:]
    res_path = os.path.join(HERE, "results.json")
    results = json.load(open(res_path)) if os.path.exists(res_path) else {}
    for t in tests:
        if only and t["key"] not in only:
            continue
        r = run(t)
        results[t["key"]] = r
        print(f"\n=== {t['key']}: {t['brand']} | {t['name']} | {t.get('strength','')} | {t.get('count')} {t.get('form')}")
        print("   queries:", "; ".join(f"{q['query']}={q['total']}" for q in r["queries"]), "| best:", r["bestLevel"], r["levelCounts"])
        for c in r["candidates"][:14]:
            print(f"   {c['level']:<17} {c['id']:>6} {'OFF' if c['offMarket'] else 'on '} {c['entryDate']} | {c['brand']} | {c['name']} | {c['net']} | {'; '.join(c['why'])}{' [listed under another name; the phrase is printed on the label]' if c['via']!='name' else ''}")
    json.dump(results, open(res_path, "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
