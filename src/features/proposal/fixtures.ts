// Synthetic people for the UX proposal. Nobody real. Nothing here is read from or written to the app's storage.
import { slotsOn } from "@/lib/day";
import { record, shiftDate, slotKey, type IntakeLog, type IntakeMark } from "@/lib/intake";
import { hydrate, type State } from "@/lib/store";

/** A fixed day and time, so the server and the browser draw the same first frame. */
export const TODAY = "2026-12-23";
export const NOW = "09:10";

export const PERSONAS = {
  self: "本人使用",
  family: "为家人管理",
  empty: "尚未添加补剂",
} as const;
export type PersonaId = keyof typeof PERSONAS;
export const personaOf = (v: string | null): PersonaId => (v && Object.hasOwn(PERSONAS, v) ? (v as PersonaId) : "self");

const SINCE = "2026-12-10";

/** A week of records: most taken, one evening left blank, one skipped. */
function withWeek(s: State): State {
  let intake: IntakeLog = {};
  for (let back = 6; back >= 0; back--) {
    const date = shiftDate(TODAY, -back);
    for (const slot of slotsOn({ ...s, intake: {} }, date)) {
      if (back === 0 && slot.momentId !== "morning") continue;
      if (back === 3 && slot.momentId === "evening") continue;
      const mark: IntakeMark = back === 5 && slot.id === "theanine" ? "skipped" : "taken";
      intake = record(intake, date, slotKey(slot.momentId, slot.id), mark, `${date}T${slot.time}:00`, date);
    }
  }
  return { ...s, intake };
}

export function personaState(id: PersonaId): State {
  const base = hydrate({}, TODAY);
  const shared: State = { ...base, onboarded: true, routineSince: SINCE, photo: "sample", who: "self", callName: "", breakfast: "08:00", dinner: "18:30" };
  if (id === "empty") {
    return { ...shared, photo: "none", items: Object.fromEntries(Object.entries(shared.items).map(([k, it]) => [k, { ...it, included: false }])) };
  }
  const items = { ...shared.items, omega: { ...shared.items.omega, verified: true }, magnesium: { ...shared.items.magnesium, whyDetail: "sleep" } };
  if (id === "family") {
    return withWeek({
      ...shared, items, who: "other", callName: "妈妈", meds: "yes", thinner: "yes", bp: "no",
      profile: {
        ...shared.profile, remindersOn: true, goals: ["骨头和关节"], why: { omega: "doctor" }, startedOn: { omega: "2025-03" },
        context: { upcomingSurgery: { date: "2027-01-15", updatedOn: "2026-12-20", private: true } },
        sharing: { ...shared.profile.sharing, on: true, withName: "小雨" },
      },
    });
  }
  return withWeek({
    ...shared, items, meds: "yes", bp: "yes", thinner: null,
    profile: { ...shared.profile, remindersOn: true, goals: ["睡得好一点", "心血管"], why: { omega: "family", magnesium: "goal" }, startedOn: { omega: "2026-06" } },
  });
}
