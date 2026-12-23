// The proposed words. One term per concept; docs/design/ux-proposal.md explains the choices.
import type { ContextKey } from "@/lib/plan";
import type { CheckId } from "@/lib/planning-view";
import type { WhyStarted } from "@/lib/profile";
import type { Food } from "@/lib/supplements";
import type { Level } from "./assess";

/** A space between Chinese and Latin letters, as in the rest of the app. */
export const spaced = (t: string) => t.replace(/([\u4e00-\u9fff])([A-Za-z])/g, "$1 $2").replace(/([A-Za-z])([\u4e00-\u9fff])/g, "$1 $2");
export const listNames = (names: string[]) => spaced(names.length < 2 ? names.join("") : `${names.slice(0, -1).join("、")}和${names[names.length - 1]}`);

export const LEVEL_LABEL: Record<Level, string> = {
  confirmed: "已确认",
  concern: "需要咨询",
  partial: "评估不完整",
  missing: "缺少信息",
  none: "未评估",
  sample: "示例数据",
};
export const LEVEL_NOTE: Record<Level, string> = {
  confirmed: "依据的信息已与瓶身核对。",
  concern: "现有信息提示可能存在问题，需由医生或药师判断。",
  partial: "只对照了部分信息，结果可能有遗漏。",
  missing: "需要补充后才能评估。",
  none: "没有进行这项评估，不代表没有问题。",
  sample: "用于演示，不是你的真实信息。",
};
export const CHECK_NAME: Record<CheckId, string> = {
  duplicates: "成分是否重复",
  amounts: "总摄入量是否过高",
  medicines: "是否与药物相互影响",
  context: "是否适合当前健康状况",
};
export const FOOD_NAME: Record<Food, string> = { with: "随餐", empty: "空腹", any: "是否随餐均可" };
export const MOMENT_NAME: Record<string, string> = { morning: "早上", afternoon: "下午", evening: "晚上" };
export const WHY_NAME: Record<WhyStarted, string> = {
  doctor: "医生建议", deficiency: "检查发现缺乏", family: "家人推荐", goal: "改善某个问题", general: "日常保健", unsure: "不清楚",
};
export const CONTEXT_NAME: Record<ContextKey, string> = {
  menstruation: "月经变化", pregnancy: "怀孕", planningPregnancy: "备孕", breastfeeding: "哺乳",
  newMedication: "新开药物", upcomingSurgery: "计划手术", newConcern: "新出现的不适",
};
/** Shown label → the value already saved by the app, so existing records keep working. */
export const GOAL_NAME: Record<string, string> = {
  "睡得好一点": "改善睡眠", "骨头和关节": "骨骼与关节", "精神好一点": "提升精力", "心血管": "心血管健康", "皮肤和头发": "皮肤与头发", "日常保养": "日常保健",
};
export const goalName = (g: string) => GOAL_NAME[g] ?? g;
