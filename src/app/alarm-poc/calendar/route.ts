// The calendar file as a real address, because Safari on the iPhone is expected to offer "add to calendar"
// for a text/calendar page and only to save a file made inside the page. Keeps nothing, and is
// given only moment ids and times (src/lib/alarm-export.ts).
import type { NextRequest } from "next/server";
import { parseCalendarQuery, toCalendar } from "@/lib/alarm-export";

export async function GET(request: NextRequest) {
  const asked = parseCalendarQuery(request.nextUrl.searchParams);
  const host = request.headers.get("host") ?? "";
  if (!asked || !/^[a-z0-9.-]+(:\d+)?$/i.test(host)) return new Response("这个地址不完整，请回到上一页重新点一次。", { status: 400 });
  const proto = request.headers.get("x-forwarded-proto") === "https" ? "https" : "http";
  const body = toCalendar(asked.items, { origin: `${proto}://${host}`, now: asked.now, instant: new Date(), test: asked.test });
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="jidemie.ics"',
      "Cache-Control": "no-store",
    },
  });
}
