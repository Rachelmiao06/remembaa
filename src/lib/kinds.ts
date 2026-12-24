// The kinds of supplement the app can name: the pure list. What setup offers while typing is in
// src/features/onboarding2/catalog.ts, which re-exports this one.
// A kind is never a product: it carries no brand, no picture, no amount.

/** `first`: shown before anything is typed. Aliases are only for finding it. */
export type Kind = { name: string; aliases: string[]; first?: boolean };

export const KINDS: Kind[] = [
  { name: "鱼油", aliases: ["fish oil", "omega", "omega3", "dha", "epa", "深海鱼油", "欧米伽"], first: true },
  { name: "复合维生素", aliases: ["multivitamin", "multi", "多维", "综合维生素", "维他命"], first: true },
  { name: "维生素D", aliases: ["vitamin d", "d3", "维d", "维他命d"], first: true },
  { name: "钙", aliases: ["calcium", "钙片", "补钙"], first: true },
  { name: "镁", aliases: ["magnesium", "镁片", "甘氨酸镁"], first: true },
  { name: "益生菌", aliases: ["probiotic", "probiotics", "乳酸菌"], first: true },
  { name: "辅酶Q10", aliases: ["coq10", "q10", "ubiquinol", "辅酶"], first: true },
  { name: "维生素C", aliases: ["vitamin c", "维c", "vc", "维他命c"], first: true },
  { name: "维生素B族", aliases: ["b complex", "vitamin b", "b族", "维b", "维他命b"] },
  { name: "维生素B12", aliases: ["vitamin b12", "b12"] },
  { name: "维生素K", aliases: ["vitamin k", "k1", "k2", "mk7", "mk-7", "维k", "维他命k"] },
  { name: "维生素E", aliases: ["vitamin e", "维e"] },
  { name: "叶酸", aliases: ["folate", "folic acid"] },
  { name: "铁", aliases: ["iron", "铁剂", "补铁"] },
  { name: "锌", aliases: ["zinc", "补锌"] },
  { name: "叶黄素", aliases: ["lutein", "护眼"] },
  { name: "氨糖", aliases: ["glucosamine", "软骨素", "关节"] },
  { name: "褪黑素", aliases: ["melatonin"] },
  { name: "胶原蛋白", aliases: ["collagen", "胶原"] },
  { name: "茶氨酸", aliases: ["theanine"] },
  { name: "磷虾油", aliases: ["krill oil"] },
  { name: "虾青素", aliases: ["astaxanthin"] },
  { name: "护肝片", aliases: ["liver", "奶蓟", "护肝"] },
];

/** Vitamins and minerals, as the codes of product-terms.json. */
export const NUTRIENTS = new Set("va b1 b2 b3 b5 b6 bz fa bi vc vd ve vk ca mg fe zn se po io cr mv vb".split(" "));
/** "Centrum Silver" does not say it, but a panel with ten or more vitamins and minerals is a multivitamin. */
export const isMulti = (p: { own: string[]; inside: string[] }): boolean => [...p.own, ...p.inside].filter((k) => NUTRIENTS.has(k)).length >= 10;
