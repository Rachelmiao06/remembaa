// Reads a product barcode from a photo, on this device. The photo is drawn to a canvas, looked at, and let go:
// it is never stored and never sent. Works on a plain http page too, because it needs a file, not a live camera.
import { fromScan } from "@/lib/barcode";

export type Reader = "browser" | "bundled";
export type Scan = { is: "read"; digits: string[]; by: Reader } | { is: "none" } | { is: "unopened" };

/** Long edges to try. Small is fast and forgiving of blur; large finds bars that are a small part of a photo. */
const EDGES = [1600, 3000];

type NativeDetector = { detect: (c: HTMLCanvasElement) => Promise<{ rawValue: string; format: string }[]> };
type NativeClass = { new (o: { formats: string[] }): NativeDetector; getSupportedFormats?: () => Promise<string[]> };
const NATIVE = ["ean_13", "ean_8", "upc_a", "upc_e", "itf"];

async function viaBrowser(canvas: HTMLCanvasElement): Promise<string[]> {
  const Native = (globalThis as { BarcodeDetector?: NativeClass }).BarcodeDetector;
  if (!Native) return [];
  try {
    const can = (await Native.getSupportedFormats?.()) ?? NATIVE;
    const formats = NATIVE.filter((f) => can.includes(f));
    if (formats.length === 0) return [];
    return (await new Native({ formats }).detect(canvas)).flatMap((c) => fromScan(c.rawValue, c.format) ?? []);
  } catch {
    return []; // present but not working (reported for iOS 18, WebKit bug 281848): the bundled reader takes over
  }
}

/** zxing-wasm, loaded on the first photo. `locateFile` keeps it on our own address: its default is a public CDN. */
let opening: Promise<typeof import("zxing-wasm/reader").readBarcodes> | null = null;
const bundled = () => (opening ??= openBundled().catch((e) => { opening = null; throw e; }));

async function openBundled() {
  const { prepareZXingModule, readBarcodes } = await import("zxing-wasm/reader");
  const wasm = new URL("zxing-wasm/reader/zxing_reader.wasm", import.meta.url).href;
  prepareZXingModule({ overrides: { locateFile: (path: string, prefix: string) => (path.endsWith(".wasm") ? wasm : prefix + path) } });
  return readBarcodes;
}

async function viaBundled(canvas: HTMLCanvasElement): Promise<string[]> {
  const read = await bundled();
  const pixels = canvas.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, canvas.width, canvas.height);
  const found = await read(pixels, { formats: ["EAN13", "EAN8", "UPCA", "UPCE", "ITF14"], tryHarder: true, tryRotate: true, tryInvert: false, maxNumberOfSymbols: 4 });
  return found.flatMap((c) => (c.isValid ? fromScan(c.text, c.format) ?? [] : []));
}

function draw(img: HTMLImageElement, edge: number): HTMLCanvasElement {
  const scale = Math.min(1, edge / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  canvas.getContext("2d", { willReadFrequently: true })!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export async function readBarcode(file: Blob, only?: Reader): Promise<Scan> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    try { await img.decode(); } catch { return { is: "unopened" }; }
    const longest = Math.max(img.naturalWidth, img.naturalHeight);
    for (const edge of EDGES.filter((e, i) => i === 0 || longest > EDGES[i - 1])) {
      const canvas = draw(img, edge);
      for (const [by, look] of [["browser", viaBrowser], ["bundled", viaBundled]] as const) {
        if (only && only !== by) continue;
        const digits = [...new Set(await look(canvas))];
        if (digits.length > 0) return { is: "read", digits, by };
      }
    }
    return { is: "none" };
  } finally {
    URL.revokeObjectURL(url);
  }
}
