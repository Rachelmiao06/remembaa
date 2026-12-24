# Background removal on the device: findings

**Shipped, 2026-12-24: SlimSAM-77.** The evaluation below compared models that keep every object in the picture. A model that is told
where one bottle stands was not among them, and it is what this app needs: it already knows where the words of each bottle are.
Two 8-bit files, 10.3 MB compressed, Apache-2.0, on the engine the reader uses. On the owner's photo all five touching bottles come out whole
and apart, caps included, which no model below managed. One look at the whole photo finds the edges, then one close look at each bottle:
20 s for five bottles on the Mac, one thread, in the background. **Not measured on a real iPhone.** Code: `src/features/recognize/sticker.ts`,
`reader/cutout.ts`, `reader/cut-worker.ts`. Check: `scripts/browser-checks/sticker.mjs`. A bottle that cannot be told apart keeps its rectangle.
Known: the first bottle keeps a sliver of the chat bar that this screenshot shows beside it. Rectangles kept earlier often end below the cap;
their cutouts do too, until a new photo is taken. Tested on one photo with five bottles; more photos are still to be tried.

**Why pictures stayed rectangles in the release of 24 December, and what changed.** Older pictures were looked at once, three seconds after the
page loaded, and only when the cutter had been downloaded before; a try that failed was marked as done for good. Now each picture carries the version
of the cutter that looked at it. Whatever is unfinished or failed is tried again after loading and at each return to the page, at most three times a day,
and the cutter is fetched for it. The original piece is kept (`originalId`) and 重新抠图 starts from it. Seen in Safari on a simulated iPhone, not on a real one.

**Earlier decision, 2026-12-23: not shipped.** What cuts cleanly is 100 MB or more, AGPL or non-commercial; the small free one (U2Net-p) cuts only 5 of 12 photos cleanly. The app keeps the person's own photo, cropped to the bottle, unretouched (`src/features/recognize/crop.ts`, `src/lib/photos.ts`).

Investigation only; nothing is integrated. Gallery: `docs/design/bg-removal.html`. Harness and commands: `scripts/bg-eval/README.md`.
Tested 22 Dec 2026 on an Apple M5 (24 GB, macOS 26.6): 17 photos (13 openly licensed, 4 crops of the owner's photo), all local, mask only.

## Summary

| Candidate | Licence | Download | Time here | iPhone 14 (estimate) | Quality (12 single-product photos) | Self-hosted, private |
|---|---|---|---|---|---|---|
| **ISNet general-use** via onnxruntime-web, WASM | Code Apache-2.0, runtime MIT; DIS5K dataset terms not verified | 179 MB + 15 MB | 2.3 s (4 threads), 6.3 s (1) | 8–15 s | 8 clean, 3 small flaws, 1 fail; crisp edges | Yes |
| **@imgly/background-removal** (same ISNet), fp16 | **AGPL-3.0** or paid | 88 MB + 12–23 MB | 1.9 s WASM, 0.26 s WebGPU | 7–12 s; 1.5–3 s if WebGPU works | Same masks (IoU 0.997) | Yes, with `publicPath` |
| imgly ISNet 8-bit | AGPL-3.0 | 44 MB + 12 MB | 1.3 s | 4.5–8.5 s | Same + speckles on white backgrounds | Yes |
| **RMBG-1.4** (BRIA), onnxruntime-web or Transformers.js | **Non-commercial**; paid otherwise | 88 / 44 MB + 15–30 MB | 0.25 s WebGPU, 2.1 s WASM | 9–16 s; 1.5–3 s WebGPU | 8 clean, 2 fails (kept a hand, a shadow) | Yes |
| U2Net-p | Apache-2.0 | 4.6 MB + 15 MB | 0.4 s | 1–2 s | 5 clean; soft edges, smudges | Yes |
| MODNet | Apache-2.0 | 7–26 MB | 0.1–0.3 s | ~1 s | 1 clean: portrait model, useless here | Yes |
| BiRefNet lite | MIT | 115–224 MB | 6.4 s (Mac CPU) | Not feasible | 9 clean | Mac only: browser ran out of memory |
| **BiRefNet general** (rembg, Mac) | MIT | 973 MB | 11.7 s, 7.7 GB RAM | Not feasible | **11 clean**: the ceiling | Mac only |
| RMBG-2.0 (rembg, Mac) | CC BY-NC | 977 MB | 11.8 s | Not feasible | 9 clean; keeps hands | Mac only |

Time = median per image, end to end. iPhone figures are **estimates, not measurements**: Mac single-thread WASM time × 1.3–2.4 (the A15's two fast cores run at about half the M5's speed); the WebGPU range is a guess.

## What the tests showed
- **Labels stay authentic.** Verified numerically: in every cutout the fully opaque pixels equal the source RGB. Three caveats for the
  build: (1) ISNet's mask is 240–254 inside the bottle, so clamp alpha (≥ 0.9 → 1) or labels are faintly see-through; (2) a canvas
  stores colour × alpha, so soft edge pixels shift slightly (by ≤ 1 where alpha ≥ 240); (3) imgly and Transformers.js convert
  Display P3 iPhone photos to sRGB while decoding (values differ by up to 58; colours look the same).
- **Clutter, glare, patterned cloth, granite, a hand**: handled by ISNet. A faint ghost of fingers remained once.
- **White on light**: bottles were fine. The one real failure: a white box on white went half see-through with ISNet.
- **Shadows**: ISNet kept a base shadow once; RMBG-1.4 kept a large cast shadow once.
- **Several objects**: every model keeps them all. Splitting the mask into pieces works when objects do not touch (box + bottle)
  and fails when they do (her row of five; two bottles on a shelf). A loose crop around one bottle of her photo cut out cleanly.
- **8-bit models** add speckles on plain backgrounds: prefer fp16 or fp32. **WebGPU**: only the imgly ISNet export and RMBG-1.4 ran on it. The openly licensed ISNet and U2Net-p files fail (MaxPool
  `ceil_mode`) in onnxruntime-web 1.21 and 1.31; they need a re-export before they can use the GPU.

## Mobile feasibility
Feasible, but not instant. ISNet at 1024 px should take roughly 8–15 s on an iPhone 14 with WASM, and needs cross-origin
isolation headers for threads. Memory is the open risk: Chrome used 1.0–1.7 GB over a 17-image batch (an upper bound; one photo
needs less), and iOS closes pages that grow too large. Use fp16 weights, resize to ≤ 1600 px first, one photo at a time, in a
worker. The weights are plain files: host them with the app and cache them (Cache Storage), so nothing depends on Hugging Face or a
foreign CDN, and it works offline after the first download. 90–180 MB is a one-time download: ask before fetching on mobile data.
Not verified: any real phone, Safari, Android Chrome, WebGPU on iOS.

## Still needs "take another photo" or a manual pick
Many bottles in one frame; bottles that touch; a bottle far away; a white box on white; strong cast shadows; a hand over the label. The app cannot always tell that a cutout is wrong, so the person confirms every result.

## Platform options not built
- **Apple Vision subject lifting**: no download, but needs a native app (or a Capacitor shell); the Swift script still does not compile here, so quality is untested. Interim trick on iPhone: lift the subject in Photos and import the result (untested).
- **Border flood fill** (`scripts/packshots`): tiny and instant, but only for studio shots on plain white.

## Recommendation, with fallback order
1. **MVP (manually assisted): BiRefNet general on the Mac** via `scripts/bg-eval/run_rembg.py`. Best quality, MIT, 12 s per photo,
   the photo stays on the owner's machine. Costs nothing to adopt now.
2. **In the app: ISNet general-use through onnxruntime-web (WASM, fp16 after a one-time conversion)**, self-hosted, with an alpha
   clamp and a "pick one" step. Same masks as imgly without the AGPL.
3. If phone speed matters more than licence freedom: imgly on WebGPU (AGPL or paid), after a real-device test.
   Not recommended: RMBG-1.4/2.0 (non-commercial), MODNet (wrong kind of model), U2Net-p (rough preview at most).

## Decisions for the owner
- **Licence for a public release**: accept AGPL (the app's source must be published) or pay imgly; or take the Apache/MIT route (2).
  For ISNet, someone must read the DIS5K dataset terms first. BRIA models are out unless paid for.
- **Download size**: is a one-time 90–180 MB model acceptable for users on mobile data in mainland China? If not, native Vision.
- **Is a Mac-side assisted step acceptable during the MVP?** Best cutouts today, no phone risk. And approve a
  **real-device test** (iPhone 14 Safari home-screen app, one Android phone) before choosing 2 or 3.

## UX this implies
- First use: say the photo stays on the phone; show the model download with size and progress; allow "later, on Wi-Fi".
  Processing takes 5–15 s: a real progress state on the photo itself, cancellable, never blocking the rest of setup.
- Result: show the cutout on the butter band beside the original; "looks right" / "try another photo" / **"use the original photo anyway"**.
- Several objects found: "which one is it?" with tappable pieces; if they touch, ask for one bottle alone, closer, on a plain surface.
- Failure (no object, out of memory, timeout): keep the original rectangular photo, no blame, offer to retry later.
