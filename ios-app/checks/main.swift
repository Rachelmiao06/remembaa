// Runs the phone's rules on this Mac: ios-app/checks/run.sh. Sample data only.
import Foundation

var passed = 0, failed = 0
func check(_ name: String, _ ok: Bool) { if ok { passed += 1 } else { failed += 1; print("FAILED  \(name)") } }

var cal = Calendar(identifier: .gregorian)
cal.timeZone = TimeZone(identifier: "Asia/Shanghai")!
func at(_ day: String, _ time: String) -> Date { Clock.date(day, time, cal)! }
func item(_ id: String, _ amount: String? = "1 粒", recorded: Bool = false, confirmed: Bool? = nil) -> PlanItem {
    PlanItem(id: id, name: "示例\(id)", amount: amount, confirmed: confirmed ?? (amount != nil), recorded: recorded, sig: "\(id)|\(amount ?? "")")
}
func group(_ day: String, _ moment: String, _ time: String, _ items: [PlanItem], followUp: String? = nil) -> PlanGroup {
    PlanGroup(day: day, moment: moment, time: time, title: "妈妈，早饭吃好了吗？", items: items, snooze: nil, snoozesUsed: 0, followUp: followUp, quiet: false)
}
func plan(_ groups: [PlanGroup], lock: LockScreen = .names, on: Bool = true) -> Plan { Plan(on: on, lock: lock, quietAfter: "21:30", groups: groups, notices: []) }
let d = "2026-12-23", d2 = "2026-12-24"
let sigs = ["a|1 粒", "b|1 粒"]
func fresh(_ items: [PlanItem] = [item("a"), item("b")]) -> PhoneState {
    PhoneState(plan: plan([group("2026-12-22", "evening", "19:00", [item("a")]), group(d, "morning", "08:30", items, followUp: "09:30"), group(d2, "morning", "08:30", items, followUp: "09:30")]))
}
func press(_ s: inout PhoneState, _ day: String = d, _ moment: String = "morning", _ listed: [String] = sigs, uid: String = "1", _ now: Date = at(d, "08:41")) -> Completion {
    s.complete(day: day, moment: moment, listed: listed, uid: uid, now: now, calendar: cal)
}

// ✓ 都吃了
var s = fresh()
check("all confirmed: recorded", press(&s) == .recorded && s.outbox.first?.ids == ["a", "b"] && s.outbox.first?.at == "2026-12-23T00:41:00.000Z")
check("second press adds nothing", press(&s, uid: "2") == .already && s.outbox.count == 1)
s = fresh([item("a"), item("b", nil, confirmed: false)]); check("one bottle not known: nothing recorded", press(&s) == .needsLook && s.outbox.isEmpty)
s = fresh([item("a"), item("b", nil, confirmed: true)]); check("an amount nobody confirmed does not stop the record", press(&s, d, "morning", ["a|1 粒", "b|"]) == .recorded && s.outbox.first?.ids == ["a", "b"])
s = fresh([item("a"), item("b", "2 粒")]); check("amount changed since: nothing", press(&s) == .needsLook && s.outbox.isEmpty)
s = fresh([item("a")]); check("one left the plan since: nothing", press(&s) == .needsLook)
s = fresh([item("a"), item("b"), item("c")]); check("one joined since: nothing", press(&s) == .needsLook)
s = fresh([item("a", recorded: true), item("b")]); check("one answered before: only the rest", press(&s) == .recorded && s.outbox[0].ids == ["b"])
s = PhoneState(plan: .none); check("reminders off or paused: nothing", press(&s) == .needsLook)
s = fresh(); check("wrong moment: nothing", press(&s, d, "evening") == .needsLook)
s = fresh(); check("yesterday evening at 00:20", press(&s, "2026-12-22", "evening", ["a|1 粒"], at(d, "00:20")) == .recorded && s.outbox[0].day == "2026-12-22")
s = fresh(); check("yesterday evening at 04:00: nothing", press(&s, "2026-12-22", "evening", ["a|1 粒"], at(d, "04:00")) == .needsLook)
s = fresh(); check("tomorrow's, today: nothing", press(&s, d2) == .needsLook)

// Outbox
s = fresh(); _ = press(&s); s.replacePlan(with: fresh().plan)
check("a plan made before the answer was saved cannot undo it", s.plan.groups[1].left.isEmpty && s.outbox.count == 1)
s.saved(["other"]); check("only the answers in the saved copy leave", s.outbox.count == 1)
s.saved(["1"]); check("saved: gone", s.outbox.isEmpty && s.plan.groups[1].left.isEmpty)
check("numbers read from the saved records", PhoneStore.answersIn(#"{"items":{},"phoneSeen":["x","y"]}"#) == ["x", "y"] && PhoneStore.answersIn(#"{"items":{}}"#) == [] && PhoneStore.answersIn("broken") == [])

// Snooze
func later(_ s: inout PhoneState, _ now: Date) -> Snoozing { s.snooze(day: d, moment: "morning", uid: UUID().uuidString, now: now, calendar: cal) }
s = fresh()
check("snooze: 15 minutes, no record of taking", later(&s, at(d, "08:41")) == .until("08:56") && s.outbox[0].kind == .snooze && s.plan.groups[1].left.count == 2)
var n = s.plan.notifications(now: at(d, "08:41"), calendar: cal).filter { $0.day == d }
check("snooze is planned, follow-up an hour after it", n.map(\.time) == ["08:56", "09:56"] && n.map(\.kind) == [.snooze, .followup])
_ = later(&s, at(d, "08:57")); n = s.plan.notifications(now: at(d, "08:57"), calendar: cal).filter { $0.day == d }
check("second snooze: the last one, no button, no follow-up", n.map(\.time) == ["09:12"] && !n[0].canSnooze)
check("third snooze refused", later(&s, at(d, "09:13")) == .outdated)
_ = press(&s, uid: "9", at(d, "09:14")); check("answered: its reminders are gone", s.plan.notifications(now: at(d, "09:00"), calendar: cal).allSatisfy { $0.day != d })
s = fresh(); check("snooze into the quiet hour: said, not promised", later(&s, at(d, "21:20")) == .tooLate && s.outbox.isEmpty)
s = fresh(); check("snooze of another day refused", s.snooze(day: "2026-12-22", moment: "evening", uid: "x", now: at(d, "00:10"), calendar: cal) == .outdated)

// What is planned
let p = fresh().plan
n = p.notifications(now: at(d, "08:00"), calendar: cal)
check("due and follow-up for each day, then the end notice", n.map(\.id) == ["jdm|\(d)|morning|due", "jdm|\(d)|morning|followup", "jdm|\(d2)|morning|due", "jdm|\(d2)|morning|followup", "jdm|2026-12-25|all|end"])
check("ids are unique", Set(n.map(\.id)).count == n.count)
check("nothing when off", plan(p.groups, on: false).notifications(now: at(d, "08:00"), calendar: cal).isEmpty)
check("names only by default", n[0].body == "示例a、示例b" && n[0].title.hasPrefix("妈妈"))
check("amounts when asked for, never an unchecked one", plan([group(d, "morning", "08:30", [item("a", "2 粒"), item("b", nil)])], lock: .amounts).notifications(now: at(d, "08:00"), calendar: cal)[0].body == "示例a 2 粒 · 示例b")
let hidden = plan(p.groups, lock: .nothing).notifications(now: at(d, "08:00"), calendar: cal)[0]
check("hidden: no name, no form of address", hidden.title == Words.app && hidden.body == Words.neutral)
check("bottle not known: no completion button", plan([group(d, "morning", "08:30", [item("a"), item("b", nil, confirmed: false)])]).notifications(now: at(d, "08:00"), calendar: cal)[0].listed.isEmpty)
let dayList = (0..<30).map { Clock.day(cal.date(byAdding: .day, value: $0, to: at(d, "12:00"))!, cal) }
let many = plan(dayList.flatMap { x in ["08:30", "15:30", "19:00"].map { group(x, "m\($0)", $0, [item("a")], followUp: "20:00") } })
n = many.notifications(now: at(d, "08:00"), calendar: cal)
check("never more than \(Rules.maxPlanned), the last one says it ends", n.count == Rules.maxPlanned && n.last?.kind == .end)
check("three times a day reaches two weeks", n.last!.day >= "2027-01-06")
print("three reminders a day are planned until \(n.last!.day) \(n.last!.time)")
check("nothing in the quiet hour", plan([group(d, "evening", "21:30", [item("a")])]).notifications(now: at(d, "08:00"), calendar: cal).isEmpty)
var q = p; q.groups[1].quiet = true; check("left alone today", q.notifications(now: at(d, "08:00"), calendar: cal).allSatisfy { $0.day != d })
q = p; q.notices = [PlanNotice(id: "review:omega:\(d)", day: d, time: "08:30")]
check("a plan notice names nothing", q.notifications(now: at(d, "08:00"), calendar: cal).first { $0.kind == .notice }.map { $0.body == Words.notice && $0.title == Words.app && $0.about.isEmpty } == true)

// The end of the plan
var course = p; course.more = false
check("a course that ends: no 'please open' the day after", course.notifications(now: at(d, "08:00"), calendar: cal).allSatisfy { $0.kind != .end })
course.more = true; check("a plan that goes on: said the day after the last", course.notifications(now: at(d, "08:00"), calendar: cal).last?.kind == .end)
var long = many; long.more = false
check("cut at the limit: said, also when the plan itself ends", long.notifications(now: at(d, "08:00"), calendar: cal).last?.kind == .end)
var exact = plan(dayList.prefix(28).flatMap { x in ["08:30", "15:30"].map { group(x, "m\($0)", $0, [item("a")]) } }); exact.more = false
n = exact.notifications(now: at(d, "08:00"), calendar: cal)
check("exactly the limit and nothing after it: every reminder stays", n.count == Rules.maxPlanned && n.allSatisfy { $0.kind == .due })

// A phone that shows another calendar
var thai = Calendar(identifier: .buddhist); thai.timeZone = Clock.calendar.timeZone
let noon = Clock.date(d, "12:00", Clock.calendar)!
check("the app's own days are Gregorian", Clock.calendar.identifier == .gregorian && Clock.day(noon, Clock.calendar) == d && Clock.day(noon, thai) != d)
check("a phone with a Buddhist calendar rings on the same day", Clock.trigger(d, "12:00", phone: thai).date == noon)
check("otherwise the time follows the wall clock", Clock.trigger(d, "12:00", phone: Clock.calendar).calendar == nil && Clock.trigger(d, "12:00", phone: thai).timeZone == nil)

// What is already on the lock screen
func still(_ p: Plan, _ about: [String] = sigs, _ lock: String = "names", _ now: Date = at(d, "09:00")) -> Bool { p.stillTrue(day: d, moment: "morning", about: about, lock: lock, now: now, calendar: cal) }
check("unchanged stays", still(p))
check("names were hidden: taken away", !still(plan(p.groups, lock: .nothing)))
check("paused or removed: taken away", !still(plan([group(d, "morning", "08:30", [item("a")])])))
check("reminders off: taken away", !still(.none))
check("answered in the app: taken away", !still(plan([group(d, "morning", "08:30", [item("a", recorded: true), item("b")])])))
check("the next day: taken away", !still(p, sigs, "names", at(d2, "04:00")))

// 睡前: rings after the quiet hour, may cross midnight, and stays the evening's
func night(_ time: String = "23:45", until: String = "24:45", used: Int = 0) -> PhoneState {
    var g = group(d, "bedtime", time, [item("a")]); g.until = until; g.snoozesUsed = used
    var next = g; next.day = d2
    return PhoneState(plan: plan([group(d, "evening", "19:00", [item("b")]), g, next]))
}
func lateNight(_ s: inout PhoneState, _ now: Date) -> Snoozing { s.snooze(day: d, moment: "bedtime", uid: UUID().uuidString, now: now, calendar: cal) }
s = night(); n = s.plan.notifications(now: at(d, "20:00"), calendar: cal)
check("bedtime rings although the quiet hour is 21:30", n.contains { $0.day == d && $0.time == "23:45" && $0.kind == .due && $0.canSnooze })
check("bedtime asks once: no follow-up", !n.contains { $0.moment == "bedtime" && $0.kind == .followup })
check("snoozed before midnight, rings after it", lateNight(&s, at(d, "23:50")) == .until("24:05") && s.outbox[0].day == d)
n = s.plan.notifications(now: at(d, "23:55"), calendar: cal)
check("the one after midnight is planned for the real date", n.first?.time == "24:05" && Clock.trigger(n[0].day, n[0].time, phone: Clock.calendar).day == 24 && Clock.trigger(n[0].day, n[0].time, phone: Clock.calendar).hour == 0)
check("still planned at 00:01, gone at 00:06", s.plan.notifications(now: at(d2, "00:01"), calendar: cal).first?.time == "24:05" && s.plan.notifications(now: at(d2, "00:06"), calendar: cal).first?.time == "23:45")
check("snoozed again after midnight", lateNight(&s, at(d2, "00:06")) == .until("24:21"))
check("a third time is refused", lateNight(&s, at(d2, "00:22")) == .outdated)
s = night(); check("too close to its end: said, not promised", lateNight(&s, at(d2, "00:31")) == .tooLate && s.outbox.isEmpty)
s = night(); check("after its end: outdated", lateNight(&s, at(d2, "00:50")) == .outdated)
s = night(); check("recorded at 00:20 under the evening's day", s.complete(day: d, moment: "bedtime", listed: ["a|1 粒"], uid: "n", now: at(d2, "00:20"), calendar: cal) == .recorded && s.outbox[0].day == d && s.plan.groups[2].left.count == 1)
s = night("24:15", until: "25:15"); n = s.plan.notifications(now: at(d, "23:59"), calendar: cal)
check("a time after midnight rings once, on the next date", n.filter { $0.day == d }.map(\.time) == ["24:15"])
check("a month's end is crossed", Clock.trigger("2026-12-31", "24:15", phone: Clock.calendar).year == 2027)
var off = night(); off.plan.groups[1].quiet = true
check("quiet for tonight is quiet for bedtime too", !off.plan.notifications(now: at(d, "20:00"), calendar: cal).contains { $0.day == d && $0.moment == "bedtime" })
check("a plan sent before 睡前 existed still reads", (try? JSONDecoder().decode(PlanGroup.self, from: Data(#"{"day":"2026-12-23","moment":"morning","time":"08:30","title":"","items":[],"snoozesUsed":0,"quiet":false}"#.utf8)))?.until == nil)

// Files
let folder = FileManager.default.temporaryDirectory.appendingPathComponent("jidemie-checks-\(UUID().uuidString)")
let store = PhoneStore(folder: folder)
func outcome(_ s: PhoneStore) -> String { do { return try s.loadState() == nil ? "none" : "some" } catch { return "error" } }
check("nothing saved yet is not an error", outcome(store) == "none")
s = fresh(); _ = press(&s)
try! store.save(s); try! store.save(KeptRecords(rev: 3, raw: "{}"))
check("read back whole", (try? store.loadState()) == s && (try? store.loadKept()) == KeptRecords(rev: 3, raw: "{}"))
try! Data("{".utf8).write(to: folder.appendingPathComponent("phone-reminders.json"))
check("a broken file is an error, never 'empty'", outcome(store) == "error")
try? FileManager.default.removeItem(at: folder)

print("\(passed) passed, \(failed) failed")
exit(failed == 0 ? 0 : 1)
