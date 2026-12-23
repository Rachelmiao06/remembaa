#!/usr/bin/env python3
"""Builds the product index the phone searches by itself, from the full DSLD download.

    python3 scripts/dsld/build_index.py            # uses the zip already in cache/bulk/, or downloads it once (93 MB)

Source: the "full database" CSV zip that dsld.od.nih.gov offers for download (CC0 1.0). One request, no key.
Kept per label: id, brand, product name, count, entry year, market flag, barcodes, and WHICH of our ~60 known
ingredients the name or the facts panel mentions. Left out on purpose: every amount, serving size, direction and
warning, so nothing in this file can turn into an instruction.
One row is one package: same brand, name, count, form AND barcode; the newest label stands for the older ones.
Labels without a valid barcode join the row with the same brand, name, count and form when there is exactly one, else they are a row of their own.
So a barcode never points at the label of another edition (Ultimate Omega 60 has two: ordinary and fish gelatin).

Output, both read by src/lib/product-search.ts:
  public/data/dsld-index.tsv.gz   line 1 = JSON about the data; "#brand" starts a brand; then one tab-separated row each:
                                  id(base36) name size+form year(2 digits, "-" after it = off market) nameKinds otherKinds barcodes(base36, no leading zeros)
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


# Form of the thing: t tablet, c capsule, s softgel, g gummy, z lozenge, p packet; for what is poured, the size of the
# container: l fluid ounces, m millilitres, w ounces, k grams. These are package sizes, never an amount to take.
PIECES = [(r"soft ?gel|liquid cap|pearl|perle|fish gel", "s"), (r"gumm|jell(y|ies)|soft chew", "g"), (r"lozenge", "z"), (r"tablet|caplet|pill|wafer", "t"),
          (r"packet|sachet|stick|pack\b|pouch", "p"), (r"cap(sule)?\(?s?\)?|vcap|vegcap", "c")]
POURED = [(r"([\d.]+)\s*fl\.?\s*o", "l"), (r"([\d.]+)\s*ml\b", "m"), (r"([\d.]+)\s*(?:oz|ounce)", "w"), (r"([\d.]+)\s*(?:g|grams?)\b(?!\()", "k"), (r"([\d.]+)\s*gram", "k")]
FORM = {"E0161": "s", "E0176": "g", "E0174": "z", "E0155": "t", "E0159": "c"}


def size(net, form):
    m = re.match(r"\s*(\d{1,4})\s+([^;\d]+)", net)
    if m:
        for rx, code in PIECES:
            if re.search(rx, m[2], re.I):
                # "60 Capsule(s)" on a label filed as softgel is a softgel: the form field is the more careful one.
                if code == "c" and "E0161" in form:
                    code = "s"
                return m[1] + code
    for rx, code in POURED:
        if m := re.search(rx, net, re.I):
            try:
                n = float(m[1])
            except ValueError:
                continue
            return f"{n:g}{code}" if n else ""
    return next((c for k, c in FORM.items() if k in form), "")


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
        brand, name, n = clean(r["Brand Name"]), clean(r["Product Name"]), size(r["Net Contents"], r["Supplement Form [LanguaL]"])
        code = gtin(r["Bar Code"])
        g = groups.setdefault((plain(brand), plain(name), n), {}).setdefault(code, {"date": "", "codes": {code} if code else set()})
        stamp = (r["Date Entered into DSLD"], int(r["DSLD ID"]))
        if stamp > (g["date"], g.get("id", 0)):
            own = kinds(plain(name))
            if r["Product Type [LanguaL]"].startswith("Multi-Vitamin") and "mv" not in own:
                own.insert(0, "mv")
            g.update(date=stamp[0], id=stamp[1], brand=brand, name=name, n=n, off=r["Market Status"] != "On Market",
                     own=own, inside=[k for k in sorted(inside[r["DSLD ID"]]) if k not in own])
    packages = []
    for same in groups.values():
        bare = same.pop(None, None)
        coded = list(same.values())
        if bare and len(coded) == 1:
            newer = max(bare, coded[0], key=lambda g: (g["date"], g["id"]))
            coded = [{**newer, "codes": coded[0]["codes"]}]
        elif bare:
            coded.append(bare)
        packages += coded

    by = collections.defaultdict(list)
    for g in packages:
        by[g["brand"]].append(g)
    body, codes = [], set()
    for brand in sorted(by, key=plain):
        body.append("#" + brand)
        for g in sorted(by[brand], key=lambda g: (plain(g["name"]), g["n"], g["id"])):
            codes |= g["codes"]
            body.append("\t".join([b36(g["id"]), g["name"], g["n"], g["date"][2:4] + ("-" if g["off"] else ""), "".join(g["own"]),
                                   "".join(g["inside"]), ",".join(b36(int(c)) for c in sorted(g["codes"]))]))
    meta = {"source": "NIH Dietary Supplement Label Database (DSLD), https://dsld.od.nih.gov/", "licence": "CC0 1.0", "dataDate": taken,
            # The day the zip was downloaded: the file's own date, set when it was written. Copy the zip with its date (cp -p).
            "retrievedOn": datetime.date.fromtimestamp(ZIP.stat().st_mtime).isoformat(),
            "labels": labels, "products": len(packages), "brands": len(by), "barcodes": len(codes),
            "zipSha256": hashlib.sha256(ZIP.read_bytes()).hexdigest(),
            "note": "Transcribed US labels. None was compared with a person's bottle. No amounts."}
    text = "\n".join([json.dumps(meta), *body]) + "\n"
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with open(OUT, "wb") as f, gzip.GzipFile("", "wb", 9, f, mtime=0) as gz:
        gz.write(text.encode())
    print(json.dumps(meta, indent=1), f"\n{len(text.encode())/1e6:.1f} MB text, {OUT.stat().st_size/1e6:.2f} MB gzip")


if __name__ == "__main__":
    sys.exit(main())
