# scripts/dsld: NIH DSLD validation

Scripts behind `docs/research/08-dsld-validation.md` and `docs/design/dsld-demo.html`. Run 2026-12-22.
Python 3 standard library only. No key. Nothing here is imported by the app.

| File | What it does |
|---|---|
| `dsld.py` | Client for `https://api.ods.od.nih.gov/dsld/`. At most one request a second, every response cached in `cache/` and reused, every network request logged to `cache/_log.jsonl` (url, status, ms, bytes). |
| `test-set.json` | The 18 products: 5 existing, 13 not seen before (one invented, one Chinese-market brand). |
| `probe.py` | Prints what four query styles return for each product (free text, brand filter, quoted phrase, on-market only). |
| `match.py` | The matching procedure. Brand, name, strength, count and form in; candidates with a rule-based match level out. Writes `results.json`. |
| `analyze.py` | Prints the ingredient rows of the best label and what differs between label versions. |
| `probes.py` | Media files, pagination, error responses, off-market events, totals. |
| `build_demo.py` | Cuts `results.json` down to `public/assets/dsld-demo/demo.json` (23 KB) for the demo page. |
| `cache/` | Raw responses, one JSON file per URL (`url`, `status`, `retrieved`, `ms`, `headers`, `body`), about 22 MB. `_api-docs.html` is the API's own documentation page. |

```
python3 match.py            # all products, from cache when present
python3 match.py omega mag  # some
python3 analyze.py multi
python3 build_demo.py
```

To see the demo: start any static server at the project root (`python3 -m http.server 8765`) and open
`/docs/design/dsld-demo.html`. It reads `demo.json` with `fetch`, so it does not work from `file://`.

Rules kept: only the documented public API and the site's own pages; queries hold brand and product
names only; nothing personal; label PDFs and images are linked, not stored (the media probe read six
PDFs and one thumbnail to measure them and kept only their size and type).

Delete `cache/` to fetch everything again (about 230 requests, four to five minutes).
