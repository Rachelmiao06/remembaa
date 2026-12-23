// Handing something to the phone: its share sheet, a saved file, the clipboard. Always from a tap, never on its own.
// Some of these exist only on a secure address (https or the installed app), so each says whether it worked.

export type HandedOut = "done" | "cancelled" | "unavailable";

export function canShareFile(file: File): boolean {
  try { return typeof navigator !== "undefined" && typeof navigator.share === "function" && !!navigator.canShare?.({ files: [file] }); }
  catch { return false; }
}

/** The file goes alone: with a text beside it, some apps take only the text. */
export async function shareFile(file: File): Promise<HandedOut> {
  if (!canShareFile(file)) return "unavailable";
  try { await navigator.share({ files: [file] }); return "done"; }
  catch (e) { return (e as Error)?.name === "AbortError" ? "cancelled" : "unavailable"; }
}

export function saveFile(file: File) {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  document.body.append(a);
  a.click();
  a.remove();
  /* Safari reads the address after the click. */
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export async function copyText(text: string): Promise<boolean> {
  try { if (navigator.clipboard) { await navigator.clipboard.writeText(text); return true; } } catch { /* the older way below */ }
  const box = document.createElement("textarea");
  box.value = text;
  box.readOnly = true;
  box.style.position = "fixed";
  box.style.opacity = "0";
  const focused = document.activeElement as HTMLElement | null;
  document.body.append(box);
  box.select();
  box.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand("copy"); } catch { /* refused */ }
  box.remove();
  focused?.focus({ preventScroll: true });
  return ok;
}
