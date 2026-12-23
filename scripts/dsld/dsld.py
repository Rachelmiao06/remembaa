#!/usr/bin/env python3
"""Polite, cached client for the public NIH DSLD API (no key).

Every response is cached in cache/ and reused; at most one network request per
second; each network request is logged to cache/_log.jsonl (url, status, ms, bytes).
Queries hold product and brand names only.

  python3 dsld.py search 'Nature Made Vitamin D3' [size] [from]
  python3 dsld.py label 12345
  python3 dsld.py get '/v9/brand-products?q=Thorne&size=5'
"""
import hashlib, json, os, sys, time, urllib.parse, urllib.request, urllib.error

BASE = "https://api.ods.od.nih.gov/dsld"
HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, "cache")
LOG = os.path.join(CACHE, "_log.jsonl")
UA = "dsld-validation-script/1.0 (research; polite; cached)"
_last = [0.0]


def _key(url):
    return hashlib.sha1(url.encode()).hexdigest()[:16]


def get(path, params=None, raw=False):
    """GET BASE+path. Returns (status, parsed json or text). Cached by full URL."""
    url = BASE + path
    if params:
        url += ("&" if "?" in url else "?") + urllib.parse.urlencode(params)
    f = os.path.join(CACHE, _key(url) + ".json")
    if os.path.exists(f):
        with open(f) as fh:
            rec = json.load(fh)
        return rec["status"], rec["body"]
    wait = 1.05 - (time.time() - _last[0])
    if wait > 0:
        time.sleep(wait)
    t0 = time.time()
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    headers = {}
    try:
        with urllib.request.urlopen(req, timeout=40) as r:
            status, data, headers = r.status, r.read(), dict(r.headers)
    except urllib.error.HTTPError as e:
        status, data, headers = e.code, e.read(), dict(e.headers)
    except Exception as e:  # network failure: logged, not cached
        _last[0] = time.time()
        with open(LOG, "a") as fh:
            fh.write(json.dumps({"url": url, "status": "ERR", "error": repr(e), "ms": round((time.time() - t0) * 1000)}) + "\n")
        return 0, None
    _last[0] = time.time()
    ms = round((time.time() - t0) * 1000)
    text = data.decode("utf-8", "replace")
    try:
        body = text if raw else json.loads(text)
    except ValueError:
        body = text
    with open(f, "w") as fh:
        json.dump({"url": url, "status": status, "retrieved": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
                   "ms": ms, "bytes": len(data), "headers": headers, "body": body}, fh, ensure_ascii=False)
    with open(LOG, "a") as fh:
        fh.write(json.dumps({"url": url, "status": status, "ms": ms, "bytes": len(data), "file": os.path.basename(f)}) + "\n")
    return status, body


def search(q, size=20, frm=0, **extra):
    p = {"q": q, "size": size, "from": frm}
    p.update(extra)
    return get("/v9/search-filter", p)


def label(dsld_id):
    return get(f"/v9/label/{dsld_id}")



def head(url):
    """Size and type of a media file without keeping it (GET, body discarded). Cached + logged."""
    f = os.path.join(CACHE, "head-" + _key(url) + ".json")
    if os.path.exists(f):
        return json.load(open(f))
    wait = 1.05 - (time.time() - _last[0])
    if wait > 0:
        time.sleep(wait)
    t0 = time.time()
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=40) as r:
            data = r.read()
            rec = {"url": url, "status": r.status, "type": r.headers.get("Content-Type"), "bytes": len(data), "magic": data[:5].decode("latin1")}
    except urllib.error.HTTPError as e:
        rec = {"url": url, "status": e.code, "type": e.headers.get("Content-Type"), "bytes": 0, "body": e.read()[:200].decode("utf-8", "replace")}
    _last[0] = time.time()
    rec["ms"] = round((time.time() - t0) * 1000)
    json.dump(rec, open(f, "w"))
    with open(LOG, "a") as fh:
        fh.write(json.dumps({"url": url, "status": rec["status"], "ms": rec["ms"], "bytes": rec["bytes"], "file": os.path.basename(f)}) + "\n")
    return rec

if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "search":
        s, b = search(sys.argv[2], *(int(x) for x in sys.argv[3:5]))
    elif cmd == "label":
        s, b = label(sys.argv[2])
    else:
        s, b = get(sys.argv[2])
    print(s)
    print(json.dumps(b, ensure_ascii=False, indent=1)[:6000])
