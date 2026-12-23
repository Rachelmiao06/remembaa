// Draws the summary as a picture, on this device. The words are given (src/lib/share-summary.ts); nothing is added here.
// Text goes straight onto a canvas. The sheep, the date and the marks are the app's own SVG drawings, turned into an
// image with their styles and the pen filter written in, so the picture has the same hand as the screens.
import { PEN_FILTER } from "@/components/ui/PenFilterDefs";
import type { ShareSummary, ShareWords } from "@/lib/share-summary";

const W = 1080;
const M = 88;
const DAYS = ["日", "一", "二", "三", "四", "五", "六"];

const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** The pen classes of globals.css, for a drawing that leaves the page. `line`: the pen in the drawing's own units. */
function penStyles(line: number): string {
  const [ink, surface] = [token("--color-ink"), token("--color-surface")];
  const fills = ["butter", "blue", "pink", "sage"].map((c) => `.pen-${c}{fill:${token(`--color-${c}`)}}`).join("");
  return `.pen-d{fill:none;stroke:${ink};stroke-width:${line};stroke-linecap:round;stroke-linejoin:round}.pen-w{fill:${surface}}.pen-k{fill:${ink};stroke:none}.pen-dots{stroke-dasharray:.1 4.2}${fills}`;
}

const filters = () => Object.values(PEN_FILTER).map((id) => document.getElementById(id)?.outerHTML ?? "").join("");

async function image(width: number, height: number, box: string, art: string, line: number): Promise<HTMLImageElement> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${box}"><style>${penStyles(line)}</style><defs>${filters()}</defs>${art}</svg>`;
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  return img;
}

/** Breaks where the line is full. Chinese may break anywhere, but no line begins with a closing mark, and a run of Latin stays whole. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const parts = text.match(/[A-Za-z0-9.+\-'’]+|\s|[^\sA-Za-z0-9]/gu) ?? [];
  const lines: string[] = [];
  let line = "";
  for (const part of parts) {
    if (line && ctx.measureText(line + part).width > width && !/^[，。！？、；：”’）)%]$/.test(part)) { lines.push(line.trimEnd()); line = part.trim() ? part : ""; }
    else line += part;
  }
  if (line.trim()) lines.push(line);
  return lines.flatMap((l) => {
    /* One unbroken word longer than the line. */
    const out: string[] = [];
    let rest = l;
    while (ctx.measureText(rest).width > width * 1.06 && rest.length > 1) {
      let n = rest.length;
      while (n > 1 && ctx.measureText(rest.slice(0, n)).width > width) n -= 1;
      out.push(rest.slice(0, n)); rest = rest.slice(n);
    }
    return [...out, rest];
  });
}

export type PictureInput = {
  summary: ShareSummary;
  words: ShareWords;
  /** The sheep as it stands on this page: its drawing is taken from there. */
  sheep: SVGSVGElement;
  /** The closing line is the app's own, so the handwriting has every character. */
  ownWords: boolean;
  /** The day comes from the sample set. */
  sample: string | null;
};

export async function drawPicture({ summary: v, words, sheep, ownWords, sample }: PictureInput): Promise<Blob> {
  const [ink, soft, line, butter, sage] = ["--color-ink", "--color-ink-soft", "--color-line-soft", "--color-butter", "--color-sage"].map(token);
  const [brand, body, voice] = ["--font-brand", "--font-body", "--font-voice"].map(token);
  const all = Object.values(words).flat().join("") + DAYS.join("");
  await Promise.all([`400 40px ${body}`, `500 40px ${body}`, ...(ownWords ? [`500 40px ${voice}`] : [])].map((f) => document.fonts.load(f, all).catch(() => [])));

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");

  /* First pass: what goes where. The height follows from the words. */
  type Op = () => void;
  const ops: Op[] = [];
  let y = M;
  const text = (t: string, size: number, font: string, weight: number, colour: string, gap: number, leading = 1.42) => {
    ctx.font = `${weight} ${size}px ${font}`;
    for (const l of wrap(ctx, t, W - 2 * M)) {
      const at = y + size;
      ops.push(() => { ctx.font = `${weight} ${size}px ${font}`; ctx.fillStyle = colour; ctx.fillText(l, M, at); });
      y += size * leading;
    }
    y += gap;
  };

  ctx.font = `800 50px ${brand}`;
  const brandWidth = ctx.measureText(words.brand).width;
  ops.push(() => {
    ctx.strokeStyle = butter; ctx.lineWidth = 24; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(M + 6, M + 48); ctx.bezierCurveTo(M + 60, M + 40, M + 120, M + 56, M + brandWidth - 22, M + 46); ctx.stroke();
    ctx.font = `800 50px ${brand}`; ctx.fillStyle = ink; ctx.fillText(words.brand, M, M + 48);
    if (sample) { ctx.font = `500 32px ${body}`; ctx.fillStyle = soft; ctx.textAlign = "right"; ctx.fillText(sample, W - M, M + 44); ctx.textAlign = "left"; }
  });
  y += 110;

  /* The date with the sheep on it, one drawing. Digits as on Today. */
  const [, , bw, bh] = (sheep.getAttribute("viewBox") ?? "0 0 150 100").split(" ").map(Number);
  const numeral = v.single ? String(Number(v.range.to.slice(8))) : [v.range.from, v.range.to].map((d) => `${Number(d.slice(5, 7))}.${Number(d.slice(8))}`).join("–");
  const size = v.single ? 330 : 150;
  const family = brand.replace(/"/g, "'");
  const sheepWidth = 270;
  const sheepHeight = (sheepWidth * bh) / bw;
  const cap = size * 0.7;
  const boxHeight = Math.round(sheepHeight + cap + 24);
  const sheepLeft = v.single ? 8 : 40;
  const art = `<g transform="translate(${sheepLeft} 8) scale(${sheepWidth / bw})"><g filter="url(#${PEN_FILTER.line})">${sheep.innerHTML}</g></g>`
    + `<text x="0" y="${boxHeight - 14}" fill="${ink}" style="font-family:${family};font-size:${size}px;font-weight:700;letter-spacing:-0.04em;font-variant-numeric:lining-nums">${numeral}</text>`;
  const top = await image(W - 2 * M, boxHeight, `0 0 ${W - 2 * M} ${boxHeight}`, art, 1.7);
  const dateTop = y;
  ops.push(() => ctx.drawImage(top, M, dateTop));
  y += boxHeight + 26;
  const weekday = v.single ? `　星期${DAYS[new Date(`${v.range.to}T12:00:00`).getDay()]}` : "";
  text(`${words.date}${weekday}`, 36, body, 400, soft, 44);

  text(words.plan, 44, body, 400, ink, 8);
  if (words.record) text(words.record, 76, body, 500, ink, 10, 1.35);
  if (words.detail) text(words.detail, 40, body, 400, ink, 6);
  if (words.open) text(words.open, 34, body, 400, soft, 6);

  if (!v.single && v.days.length <= 7) {
    y += 40;
    const step = (W - 2 * M) / 7;
    const r = 8.5;
    const marks = v.days.map((d, i) => {
      const at = `translate(${i * step + step / 2 - 26} 4) scale(2.2)`;
      const mark = d.planned === 0 ? `<path class="pen-d" d="M8 12 h8"/>`
        : d.recorded === 0 ? `<circle class="pen-d pen-dots" cx="12" cy="12" r="${r}"/>`
        : d.recorded < d.planned ? `<path class="pen-sage" d="M12 3.5 a8.5 8.5 0 0 0 0 17 z"/><circle class="pen-d" cx="12" cy="12" r="${r}"/>`
        : `<circle class="pen-d pen-sage" cx="12" cy="12" r="${r}"/>`;
      return `<g transform="${at}"><g filter="url(#${PEN_FILTER.small})">${mark}</g></g>`;
    }).join("");
    const strip = await image(W - 2 * M, 62, `0 0 ${W - 2 * M} 62`, marks, 1.7);
    const stripTop = y;
    ops.push(() => {
      ctx.textAlign = "center"; ctx.font = `400 32px ${body}`; ctx.fillStyle = soft;
      v.days.forEach((d, i) => ctx.fillText(DAYS[new Date(`${d.date}T12:00:00`).getDay()], M + i * step + step / 2, stripTop + 32));
      ctx.textAlign = "left";
      ctx.drawImage(strip, M, stripTop + 52);
    });
    y += 134;
    text("实心：都有记录　半圆：部分有记录　虚线：没有记录", 28, body, 400, soft, 0);
  }

  if (words.named.length) {
    y += 34;
    for (const n of words.named) text(n, 38, body, 400, ink, 4);
  }

  if (words.closing) {
    y += 40;
    const rule = y;
    ops.push(() => { ctx.strokeStyle = line; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(M, rule); ctx.lineTo(W - M, rule); ctx.stroke(); });
    y += 38;
    text(words.closing, 50, ownWords ? voice : body, ownWords ? 500 : 400, ink, 0);
  }

  canvas.width = W;
  canvas.height = Math.max(Math.ceil(y + M - 10), 1080);
  ctx.fillStyle = token("--color-surface");
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textBaseline = "alphabetic";
  for (const op of ops) op();
  /* A thin edge in the colour of done, so a white picture does not vanish in a white chat. */
  ctx.fillStyle = sage;
  ctx.fillRect(0, canvas.height - 14, canvas.width, 14);
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("no picture"))), "image/png"));
}
