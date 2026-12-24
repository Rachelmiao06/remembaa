# Which supplement has an explanation, and where it is found

Checked on 2026-12-24 in the code and on the screens, before and after the shared detail page. "Before" is the version online at that time (`checkpoint-online-2026-12-24`).

Automated checks show that a text is found and reached. They are not a medical review: no pharmacist has read these texts yet.

**Kind of gap.** A: the text existed and the interface hid it. B: the text existed and the name was not matched to it. C: the text was not written. D: the ingredient is not certain.

**After, for every row:** the explanation opens from the book on Today and in the Journal, and from the name. 核对用量 opens the check of the amount directly, on both. A row without an explanation shows no book.

## The products used in testing

| Name in the list | How it got there | Ingredient established | Before: Today | Before: Journal | Before: amount check | Gap | Now |
|---|---|---|---|---|---|---|---|
| 茶氨酸 | app's own bottle | L-theanine | behind the name, not announced | behind a second tab | opened directly, two different wordings | A | fixed |
| 甘氨酸镁 | app's own bottle | magnesium | behind the name, not announced | behind a second tab | as above | A | fixed. The text is about magnesium in general, not about this form |
| 复合维生素 | app's own bottle | multivitamin | behind the name, not announced | behind a second tab | no way back to it once confirmed | A | fixed |
| 鱼油 | app's own bottle | fish oil | behind the name, not announced | behind a second tab | as above | A | fixed |
| BioSil | app's own bottle | BioSil (silicon and choline) | behind the name, not announced | behind a second tab | as above | A | fixed |
| 维生素D3 + K2 | typed | vitamin D and vitamin K | "这一样我们还没查过" | "暂无此补剂的资料" | worked | B | fixed: both explanations, one under the other |
| BioAstin 虾青素 | found by its label | astaxanthin | "这一样我们还没查过" | "暂无此补剂的资料" | worked | C | written, with 10 sources |
| 没认出的一瓶 | photo, not recognised | none | "这一样我们还没查过" | "暂无此补剂的资料" | worked | D | says that the content is unknown, with 查找对应的标签 and 修改名称 beside it |

## Names people type or scan

| Name | Before | Gap | Now |
|---|---|---|---|
| Sunergetic L-Theanine | none | B | 茶氨酸, with a note that the rest of the name was not recognised |
| Magnesium Glycinate | 镁 | A | 镁 |
| 维生素D3K2 (one word) | none | B | 维生素D and 维生素K |
| 钙镁锌 | none | B | 钙, 镁 and 锌 |
| Women's Multivitamin | 复合维生素 | A | 复合维生素 |
| BioAstin Hawaiian Astaxanthin | none | C | 虾青素 |
| Omega-3, Nordic Naturals Ultimate Omega (typed, no label) | none | D | no text. The page says that Omega-3 can come from fish, algae, krill or flaxseed, and offers to find the label. With the label found, it shows 鱼油 |
| 善存 and other names that are only a brand | none | D | no text; identify the bottle |
| 海藻油 | none | C | no text yet. Recommended next if somebody takes it |
| A name that says what is not in it (不含鱼油) | none, without a reason | D | no text; the page says why |
| A name that contradicts its label | none, without a reason | D | no text; the page says why |

## Every kind the app offers by name

All 23 have an explanation, a book and a pharmacist mark where a medicine is concerned: 鱼油, 复合维生素, 维生素D, 钙, 镁, 益生菌, 辅酶Q10, 维生素C, 维生素B族, 维生素B12, 维生素K, 维生素E, 叶酸, 铁, 锌, 叶黄素, 氨糖, 褪黑素, 胶原蛋白, 茶氨酸, 磷虾油, 虾青素, 护肝片. 胶原蛋白 shows no "i": none of its lines is about a medicine. Before, these were gap A when typed by their exact name.

BioSil and 奶蓟 have their own text as well, reached by their names.

## What decides

`contentsOf` in `src/lib/kind-guide.ts` establishes the ingredient, `knowledgeOf` in `src/lib/reading.ts` finds the texts, `marksOf` in `src/lib/marks.ts` decides the book and the "i". A saved label decides before the name does. A photo or a search result decides nothing until the person picks the product. None of this confirms an amount or a formula.
