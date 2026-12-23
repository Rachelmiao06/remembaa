"""Cuts scripts/dsld/results.json (responses of the NIH label database, already in the repo) down to the
names the manual search can offer. No network. Run from the project root:

    python3 src/features/onboarding2/build-label-products.py

Brand, name, count, date and market flag are the database's own text. `kind` and `itemName` (the Chinese
words) are ours: a plain translation of what the label is called. Amounts per serving, directions and
warnings are left out on purpose, so nothing here can turn into an amount.
"""
import json, pathlib

HERE = pathlib.Path(__file__).parent
ROOT = HERE.parents[2]
# DSLD label id: (kind, the name the item gets in the list)
PICK = {
    239474: ("鱼油", "Kirkland 鱼油"), 207339: ("磷虾油", "Kirkland 磷虾油"), 19021: ("钙", "Kirkland 柠檬酸钙"),
    284055: ("鱼油", "Blackmores 鱼油"), 284059: ("鱼油", "Blackmores 浓缩鱼油"),
    233525: ("鱼油", "Wiley's Finest 鱼油"),
    288767: ("鱼油", "Nordic Naturals 鱼油 2X"), 288741: ("鱼油", "Nordic Naturals 鱼油加辅酶Q10"),
    312231: ("复合维生素", "New Chapter 女士复合维生素"),
    256937: ("复合维生素", "Centrum 银片（50+）"), 257057: ("复合维生素", "Centrum 女士银片（50+）"),
    328819: ("复合维生素", "Thorne 复合维生素"), 328830: ("复合维生素", "Thorne 孕期复合维生素"),
    271449: ("维生素D", "Nature Made 维生素D3"), 313818: ("维生素D", "Nature Made 维生素D3（1000 IU）"),
    257311: ("钙", "Swisse 钙加维生素D"), 313951: ("护肝片", "Swisse 护肝片"),
    71648: ("维生素C", "CVS 维生素C"), 278547: ("益生菌", "CVS 益生菌"),
    321388: ("维生素B12", "Garden of Life 维生素B12"), 321390: ("维生素B族", "Garden of Life 维生素B族"),
    284189: ("维生素B族", "Thorne 维生素B族"),
    321396: ("铁", "Garden of Life 铁"), 323082: ("铁", "Thorne 铁"),
    83155: ("益生菌", "Garden of Life 女士益生菌"), 275474: ("益生菌", "Garden of Life 益生菌 Ultra"),
    59742: ("氨糖", "Move Free 氨糖"), 241040: ("氨糖", "Move Free 氨糖加 MSM"),
    321964: ("辅酶Q10", "Jarrow 辅酶Q10"), 307737: ("茶氨酸", "Jarrow 茶氨酸 100"),
}
found = {}
for product in json.loads((ROOT / "scripts/dsld/results.json").read_text()).values():
    for c in product.get("candidates", []):
        found.setdefault(c["id"], c)
missing = [i for i in PICK if i not in found]
assert not missing, missing
rows = [{
    "id": i, "brand": found[i]["brand"].strip(), "name": found[i]["name"].strip(), "count": found[i]["count"],
    "year": int(found[i]["entryDate"][:4]), "offMarket": found[i]["offMarket"], "kind": kind, "itemName": item,
} for i, (kind, item) in PICK.items()]
out = {
    "source": "NIH Dietary Supplement Label Database (DSLD), https://dsld.od.nih.gov/ (CC0 1.0)",
    "retrievedOn": "2026-12-22",
    "derivedFrom": "scripts/dsld/results.json, by src/features/onboarding2/build-label-products.py",
    "note": "Transcribed US labels. None was compared with a person's bottle. Names only: no amounts.",
    "products": rows,
}
lines = json.dumps({**out, "products": []}, ensure_ascii=False, indent=2).replace('"products": []', '"products": [\n    ' + ",\n    ".join(json.dumps(r, ensure_ascii=False) for r in rows) + "\n  ]")
json.loads(lines)
(HERE / "label-products.json").write_text(lines + "\n")
print(len(rows), "products")
