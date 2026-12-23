// Joins the rules, the files and the notifications. Every change goes: rules → file → notifications.
import Foundation
import UIKit

@MainActor
final class PhoneCenter {
    static let shared = PhoneCenter()
    /// Something for the web app to fetch: an answer, or a group to open.
    var onNews: (() -> Void)?
    private(set) var opened: (day: String, moment: String)?
    private let store = PhoneStore.standard
    private let reminders = Reminders()
    /// nil: the file is there and could not be read (before the first unlock after a restart, for example). It is tried again each time.
    private var state: PhoneState?
    private var calendar: Calendar { Clock.calendar }

    func start() {
        reminders.onPress = { [weak self] in await self?.handle($0) }
        reminders.start()
        _ = ready()
        for name in [UIApplication.significantTimeChangeNotification, UIApplication.didBecomeActiveNotification, .NSSystemTimeZoneDidChange] {
            NotificationCenter.default.addObserver(forName: name, object: nil, queue: .main) { [weak self] _ in
                Task { @MainActor in await self?.reschedule() }
            }
        }
    }

    private func ready() -> Bool {
        if state != nil { return true }
        /* `try?` would make "no file yet" and "cannot be read" look the same. */
        do { state = try store.loadState() ?? PhoneState(); return true } catch { return false }
    }

    /// False: nothing changed, in memory or on disk.
    private func change(_ edit: (inout PhoneState) -> Void) -> Bool {
        guard ready(), var next = state else { return false }
        edit(&next)
        if next == state { return true }
        do { try store.save(next) } catch { return false }
        state = next
        return true
    }

    private func handle(_ p: Press) async {
        let now = Date(), uid = UUID().uuidString
        switch p.choice {
        case .open:
            opened = (p.day, p.moment)
        case .taken:
            var result = Completion.needsLook
            guard change({ result = $0.complete(day: p.day, moment: p.moment, listed: p.listed, uid: uid, now: now, calendar: calendar) }) else {
                return await reminders.say(Words.failed, day: p.day, moment: p.moment)
            }
            if result == .needsLook { await reminders.say(Words.changed, day: p.day, moment: p.moment) }
            await reschedule()
        case .snooze:
            var result = Snoozing.outdated
            guard change({ result = $0.snooze(day: p.day, moment: p.moment, uid: uid, now: now, calendar: calendar) }) else {
                return await reminders.say(Words.snoozeFailed, day: p.day, moment: p.moment)
            }
            if result == .tooLate { await reminders.say(Words.tooLate, day: p.day, moment: p.moment) }
            if result == .outdated { await reminders.say(Words.snoozeOld, day: p.day, moment: p.moment) }
            await reschedule()
        }
        onNews?()
    }

    // MARK: - For the web app

    func answers() -> [Answer] { ready() ? state?.outbox ?? [] : [] }
    func takeOpened() -> (day: String, moment: String)? { defer { opened = nil }; return opened }

    func use(_ plan: Plan) async -> Bool {
        guard change({ $0.replacePlan(with: plan) }) else { return false }
        await reschedule()
        return true
    }

    /// The records as they were just saved. Only when this copy is on disk do the answers in it leave the outbox.
    func keep(_ copy: KeptRecords) {
        guard (try? store.save(copy)) != nil else { return }
        let seen = PhoneStore.answersIn(copy.raw)
        if !seen.isEmpty { _ = change { $0.saved(seen) } }
    }
    func kept() -> KeptRecords? { (try? store.loadKept()) ?? nil }

    func permission() async -> String { await reminders.permission() }
    func ask() async -> String {
        if await reminders.ask() { await reschedule() }
        return await reminders.permission()
    }
    func test(seconds: Double) async throws { try await reminders.test(seconds: seconds) }

    // MARK: -

    private var line: Task<Void, Never>?

    /// One at a time, each with the state of its own start: an older plan can never put back what a newer one took away.
    private func reschedule() async {
        let before = line
        let mine = Task { await before?.value; await self.replan() }
        line = mine
        await mine.value
    }

    private func replan() async {
        guard ready(), let plan = state?.plan else { return }
        let now = Date(), cal = calendar
        await reminders.removeShown { plan.stillTrue(day: $0, moment: $1, about: $2, lock: $3, now: now, calendar: cal) }
        guard await reminders.permission() == "granted" else { return }
        do { try await reminders.replace(with: plan.notifications(now: now, calendar: cal), lock: plan.lock) }
        catch { NSLog("jidemie: reminders not planned: \(error.localizedDescription)") }
    }
}
