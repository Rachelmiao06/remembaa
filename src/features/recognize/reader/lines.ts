// Finds lines of text in a photo and turns them into letters: the arithmetic around two small PP-OCRv6 models. Pure: pixels in,
// lines out, no canvas and no network, so the benchmark runs exactly this code.
export type Pixels = { data: Uint8ClampedArray | Uint8Array; width: number; height: number };
type Point = [number, number];
/** A line of text on the photo: its middle, how long and how high it is, and how far it is turned (radians). */
export type Box = { x: number; y: number; w: number; h: number; turn: number };
export type Line = { text: string; score: number } & Box;
export type Tensor = { data: Float32Array; dims: number[] };
export type Run = (which: "find" | "read", input: Tensor) => Promise<Tensor>;

/** Longest side the finder looks at. More finds smaller print and takes longer. */
export const FIND_EDGE = 1600;
const INK = 0.3, SURE = 0.5, GROW = 1.6, HEIGHT = 48;
/** Below this a line is a guess from a pattern or a reflection. */
const LEGIBLE = 0.5;

/** One colour channel at a point between pixels. */
function at(p: Pixels, x: number, y: number, c: number): number {
  const cx = Math.min(p.width - 1.001, Math.max(0, x)), cy = Math.min(p.height - 1.001, Math.max(0, y));
  const x0 = Math.floor(cx), y0 = Math.floor(cy), dx = cx - x0, dy = cy - y0, i = (y0 * p.width + x0) * 4 + c, down = p.width * 4;
  return (p.data[i] * (1 - dx) + p.data[i + 4] * dx) * (1 - dy) + (p.data[i + down] * (1 - dx) + p.data[i + down + 4] * dx) * dy;
}

/** Fills one image of a batch, colours in the order the models were taught (blue first), values from -1 to 1. */
function paint(out: Float32Array, width: number, height: number, stride: number, from: number, p: Pixels, where: (x: number, y: number) => Point) {
  const plane = stride * height;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const [sx, sy] = where(x, y);
    for (let c = 0; c < 3; c++) out[from + c * plane + y * stride + x] = at(p, sx, sy, 2 - c) / 127.5 - 1;
  }
}

function hull(points: Point[]): Point[] {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turn = (o: Point, a: Point, b: Point) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: Point[]) => { const h: Point[] = []; for (const q of list) { while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  return p.length < 3 ? p : [...half(p), ...half(p.reverse())];
}

/** The smallest rectangle around the points, turned as they are. The long side is the line. */
export function rectAround(points: Point[]): Box {
  const h = hull(points);
  let best: Box = { x: 0, y: 0, w: 0, h: 0, turn: 0 }, least = Infinity;
  for (let i = 0; i < h.length; i++) {
    const [a, b] = [h[i], h[(i + 1) % h.length]];
    const t = Math.atan2(b[1] - a[1], b[0] - a[0]), cos = Math.cos(t), sin = Math.sin(t);
    let [u0, u1, v0, v1] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const [x, y] of h) { const u = x * cos + y * sin, v = y * cos - x * sin; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    if ((u1 - u0) * (v1 - v0) >= least) continue;
    least = (u1 - u0) * (v1 - v0);
    const [u, v] = [(u0 + u1) / 2, (v0 + v1) / 2];
    best = { x: u * cos - v * sin, y: u * sin + v * cos, w: u1 - u0, h: v1 - v0, turn: t };
  }
  /* Text runs left to right: a rectangle lying on another side is the same one, named differently. Standing text is read from its foot. */
  let { w, h: high, turn } = best;
  if (w < high) { [w, high] = [high, w]; turn += Math.PI / 2; }
  while (turn > Math.PI / 2) turn -= Math.PI;
  while (turn <= -Math.PI / 2) turn += Math.PI;
  return { x: best.x, y: best.y, w, h: high, turn };
}

/** Patches of the finder's map that are text, as boxes in the photo's own pixels. */
export function boxesIn(map: Float32Array, width: number, height: number, scaleX: number, scaleY: number): Box[] {
  const seen = new Uint8Array(width * height);
  const out: Box[] = [];
  for (let s = 0; s < map.length; s++) {
    if (seen[s] || map[s] <= INK) continue;
    const stack = [s], edge: Point[] = [];
    seen[s] = 1;
    let sum = 0, n = 0;
    while (stack.length > 0) {
      const i = stack.pop()!, x = i % width, y = (i - x) / width;
      sum += map[i]; n++;
      let inner = true;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
        const [nx, ny] = [x + dx, y + dy];
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) { inner = false; continue; }
        const j = ny * width + nx;
        if (map[j] <= INK) { inner = false; continue; }
        if (!seen[j]) { seen[j] = 1; stack.push(j); }
      }
      if (!inner) edge.push([x, y]);
    }
    if (sum / n < SURE || n < 12) continue;
    const r = rectAround(edge.map(([x, y]) => [(x + 0.5) * scaleX, (y + 0.5) * scaleY]));
    if (Math.min(r.w, r.h) < 3) continue;
    /* The map marks the heart of a line; the letters reach a little further. */
    const more = (r.w * r.h * GROW) / (r.w + r.h);
    out.push({ ...r, w: r.w + more, h: r.h + more });
  }
  return out;
}

/** The letter with the most support at each step, said once for as long as it lasts. */
export function spell(steps: Float32Array, letters: string[]): { text: string; score: number } {
  const kinds = letters.length + 2; // blank first, space last
  let text = "", last = 0, sum = 0, n = 0;
  for (let t = 0; t * kinds < steps.length; t++) {
    let best = 0, p = -Infinity;
    for (let k = 0; k < kinds; k++) if (steps[t * kinds + k] > p) { p = steps[t * kinds + k]; best = k; }
    if (best !== 0 && best !== last) { text += best === kinds - 1 ? " " : letters[best - 1]; sum += p; n++; }
    last = best;
  }
  return { text: text.trim(), score: n > 0 ? sum / n : 0 };
}

/** Everything legible on the photo. `run` is the engine; `onStep` hears how far it is, 0 to 1. */
export async function linesIn(p: Pixels, letters: string[], run: Run, onStep: (done: number) => void = () => {}): Promise<Line[]> {
  const scale = Math.min(1, FIND_EDGE / Math.max(p.width, p.height));
  const [w, h] = [p.width, p.height].map((n) => Math.max(32, Math.round((n * scale) / 32) * 32));
  const whole = new Float32Array(3 * w * h);
  const [sx, sy] = [p.width / w, p.height / h];
  paint(whole, w, h, w, 0, p, (x, y) => [(x + 0.5) * sx - 0.5, (y + 0.5) * sy - 0.5]);
  const map = await run("find", { data: whole, dims: [1, 3, h, w] });
  const boxes = boxesIn(map.data, w, h, sx, sy);
  onStep(0.3);
  const out: Line[] = [];
  for (const [i, b] of boxes.entries()) {
    const width = Math.max(16, Math.min(2400, Math.round((HEIGHT * b.w) / b.h)));
    const stride = Math.max(320, Math.ceil(width / 8) * 8);
    const strip = new Float32Array(3 * HEIGHT * stride);
    const [cos, sin, step] = [Math.cos(b.turn), Math.sin(b.turn), b.h / HEIGHT];
    paint(strip, width, HEIGHT, stride, 0, p, (x, y) => {
      const u = ((x + 0.5) / width - 0.5) * b.w, v = (y + 0.5 - HEIGHT / 2) * step;
      return [b.x + u * cos - v * sin - 0.5, b.y + u * sin + v * cos - 0.5];
    });
    const said = spell((await run("read", { data: strip, dims: [1, 3, HEIGHT, stride] })).data, letters);
    if (said.text && said.score >= LEGIBLE) out.push({ ...said, ...b });
    onStep(0.3 + (0.7 * (i + 1)) / boxes.length);
  }
  return out;
}
