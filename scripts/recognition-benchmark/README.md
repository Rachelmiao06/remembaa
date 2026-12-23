# scripts/recognition-benchmark

77 cases (and one added later, scored with `--split added`; 47 pictures, 20 typed names and pasted texts, made barcodes) against the app's own search code. Results and limits: `docs/research/12-recognition-gap-and-benchmark.md`.

| File | What it does |
|---|---|
| `manifest.json` | Every case: input type, category, split, source and licence, checksum, the right DSLD ids (empty: not in the data). |
| `prepare.py` | Fetches the pictures, checks the checksums, makes the hard and group pictures, reads the text. Everything goes to `.cache/`, which is not in git. |
| `ocr.m` | Text reader: Apple Vision on this Mac (built into macOS, no download). Needs `clang`. |
| `read-page.ts` | Reads the pictures with the reader inside the app instead. Then `run.ts --page` scores it. |
| `run.ts` | Scores what a person would be offered. `before.ts` and `after.ts` load the two versions of the code. |

```
python3 scripts/recognition-benchmark/prepare.py            # Pillow and PyMuPDF
node scripts/recognition-benchmark/run.ts --list            # also: --split tune, --split holdout
```

For `--before`, unpack the code of commit 112bd6c first:

```
B=scripts/recognition-benchmark/.cache/before; mkdir -p $B
for f in product-search.ts barcode.ts product-terms.json; do git show 112bd6c:src/lib/$f > $B/$f; done
git show 112bd6c:public/data/dsld-index.tsv.gz > $B/index.gz
```

Pictures: Open Food Facts (CC BY-SA), Wikimedia Commons (licence per file in the manifest), NIH label scans, and this project's own packshots. One case (`group-hers`) uses the owner's own photo that is already in `docs/reference/`; it is never sent anywhere.
The holdout was scored once with frozen code. It has been looked at since, so new claims need new pictures.
