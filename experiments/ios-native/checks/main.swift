// Runs the prototype's real rules and file code on this Mac. No notification is shown and nothing is an iPhone test.
import Foundation

var failed = 0, passed = 0
func check(_ name: String, _ ok: Bool) { if ok { passed += 1 } else { failed += 1 }; print(ok ? "ok   \(name)" : "FAIL \(name)") }

var cal = Calendar(identifier: .gregorian)
cal.timeZone = TimeZone(identifier: "Asia/Shanghai")!
let day = "2026-12-24"
func at(_ time: String, _ d: String = day) -> Date { Clock.date(day: d, time: time, cal)! }
func ids(_ s: AppState, _ now: Date, _ d: String = day) -> [String] { s.plan(now: now, calendar: cal).filter { $0.day == d }.map { "\($0.moment)/\($0.kind.rawValue)" } }

/* `checks tap|show <file>`: each call is its own process, like iOS starting a closed app for one button. */
let args = CommandLine.arguments
if args.count == 3 {
    let store = Store(url: URL(fileURLWithPath: args[2]))
    var s = try store.load() ?? .sample
    s.routine[0].items[2].amount.verified = true
    if args[1] == "tap" {
        let n = s.test(moment: "morning", now: at("08:28"), calendar: cal)!
        let r = s.complete(moment: n.moment, day: n.day, listed: n.listed, now: at("08:31"), calendar: cal)
        try store.save(s)
        print(r)
    } else {
        print(String(decoding: try JSONEncoder().encode(s.intake), as: UTF8.self))
    }
    exit(0)
}

/* `mixed`: the sample as it is, with one unchecked amount. `fresh`: the same with everything checked. */
let mixed = AppState.sample
var fresh = mixed
fresh.routine[0].items[2].amount.verified = true
let abc = ["sample-a", "sample-b", "sample-c"]
func press(_ s: inout AppState, _ n: PlannedNotification, _ now: Date) -> Completion { s.complete(moment: n.moment, day: n.day, listed: n.listed, now: now, calendar: cal) }

let due = fresh.plan(now: at("07:00"), calendar: cal).first!
check("08:30 reminder: greeting as title", due.fireAt == at("08:30") && due.title == "妈，早饭吃好了吗？")
check("test notification comes two minutes later", fresh.test(moment: "morning", now: at("10:00"), calendar: cal)!.fireAt == at("10:02"))

print("-- rule 1 and 3: the group button")
check("all confirmed: the button is offered for all", due.listed.count == 3)
let mixedDue = mixed.plan(now: at("07:00"), calendar: cal).first!
check("one unchecked amount: no button, for the whole group", mixedDue.listed.isEmpty)
var unsure = fresh; unsure.routine[0].items[0].sure = false
check("one uncertain product: no button", unsure.plan(now: at("07:00"), calendar: cal).first!.listed.isEmpty)
var partly = mixed
partly.mark("sample-c", moment: "morning", day: day, as: .taken, now: at("08:00"), calendar: cal)
check("the unchecked one recorded by hand: the button returns for the rest", partly.plan(now: at("08:00"), calendar: cal).first!.listed.count == 2)
var forced = mixed
check("pressed anyway on an unverified group: nothing recorded", press(&forced, mixedDue, at("08:31")) == .needsLook && forced == mixed)

print("-- rule 2: what the lock screen says")
check("default: names, no amounts", due.body.contains("示例鱼油") && !due.body.contains("粒"))
var loud = mixed; loud.lockScreen = .amounts
let loudBody = loud.plan(now: at("07:00"), calendar: cal).first!.body
check("amounts turned on: only checked ones", loudBody.contains("示例鱼油 1 粒") && loudBody.contains("示例辅酶") && !loudBody.contains("2 粒"))
var quiet = fresh; quiet.lockScreen = .nothing
let words = quiet.plan(now: at("07:00"), calendar: cal).map { $0.title + $0.body }.joined()
check("nothing: no names, amounts or greeting", !words.contains("示例") && !words.contains("粒") && !words.contains("妈"))

print("-- recording, once")
var s = fresh
check("one press records the group", press(&s, due, at("08:34")) == .recorded(abc))
check("the actual tap time is kept", s.record(day, "morning", "sample-a")?.at == "2026-12-24T00:34:00.000Z")
check("follow-up of that group is gone, evening stays", ids(s, at("08:34")) == ["evening/due", "evening/followup"])
check("tomorrow morning still rings", ids(s, at("08:34"), "2026-12-25").contains("morning/due"))
let before = s
check("second press: already, nothing changes", press(&s, due, at("08:50")) == .already && s == before)

print("-- partial completion")
var part = fresh
part.mark("sample-a", moment: "morning", day: day, as: .skipped, now: at("08:20"), calendar: cal)
check("older notification after one was recorded: only the rest is added", press(&part, due, at("08:34")) == .recorded(["sample-b", "sample-c"]))
check("her own answer is never overwritten", part.record(day, "morning", "sample-a")?.mark == .skipped)

print("-- stale notifications and schedule changes: nothing is recorded")
func stale(_ name: String, _ edit: (inout AppState) -> Void) {
    var c = fresh; edit(&c); let was = c
    check(name, press(&c, due, at("08:34")) == .needsLook && c == was)
}
stale("amount changed since") { $0.routine[0].items[0].amount.text = "2 粒" }
stale("product renamed since") { $0.routine[0].items[0].name = "另一种" }
stale("one became unverified since") { $0.routine[0].items[1].amount.verified = false }
stale("one was added since") { $0.routine[0].items.append(Supplement(id: "new", name: "新加的", amount: Amount(text: "1 粒", verified: true), sure: true)) }
stale("one was moved to the evening since") { let x = $0.routine[0].items.remove(at: 0); $0.routine[1].items.append(x) }
stale("the group was removed since") { $0.routine.remove(at: 0) }
var later = fresh; later.routine[0].time = "09:15"
check("time changed: one reminder, at the new time, same id", later.plan(now: at("07:00"), calendar: cal).filter { $0.id == due.id }.map(\.fireAt) == [at("09:15")])
var old = fresh
check("yesterday's notification pressed this morning: nothing recorded", press(&old, due, at("08:31", "2026-12-25")) == .needsLook && old == fresh)
check("yesterday's notification snoozed this morning: refused", !old.snooze(moment: "morning", day: day, now: at("08:31", "2026-12-25"), calendar: cal))

print("-- snooze")
var z = fresh
check("snooze works and records nothing", z.snooze(moment: "morning", day: day, now: at("08:31"), calendar: cal) && z.intake.isEmpty)
let again = z.plan(now: at("08:31"), calendar: cal)
check("rings at +15, follow-up moves behind it", again.prefix(2).map(\.fireAt) == [at("08:46"), at("09:46")])
check("planned twice, same id", again[0].id == z.plan(now: at("08:32"), calendar: cal)[0].id)
_ = z.snooze(moment: "morning", day: day, now: at("08:46"), calendar: cal)
check("after two the button is gone and does nothing", !z.plan(now: at("08:46"), calendar: cal)[0].canSnooze && !z.snooze(moment: "morning", day: day, now: at("09:01"), calendar: cal))
_ = press(&z, due, at("08:50"))
check("recording cancels the snooze", !ids(z, at("08:50")).contains { $0.hasPrefix("morning") })

print("-- midnight")
var night = fresh
night.routine[1].time = "23:50"
let nightDue = night.plan(now: at("23:00"), calendar: cal).first!
_ = night.snooze(moment: "evening", day: day, now: at("23:55"), calendar: cal)
let late = night.plan(now: at("00:01", "2026-12-25"), calendar: cal)
check("a snooze across midnight still comes, for its own day", late[0].day == day && late[0].fireAt == at("00:10", "2026-12-25"))
check("no follow-up in the night", !late.contains { $0.day == day && $0.kind == .followup })
check("pressed at 00:12: kept on the day it belongs to", press(&night, nightDue, at("00:12", "2026-12-25")) == .recorded(["sample-d"]) && night.record(day, "evening", "sample-d")?.edited == true)
check("the new day has no record", night.intake["2026-12-25"] == nil)

let all = fresh.plan(now: at("07:00"), calendar: cal)
check("stays under the iPhone's limit, no duplicate ids", all.count <= Rules.maxPlanned && Set(all.map(\.id)).count == all.count)

print("-- file")
let dir = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
let store = Store(url: dir.appendingPathComponent("s.json"))
check("nothing saved yet is not an error", try store.load() == nil)
try store.save(s)
check("saved and read back the same", try store.load() == s)
try Data("{broken".utf8).write(to: store.url)
check("an unreadable file is an error, not an empty history", (try? store.load()) == nil)
try? FileManager.default.removeItem(at: dir)

print("\(passed) passed, \(failed) failed")
exit(failed == 0 ? 0 : 1)
