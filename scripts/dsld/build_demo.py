#!/usr/bin/env python3
"""Cuts results.json down to the small JSON the demo page reads:
public/assets/dsld-demo/demo.json. Only values that came back from DSLD; the Chinese
wording lives in the page."""
import json, os
from dsld import get, label
from match import facts, retrieve, classify

HERE = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(os.path.join(HERE, "results.json")))
OUT = os.path.join(HERE, "..", "..", "public", "assets", "dsld-demo", "demo.json")


def slim(f, keep_rows=None):
    rows = [r for r in f["rows"] if keep_rows is None or r["name"] in keep_rows]
    return {"id": f["id"], "brand": f["brand"], "name": f["name"], "net": f["net"], "form": f["form"], "upc": f["upc"],
            "versionCode": f["versionCode"], "entryDate": f["entryDate"], "offMarket": f["offMarket"],
            "offMarketDate": next((e["date"] for e in f["events"] or [] if e["type"] == "Off Market"), None),
            "serving": f["servingSizes"][0] if f["servingSizes"] else None, "servingsPerContainer": f["servingsPerContainer"],
            "rows": [{k: r[k] for k in ("name", "depth", "quantity", "unit", "dvPercent", "forms")} for r in rows],
            "directions": f["directions"], "warnings": list(dict.fromkeys(f["warnings"])),
            "page": f["page"], "pdf": f"https://api.ods.od.nih.gov/dsld/s3/pdf/{f['id']}.pdf"}


def cand(c):
    return {k: c[k] for k in ("id", "name", "net", "count", "offMarket", "entryDate", "level", "why")}


def pick(key, level, n):
    return [cand(c) for c in R[key]["candidates"] if c["level"] == level][:n]


def one(i):
    return facts(label(i)[1])


v = get("/version")[1]
om = R["omega"]
ALL = classify(om["input"], retrieve(om["input"]["brand"], om["input"]["name"])[0])
OTHER = [cand(c) for c in ALL if c["id"] in (288742, 288740, 288771)]
demo = {
    "note": "Real DSLD responses, cut down by scripts/dsld/build_demo.py. Not checked against any bottle.",
    "retrievedOn": "2026-12-22", "source": "NIH Dietary Supplement Label Database (DSLD), https://dsld.od.nih.gov/",
    "api": {"version": v["version"], "index": v["esIndexProcessed"]},
    "omega": {"input": om["input"], "queries": om["queries"], "levelCounts": om["levelCounts"],
              "candidates": pick("omega", "exact-label", 1) + pick("omega", "different-version", 4) +
                            pick("omega", "different-count", 5) + OTHER,
              "countsOffered": sorted({c["count"] for c in ALL if c["level"] == "different-count" and c["count"]}),
              "label": slim(om["labels"]["321716"], {"Total Omega-3 Fatty Acids", "Eicosapentaenoic Acid", "Docosahexaenoic Acid", "Other Omega-3 Fatty Acids"})},
    "multi": {"input": R["multi"]["input"], "levelCounts": R["multi"]["levelCounts"],
              "versions": [dict(slim(one(i), {"Vitamin K", "Vitamin B12", "Biotin", "Magnesium", "Folate"}), level=lv)
                           for i, lv in ((295321, "exact-label"), (252991, "different-version"), (178378, "different-version"), (38562, "different-version"))]},
    "kirkland": {"input": R["kirkland"]["input"], "levelCounts": R["kirkland"]["levelCounts"], "queries": R["kirkland"]["queries"],
                 "label": slim(R["kirkland"]["labels"]["239474"], {"natural Fish Oil", "Total Omega-3 Fatty Acids", "Eicosapentaenoic Acid", "Docosahexaenoic Acid"})},
    "mag": {"input": R["mag"]["input"], "queries": R["mag"]["queries"], "levelCounts": R["mag"]["levelCounts"],
            "sameBrand": pick("mag", "same-brand", 3)},
    "probiotic": {"input": R["probiotic"]["input"], "label": slim(R["probiotic"]["labels"]["83155"])},
    "fake": {"input": R["fake"]["input"], "queries": R["fake"]["queries"]},
}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(demo, open(OUT, "w"), ensure_ascii=False, indent=1)
print(os.path.getsize(OUT), "bytes")
