/** One sentence for each kind of comparison. Every number comes from the comparison and its row, so each text can name its sources. */
import type { Comparison, Open } from "./compare.ts";
import type { SumGroup, Unit } from "./types.ts";

const UNIT: Record<Unit, string> = { g: "克", mg: "毫克", mcg: "微克", IU: "国际单位", "mcg DFE": "微克膳食叶酸当量" };
const AUTHORITY: Record<string, string> = { NASEM: "美国国家科学院", EFSA: "欧洲食品安全局", FDA: "美国食药监局" };
const num = (n: number) => String(Math.round(n * 100) / 100);

const OPEN: Record<Open, string> = {
  unconfirmed: "数字还没对过瓶身",
  "amount-missing": "有的瓶子没读到含量，实际只会更多",
  "label-unread": "有的瓶子成分表还没读全，里面可能也有",
  unit: "有个单位换算不了，没加进去",
  basis: "瓶身上的重量是元素本身的，还是整个化合物的，不清楚",
  form: "这种形式算不算在内，原文没写明",
  population: "这个数字是给一般成年人定的，你的情况可能不一样",
  applies: "这个数字只管某一类产品，你这瓶是不是，还不知道",
  "other-sources": "",
};

export interface Rendered { templateId: Comparison["kind"]; text: string; sourceIds: string[] }

export function render(c: Comparison, groups: SumGroup[]): Rendered {
  const group = groups.find((g) => g.id === c.sumGroup);
  const name = c.row?.substanceZh ?? group?.nameZh ?? "这个成分";
  const done = (text: string): Rendered => ({ templateId: c.kind, text, sourceIds: c.row?.sourceIds ?? [] });
  if (c.kind === "not-checked") return done(`${name}这一项还没对照过。没对照过，不等于没问题。`);

  const { row } = c;
  const who = AUTHORITY[row.authority] ?? row.authority;
  if (c.kind === "no-limit-set") return done(`${name}，${who}没有定上限。这不代表吃多少都行，是没有数字可以拿来比。${row.cautionZh ?? ""}`);
  const unit = UNIT[row.unit];
  const value = `${num(row.value!)} ${unit}`;
  const amount = c.amount === null ? null : `${num(c.amount)} ${unit}`;
  const added = `补充剂里的${name}加起来一天是 ${amount}`;
  const counts = `这个数字${row.countsZh}。`;
  const person = c.open.includes("population") ? "" : `它是给${row.population.labelZh}定的。`;
  const missed = row.notCountedZh ? `${row.notCountedZh}还没算进来。` : "";
  const reasons = c.open.map((o) => OPEN[o]).filter(Boolean);
  const still = reasons.length > 0 ? `还没弄清的：${reasons.join("。")}。` : "";
  const first = c.open.includes("unconfirmed") ? `按目前读到的数字，${added}` : added;
  const notLimit = row.kind === "safe-level" ? `${who}没有定上限，给的参考水平是 ${value}` : `${who}没有定上限，评估时看到的量是 ${value}`;
  const gap = row.notAssessedZh ? `评估的时候${row.notAssessedZh}。` : "";

  switch (c.kind) {
    case "over-limit":
      return done(`${first}，${c.relation === "above" ? "已经高过" : "正好到了"}${who}的参考上限 ${value}。${counts}${person}${missed}${still}带着瓶子问问药师。`);
    case "over-reference":
      return done(`${first}。${notLimit}，你这个${c.relation === "above" ? "比它高" : "正好到了这里"}。${counts}${gap}${missed}${still}带着瓶子问问药师。`);
    case "supplements-only-part":
      return done(`${added}。${who}的参考上限是 ${value}，${row.countsZh}。${missed}所以光看这个数字，还说不了总共有多少。`);
    case "below-in-scope":
      return done(`${added}，比${who}的参考上限 ${value} 低。${counts}${person}这只是对照数字，不代表适合你。`);
    case "not-concluded":
      return done(`${amount === null ? `${name}的含量还没读到` : first}，现在还比不出来。${who}的参考上限是 ${value}，${row.countsZh}。${still}`);
    case "reference-only":
      // No amount and no number here: next to each other they read as room to take more.
      return done(`${name}，${who}没有定上限。${gap}这不代表吃多少都行，想加量先问药师。`);
    case "does-not-apply":
      return done(`${who}有个数字，说的是${row.appliesWhen!.zh}。跟你这瓶对不上，所以没拿来比。`);
  }
}
