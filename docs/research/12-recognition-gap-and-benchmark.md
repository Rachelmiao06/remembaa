# 12. Recognition: the gap, and a benchmark

2026-12-23. Code: `src/lib/product-search.ts`, `label-index.ts`, `label-text.ts`, `src/features/recognize/`. Benchmark: `scripts/recognition-benchmark/`.
These numbers say how often the right label record is offered. They say nothing about whether a product is safe, suitable or correctly dosed.

## 1. The original experience, step by step

"Photograph several bottles together and understand what they are."

| Step | Today | Missing | Free, on-device way |
|---|---|---|---|
| One photo of several bottles | She can copy the text of a group with the iPhone's own Live Text and paste it | The app cannot read a photo of fronts itself | Live Text needs three steps outside the app. A text reader inside the page (Tesseract) was not run |
| Each bottle found | Brands in the text split it into bottles | Text has no positions. A bottle whose brand is not read vanishes; the screen asks her to count | One photo per bottle |
| Each identified, exact variant | Brand, name, 40+, 2X, form and count narrow it; if several packages fit, she chooses | Many fronts do not say which printing they are | The barcode, which is on the back or side |
| She confirms | Every match is "等你核对" until she says brand, name and count are the same | Not on the add screen yet | Mounting, section 5 |
| Plan | Only a name is passed on, never an amount | The amount still comes from her bottle | None: this stays hers |

Several barcodes in one photo are supported (up to four), but do not solve a group photo: the bars are normally not on the front. That case was not tested with a real photo.
In the simulated photo flow of onboarding, recognition is still a simulation.
A paid vision model would be the shortest way to one-photo-many-bottles. It would send photos to an outside company, so it is not proposed.

**Verdict:** search and single bottles are usable with confirmation. One group photo is not solved: 7 of 12 bottles whose package is in the data were offered correctly, from pasted text.

## 2. What changed

1. **Variants.** One row is now one package. Packages of a product are one offer with a question ("瓶身上写着多少？"), and nothing is chosen in advance. Before, pressing a result stored the newest label of that name.
2. **Names in Chinese.** 28 brand names. For 23 a page was opened and its address is in `product-terms.json`; four of these rest on a brand-listing site (杰诺, 多特倍斯, 诺奥, 生命花园). Unverified, still usable: 新章, 科克兰, 索尔加, 康宝莱, 优莎娜. Twenty more brands are known to be absent and get "我们的标签库里没有…", never a look-alike.
3. **Slips.** At most a small edit distance, always as a question. Numbers and short codes (D3/B3, K1/K2, 200/2000) are never corrected.
4. **Recovery.** Each failure says what happened and gives a next step: retake, type, drop one word, or keep the name as typed.
5. **Levels.** `MatchLevel`: confirmed-by-her, candidate, kind-only, typed.
6. **Pictures.** Only DSLD 307738 (Jarrow Theanine 200, 60) gets a packshot. The other four packshots have no exact label in the data.

## 3. Benchmark

77 cases, 97 bottles or packages asked for: 64 in the data, 33 not. "Before" is commit 112bd6c.

- **exact**: one offer, one package, the right one. **asked**: the right product, and she picks the package. **among**: the right one is in a list of several products.
- **variant**: the right product, but her package is not offered. **wrong**: only other products. **none**: nothing offered.

### Package is in the data (64)

| Input | n | exact | asked | among | variant | wrong | none |
|---|---|---|---|---|---|---|---|
| Front photo, before | 29 | 7 | 0 | 0 | 9 | 1 | 12 |
| Front photo, after | 29 | 11 | 12 | 0 | 0 | 0 | 6 |
| Group photo, before | 12 | 1 | 0 | 0 | 4 | 0 | 7 |
| Group photo, after | 12 | 3 | 4 | 0 | 0 | 0 | 5 |
| Barcode, before | 9 | 2 | 0 | 3 | 0 | 0 | 4 |
| Barcode, after | 9 | 4 | 0 | 2 | 0 | 0 | 3 |
| Typed, before | 14 | 1 | 0 | 7 | 1 | 0 | 5 |
| Typed, after | 14 | 3 | 1 | 10 | 0 | 0 | 0 |
| **All, before** | 64 | 11 | 0 | 10 | 14 | 1 | 28 |
| **All, after** | 64 | 21 | 17 | 12 | 0 | 0 | 14 |

| Category, after | n | exact | asked | among | none |
|---|---|---|---|---|---|
| Her known products | 12 | 4 | 4 | 3 | 1 |
| Unfamiliar | 25 | 10 | 2 | 4 | 9 |
| Similar variants | 15 | 5 | 6 | 4 | 0 |
| Difficult photo | 12 | 2 | 5 | 1 | 4 |

### Package is not in the data (33): nothing can be right

| | variant | wrong | none |
|---|---|---|---|
| Before | 4 | 2 | 27 |
| After | 8 | 0 | 25 |

All seven Chinese-market cases ended in an honest "not found", before and after. The eight "variant" rows show the same product in another size. The screen says her size is missing in only one of them, because in a group photo a number may belong to the bottle beside it. She has to notice it when she compares the count.

### The holdout: the fairer number

39 cases were used to build this, 38 were kept aside. The kept-aside set was scored once with frozen code, then its failures were studied and fixed. Only the first run is an unseen result.

| 35 packages in the data | exact | asked | among | variant | wrong | none | right one offered |
|---|---|---|---|---|---|---|---|
| Before | 5 | 0 | 4 | 7 | 0 | 19 | 9 |
| **First run, unseen** | 8 | 6 | 5 | 0 | 1 | 15 | **19** |
| Final, after studying it | 12 | 6 | 6 | 0 | 0 | 11 | 24 |

Expect new pictures to do more like 19 of 35 than 24 of 35.

### Every wrong product offered

**After**, all in lists beside the right product:
- "健安喜 维生素D3 1000": GNC Calcimate 1000 with Vitamin D-3.
- "多特倍斯 辅酶Q10 100": Doctor's Best Ubiquinol with Kaneka Ubiquinol 100 mg; Best Ubiquinol Featuring Kaneka QH 100 mg; Best Ubiquinol 100 mg. Ubiquinol is a different form.

**First holdout run**, also: Nordic Naturals Omega-3 Purified Fish Oil for another Nordic Omega-3; Centrum Adults for a Centrum of another country; GNC Calcium Plus 1000 with Magnesium & D-3.
**Before**: Nature's Bounty Hair Skin & Nails (two, for the gummies); Centrum Adults (twice) and Centrum Energy; New Chapter Hair Skin & Nails; Nordic Omega-3; Centrum Women Under 50; GNC Calcimate.

Debatable, scored as "variant": for BioSil the data has "Hair - Skin - Nails" and "Collagen Generator Plus", neither with 90 capsules. In the group photo only the first is offered.

## 4. What this does not show

- **No real iPhone.** Text was read by Apple Vision on a Mac, standing in for Live Text. Apple does not say they are the same.
- **No real group photo of her bottles.** `group-five` is composed from packshots; its hard version is a filtered copy. One real cupboard photo is in the set.
- **The difficult photos** are mostly made by blurring, darkening or turning good ones.
- **Small numbers.** One picture moves a row by several points. Seven Chinese-market cases, 9 barcodes in the data, 5 of them real photos.
- **Pictures lean** towards products that people put on Open Food Facts.
- **Not run:** Tesseract, several real barcodes in one photo, a person of 60 doing the copy and paste.
- **Corrected after the first baseline:** which labels count as right for BioSil, New Chapter 40+, GNC D-3, Centrum, Kirkland, Swisse, Blackmores, MuscleTech and "ultimate omega", and barcodes accept every label version of a package. "Before" was scored again with the same corrections. I had seen the text read from the holdout pictures before its first run, not the matches.

Known not to work:
- Two of five real back photos and one hard label: barcode not read.
- Group of five: theanine is missed without a word about it. For the magnesium the screen says that it has nothing.
- Cupboard: NOW, Solaray, Lake Avenue, Spermidine and Swisse are missed.
- Fronts with no readable brand, such as a cropped bottle or a logo.
- Her BioSil 90 and Nordic magnesium glycinate are not in the data. Neither is any 96-count label that is exactly her multivitamin's.
- Labels from China, Australia, Japan and Canada are mostly absent. This data covers the US.

## 5. Mounting on the add screen

`src/features/onboarding2/AddPanel.tsx`, not changed here:
1. Below the kinds of a query: `<LabelResults query={query} onPick={…} onKeep={addName} isListed={(n) => isListed(s, n)} />`. It replaces the sample label group, and the panel's own `byName` line where `onKeep` shows. Raise `maxLength={40}` to 80 or long names are cut.
2. When the field is empty: `<BarcodeFinder onDigits={setDigits} … />` and `<LabelTextFinder text={copied} onText={setCopied} … />`. Keep `digits`, `copied` and `text` in the screen above the panel, so closing it loses nothing.
3. `onPick(label)`: `addCustom(label.itemName)`, then `updateItem(id, { dsldId, labelName, labelYear, matchLevel: "confirmed-by-her", barcode })`. Store a barcode only when the pick came from that `BarcodeFinder`. `onKeep`: `matchLevel: "typed"`. A kind chip: `"kind-only"`.
4. New optional fields on `ItemState`: `dsldId?: number`, `labelName?: string`, `labelYear?: number`, `matchLevel?: MatchLevel`, `barcode?: string`. `amount` stays 0 and `verified` stays false.

"Confirmed" means which product it is. It never confirms an amount.

## 6. Reading inside the app (2026-12-23)

Same pictures, same scoring (`read-page.ts`, then `run.ts --page`). The app's own reader replaces Apple Vision; on a group photo each bottle is touched once and gets its own answer.

| Package is in the data | Apple Vision, text pasted (section 3) | Reader in the app |
|---|---|---|
| Fronts: right package offered, of 29 | 23 (11 alone, 12 with a question) | 22 (13 alone, 9 with a question) |
| Group photos: right package offered, of 12 bottles | 7 | 9 |
| Wrong products offered, fronts and groups | 0 | 0 |
| Not in the data, only another size shown (8): says her size is missing / says the count could not be read | 1 / nothing said for 7 | 5 / 3 |

- **These are not holdout numbers.** The matcher was adjusted while looking at all of these pictures. New claims need new pictures.
- The owner's real photo of the five bottles (`group-hers`, scored on its own): the reader finds 3 of 5 (multivitamin, omega, BioSil in other sizes, and says 90 is missing), says plainly that Nordic Magnesium Glycinate is not in the data, and does not get Theanine: the brand is unreadable and "200" is cut to "20". Apple Vision finds 4 of 5 on it. Two of the five packages are not in the data at all.
- Bottles are never found by the app. She touches them, so an unread one still has its row, and the screen says how many were touched, read and not read.
- Pasted text of several bottles still cannot say whose count is whose. It now says so (7 of 8) instead of staying silent.

Readers tried on the same pictures, with the matcher as it was before: Tesseract English 3 of 29 fronts, 0 of 12 in groups, and invented products: rejected. PP-OCRv6 tiny 14 of 29 (and 3 wrong) and 0 of 12; the small size (31 MB) 18 and 1. The step from 14 to 22 is matching, not reading: brands in pieces, joined words, lines in another order.

Shipped: PP-OCRv6 tiny (Apache-2.0) with onnxruntime-web 1.31.1 (MIT), 9.5 MB to download, asked for first, once, from the app's own address (`public/ocr/`, licences beside the files, `scripts/ocr/fetch.py`). Nothing is fetched on the first screen. In headless Chromium on this Mac: 1.8 s for one bottle, 3.8 s with the processor slowed four times, 2.8 s for 12 bottles. **Not tried on an iPhone**: time, memory (Node used up to 0.9 GB over 47 pictures in a row; the app closes the reader after each photo) and camera photos are unknown.

The label data, counted: 152,648 rows, all parse. 146,805 have brand, name and a count or size; 121,200 have a barcode, every one with a valid check digit; 117,341 (77%) have all of it.
