# Research 01: data infrastructure we can reuse

Date: 2026-12-22. Scope: databases, APIs and knowledge bases 「记得咩？」 could reuse instead of rebuilding nutrition science.
Method: every claim below comes from a page that was opened or an endpoint that was called with `curl` (no key, no sign-up).
Evidence marks: **FULL** = full text read; **ABSTRACT** = abstract only; **SEARCH** = search result only; **INACCESSIBLE** = refused automated access.
Reachability from mainland China was **not tested** for any source (all calls were made from a US network). Nothing here says a source works in China.

## Summary

| Resource | Gives us | API / bulk data (tested) | Coverage | Licence | Verdict |
|---|---|---|---|---|---|
| NIH DSLD | US label facts: amounts per serving, directions, warnings, label PDF | REST, no key, HTTP 200; full download | US market only, ~215k labels | CC0 | **REUSE** (build-time snapshot or lookup) |
| NIH ODS fact sheets | Per-nutrient monographs, ULs, interactions | Site returned 403 to automated access | Per nutrient, US values | US government work (not read) | **REFERENCE ONLY** (link out) |
| PubMed / E-utilities | Citations, abstracts, publication types | REST, no key, HTTP 200 | Global literature | Metadata free; abstracts may be copyrighted | **REUSE** (links and checks, not text) |
| Cochrane Library | Systematic reviews | No public API found | Global | Wiley/Cochrane copyright | **REFERENCE ONLY** |
| NCCIH | Herb fact sheets (about 56) | No API | US consumer advice | Not stated on page read | **REFERENCE ONLY** |
| EFSA UL summary + DRV Finder | EU upper limits, all life stages | PDF (8 pages) read; DRV Finder is a web app | EU | "Reproduction is authorised provided the source is acknowledged" | **REUSE** (hand-copied table) |
| EFSA OpenFoodTox 3.0 | Hazard data, 7,880 substances | Zenodo download (22.6 MB xlsx) | EU assessments | CC BY-ND 4.0 | **SKIP** for now |
| National Academies DRI | US/Canada RDA, AI, UL | Site refused automated access | US/Canada | Copyright NAS (not read today) | **REFERENCE ONLY** (already used) |
| WHO eLENA / guidelines | Public-health nutrition guidance | No API | Global, population level | CC BY-NC-SA 3.0 IGO | **REFERENCE ONLY** |
| Chinese DRIs 2023 (CNS) | China RNI, AI, UL by age group | Tables published as JPG images, no data file | Mainland China | Copyright CNS / 人民卫生出版社 | **REFERENCE ONLY**, **LICENSE LATER** |
| SAMR 保健食品 database | Registered Chinese health foods | Public web app; no documented API | China-registered products only | Not stated | **REFERENCE ONLY** |
| Examine | Evidence summaries | Refused (HTTP 429 bot check) | Global | Proprietary; AI use reserved | **SKIP** / LICENSE LATER |
| Natural Medicines (NatMed Pro) | 1,400+ monographs, interaction checker | Paid REST API, quote only | US-centred | Proprietary | **LICENSE LATER** |
| USDA FoodData Central | Food nutrients | REST, `DEMO_KEY` documented, HTTP 200 | US foods, not supplements | CC0 | **SKIP** for supplements |
| openFDA (drug labels, CAERS) | Drug label text; adverse-event reports | REST, no key, HTTP 200 | US | CC0 | **REUSE** (drug label "interactions" text) |
| DailyMed | Drug labels (SPL) | REST, no key, HTTP 200 | US | NLM public domain | **REFERENCE ONLY** (openFDA covers it) |
| RxNorm / RxNav | Drug name to id | Name lookup 200; interaction API 404 (gone) | US drugs | NLM | **REUSE** name lookup only |
| MedlinePlus | Consumer health topics; Connect | REST, no key, HTTP 200 | US | Mixed: herb monographs are copyrighted | **REFERENCE ONLY** |
| LiverTox / LactMed | Liver injury; breastfeeding | Searchable through E-utilities; pages blocked | Global | Not read | **REFERENCE ONLY** |
| Health Canada LNHPD | Licensed products: ingredients, dose, risk text | REST, no key, HTTP 200; nightly | Canada | Open Government Licence – Canada | **REUSE** (risk wording model) |
| Australian TGA ARTG | Listed medicines | Connection failed twice | Australia | Not read | **SKIP** (unverified) |
| Crossref + Retraction Watch | Retraction status by DOI | REST 200; daily CSV | Global | Open (terms not quoted) | **REUSE** (source hygiene) |
| Open Food Facts | Crowd product data, photos, barcodes | REST, no key, HTTP 200; nightly dumps | Global, thin for supplements | ODbL + CC BY-SA images, share-alike | **REFERENCE ONLY** |
| ClinicalTrials.gov | Trial registry | REST v2, HTTP 200 | Global | Not read | **SKIP** |

## Endpoint tests (all 2026-12-22, `curl`, generic user agent, no key unless stated)

| Request | Status | What came back |
|---|---|---|
| `api.ods.od.nih.gov/dsld/v9/search-filter?q="Nordic Naturals Ultimate Omega"&size=5` | 200 | 3 hits, all old off-market variants (+CoQ10 2012, -D3 2011/2014). Plain product **not** in the result. |
| `.../search-filter?q=Ultimate Omega&brand=Nordic Naturals&status=1&size=20` | 200 | 134 labels. "Ultimate Omega Lemon" appears 9 times in the first 20 (60, 90, 120, 180, 210 softgels, liquids). |
| `.../search-filter?q=New Chapter Every Woman's One Daily 40+` (unfiltered) | 200 | 214,646 hits (the query matched almost the whole index); top hits were 2014 off-market labels. |
| `.../search-filter?q=Every Woman's One Daily 40+&brand=New Chapter&status=1` | 200 | 248 labels; current "Every Woman's One Daily Multivitamin 40+" found (ids 295319/295320/295321 for 48/72/96 tablets, 2023; 331224, 2025). |
| `.../label/288752` (Ultimate Omega Lemon, 120 softgels) | 200 | UPC `7 68990 02790 1`; serving 2 soft gels; Total Omega-3 1280 mg, EPA 650 mg, DHA 450 mg; directions text ("Two soft gels daily, with food ..."); 4 precaution statements. |
| `.../label/295320` (New Chapter 40+, 72 tablets) | 200 | 29 ingredient rows with amounts (vitamin D3 25 mcg, magnesium 8.4 mg, zinc 5.5 mg); directions ("... even on an empty stomach"); **UPC empty**. |
| `api.ods.od.nih.gov/dsld/s3/pdf/288752.pdf` | 200 | Label image as a one-page PDF, 731 KB. |
| `api.ods.od.nih.gov/dsld/version` | 200 | API 9.6.0, "November 2026"; index dated 2025-09-25. |
| `eutils.ncbi.nlm.nih.gov/.../esearch.fcgi?db=pubmed&term=magnesium supplementation AND systematic review[pt]&retmode=json` | 200 | count 158, PMID list, query translation. |
| `.../efetch.fcgi?db=pubmed&id=43175044&retmode=xml` | 200 | Title, abstract, publication types (32 KB XML). |
| `.../esearch.fcgi?db=books&term=livertox[book] AND green tea` / `lactmed[book] AND magnesium` | 200 | 193 and 47 records: both books are searchable. |
| `api.fda.gov/drug/label.json?search=openfda.generic_name:"levothyroxine"&limit=1` | 200 | 332 labels; fields include `drug_interactions`, `warnings_and_cautions`; `last_updated` 2026-12-21. |
| `api.fda.gov/food/event.json?...` (CAERS, supplement industry) | 200 | 55,581 adverse-event reports; disclaimer says they cannot show cause or risk. |
| `api.nal.usda.gov/fdc/v1/foods/search?api_key=DEMO_KEY&query=Nordic Naturals Ultimate Omega` | 200 | 205,553 loose hits; top results were peanut butter and a sandwich. Product **not found**. |
| `rxnav.nlm.nih.gov/REST/rxcui.json?name=levothyroxine` | 200 | RxCUI 10582. |
| `rxnav.nlm.nih.gov/REST/interaction/interaction.json?rxcui=10582` and `/interaction/list.json` | **404** | "Not found": the interaction API no longer exists. |
| `connect.medlineplus.gov/service?...c=10582&knowledgeResponseType=application/json` | 200 | Feed with a link to the MedlinePlus drug page. |
| `wsearch.nlm.nih.gov/ws/query?db=healthTopics&term=magnesium` | 200 | 9 health topics (XML). |
| `dailymed.nlm.nih.gov/dailymed/services/v2/spls.json?drug_name=levothyroxine` | 200 | 453 labels; database published 2026-12-22. |
| `health-products.canada.ca/api/natural-licences/productlicence/?id=80000001` then `medicinalingredient`, `productrisk` | 200 | Product, company, ingredient 1000 mg, and the full caution text ("Consult a health care provider prior to use if ... blood thinners"). |
| `api.crossref.org/works?filter=update-type:retraction&rows=1` | 200 | 82,897 retraction notices; each names the retracted DOI and its source (`retraction-watch` or `publisher`). |
| `world.openfoodfacts.org/cgi/search.pl?search_terms=Nordic Naturals Ultimate Omega&json=1` | 200 | 12 products incl. "Ultimate Omega 1280mg" (barcode 0768990017902). |
| `world.openfoodfacts.org/api/v2/product/0768990017902.json` | 200 | Front and nutrition photos, ingredients text. Nutrients held only calories/fat: **no EPA/DHA amounts**. |
| `.../api/v2/search?countries_tags_en=china&categories_tags_en=dietary-supplements` | 200 | 12 products in total for China. (The same query for the US returned 503.) |
| `zenodo.org/api/records?q=OpenFoodTox` | 200 | OpenFoodTox 3.0, 2026-04-30, CC BY-ND 4.0. |
| `ods.od.nih.gov/factsheets/...`, `/api/`, `dsid.od.nih.gov` | **403** | Cloudflare "Attention Required" page. Not retried. |
| `examine.com/terms/` | **429** | "Vercel Security Checkpoint". Not retried. |

## One section per resource

**NIH Dietary Supplement Label Database (DSLD).** FULL (API guide text and swagger at `api.ods.od.nih.gov/dsld/v9/`, site text at `dsld.od.nih.gov`, live calls).
Label facts transcribed from US labels: brand, name, UPC, net contents, serving size, each ingredient with amount and % Daily Value, "other ingredients", directions, precaution statements by type, market status, entry date, plus the label image as PDF.
Terms, quoted: "Anyone may access the DSLD API up to 1,000 API requests per hour per IP address." "DSLD data are in the public domain and they are not copyrighted. They are published under CC0 1.0 Universal ... we request that developers list DSLD as the source of the data".
Bulk: "Download the entire database ... in a JSON file format. This file is updated with each new release of the database." No fixed schedule is stated ("updated frequently").
Coverage: "products marketed in the U.S." only. No Chinese-market products. It is a copy of what the label said, not a check of what is in the bottle.
Integration: medium. Search is fuzzy and one product has many labels (bottle sizes, flavours, reformulations, off-market versions), so a match needs brand + name + count, and UPC when present (UPC was empty on one of two current labels tested).
Verdict: **REUSE**. Use it as step 3 of the research checklist (already in `docs/INTELLIGENCE.md`): propose label facts as `unverified`, source `public-reference`, and let the person confirm against the bottle. Prefer a build-time lookup or the bulk file over calling it from the device, because a product name sent from the device is health information.

**NIH ODS fact sheets.** INACCESSIBLE (HTTP 403 on fact sheets, on `/api/` and on the DSID site). Known from earlier project work as the main per-nutrient source. An ODS fact-sheet API is believed to exist at `ods.od.nih.gov/api/` but could not be opened, so its format and terms are unverified. Verdict: **REFERENCE ONLY**: keep linking to the pages for the person and their pharmacist; a person must read a page before any fact from it is stored.

**PubMed / NCBI E-utilities.** FULL for the NLM copyright page (`nlm.nih.gov/web_policies.html`) and live calls; the E-utilities usage guide (NBK25497) was INACCESSIBLE (browser check). NLM says US government works "are not subject to copyright protection in the United States", asks for the credit "Source: National Library of Medicine", and warns that third-party content may be copyrighted (this includes many abstracts). Rate limits were not read today. Verdict: **REUSE** to store PMIDs, titles and publication types behind each explanation and to re-check them; do not copy abstracts into the app.

**Cochrane Library.** FULL for "About Cochrane Reviews"; the data-reuse page returned 403 (INACCESSIBLE). Highest-grade evidence summaries, but no public API was found and the content is publisher copyright. Cochrane abstracts are indexed in PubMed. Verdict: **REFERENCE ONLY** (cite and link).

**NCCIH.** FULL for "Herbs at a Glance". About 56 short herb fact sheets (what the science says, side effects, cautions). No API and no reuse statement on the page. Mostly herbs, little on vitamins and minerals. Verdict: **REFERENCE ONLY**.

**EFSA.** FULL for the UL summary PDF (Version 11, August 2025, 8 pages) and the DRV topic page; the legal notice was read in part. The PDF states "Reproduction is authorised provided the source is acknowledged." It lists ULs by life stage including pregnancy and lactation, for example adults: vitamin D 100 µg, calcium 2500 mg, zinc 25 mg, vitamin B6 12 mg, selenium 255 µg, magnesium 250 mg (supplemental, readily dissociable salts only). Iron: "No adequate data to derive a UL" (safe levels in a separate table). EPA/DHA: "No adequate data to derive a UL". Note the differences from the US table already in the project (zinc 40 mg, magnesium 350 mg, iron 45 mg). The DRV Finder is an interactive web app with no documented API. Verdict: **REUSE** as a second, hand-copied limit table with the source named; never merge the two tables into one number.

**EFSA OpenFoodTox 3.0.** FULL (Zenodo record). 7,880 substances, 19,452 reference values, data to December 2025, CC BY-ND 4.0 (no derivatives). Built for toxicologists; the page does not confirm that nutrient ULs are included. Verdict: **SKIP**; the UL summary PDF is the right size.

**National Academies DRI tables.** INACCESSIBLE today (`nap.nationalacademies.org` 403; the summary page returned only an access-control stub). The project already read the UL tables through another link (see `docs/INTELLIGENCE.md`). Reuse terms were not read. Verdict: **REFERENCE ONLY**: keep the small hand-copied table with page links; do not republish whole tables until the terms are read.

**WHO (eLENA and guidelines).** FULL for the eLENA landing page and the WHO copyright page. Population-level guidance (for example supplementation in pregnancy), not product-level. Licence CC BY-NC-SA 3.0 IGO; "Permission is required for commercial uses". Verdict: **REFERENCE ONLY**.

**Chinese DRIs 2023 (中国营养学会).** FULL for the CNS DRIs page (`cnsoc.org/drpostand/`) and the book page; the values themselves were not transcribed. Published by 人民卫生出版社 (book page dated 2023-11-16). CNS posts summary tables by age and sex group (表1 to 表12 and more, for example 表10 成年女性 18–29岁) as JPG images with "查看阅读", so there is no machine-readable file. A separate national health-industry standard series (WS/T 578, parts 1 to 5) restates the DRIs; a review draft of part 3 (trace elements) was read on the NHC standards site, which shows a revision is in progress. This is the right reference set for a user living in mainland China. Verdict: **REFERENCE ONLY** now (show the Chinese value beside the US and EU ones only after a person copies it from the official table); **LICENSE LATER** if the app ever ships a full table.

**SAMR 保健食品 database (特殊食品信息查询平台, `ypzsx.gsxt.gov.cn/specialfood`).** FULL for the landing page and its public config text. The platform states it covers "自2003年12月12日之后审批的保健食品的基本信息". It is a browser app with no documented API; its backend was not called. It covers only products registered or filed in China ("蓝帽子"), so US-bought bottles carried into China will not be in it. Verdict: **REFERENCE ONLY** (useful later for Chinese-market products and for checking a 批准文号 by hand).

**Examine.** INACCESSIBLE (HTTP 429 bot check); only `robots.txt` was read (FULL). It says "Use of Examine content for AI model training requires a licence" and sets `ai-train=no, use=reference`. No public API was found. Verdict: **SKIP** as a data source; a person may read it for orientation.

**Natural Medicines / NatMed Pro (TRC Healthcare).** FULL for the product page. "300,000+ Commercial Products", "1,400+ Comprehensive Monographs", an interaction checker for drug-to-supplement pairs ("It does not currently check for supplement-to-supplement or drug-to-drug interactions"), and "Our flexible RESTful API ... Request a Quote to License NatMed API". Individual access "Starting at $15.17 Per month". API price and terms are not public. This is the professional standard for supplement–drug interactions and the only source here that would replace hand-written pharmacist questions. Verdict: **LICENSE LATER** (not for a personal, no-paid-API version).

**USDA FoodData Central.** FULL (API guide). `DEMO_KEY` is documented for exploring: "30 requests per IP address per hour ... 50 requests per IP address per day". Licence: "public domain ... CC0 1.0 Universal". It is a food database; the supplement search returned foods. Verdict: **SKIP** for supplements. It becomes useful only if the app ever counts nutrients from food.

**openFDA.** FULL (terms page, live calls). Terms: content "is public domain"; "we ask that proper credit be given". Drug labels include a `drug_interactions` section, which is the official text for questions such as levothyroxine with calcium or iron. CAERS adverse-event reports exist but "cannot be used to estimate incidence ... or to estimate risk". Verdict: **REUSE** the drug-label text as a quoted, linked source for pharmacist questions; **SKIP** CAERS.

**DailyMed.** FULL (web services page). Same labels as openFDA with set ids and history; no key. Verdict: **REFERENCE ONLY** (link target for a person).

**RxNorm / RxNav.** Live calls FULL; the NLM documentation page returned 403 (INACCESSIBLE). Name-to-id lookup works. The interaction endpoints return 404; an NLM FAQ seen only as a search result (SEARCH) says they were discontinued on 2 January 2024. Verdict: **REUSE** name lookup if medicines are ever typed in; there is **no free interaction API**.

**MedlinePlus.** FULL (web service page, "Using content" page). 85 requests per minute per IP; free; "indicate that the information is from MedlinePlus.gov". Important limit: the herbs and supplements monographs are "from Natural Medicines Comprehensive Database Consumer Version" and are copyrighted; "You may not ingest and/or brand the copyrighted content". Verdict: **REFERENCE ONLY**: link to pages, copy nothing from the herb monographs.

**LiverTox and LactMed (NCBI Bookshelf).** Search through E-utilities works (FULL for the call); the book pages are behind a browser check (INACCESSIBLE), so content and terms were not read. Verdict: **REFERENCE ONLY** until read.

**Health Canada LNHPD.** FULL (API documentation, database page, Open Government Licence, live calls). Seven endpoints (ingredients, dose, purpose, risk, route, licence), no key, "refreshed every night", data extract on open.canada.ca. The licence allows copying and adapting with attribution ("Contains information licensed under the Open Government Licence – Canada"). The licence text was not seen attached to this dataset specifically. Risk statements are regulator-approved wording per product. Canadian products only. Verdict: **REUSE** as a model and source for cautious warning wording; not for identifying US bottles. Health Canada monographs were not opened.

**Australian TGA ARTG.** INACCESSIBLE (HTTP/2 error on two tries, timeout on a third). Nothing verified. Verdict: **SKIP**.

**Crossref and Retraction Watch.** FULL (GitLab README, live call). "Crossref acquired the Retraction Watch database ... and have made it publicly available"; "updated every working day"; CSV with original and retraction DOI and PMID. The licence line was not read. Verdict: **REUSE** as a build-time check that no cited paper has been retracted.

**Open Food Facts.** FULL (terms of use, data page, live calls). Database under ODbL, contents under DbCL, "Products images are available under the Creative Commons Attribution ShareAlike licence"; "Derivative works must be shared under the same conditions". Nightly dumps (MongoDB, JSONL, CSV, Parquet). Supplement entries are crowd-made and incomplete (no EPA/DHA for the product tested); 12 supplement products for China. Verdict: **REFERENCE ONLY**: a possible barcode-to-name hint, never a source of amounts. Share-alike would attach to any merged database.

## Build versus reuse

Take from existing sources:
- **Label facts for US-bought products**: DSLD (amounts, serving, directions, warnings, label image), always as `unverified` until the person confirms against the bottle.
- **Upper limits**: three small hand-copied tables kept apart and named: National Academies (US), EFSA (EU), CNS 2023 (China). The numbers differ; the app shows which table a comparison used.
- **Drug-side interaction text**: openFDA drug labels, quoted and linked, turned into pharmacist questions by a person.
- **Source hygiene**: PubMed ids and publication types; Crossref/Retraction Watch check at build time.
- **Warning wording**: LNHPD risk statements and DSLD precaution statements as models of neutral phrasing.

Must build ourselves (nothing found does this):
- **Product identification from a photo.** No source matches a photo to a product. DSLD search is fuzzy and returns many near-identical labels; UPC is sometimes missing. Needed: reading the label on the device, then brand + name + count matching, then the person's confirmation. Chinese-market products have no open label database at all, so those rely on the photo alone.
- **Chinese plain-language explanations.** Every open source read is English (ODS, NCCIH, EFSA, DSLD) or a professional table (CNS). None has the warm spoken tone the product needs, and MedlinePlus/NatMed text may not be copied. A person writes them, each tied to a source that was read.
- **Personal scheduling.** No source turns directions into a daily plan. DSLD gives the raw directions text ("with food", "twice daily"); the rules in `src/lib/schedule.ts` stay ours.
- **Supplement–drug and supplement–supplement interaction checking.** The free API is gone (RxNav 404). The only structured source is paid (NatMed). Until licensed, this stays as hand-written pharmacist questions.

Privacy note: any lookup by product or medicine name from the device tells a third party what a person takes. Reuse should mean data bundled at build time, or a lookup the person starts knowingly.

## Source pages (all accessed 2026-12-22)

- FULL: `dsld.od.nih.gov/api-guide` (text read from the site's app bundle) · `api.ods.od.nih.gov/dsld/v9/` · `fdc.nal.usda.gov/api-guide` · `open.fda.gov/terms/` · `www.nlm.nih.gov/web_policies.html` · `medlineplus.gov/about/developers/webservices/` · `medlineplus.gov/about/using/usingcontent/` · `dailymed.nlm.nih.gov/dailymed/app-support-web-services.cfm` · `www.efsa.europa.eu/sites/default/files/2024-05/ul-summary-report.pdf` · `www.efsa.europa.eu/en/topics/topic/dietary-reference-values` · `zenodo.org/records/19388272` · `www.who.int/tools/elena` · `www.who.int/about/policies/publishing/copyright` · `www.cnsoc.org/drpostand/` · `www.cnsoc.org/bookpublica/612410201.html` · `wsbz.nhc.gov.cn/wsbzw/upload/news/1737366242392.pdf` · `ypzsx.gsxt.gov.cn/specialfood/` · `examine.com/robots.txt` · `trchealthcare.com/product/natmed-pro/` · `www.nccih.nih.gov/health/herbsataglance` · `www.cochranelibrary.com/about/about-cochrane-reviews` · `health-products.canada.ca/api/documentation/lnhpd-documentation-en.html` · the Health Canada LNHPD page on `www.canada.ca` · `open.canada.ca/en/open-government-licence-canada` · `gitlab.com/crossref/retraction-watch-data` (README) · `world.openfoodfacts.org/terms-of-use` · `world.openfoodfacts.org/data`
- Read in part: `www.efsa.europa.eu/en/legalnotice` (one paragraph on reuse).
- SEARCH only: NLM RxNav FAQ on the interaction API shutdown (`lhncbc.nlm.nih.gov/RxNav/information/FAQs.html`); TRC press material on the NatMed API.
- INACCESSIBLE: `ods.od.nih.gov` (403) · `dsid.od.nih.gov` (403) · `www.ncbi.nlm.nih.gov/books/NBK25497/` (browser check) · `nap.nationalacademies.org` (403) · `www.nationalacademies.org/our-work/summary-report-of-the-dietary-reference-intakes` (access stub) · `www.cochranelibrary.com/about/data-reuse` (403) · `lhncbc.nlm.nih.gov/RxNav/APIs/InteractionAPIs.html` (403) · `www.tga.gov.au/resources/artg` (connection error) · `examine.com/terms/` (429)

## Could not be verified

- Reachability of every source from mainland China (not tested; no guess made).
- ODS fact sheets, the ODS API and DSID (403); NCBI Bookshelf pages incl. E-utilities usage limits, LiverTox, LactMed (browser check); National Academies pages (403); Cochrane data-reuse page (403); RxNav documentation (403); TGA ARTG (connection errors); Examine site (429).
- DSLD release schedule and current total label count (about 215k inferred from one search count, not a stated figure); why the API reports an index dated 2025-09-25 under a "November 2026" version.
- Whether DSLD holds the exact bottles the first user owns: only two product families were tested, and no count or UPC was compared with a real bottle.
- The Chinese DRI 2023 values themselves and the CNS reuse terms: the tables are images and were not transcribed.
- SAMR platform: search behaviour, fields, update frequency and terms (the app was not driven; its backend was not called).
- NatMed API price, terms and data fields; Examine licensing terms; Health Canada monographs.
- The Retraction Watch data licence, ClinicalTrials.gov and DailyMed terms, and the exact openFDA rate limits without a key.
- OpenFoodTox contents (file not downloaded); whether it includes nutrient ULs.
