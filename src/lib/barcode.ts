// Product barcodes (EAN / UPC / GTIN) as plain numbers. Pure: no camera, no network.
// A barcode names a retail package. It says nothing about what is in the bottle or how much to take.

const WEIGHT = [1, 3];

/** The last digit of an EAN-8, UPC-A, EAN-13 or GTIN-14 proves the others were read right. */
export function isGtin(digits: string): boolean {
  if (!/^\d+$/.test(digits) || ![8, 12, 13, 14].includes(digits.length) || !Number(digits)) return false;
  return [...digits].reverse().reduce((sum, d, i) => sum + Number(d) * WEIGHT[i % 2], 0) % 10 === 0;
}

/** One form for every notation: UPC-A 0 12345..., EAN-13 and GTIN-14 of the same package give the same key. */
export const gtinKey = (digits: string): string | null => (isGtin(digits) ? Number(digits).toString(36) : null);

/** UPC-E is a UPC-A with zeros left out. Eight digits in, twelve out. */
export function expandUpcE(short: string): string | null {
  if (!/^[01]\d{7}$/.test(short)) return null;
  const [n, a, b, c, d, e, last, check] = short;
  const body = last <= "2" ? `${a}${b}${last}0000${c}${d}${e}` : last === "3" ? `${a}${b}${c}00000${d}${e}` : last === "4" ? `${a}${b}${c}${d}00000${e}` : `${a}${b}${c}${d}${e}0000${last}`;
  const long = `${n}${body}${check}`;
  return isGtin(long) ? long : null;
}

/** What a decoder read, as a checked product number. Anything else (a QR link, a parcel label) is not one. */
export function fromScan(text: string, format: string): string | null {
  const digits = text.replace(/[\s-]/g, "");
  if (/upc[_-]?e/i.test(format) && digits.length === 8) return expandUpcE(digits);
  return isGtin(digits) ? digits : null;
}

/** Digits someone typed from under the bars: a number, a number with a slip in it, or not a barcode at all. */
export function readTyped(text: string): { is: "code"; digits: string } | { is: "slip" } | { is: "other" } {
  if (!/^[\d\s-]+$/.test(text.trim())) return { is: "other" };
  const digits = text.replace(/[\s-]/g, "");
  if (digits.length < 8) return { is: "other" };
  return isGtin(digits) ? { is: "code", digits } : { is: "slip" };
}
