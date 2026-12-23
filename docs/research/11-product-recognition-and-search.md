# Research 11: recognising a product and searching beyond 30

Date: 2026-12-23. Question: how can a photo or a few typed words find a real product, with no paid service and nothing personal leaving the phone?
Marks: **[R]** page or data read in full or in the part quoted · **[D]** documentation page only, in part · **[X]** could not access · **[M]** measured here.
Reachability from mainland China was not tested for any source. Nothing here was compared with a physical bottle or tried on a real iPhone.

## Answer
1. **Bundle the whole NIH label index.** The full database is one free download, CC0, and *it contains barcodes*. Cut to names it is 2.18 MB. Search and barcode lookup then run on the phone, offline, with nothing sent. Built.
2. **Read the barcode on the phone** from an ordinary photo. Built.
3. **Printed words: let iOS do it.** She copies text from her photo with Live Text and pastes it in the search. Zero upload, zero download. The search accepts such text already.
4. **Chinese-market products stay a gap.** No free, reusable source was found. The app says so and offers manual entry.

A found label is never "her bottle". It is a US label with that name or barcode, shown with its year, until she compares it with the bottle.

## 1. Databases

| Source | Her products | Licence and terms | Cost, limits | What leaves the phone | Offline | Quality | Verdict |
|---|---|---|---|---|---|---|---|
| **NIH DSLD** | Imported from the US: good. Swisse 11 rows, Blackmores 4, By-Health 0, Bio Island 0, Healthy Care 0, FANCL 0 [M] | CC0; asks to be named as source, and to be told of products using it (quoted in 08) [R] | Free, no key, 1,000 requests an hour [R] | Bundled: nothing. API: the product name | **Yes, whole index** | Transcribed labels with slips; "on market" flag is stale (08) | **Use, bundled** |
| **Open Food Facts** | Thin for supplements (01). One barcode tried (New Chapter): not found [M] | ODbL: credit, and an adapted database that is used publicly must be offered under ODbL. Images CC BY-SA, packaging artwork may belong to others [R] | Free. 15 product reads and 10 searches a minute; "don't use it for a search-as-you-type feature" [R] | API: the barcode, with her IP address | 0.9 GB CSV, about 9 GB unpacked [R] | Volunteers; "no assurances" of accuracy [R] | Not now. Mixing it in would put share-alike on our index |
| **USDA FoodData Central, Branded** | US foods. "vitamin d3 softgels" returned milk, juice and candy first [M] | CC0 [R] | Free key, 1,000 requests an hour [R] | API: the words or barcode | 187 MB zipped JSON [R] | Has a GTIN field [M]; made for food | Skip |
| **Health Canada LNHPD** | Canadian licences (Jamieson, Webber) | Open Government Licence – Canada (01) | Free, no key; JSON answered [M] | API: product id or page | Page by page; no single file seen | Regulator's record; name, form, company, licence number. No barcode field on the API page [D] | Later, if she buys Canadian: has the NPN printed on the bottle |
| **Australian TGA ARTG** | Would fit Swisse, Blackmores, Bio Island | Not read [X: connection failed, then 403] | Unknown | Unknown | Unknown | Unknown | **Open question.** A person must look: most valuable missing source |
| **China SAMR 特殊食品信息查询平台** | Best fit for 蓝帽子 products | No terms or reuse licence on the page [R] | Public query page for registered and filed products, domestic and imported [R]. No documented API or download seen | Her search, typed on their site | No | The official record | Link for her to use by hand. **Not scraped**: no documented access |
| **GS1 "Verified by GS1"** | Any real barcode in principle | Not read [X: 403] | GS1 US free lookup: 30 searches a day, no API in the free tier [D] | Barcode | No | Who owns the number, little about contents | Skip |
| **UPCitemdb** | US retail | Not read | Has a free trial endpoint [D]; limits not read | Barcode | No | Unknown | Skip |

**A barcode sent to a public service** is not a photo and not a health record, but it tells the service, with her IP address, what she just bought, and supplements hint at health. That is a choice for the owner, not a default. The bundled index avoids it: the phone downloads the same file for everybody and looks the number up itself.

### What the DSLD download holds [M]
`DSLD-full-database-CSV.zip`, linked by dsld.od.nih.gov: 92.6 MB (JSON 584 MB, XLSX 272 MB). Exported 2026-01-10. 214,780 labels, 121,959 flagged on market, entry years 2011 to 2025. Fields: id, name, brand, **bar code**, net contents, serving size, type, form, date, market status, suggested use, facts panel, statements, company.
A barcode field is filled on 186,718 labels; on 169,887 it passes its check digit (the others are inner codes such as "M999" or misread). 97,788 different barcodes.

## 2. Barcode on the device
- **BarcodeDetector in iOS Safari: do not rely on it.** Off by default in every version from 17.0 to 27.3 [R: caniuse; MDN data says "Shape Detection API" preference]. WebKit bug 281848, still open, reports it finds nothing on iOS 18 even when switched on [R]. It also needs a secure context [R: MDN].
- **Live camera view needs https.** `navigator.mediaDevices` is undefined on an insecure page [R: MDN]. The Wi-Fi preview is plain http, so no live viewfinder there.
- **`<input type="file" accept="image/*" capture>` is documented for iOS Safari since 10** [R: MDN data] and hands over one photo. MDN lists no secure-context rule for it.
- **Decoder: zxing-wasm 3.1.9.** MIT, with zxing-cpp Apache-2.0 [R]. 959 KB file, 413 KB gzipped [M]. By default it fetches its WebAssembly from the jsDelivr CDN [R]; we serve it ourselves. Alternatives looked up by licence and version only: `@zxing/library` (Apache-2.0, plain JavaScript), `quagga2` (MIT).

## 3. Printed text (OCR) on the device
- **Tesseract.js 7** (Apache-2.0). Engine 2.9 MB, English 4.1 MB, Simplified Chinese 2.5 MB in the "fast" set [M]: about 9.5 MB before gzip. Loads from a CDN unless told otherwise [R]. Its docs promise no accuracy, say handwriting does not work [R], and Tesseract asks for about 300 dpi and straight text [R].
- **Tried on our five clean, cut-out front pictures, on a Mac** [M] (0.1 to 0.6 s each). The words were then given to the new search:

| Picture | What was read | Search result |
|---|---|---|
| Omega | brand and name, with noise | an older "Ultimate Omega" label, right family |
| Multivitamin | brand and name, with noise | the right product, two label names |
| Magnesium | nearly everything | nothing: not in DSLD |
| Theanine | "Jarrow FORMULAS" only | nothing |
| BioSil | nothing, or fragments | nothing |

  Two of five on ideal pictures. A curved, shiny bottle in a kitchen will be worse, and misread digits look like amounts. **Not built.**
- **TextDetector** (browser API): a community draft, "not a W3C Standard", for Latin text only [R]. No Chinese. Skip.
- **iOS Live Text**: in Photos, hold a word, 全选, 拷贝, then paste [R: Apple 120004]. iPhone XS or later, iOS 15 or later, so an iPhone 14 qualifies. Apple lists Chinese (Simplified) as a supported language [R: iOS feature list].
  Cost for her: roughly five taps. Good for the helper in the family, heavy for a daily user. She needs it once per bottle.

## 4. Matching the picture itself
Perceptual hashes or embeddings would compare her photo with a bundled picture set. Not built, because:
- Supplement lines share one design. Ultimate Omega, 2X, Xtra and Jr. differ in one word and in dose; the nearest picture is then confidently the wrong product.
- We have no rights-cleared picture set (08, point 6), and a match says nothing about formula or amount.
- Acceptable only as a hint: "may be this brand", from cleared pictures, always followed by reading the name. Never adding, never naming a strength.

## 5. Paid AI vision: comparison only, not proposed
Would add: reading crooked, curved, Chinese labels in one step. Published prices: Google Cloud Vision text detection, first 1,000 a month free, then $1.50 per 1,000 [R]; Claude, about $1.30 to $5.18 per 1,000 one-megapixel images, by model, plus output [R]. Under one cent a photo. **It would mean uploading her photo to a company**, which the owner excluded. It can also produce a fluent wrong name.

## 6. Recommended order

| Step | She sees | Leaves the phone | Label on the result |
|---|---|---|---|
| **1. Local search, 117,575 products** (built, not mounted) | Types 柯克兰鱼油 or English; up to five labels | Nothing. The 2.2 MB file comes from our own address | 美国公开的标签资料，没对过你这一瓶, year, 资料标为停售; she is asked whether brand, name and count are all the same |
| **2. Barcode photo** (built, not mounted) | Photographs the bars, or types the digits | Nothing. The photo is read and dropped | The same. No match: 认出了条码，但资料里没有它 |
| **3. Paste copied text** (built in the search, no guidance yet) | Pastes from Live Text | Nothing | The same, plus 牌子和名字都在你给的文字里 |
| **4. Chinese and Australian sources** | More of her own bottles found | Nothing, if bundled | Source named per row |
| **5. OCR in the app** | One photo of the front | Nothing | Only words to search with, never amounts |

Step 4 starts with a person: read the ARTG terms, and ask SAMR or a licensed Chinese data seller. Step 5 waits for a trial on real bottles.
Every level stays `unverified`. Only comparing with the bottle, line by line, makes a fact `confirmed`.

## 7. What the prototype does [M]
Files: `src/lib/product-search.ts`, `barcode.ts`, `product-terms.json`, tests beside them; `src/features/recognize/`; `scripts/dsld/build_index.py`; `public/data/dsld-index.tsv.gz`. To try it: `/preview?only=finder`.

- **Index**: 133,932 rows (brand + name + count, newest label), 117,575 products, 5,985 brands. 7.0 MB unpacked. No amounts, directions or warnings are in the file, by design. Strengths appear only where the label prints them in the product's name.
- **Speed on a Mac**: opening 0.2 s, a search 5 to 20 ms, about 68 MB of memory. On an iPhone: unknown.
- **Rules, no scores.** Everything typed must be on the label. Name first, then market flag and year. A Chinese word it cannot read stops the search, so an unknown brand never returns another brand's product. 甘氨酸镁 returns only glycinate. An ingredient that is only in the facts panel is marked as such.
- **Chinese names** of 19 brands and 64 ingredients are our own word list. No source confirms them; a Chinese reader should check the list.

| Search | Result |
|---|---|
| 柯克兰鱼油 · kirkland fish oil | the same 6 products |
| 善存银片 · centrum silver women 50+ | Centrum labels (US formula: the Chinese 善存 can differ) |
| New Chapter Every Woman's One Daily 40+ | 5 names of that product |
| nordic naturals ultimate omega 60 | 17, not one |
| jarrow theanine 200 | exactly one |
| swisse 护肝片 | Liver Detox, the US label |
| 汤臣倍健钙片, By-Health, FANCL, Life-Space | nothing, said openly |
| nordic naturals magnesium (her bottle) | not there; three gummies marked "only in the panel" |
| biosil | the brand, under other product names |
| nordic natural omga, blackmores odourless fish oil | nothing: no spelling help, and one extra word is enough to miss |
| 鱼油 alone | 3,644: needs a brand |

**Barcodes**, on 16 generated pictures (12 megapixel) and our 5 front pictures. With the browser's own reader present, and again on the plain-http Wi-Fi address with only the bundled reader, the results were the same:
read: clean, tilted 17°, sideways, upside down, slightly blurred, 20 % and 10 % of the picture width, dark and noisy, at an angle, curved twice, EAN-13, EAN-8, UPC-E (14 of 14). Not read: two strongly blurred ones, reported as such. Fronts without a barcode: no false reading (5 of 5).
Generated pictures are kinder than glare, wrinkled film and a shaking hand.
Requests during the test went to the app's own address only.

## 8. Unknown until tried
- iPhone 14 in Safari: memory, speed, camera photo to canvas, HEIC. **Documented**: file input with camera since iOS 10, `DecompressionStream` (opens the index) since 16.4 [R: MDN data]. **Untested** on a real iPhone, all of it.
- How many of her own bottles are found. Two of the five known ones are not usable from DSLD (08).
- Whether the barcode on a bottle bought in China is in DSLD. A US product sold through official Chinese trade may carry another number.
- The index ages: exported January 2026. Rebuilding is one command and one download.
