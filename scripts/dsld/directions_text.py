#!/usr/bin/env python3
"""Hands the directions of every label in the full DSLD download to build_directions.mjs, as JSON lines on standard output.

    python3 scripts/dsld/directions_text.py [zip] | node scripts/dsld/build_directions.mjs

Same zip as build_index.py (CC0 1.0, one download, no key). Nothing is interpreted here.
"""
import json, pathlib, re, sys, zipfile
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from build_index import ZIP, rows

z = zipfile.ZipFile(sys.argv[1] if len(sys.argv) > 1 else ZIP)
readme = z.read("DSLD-full-database-CSV/ReadMe_1.csv").decode("utf-8-sig")
print(json.dumps({"dataDate": re.search(r"Date of download,(\d{4}-\d\d-\d\d)", readme)[1]}))
for r in rows(z, "ProductOverview"):
    print(json.dumps([int(r["DSLD ID"]), r["Date Entered into DSLD"][:4], r["Market Status"] != "On Market", r["Serving Size"], r["Suggested Use"]]))
