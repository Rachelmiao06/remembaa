// Proposed wording for two explanations. Every statement restates one already in src/lib/explain.ts (revision 3.3)
// and keeps its source numbers and its 未核对 mark. No finding, number or source was added.
// Waiting for a pharmacist's review, like the text it is based on.
export type P = { t: string; s?: number[]; unverified?: boolean };
export type Strength = "supported" | "small" | "none" | "unclear" | "unread";

export const STRENGTH: Record<Strength, string> = {
  supported: "有依据",
  small: "作用很小",
  none: "未见明显作用",
  unclear: "尚无定论",
  unread: "尚未评估",
};

export type Evidence = { key: string; topic: string; strength: Strength; text: P[]; more?: P[] };
export type Section = { id: string; title: string; answer: P[]; more?: P[]; figure?: "omega" | "magnesium" };
export type Education = {
  /** Depth 1. One line on Today: what it is made of or does in the body. */
  glance: string;
  /** Depth 2. The sheet: what it is, in two sentences. */
  what: P[];
  /** Depth 3. The question the article answers. */
  question: string;
  answer: P[];
  /** Never folded, at any depth beyond the glance. */
  check: { short: string; items: P[] };
  evidence: Evidence[];
  evidenceNote?: P[];
  sections: Section[];
};

export const EDUCATION: Record<string, Education> = {
  omega: {
    glance: "Omega-3 是细胞膜的组成成分",
    what: [{ t: "鱼油的主要成分是 Omega-3 脂肪酸，细胞膜需要用到它。人体自身合成很少，主要来自食物或补剂。", s: [2, 10] }],
    question: "没有明显感觉，是否代表没有效果？",
    answer: [{ t: "不一定。鱼油是否有效，无法凭感觉判断。以甘油三酯为例，是否下降需要验血才能知道。", s: [1] }],
    check: {
      short: "正在服用抗血栓药物、准备手术、对鱼或碘过敏，或曾有心律不齐，请先咨询医生。",
      items: [
        { t: "正在服用抗血栓药物（如华法林、阿司匹林）、近期准备手术，或对碘过敏", s: [3] },
        { t: "对鱼过敏：鱼油和鱼明胶胶囊均来自鱼", s: [4] },
        { t: "曾有心律不齐或心脏疾病", s: [5] },
      ],
    },
    evidence: [
      { key: "tg", topic: "降低甘油三酯", strength: "supported", text: [{ t: "平均降低约 15%。胆固醇等其他血脂未见变化。", s: [1] }], more: [
        { t: "正在服用降脂药的人，不要用鱼油代替药物。", s: [1] },
        { t: "部分处方药也含 Omega-3，但成分与补充剂不同，药物的效果不能直接套用。甘油三酯原本偏高的人可能受益，请与医生商量。", s: [1] },
      ] },
      { key: "heart", topic: "预防冠心病", strength: "small", text: [{ t: "86 项试验的汇总显示，发作人数略有减少，证据有限。", s: [1] }], more: [
        { t: "该结果来自 16 万多人的数据，补充时间为 1 至 7 年。已有心脏病的人可能受益，但依据有限，需由医生评估。", s: [1] },
      ] },
      { key: "stroke", topic: "预防中风", strength: "none", text: [{ t: "现有研究未发现明显作用。", s: [1] }] },
      { key: "memory", topic: "改善记忆力", strength: "unclear", text: [{ t: "健康人群的研究有初步迹象；阿尔茨海默病患者的研究未见作用。", s: [1] }] },
      { key: "life", topic: "延长寿命", strength: "unread", text: [{ t: "相关研究汇总目前仅能读到摘要，暂不下结论。", s: [6] }] },
    ],
    evidenceNote: [{ t: "在部分健康问题上，吃海鲜的依据强于服用胶囊。", s: [1] }],
    sections: [
      { id: "label", title: "标注 1000 和 1280，含量有什么区别？", figure: "omega", answer: [{ t: "两个数字计算的对象不同。常见的“1000 毫克”是一粒鱼油的总重量；这瓶标注的“1280 毫克”是两粒中 Omega-3 的含量。", s: [3, 4, 8] }], more: [
        { t: "比较两瓶鱼油时，先看标签上的 Serving Size（按几粒计算），再比较 EPA 和 DHA 的含量。", s: [8] },
        { t: "含量高低只影响达到同样的量需要服用几粒，不代表品质好坏。" },
      ] },
      { id: "how", title: "如何服用", answer: [{ t: "公开标签资料记录：每日 2 粒，随餐服用。该资料尚未与这一瓶核对，请以瓶身为准。", s: [3], unverified: true }], more: [
        { t: "瓶身正面标注鱼明胶胶囊，标签库中仅写明胶，两者可能不是同一版标签。请查看瓶身背面确认。" },
        { t: "资料未说明随早餐还是晚餐服用。如医生另有交代，请遵医嘱。" },
      ] },
      { id: "risk", title: "可能的不适与风险", answer: [{ t: "常见的有口中腥味、烧心和腹泻，通常较轻。", s: [1] }, { t: "需要重视的是心律：几项大型试验中，服用者出现房颤（一种心律不齐）的人数略多，剂量较大时更明显。", s: [5] }], more: [
        { t: "2026 年一项汇总纳入 35 项试验：房颤明显增加的，是心脏风险较高且剂量较大的人群；剂量较小者未见明显增加，但不能完全排除。其中一位作者任职于销售 Omega-3 的公司。", s: [9] },
        { t: "如出现心慌、心跳忽快忽慢，请就医，不要自行判断原因。" },
      ] },
      { id: "long", title: "需要服用多久", answer: [{ t: "未查到明确的服用期限。开始服用新药、准备手术、发现心脏问题，或日常吃鱼明显增多时，请重新咨询。" }], more: [
        { t: "已读到的试验中，最长的持续七年多，更长时间的影响未知。", s: [1] },
        { t: "未找到间歇服用的依据。" },
        { t: "手术前请尽早告知医生正在服用的所有补剂，是否停用由医生决定。", s: [7] },
      ] },
      { id: "type", title: "EPA、DHA 和 ALA", answer: [{ t: "Omega-3 有多种。鱼油中研究最多的是 EPA 和 DHA；亚麻籽和核桃中的是 ALA。", s: [1] }], more: [
        { t: "瓶身正面标注“心脏、大脑和免疫健康”。这是厂商的表述，并未声称可以治疗疾病。", s: [4] },
      ] },
    ],
  },
  magnesium: {
    glance: "肌肉收缩、神经传导都需要镁",
    what: [{ t: "镁是一种矿物质，肌肉收缩、神经传导和骨骼健康都需要它。绿叶菜、豆类和坚果中也含有镁。", s: [1] }],
    question: "镁能帮助睡眠、防止抽筋吗？",
    answer: [{ t: "助眠尚无定论：针对甘氨酸镁的试验仅读到一项，作用很小。对中老年人的腿抽筋，试验显示多半没有帮助。", s: [2, 3] }],
    check: {
      short: "肾功能不佳请先咨询医生；正在服用抗生素、治疗骨质疏松或甲状腺的药物，请咨询药师是否需要错开时间。",
      items: [
        { t: "肾功能不佳：请先咨询医生，镁过量时更容易出现问题", s: [1] },
        { t: "正在服用抗生素，或治疗骨质疏松、甲状腺的药物：请咨询药师是否需要与镁错开时间", s: [5, 13] },
        { t: "复合维生素、胃药和泻药也可能含镁，请一并告知药师", s: [1, 5, 6] },
      ],
    },
    evidence: [
      { key: "sleep", topic: "帮助睡眠", strength: "unclear", text: [{ t: "针对甘氨酸镁的试验仅读到一项，作用很小。", s: [2] }], more: [
        { t: "155 名睡眠不佳的成年人服用四周。失眠评分（满分 28，越低越好）：服用镁的一组下降 3.9 分，服用不含镁胶囊的一组下降 2.3 分。", s: [2] },
        { t: "其他形式的镁也有研究，但质量不高，结论不一。", s: [4] },
        { t: "一项汇总纳入 151 名老年人，服用镁的人入睡约快 17 分钟，但试验质量低，不足以下结论。", s: [10] },
      ] },
      { key: "cramp", topic: "减少腿抽筋（中老年人）", strength: "none", text: [{ t: "五项试验的汇总显示，镁多半没有帮助。", s: [3] }], more: [
        { t: "服用四周后，服用与未服用镁的人，每周抽筋次数相近。", s: [3] },
        { t: "孕期抽筋的研究结果不一。如经常抽筋，请专门咨询医生。", s: [3] },
      ] },
      { key: "disease", topic: "高血压、心脏病、糖尿病", strength: "unclear", text: [{ t: "仍在研究中。MedlinePlus 目前不建议为这些疾病服用镁补充剂。", s: [1] }] },
    ],
    sections: [
      { id: "judge", title: "睡眠变好，是镁的作用吗？", answer: [{ t: "不一定。上述试验中，服用不含镁胶囊的人睡眠也有改善，幅度超过镁组的一半。", s: [2] }], more: [
        { t: "如需观察，可以记录入睡时间、夜间醒来次数和抽筋次数。这些记录无法证明是镁的作用，但有助于与医生沟通。" },
      ] },
      { id: "label", title: "三粒胶囊里都是镁吗？", figure: "magnesium", answer: [{ t: "不全是。镁需要与其他成分结合。甘氨酸镁由镁和甘氨酸组成，按重量计算，镁约占 14%。", s: [8] }], more: [
        { t: "氧化镁中，镁约占 60%。占比高低不代表品质好坏。", s: [8] },
        { t: "瓶身正面标注的 250 毫克，是三粒胶囊的镁含量合计。", s: [6], unverified: true },
        { t: "瓶身标注“高吸收”。比较不同形式镁的研究不多，结果也不一致。有综述认为，形式的影响没有普遍认为的那么大。", s: [9] },
      ] },
      { id: "how", title: "如何服用", answer: [{ t: "每日用量和服用方式尚未核实。请以瓶身背面为准，如有疑问请咨询药师。" }], more: [
        { t: "助眠试验安排在睡前服用，但没有与其他时间比较，无法判断睡前服用是否更好。" },
      ] },
      { id: "risk", title: "可能的不适与风险", answer: [{ t: "较常见的有腹泻、恶心和腹部绞痛。", s: [4] }, { t: "“甘氨酸镁不伤肠胃”的说法，目前研究少、人数少，尚无定论。", s: [11, 12] }], more: [
        { t: "镁的摄入量需要合并计算，包括本品、复合维生素、胃药和泻药。" },
        { t: "摄入量极大时可能出现心律紊乱，严重时心跳停止。镁过量多由补充剂或含镁泻药服用过多引起。", s: [1, 4] },
        { t: "需要咨询是否错开时间的药物，例如环丙沙星（抗生素）、阿仑膦酸钠（治疗骨质疏松）、左甲状腺素（治疗甲状腺疾病）。", s: [5, 13] },
      ] },
      { id: "long", title: "需要服用多久", answer: [{ t: "上述助眠试验仅持续四周，未读到服用数年的研究。最初的问题已经解决、开始服用新药、肾功能有变化或准备手术时，请重新咨询。" }], more: [
        { t: "如果问题仍未改善，也可以咨询医生是否需要继续服用。长期睡眠不佳，请单独就诊。" },
        { t: "未找到间歇服用的依据。", s: [7] },
      ] },
    ],
  },
};
