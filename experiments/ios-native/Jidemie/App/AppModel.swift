// Joins the rules, the file and the notifications. Every change goes: rules → file → notifications.
import Foundation
import SwiftUI

@MainActor
final class AppModel: ObservableObject {
    static let shared = AppModel()

    @Published private(set) var state = AppState.sample
    /// The group a notification asked to open.
    @Published var opened: String?
    @Published var notice: String?
    private var readable = false
    private let store = Store.standard
    private let reminders = Reminders()
    private var calendar: Calendar { .current }

    var today: String { Clock.dayKey(Date(), calendar) }

    func start() {
        reminders.onResponse = { [weak self] in await self?.handle($0) }
        reminders.start()
        load()
    }

    private func load() {
        do {
            if let saved = try store.load() { state = saved }
            readable = true
        } catch {
            readable = false
            notice = "以前的记录没读出来，先不改动它。"
        }
    }

    /// False: nothing was changed, on screen or on disk.
    @discardableResult
    private func change(_ edit: (inout AppState) -> Void) -> Bool {
        if !readable { load() }
        guard readable else { return false }
        var next = state
        edit(&next)
        guard next != state else { return true }
        do { try store.save(next) } catch { notice = "这会儿存不进手机。"; return false }
        state = next
        return true
    }

    func handle(_ r: Response) async {
        let now = Date()
        switch r.choice {
        case .open:
            opened = r.moment
        case .taken:
            var result = Completion.needsLook
            guard change({ result = $0.complete(moment: r.moment, day: r.day, listed: r.listed, now: now, calendar: calendar) }) else {
                return await reminders.say("刚才那一下没记上，点开再记一次。", moment: r.moment, day: r.day)
            }
            if result == .needsLook { await reminders.say("安排有变化，还没有记录。点开看看再记。", moment: r.moment, day: r.day) }
            else { await reminders.clear(moment: r.moment, day: r.day) }
            await reschedule()
        case .snooze:
            var ok = false
            guard change({ ok = $0.snooze(moment: r.moment, day: r.day, now: now, calendar: calendar) }) else {
                return await reminders.say("刚才没排上提醒，点开看看。", moment: r.moment, day: r.day)
            }
            if !ok, let m = state.moment(r.moment), !state.unrecorded(m, r.day).isEmpty {
                await reminders.say("这条提醒过时了，点开看看今天的。", moment: r.moment, day: r.day)
            }
            await reschedule()
        }
    }

    func toggle(_ item: Supplement, in moment: Moment) async {
        let day = today
        change { s in
            if s.record(day, moment.id, item.id) == nil { s.mark(item.id, moment: moment.id, day: day, as: .taken, now: Date(), calendar: calendar) }
            else { s.unmark(item.id, moment: moment.id, day: day) }
        }
        if state.unrecorded(moment, day).isEmpty { await reminders.clear(moment: moment.id, day: day) }
        await reschedule()
    }

    /// Also takes away what is already shown: it still carries the old text, and could name what was just hidden.
    func setLockScreen(_ to: LockScreen) async {
        guard change({ $0.lockScreen = to }) else { return }
        await reminders.clearShown { _ in true }
        await reschedule()
    }
    /// Test tool: checks or unchecks the sample item's amount, so both kinds of notification can be tried.
    func setVerified(_ on: Bool) async { change { $0.routine[0].items[2].amount.verified = on }; await reschedule() }
    func clearRecords() async { change { $0.intake = [:]; $0.snoozes = [:] }; await reschedule() }

    func turnOn() async {
        guard await reminders.askPermission() else { notice = "手机没有允许通知。可以在“设置”里打开。"; return }
        await reschedule()
    }

    func test(_ moment: String, seconds: Double) async {
        guard await reminders.askPermission() else { notice = "手机没有允许通知。可以在“设置”里打开。"; return }
        guard let n = state.test(moment: moment, now: Date(), seconds: seconds, calendar: calendar) else { return }
        do { try await reminders.add(n); notice = "\(Int(seconds)) 秒后提醒。现在可以关掉 App、锁上手机。" } catch { notice = "没排上：\(error.localizedDescription)" }
    }

    private var line: Task<Void, Never>?

    /// Also run whenever the app opens, which moves the 14-day window forward.
    /// One at a time, each with the state of its own start: an older plan can never put back what a newer one took away.
    func reschedule() async {
        let before = line
        let mine = Task { await before?.value; await self.replan() }
        line = mine
        await mine.value
    }

    private func replan() async {
        guard await reminders.allowed() else { return }
        let now = Date(), cal = calendar
        await reminders.clearShown { !AppState.answerable($0, now, cal) }
        do { try await reminders.replace(with: state.plan(now: now, calendar: cal)) } catch { notice = "提醒没排上：\(error.localizedDescription)" }
    }
}
