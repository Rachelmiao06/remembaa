#!/usr/bin/env python3
"""Builds the product index the phone searches by itself, from the full DSLD download.

    python3 scripts/dsld/build_index.py            # uses the zip already in cache/bulk/, or downloads it once (93 MB)

Source: the "full database" CSV zip that dsld.od.nih.gov offers for download (CC0 1.0). One request, no key.
Kept per label: id, brand, product name, count, entry year, market flag, barcodes, and WHICH of our ~60 known
ingredients the name or the facts panel mentions. Left out on purpose: every amount, serving size, direction and
warning, so nothing in this file can turn into an instruction.
Labels with the same brand, name and count are one row: the newest label, with the barcodes of all of them.

Output, both read by src/lib/product-search.ts:
  public/data/dsld-index.tsv.gz   line 1 = JSON about the data; "#brand" starts a brand; then one tab-separated row each:
                                  id(base36) name count+unit year(2 digits, "-" after it = off market) nameKinds otherKinds barcodes(base36, no leading zeros)
"""
import csv, collections, datetime, gzip, hashlib, io, json, pathlib, re, sys, unicodedata, urllib.request, zipfile

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
URL = "https://api.ods.od.nih.gov/dsld/s3/data/DSLD-full-database-CSV.zip"
ZIP = HERE / "cache" / "bulk" / "DSLD-full-database-CSV.zip"
OUT = ROOT / "public" / "data" / "dsld-index.tsv.gz"
TERMS = json.loads((ROOT / "src/lib/product-terms.json").read_text())
DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz"


def b36(n):
    s = ""
    while n:
        n, r = divmod(n, 36)
        s = DIGITS[r] + s
    return s or "0"


def plain(t):
    t = unicodedata.normalize("NFKD", t.lower()).replace("’", "'")
    return "".join(c for c in t if not unicodedata.combining(c))


def gtin(raw):
    """The number as an integer string without leading zeros, only when its check digit is right."""
    d = re.sub(r"[\s-]", "", raw)
    if not d.isdigit() or len(d) not in (8, 12, 13, 14):
        return None
    if sum(int(c) * (3 if i % 2 else 1) for i, c in enumerate(reversed(d))) % 10 or not int(d):
        return None
    return d.lstrip("0")


UNITS = [(r"tablet|caplet|pill|lozenge|wafer", "t"), (r"capsule|softgel|soft gel|vcap|gelcap|liquid cap|perle", "c"),
         (r"gumm|chew|piece", "g"), (r"packet|sachet|stick|pack", "p")]


def count(net):
    m = re.match(r"\s*(\d{1,4})\s+([^;\d]+)", net)
    if m:
        for rx, code in UNITS:
            if re.search(rx, m[2], re.I):
                return m[1] + code
    return ""


KINDS = [(k["code"], re.compile("|".join(f"(?:{r})" for r in k["label"]))) for k in TERMS["kinds"]]


def kinds(text):
    """Codes in the order the text mentions them."""
    hits = [(m.start(), code) for code, rx in KINDS if (m := rx.search(text))]
    return [code for _, code in sorted(hits)]


def rows(z, stem):
    for i in range(1, 100):
        name = f"DSLD-full-database-CSV/{stem}_{i}.csv"
        if name not in z.namelist():
            return
        with z.open(name) as f:
            yield from csv.DictReader(io.TextIOWrapper(f, "utf-8-sig", errors="replace"))


def clean(t):
    return re.sub(r"\s+", " ", t).strip()


def main():
    if not ZIP.exists():
        ZIP.parent.mkdir(parents=True, exist_ok=True)
        print("downloading", URL)
        req = urllib.request.Request(URL, headers={"User-Agent": "dsld-index-build/1.0"})
        with urllib.request.urlopen(req, timeout=600) as r, open(ZIP, "wb") as f:
            while chunk := r.read(1 << 20):
                f.write(chunk)
    z = zipfile.ZipFile(ZIP)
    readme = z.read("DSLD-full-database-CSV/ReadMe_1.csv").decode("utf-8-sig")
    taken = re.search(r"Date of download,(\d{4}-\d\d-\d\d)", readme)[1]

    inside = collections.defaultdict(set)
    seen = {}
    for r in rows(z, "DietarySupplementFacts"):
        t = r["Ingredient"]
        if t not in seen:
            seen[t] = kinds(plain(t))
        inside[r["DSLD ID"]].update(seen[t])

    groups, labels = {}, 0
    for r in rows(z, "ProductOverview"):
        labels += 1
        brand, name, n = clean(r["Brand Name"]), clean(r["Product Name"]), count(r["Net Contents"])
        g = groups.setdefault((plain(brand), plain(name), n), {"date": "", "codes": set()})
        code = gtin(r["Bar Code"])
        if code:
            g["codes"].add(code)
        stamp = (r["Date Entered into DSLD"], int(r["DSLD ID"]))
        if stamp > (g["date"], g.get("id", 0)):
            own = kinds(plain(name))
            if r["Product Type [LanguaL]"].startswith("Multi-Vitamin") and "mv" not in own:
                own.insert(0, "mv")
            g.update(date=stamp[0], id=stamp[1], brand=brand, name=name, n=n, off=r["Market Status"] != "On Market",
                     own=own, inside=[k for k in sorted(inside[r["DSLD ID"]]) if k not in own])

    by = collections.defaultdict(list)
    for g in groups.values():
        by[g["brand"]].append(g)
    body, codes = [], set()
    for brand in sorted(by, key=plain):
        body.append("#" + brand)
        for g in sorted(by[brand], key=lambda g: (plain(g["name"]), g["n"], g["id"])):
            codes |= g["codes"]
            body.append("\t".join([b36(g["id"]), g["name"], g["n"], g["date"][2:4] + ("-" if g["off"] else ""), "".join(g["own"]),
                                   "".join(g["inside"]), ",".join(b36(int(c)) for c in sorted(g["codes"]))]))
    meta = {"source": "NIH Dietary Supplement Label Database (DSLD), https://dsld.od.nih.gov/", "licence": "CC0 1.0", "dataDate": taken,
            "labels": labels, "products": len(groups), "brands": len(by), "barcodes": len(codes),
            "zipSha256": hashlib.sha256(ZIP.read_bytes()).hexdigest(),
            "note": "Transcribed US labels. None was compared with a person's bottle. No amounts."}
    text = "\n".join([json.dumps(meta), *body]) + "\n"
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with open(OUT, "wb") as f, gzip.GzipFile("", "wb", 9, f, mtime=0) as gz:
        gz.write(text.encode())
    print(json.dumps(meta, indent=1), f"\n{len(text.encode())/1e6:.1f} MB text, {OUT.stat().st_size/1e6:.2f} MB gzip")


if __name__ == "__main__":
    sys.exit(main())
