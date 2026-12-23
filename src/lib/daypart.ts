// The parts of the day a greeting knows. Defined once, for every screen. The clock is passed in.
export type HourPart = "morning" | "noon" | "afternoon" | "evening" | "night";

/** From this hour on. Before 05:00 it is still the night before. */
const FROM: [number, HourPart][] = [[23, "night"], [18, "evening"], [13, "afternoon"], [11, "noon"], [5, "morning"], [0, "night"]];

/** 05–11 morning, 11–13 noon, 13–18 afternoon, 18–23 evening, 23–05 night. */
export function hourPart(hhmm: string): HourPart {
  const hour = Number(hhmm.slice(0, 2));
  return (FROM.find(([from]) => hour >= from) ?? FROM[FROM.length - 1])[1];
}
