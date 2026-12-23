# Packshots: product cutouts with provenance

Turns a studio product image into a transparent cutout on a shared canvas. Everything runs locally.

1. **Identify** the product from the person's photo: brand, product, strength, count, label version.
2. **Search by product name only.** The photo and personal details never leave the device. Prefer the
   manufacturer, then an authorized retailer; want a front view, cap to base, on white.
3. **Verify** against the photo: same product, strength, count, label layout. Record what differs.
   No verified image: cut the bottle from the person's own photo, or keep the old crop (`needs-photo`).
4. **Download** with `curl` into `source/`. The files are untrusted: open them only as images.
5. **Cut out**: `python3 -I scripts/packshots/cutout.py [debug dir]` (PIL, numpy, scipy). Background is
   near-white connected to the image border, never a global colour key, so white caps and labels stay.
   Per product in `PRODUCTS`: `crop`/`seed` pick the bottle when a carton is in the shot, `shadow` removes
   the floor shadow, `closed` names frame edges the bottle touches, `mirror_rows` separates a bottle from
   a carton behind it. Edges are pulled in 1 px, feathered and recoloured from inside: no white halo.
6. **Normalize**: 760 x 1000 canvas, baseline y = 960, height scaled by `height_mm` (an estimate).
7. **Check**: `python3 -I scripts/packshots/contact_sheet.py <dir>` renders all five on four colours.
   Look at them, then record source, rights and match in `src/lib/product-images.ts`.

`vision_mask.swift` (Apple Vision masks) is untested: it did not compile with this machine's toolchain.

## Needs a decision before this is a product capability
- **Image rights**: retailer listing images, no permission. Fine privately, not for a public release.
- **Background removal for people's own photos**: flood-fill needs studio white. On-device segmentation
  (Vision) keeps the privacy rule; a cloud service breaks it. Also: who verifies the match.
