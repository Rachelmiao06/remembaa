// One word per thing on the secondary screens. Labels only: what is saved, and every rule, stay in src/lib.
import type { ContextKey, PlanKind } from "@/lib/plan";
import type { WhyStarted } from "@/lib/profile";
import type { Food } from "@/lib/supplements";

export const FOOD_NAME: Record<Food, string> = { with: "随餐", empty: "空腹", any: "是否随餐均可" };
export const WHY_NAME: Record<WhyStarted, string> = { doctor: "医生建议", deficiency: "检查发现缺乏", family: "家人推荐", goal: "改善某个问题", general: "日常保健", unsure: "不清楚" };
export const PLAN_NAME: Record<PlanKind, string> = { ongoing: "每天服用", weekdays: "每周固定几天", cyclical: "周期服用", fixed: "服用至指定日期", "clinician-recurring": "按医嘱周期服用", "as-needed": "只记录，不提醒", unknown: "未设置" };
export const CONTEXT_NAME: Record<ContextKey, string> = {
  menstruation: "月经", pregnancy: "怀孕", planningPregnancy: "备孕", breastfeeding: "哺乳", newMedication: "新增用药", upcomingSurgery: "计划手术", newConcern: "新出现的不适",
};

/** 2026-12-23 → 2026 年 12 月 23 日; 2026-12 → 2026 年 12 月. */
export function longDate(d: string): string {
  const [y, m, day] = d.split("-").map(Number);
  return `${y} 年 ${m} 月${day ? ` ${day} 日` : ""}`;
}
export const BACK = "返回";
