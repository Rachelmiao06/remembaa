#!/usr/bin/env python3
"""One-off probes: media files, pagination, errors, off-market events. Cached like everything else."""
import json
from dsld import get, head, search, label

print("-- media")
for i in (321716, 295321, 307738, 239474, 256937, 83155):
    print(i, {k: v for k, v in head(f"https://api.ods.od.nih.gov/dsld/s3/pdf/{i}.pdf").items() if k in ("status", "type", "bytes", "magic", "ms")})
for u in ("https://api.ods.od.nih.gov/dsld/s3/pdf/thumbnails/321716.jpg", "https://api.ods.od.nih.gov/dsld/s3/thumbnails/321716_thumbnail.jpg",
          "https://api.ods.od.nih.gov/dsld/s3/pdf/321716_thumbnail.jpg"):
    print(u.split("/dsld/")[1], {k: v for k, v in head(u).items() if k in ("status", "type", "bytes", "ms")})

print("-- pagination")
for frm, size in ((0, 1), (0, 1000), (5000, 10), (9990, 10), (10000, 10)):
    s, b = search("*", size, frm, brand="Nature Made") if size == 1000 else search("*", size, frm)
    print(f"from={frm} size={size} http={s}", "returned", len(b.get("hits", [])) if isinstance(b, dict) else str(b)[:160],
          "total", (b.get("stats") or b.get("total")) if isinstance(b, dict) else "")

print("-- errors")
for path in ("/v9/label/999999999", "/v9/label/abc", "/v9/search-filter", "/v9/search-filter?q=", "/v9/nothing-here"):
    s, b = get(path)
    print(path, s, str(b)[:200])

print("-- off-market label events")
for i in (239474, 178378, 265078):
    s, b = label(i)
    print(i, b["offMarket"], b["entryDate"], b["events"], "pdf:", b["pdf"])
print("-- counts")
for st in (2, 1, 0):
    s, b = search("*", 1, status=st)
    print("status", st, (b.get("stats") or b.get("total")))
