// What the sheep on the date does by itself and how it answers. Each part of the drawing moves alone and comes back
// to the still drawing: nothing here is needed to read or use the page, and no record waits for it.
// Runs only in the browser, started from an effect in DateSheep.tsx.

/** The parts that move. The first group belongs to the standing drawing, "lying" and the names after it to the sleeping one. */
export const PARTS = [
  "standing", "wool", "tail", "cup", "ride", "head", "earLeft", "earRight", "open", "shut",
  "lying", "lyingWool", "lyingHead", "lyingEar",
] as const;
type PartName = (typeof PARTS)[number];
export type SheepParts = Record<PartName, HTMLElement>;
export type SheepLife = ReturnType<typeof wakeSheep>;

const between = (low: number, high: number) => low + Math.random() * (high - low);
const SOFT = "ease-in-out";
const still: Keyframe = { transform: "none", easing: SOFT };

/** `asleep`: the day is complete, and the lying drawing is the one shown. */
export function wakeSheep(parts: SheepParts, asleep: boolean) {
  /** The motion each part is in, so a new one can take over from where the part is. */
  const running = new Map<PartName, Animation>();
  let idle = 0;
  let deep = false;

  /** Starts from wherever the part is at this moment, so an answer that interrupts another does not jump. */
  function play(name: PartName, frames: Keyframe[], ms: number, after?: () => void) {
    const el = parts[name];
    const old = running.get(name);
    const first = { ...frames[0] };
    if (old) {
      const now = getComputedStyle(el);
      if ("transform" in first) first.transform = now.transform;
      if ("opacity" in first) first.opacity = now.opacity;
      old.onfinish = null;
      old.cancel();
    }
    const next = el.animate([first, ...frames.slice(1)], { duration: ms, easing: "linear" });
    running.set(name, next);
    next.onfinish = () => { running.delete(name); after?.(); };
  }

  function halt() {
    window.clearTimeout(idle);
    running.forEach((a) => { a.onfinish = null; a.cancel(); });
    running.clear();
  }

  /** One breath: the wool rises and falls, the head and the cup ride on it a moment later. No two are quite alike. */
  function breathe() {
    const ms = deep ? 5600 : between(3700, 5000) * (asleep ? 1.15 : 1);
    const rise = deep ? 0.065 : between(0.032, 0.045);
    deep = false;
    play(asleep ? "lyingWool" : "wool", [
      still,
      { transform: `scale(${1 + rise * 0.3}, ${1 + rise})`, offset: 0.42, easing: SOFT },
      { transform: "none", offset: 0.94 },
      { transform: "none" },
    ], ms, breathe);
    if (asleep) return;
    const lift = (by: number, peak: number): Keyframe[] => [still, { transform: `translateY(${-by * 100}%)`, offset: peak, easing: SOFT }, { transform: "none" }];
    play("ride", lift(rise * 0.42, 0.48), ms);
    play("cup", lift(rise * 0.22, 0.45), ms);
  }

  function flick() {
    const twice = Math.random() < 0.35;
    const name = asleep ? "lyingEar" : Math.random() < 0.5 ? "earLeft" : "earRight";
    const way = name === "earLeft" ? -1 : 1;
    play(name, [
      { transform: "none", easing: "ease-out" },
      { transform: `rotate(${way * between(-30, -20)}deg)`, offset: 0.2, easing: SOFT },
      { transform: `rotate(${way * 7}deg)`, offset: 0.45, easing: SOFT },
      { transform: `rotate(${way * (twice ? -18 : -4)}deg)`, offset: 0.68, easing: SOFT },
      { transform: "none" },
    ], twice ? 560 : 420);
  }

  /** The eyes are closed from each `a` to its `b`, as parts of `ms`. */
  function lids(ms: number, ...closed: [number, number][]) {
    const lid = 50 / ms;
    const steps = [[0, 0], ...closed.flatMap(([a, b]) => [[a, 0], [a + lid, 1], [b, 1], [Math.min(1, b + lid), 0]]), [1, closed[closed.length - 1][1] === 1 ? 1 : 0]];
    play("shut", steps.map(([offset, v]) => ({ offset, opacity: v })), ms);
    play("open", steps.map(([offset, v]) => ({ offset, opacity: 1 - v })), ms);
  }

  function blink() {
    if (Math.random() < 0.25) lids(620, [0.05, 0.22], [0.55, 0.72]);
    else lids(260, [0.1, 0.55]);
  }

  /** Something small, after a pause nobody can count on. */
  function wait(low: number, high: number) {
    window.clearTimeout(idle);
    idle = window.setTimeout(() => {
      const pick = Math.random();
      if (pick < 0.12) deep = true;
      else if (asleep || pick < 0.5) flick();
      else blink();
      wait(3500, asleep ? 16000 : 11000);
    }, between(low, high));
  }

  function live() {
    breathe();
    wait(2500, 6000);
  }

  /** Something was recorded: it looks up for about a second, ears first, and goes back to waiting. */
  function curious() {
    if (asleep) return flick();
    const ms = 1700;
    const tip = Math.random() < 0.5 ? between(7, 11) : between(-12, -8);
    play("head", [
      { transform: "none", easing: "cubic-bezier(0.3, 0, 0.3, 1)" },
      { transform: `translate(-0.6%, -4.6%) rotate(${tip * 0.5}deg)`, offset: 0.2, easing: SOFT },
      { transform: `translate(-0.4%, -4%) rotate(${tip}deg)`, offset: 0.4, easing: SOFT },
      { transform: `translate(-0.4%, -4%) rotate(${tip * 0.9}deg)`, offset: 0.68, easing: SOFT },
      { transform: "translate(0, 0.8%) rotate(1deg)", offset: 0.9, easing: SOFT },
      { transform: "none" },
    ], ms);
    lids(ms, [0.44, 0.48]);
    const perk = (way: number): Keyframe[] => [
      still,
      { transform: `rotate(${way * 20}deg)`, offset: 0.16, easing: SOFT },
      { transform: `rotate(${way * 13}deg)`, offset: 0.66, easing: SOFT },
      { transform: "none", offset: 0.88 },
      { transform: "none" },
    ];
    play("earLeft", perk(1), ms);
    play("earRight", perk(-1), ms);
    wait(4500, 10000);
  }

  /** The day is complete: a breath in, a long stretch on its feet with the eyes closed, then it lies down and sleeps. */
  function finish() {
    const ms = 3600;
    asleep = true;
    play("wool", [
      still,
      { transform: "scale(0.985, 1.06)", offset: 0.14, easing: SOFT },
      { transform: "translateX(1%) scale(1.08, 0.94)", offset: 0.36, easing: SOFT },
      { transform: "translateX(1.2%) scale(1.09, 0.93)", offset: 0.5, easing: SOFT },
      { transform: "none", offset: 0.64 },
      { transform: "none" },
    ], ms);
    play("head", [
      still,
      { transform: "translate(0, -2%) rotate(-3deg)", offset: 0.14, easing: SOFT },
      { transform: "translate(-3%, -4%) rotate(12deg)", offset: 0.36, easing: SOFT },
      { transform: "translate(-3.4%, -4%) rotate(15deg)", offset: 0.5, easing: SOFT },
      { transform: "translate(-2%, 8%) rotate(-14deg)", offset: 0.72 },
      { transform: "translate(-2%, 8%) rotate(-14deg)" },
    ], ms);
    lids(ms, [0.13, 1]);
    const back = (way: number): Keyframe[] => [
      still,
      { transform: `rotate(${way * -16}deg)`, offset: 0.36 },
      { transform: `rotate(${way * -16}deg)`, offset: 0.52, easing: SOFT },
      { transform: "none", offset: 0.7 },
      { transform: "none" },
    ];
    play("earLeft", back(1), ms);
    play("earRight", back(-1), ms);
    play("tail", [still, { transform: "rotate(-24deg)", offset: 0.36 }, { transform: "rotate(-24deg)", offset: 0.5, easing: SOFT }, { transform: "none", offset: 0.66 }, { transform: "none" }], ms);
    play("cup", [still, { transform: "translate(3%, 1%)", offset: 0.36 }, { transform: "translate(3%, 1%)", offset: 0.5, easing: SOFT }, { transform: "none", offset: 0.66 }, { transform: "none" }], ms);
    /* One drawing sinks down as the other settles in its place. */
    play("standing", [
      { opacity: 1, transform: "none" },
      { opacity: 1, transform: "none", offset: 0.6, easing: "ease-in" },
      { opacity: 1, transform: "translateY(10%)", offset: 0.71 },
      { opacity: 0, transform: "translateY(14%)", offset: 0.77 },
      { opacity: 0, transform: "translateY(14%)" },
    ], ms);
    play("lying", [{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1, offset: 0.76 }, { opacity: 1 }], ms);
    play("lyingHead", [
      { transform: "translateY(-5%) rotate(10deg)" },
      { transform: "translateY(-5%) rotate(10deg)", offset: 0.72, easing: SOFT },
      { transform: "translateY(0.8%) rotate(-2deg)", offset: 0.92, easing: SOFT },
      { transform: "none" },
    ], ms);
    breathe();
    wait(8000, 15000);
  }

  live();

  return {
    curious,
    finish,
    /** The other drawing is shown from now on, without a performance: the day was opened complete, or is open again. */
    turn(now: boolean) {
      if (now === asleep) return;
      halt();
      asleep = now;
      live();
    },
    stop: halt,
  };
}
