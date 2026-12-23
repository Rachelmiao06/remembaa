// Visual QA readout: computed type and box sizes of key elements, printed as text so a headless
// browser can dump them. The same numbers are computed for docs/design/system.html and compared in docs/design/qa.md.

export type Target = [label: string, selector: string];

const r1 = (n: number) => Math.round(n * 10) / 10;

function line(label: string, el: Element | null, origin: DOMRect | null) {
  if (!el) return `${label} | MISSING`;
  const cs = getComputedStyle(el);
  const b = el.getBoundingClientRect();
  const pos = origin ? ` @${r1(b.left - origin.left)},${r1(b.top - origin.top)}` : "";
  return `${label} | ${cs.fontFamily.split(",")[0].replace(/"/g, "")} ${cs.fontStyle === "italic" ? "italic " : ""}${cs.fontWeight} ${cs.fontSize}/${cs.lineHeight} ls ${cs.letterSpacing} | ${cs.color} | ${r1(b.width)}x${r1(b.height)}${pos}`;
}

/** Which family of a stack actually paints a sample, found by painting it on a canvas with each family alone. */
function rendered(stack: string, sample: string, weight: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 560;
  canvas.height = 130;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return "no canvas";
  const paint = (family: string) => {
    ctx.clearRect(0, 0, 560, 130);
    ctx.font = `${weight} 96px ${family}`;
    ctx.fillText(sample, 4, 100);
    const d = ctx.getImageData(0, 0, 560, 130).data;
    let h = 0;
    for (let i = 3; i < d.length; i += 4) h = (h * 31 + d[i]) | 0;
    return h;
  };
  const all = paint(stack);
  const none = paint("monospace");
  for (const name of stack.split(",").map((s) => s.trim())) {
    const alone = paint(`${name}, monospace`);
    if (alone !== none && alone === all) return name;
  }
  return "last fallback";
}

export function measure(targets: Target[], root: ParentNode = document) {
  const out: string[] = [];
  const doc = document.documentElement;
  const css = getComputedStyle(doc);
  out.push(`viewport ${window.innerWidth} | page scrollWidth ${doc.scrollWidth}${doc.scrollWidth > window.innerWidth ? " HORIZONTAL OVERFLOW" : ""}`);
  out.push(`reduced-motion ${matchMedia("(prefers-reduced-motion: reduce)").matches}`);

  const display = css.getPropertyValue("--font-display");
  const ui = css.getPropertyValue("--font-ui");
  if (display) {
    for (const w of [400, 700, 900]) {
      out.push(`font display ${w} | latin: ${rendered(display, "0123 Rag", w)} | cjk: ${rendered(display, "鱼油补什么", w)}`);
    }
    for (const w of [400, 500]) {
      out.push(`font ui ${w} | latin: ${rendered(ui, "0123 Rag", w)} | cjk: ${rendered(ui, "鱼油补什么", w)}`);
    }
  }

  for (const [label, selector] of targets) {
    const el = root.querySelector(selector);
    const scope = el?.closest("[data-origin]") ?? null;
    out.push(line(label, el, scope ? scope.getBoundingClientRect() : null));
  }

  // Touch targets under 44px.
  const small: string[] = [];
  root.querySelectorAll("button, a, [role=checkbox]").forEach((el) => {
    const b = el.getBoundingClientRect();
    if (b.width === 0 && b.height === 0) return;
    if (b.width < 44 || b.height < 44) small.push(`${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 12)} ${r1(b.width)}x${r1(b.height)}`);
  });
  out.push(`targets under 44px: ${small.length ? small.join("; ") : "none"}`);

  // Text set in an accent colour.
  const accents = ["--color-pink", "--color-blue", "--color-butter", "--color-sage"].map((t) => {
    const probe = document.createElement("span");
    probe.style.color = `var(${t})`;
    document.body.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  });
  const tinted: string[] = [];
  root.querySelectorAll("[data-origin] *").forEach((el) => {
    const own = Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent || "").trim());
    if (own && accents.includes(getComputedStyle(el).color)) tinted.push((el.textContent || "").trim().slice(0, 12));
  });
  out.push(`text in an accent colour: ${tinted.length ? tinted.join("; ") : "none"}`);

  // Content that leaves its box.
  const spill: string[] = [];
  root.querySelectorAll("[data-m]").forEach((box) => {
    const outer = box.getBoundingClientRect();
    box.querySelectorAll("*").forEach((el) => {
      if (el.closest("svg") && el.tagName !== "svg") return;
      const b = el.getBoundingClientRect();
      if (b.width && (b.right > outer.right + 0.5 || b.left < outer.left - 0.5)) {
        spill.push(`${box.getAttribute("data-m")}: <${el.tagName.toLowerCase()}> ${(el.textContent || "").trim().slice(0, 10)} by ${r1(Math.max(b.right - outer.right, outer.left - b.left))}px`);
      }
    });
  });
  out.push(`spills: ${spill.length ? spill.join("; ") : "none"}`);
  return out.join("\n");
}

/** Focus ring actually painted on an element when it takes keyboard focus. */
export function focusRing(el: HTMLElement | null) {
  if (!el) return "MISSING";
  el.focus({ preventScroll: true });
  const cs = getComputedStyle(el);
  const s = `${el.matches(":focus-visible") ? "focus-visible" : "focus only"} | outline ${cs.outlineWidth} ${cs.outlineStyle} ${cs.outlineColor} offset ${cs.outlineOffset}`;
  el.blur();
  return s;
}
