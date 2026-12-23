import { test } from "node:test";
import assert from "node:assert/strict";
import { calendarHref, firstAt, localStamp, parseCalendarQuery, toCalendar } from "./alarm-export.ts";

const ITEMS = [{ id: "morning", time: "08:30" }, { id: "evening", time: "19:00" }];
const OPTS = { origin: "http://192.168.1.26:3210", now: "20261223T1432", instant: new Date("2026-12-23T06:32:10.500Z") };

type Comp = { name: string; props: { name: string; params: string; value: string }[]; kids: Comp[] };

/** A strict RFC 5545 reader for what we write: it throws on anything the standard does not allow. */
function parse(text: string): Comp {
  assert.ok(text.endsWith("\r\n"), "ends with CRLF");
  assert.ok(!/[^\r]\n|\r[^\n]/.test(text), "only CRLF line ends");
  assert.ok(!text.includes("\uFFFD") && text.charCodeAt(0) !== 0xfeff, "clean UTF-8 without a BOM");
  const raw = text.slice(0, -2).split("\r\n");
  for (const l of raw) {
    assert.ok(l.length > 0, "no empty line");
    assert.ok(Buffer.byteLength(l) <= 75, `at most 75 octets: ${l}`);
  }
  const root: Comp = { name: "", props: [], kids: [] };
  const stack = [root];
  for (const line of raw.join("\r\n").replace(/\r\n[ \t]/g, "").split("\r\n")) {
    const m = /^([A-Z][A-Z0-9-]*)((?:;[A-Z-]+=[^:;,"]+)*):(.*)$/.exec(line);
    assert.ok(m, `a content line: ${line}`);
    assert.ok(!/[\x00-\x08\x0a-\x1f\x7f]/.test(m[3]), "no control characters");
    const top = stack[stack.length - 1];
    if (m[1] === "BEGIN") { const c = { name: m[3], props: [], kids: [] }; top.kids.push(c); stack.push(c); }
    else if (m[1] === "END") { assert.equal(top.name, m[3]); stack.pop(); }
    else { assert.ok(stack.length > 1); top.props.push({ name: m[1], params: m[2], value: m[3] }); }
  }
  assert.equal(stack.length, 1, "every BEGIN has its END");
  assert.equal(root.kids.length, 1);
  const cal = root.kids[0];
  assert.equal(cal.name, "VCALENDAR");
  check(cal, ["PRODID", "VERSION"], ["CALSCALE"]);
  assert.equal(get(cal, "VERSION"), "2.0");
  assert.ok(cal.kids.length > 0);
  for (const e of cal.kids) {
    assert.equal(e.name, "VEVENT");
    check(e, ["UID", "DTSTAMP", "DTSTART", "DTEND"], ["SUMMARY", "DESCRIPTION", "URL", "SEQUENCE", "LAST-MODIFIED", "TRANSP", "RRULE"]);
    for (const p of ["DTSTAMP", "LAST-MODIFIED"]) assert.match(get(e, p), /^\d{8}T\d{6}Z$/);
    for (const p of ["DTSTART", "DTEND"]) assert.match(get(e, p), /^\d{8}T([01]\d|2[0-3])[0-5]\d00$/);
    assert.ok(get(e, "DTEND") > get(e, "DTSTART"));
    assert.ok(Number(get(e, "SEQUENCE")) < 2 ** 31);
    new URL(get(e, "URL"));
    for (const p of ["SUMMARY", "DESCRIPTION"]) assert.ok(!/(^|[^\\])(\\\\)*(\\[^\\;,nN]|[;,])/.test(get(e, p)), `${p} is escaped`);
    for (const a of e.kids) {
      assert.equal(a.name, "VALARM");
      check(a, ["ACTION", "TRIGGER", "DESCRIPTION"], []);
    }
  }
  const uids = cal.kids.map((e) => get(e, "UID"));
  assert.equal(new Set(uids).size, uids.length, "UIDs differ");
  return cal;
}
const all = (c: Comp, n: string) => c.props.filter((p) => p.name === n);
const get = (c: Comp, n: string) => all(c, n)[0].value;
function check(c: Comp, must: string[], may: string[]) {
  for (const n of must) assert.equal(all(c, n).length, 1, `${c.name} has one ${n}`);
  for (const n of may) assert.ok(all(c, n).length <= 1, `${c.name} has at most one ${n}`);
  for (const p of c.props) assert.ok(p.name.startsWith("X-") || must.includes(p.name) || may.includes(p.name), `${p.name} belongs in ${c.name}`);
}

test("one daily event per moment, with one alarm at its start and a link to that moment", () => {
  const cal = parse(toCalendar(ITEMS, OPTS));
  assert.equal(cal.kids.length, 2);
  const [am, pm] = cal.kids;
  assert.equal(get(am, "SUMMARY"), "记得咩？· 08:30");
  assert.equal(get(am, "URL"), "http://192.168.1.26:3210/?moment=morning");
  for (const e of [am, pm]) {
    assert.equal(get(e, "RRULE"), "FREQ=DAILY");
    assert.equal(e.kids.length, 1);
    assert.equal(get(e.kids[0], "TRIGGER"), "PT0S");
  }
  // 08:30 has passed at 14:32, 19:00 has not: nothing starts in the past.
  assert.equal(get(am, "DTSTART"), "20261224T083000");
  assert.equal(get(pm, "DTSTART"), "20261223T190000");
});

test("times float: no zone, so the hour stays the same when she travels", () => {
  const text = toCalendar(ITEMS, OPTS);
  assert.ok(!/TZID|VTIMEZONE/.test(text));
  assert.ok(!/DT(START|END)[^\r]*Z\r/.test(text));
});

test("a changed time keeps the UID and raises SEQUENCE", () => {
  const a = parse(toCalendar([ITEMS[0]], OPTS)).kids[0];
  const b = parse(toCalendar([{ id: "morning", time: "09:15" }], { ...OPTS, instant: new Date("2026-12-23T06:40:00Z") })).kids[0];
  assert.equal(get(a, "UID"), get(b, "UID"));
  assert.ok(Number(get(b, "SEQUENCE")) > Number(get(a, "SEQUENCE")));
  assert.notEqual(get(a, "SUMMARY"), get(b, "SUMMARY"));
});

test("no name unless asked; asked for, it is folded and escaped, and stays out of the title", () => {
  const names = ["鱼油, 深海; 高浓度\\软胶囊", "一个名字特别特别特别长的复合维生素矿物质补充片".repeat(3)];
  const e = parse(toCalendar([{ ...ITEMS[0], names }], OPTS)).kids[0];
  assert.ok(get(e, "DESCRIPTION").startsWith("鱼油\\, 深海\\; 高浓度\\\\软胶囊、"));
  assert.equal(get(e, "SUMMARY"), "记得咩？· 08:30");
  assert.equal(get(parse(toCalendar(ITEMS, OPTS)).kids[0], "DESCRIPTION"), "点这里回到今天：\\nhttp://192.168.1.26:3210/?moment=morning");
});

test("the try-out rings once, minutes from now, also across midnight, and never reuses a UID", () => {
  const e = parse(toCalendar(ITEMS, { ...OPTS, test: true })).kids;
  assert.equal(e.length, 1);
  assert.equal(get(e[0], "DTSTART"), "20261223T143500");
  assert.equal(all(e[0], "RRULE").length, 0);
  const late = parse(toCalendar(ITEMS, { ...OPTS, now: "20261231T2358", test: true })).kids[0];
  assert.equal(get(late, "DTSTART"), "20270101T000100");
  assert.notEqual(get(late, "UID"), get(e[0], "UID"));
});

test("an event that starts just before midnight ends the next day", () => {
  assert.equal(get(parse(toCalendar([{ id: "evening", time: "23:58" }], OPTS)).kids[0], "DTEND"), "20261224T000300");
});

test("first occurrence: strictly after now", () => {
  assert.equal(firstAt("14:33", "20261223T1432"), "20261223T1433");
  assert.equal(firstAt("14:32", "20261223T1432"), "20261224T1432");
  assert.equal(firstAt("08:00", "20261231T2300"), "20270101T0800");
});

test("the address carries ids and times only, and is read back exactly", () => {
  const href = calendarHref([{ ...ITEMS[0], names: ["鱼油"] }, ITEMS[1]], localStamp(new Date(2026, 11, 23, 14, 32)), true);
  assert.equal(href, "/alarm-poc/calendar?from=20261223T1432&m=morning-0830_evening-1900&test=1");
  assert.deepEqual(parseCalendarQuery(new URL(href, "http://x").searchParams), { items: ITEMS, now: "20261223T1432", test: true });
});

test("an address we would not have written is refused", () => {
  for (const q of ["", "from=20261223T1432", "from=20261323T1432&m=morning-0830", "from=20260230T1432&m=morning-0830", "from=20261223T1432&m=morning-2530",
    "from=20261223T1432&m=night-0830", "from=20261223T1432&m=morning-0830_morning-0900", "from=20261223T1432&m=morning-0830%0D%0AX:1"]) {
    assert.equal(parseCalendarQuery(new URLSearchParams(q)), null, q);
  }
});
