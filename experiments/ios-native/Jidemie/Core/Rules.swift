// What a tap does, and which notifications should exist. Pure: time is always passed in.
import Foundation

enum Rules {
    static let snoozeMinutes = 15
    static let maxSnoozes = 2
    static let followUpMinutes = 60
    /// No follow-up from this time on. A snooze she asked for still comes.
    static let quietAfter = "21:30"
    static let lateUntilHour = 4
    /// iOS keeps about 64 pending notifications per app. A few are left free for the two-minute test and error notices.
    static let maxPlanned = 56
    static let maxDays = 14
}

/// What pressing 都吃好啦 came to. All or nothing: a group is never recorded in part.
enum Completion: Equatable {
    case recorded([String])
    /// Everything was recorded before. Nothing changed.
    case already
    /// The notification no longer matches the routine, or something is unverified. Nothing was recorded.
    case needsLook
}

extension AppState {
    /// ✓ 都吃好啦. `listed`: the signatures the notification was made with. Checked again at the moment of the tap.
    mutating func complete(moment id: String, day: String, listed: [String], now: Date, calendar: Calendar) -> Completion {
        guard let m = moment(id), Self.answerable(day, now, calendar) else { return .needsLook }
        let left = unrecorded(m, day)
        if left.isEmpty { return .already }
        /* Everything left was listed and is confirmed, and nothing listed has since changed, moved to another time or gone. */
        guard left.allSatisfy({ $0.confirmed && listed.contains($0.signature) }),
              Set(listed).isSubset(of: Set(m.items.map(\.signature))) else { return .needsLook }
        for item in left { mark(item.id, moment: id, day: day, as: .taken, now: now, calendar: calendar) }
        snoozes[Self.snoozeKey(day, id)] = nil
        return .recorded(left.map(\.id))
    }

    /// A notification can be answered on its own day, and until 04:00 the next morning. Later, 都吃好啦 could mean either day.
    static func answerable(_ day: String, _ now: Date, _ calendar: Calendar) -> Bool {
        if day == Clock.dayKey(now, calendar) { return true }
        guard let before = calendar.date(byAdding: .day, value: -1, to: now), calendar.component(.hour, from: now) < Rules.lateUntilHour else { return false }
        return day == Clock.dayKey(before, calendar)
    }

    /// One supplement, recorded by hand in the app.
    mutating func mark(_ item: String, moment: String, day: String, as mark: IntakeRecord.Mark, now: Date, calendar: Calendar) {
        let late = day != Clock.dayKey(now, calendar)
        intake[day, default: [:]][Self.slot(moment, item)] = IntakeRecord(mark: mark, at: Clock.iso(now), edited: late ? true : nil)
    }

    mutating func unmark(_ item: String, moment: String, day: String) {
        intake[day]?[Self.slot(moment, item)] = nil
        if intake[day]?.isEmpty == true { intake[day] = nil }
    }

    /// 15 分钟后提醒. False when nothing is left to remind about, it was already used twice, or the notification is from another day.
    mutating func snooze(moment id: String, day: String, now: Date, calendar: Calendar) -> Bool {
        guard let m = moment(id), Self.answerable(day, now, calendar), !unrecorded(m, day).isEmpty else { return false }
        let key = Self.snoozeKey(day, id), used = snoozes[key]?.count ?? 0
        guard used < Rules.maxSnoozes else { return false }
        snoozes[key] = Snooze(until: now.addingTimeInterval(Double(Rules.snoozeMinutes) * 60), count: used + 1)
        return true
    }

    static func snoozeKey(_ day: String, _ moment: String) -> String { "\(day)|\(moment)" }
}

struct PlannedNotification: Equatable {
    enum Kind: String { case due, snooze, followup, test }
    var kind: Kind
    var day: String
    var moment: String
    var fireAt: Date
    var title: String
    var body: String
    /// Signatures of what ✓ 都吃好啦 would record. Empty: the button is not offered, 查看并记录 is.
    var listed: [String]
    var canSnooze: Bool

    static let prefix = "jdm|"
    /// The same reminder always has the same id, so scheduling it again replaces it instead of adding a second one.
    var id: String { "\(Self.prefix)\(day)|\(moment)|\(kind.rawValue)" }
}

extension AppState {
    static let appName = "记得咩？"
    static let privateBody = "该看看今天的安排啦"

    /// Every notification that should be pending from `now` on. The whole set is recomputed after each change.
    func plan(now: Date, calendar: Calendar) -> [PlannedNotification] {
        guard remindersOn else { return [] }
        var out: [PlannedNotification] = []
        /* From yesterday: a snooze pressed just before midnight belongs to the day before. */
        for offset in -1..<Rules.maxDays {
            guard let date = calendar.date(byAdding: .day, value: offset, to: now) else { continue }
            let day = Clock.dayKey(date, calendar)
            for m in routine {
                guard let due = Clock.date(day: day, time: m.time, calendar) else { continue }
                guard !unrecorded(m, day).isEmpty else { continue }
                let snooze = snoozes[Self.snoozeKey(day, m.id)]
                let after = max(due, snooze?.until ?? due).addingTimeInterval(Double(Rules.followUpMinutes) * 60)
                let quiet = Clock.date(day: day, time: Rules.quietAfter, calendar) ?? due
                let times: [(PlannedNotification.Kind, Date?)] = [
                    (.due, due), (.snooze, snooze?.until), (.followup, after < quiet ? after : nil),
                ]
                for case let (kind, at?) in times where at > now { out.append(notification(kind, m, day, at)) }
            }
        }
        return Array(out.sorted { ($0.fireAt, $0.id) < ($1.fireAt, $1.id) }.prefix(Rules.maxPlanned))
    }

    /// Used by "两分钟后试一次".
    func test(moment id: String, now: Date, seconds: Double = 120, calendar: Calendar) -> PlannedNotification? {
        guard let m = moment(id) else { return nil }
        let at = now.addingTimeInterval(seconds)
        return notification(.test, m, Clock.dayKey(at, calendar), at)
    }

    private func notification(_ kind: PlannedNotification.Kind, _ m: Moment, _ day: String, _ at: Date) -> PlannedNotification {
        let left = unrecorded(m, day)
        let text: String
        switch lockScreen {
        case .nothing: text = Self.privateBody
        case .names: text = left.map(\.name).joined(separator: "、")
        case .amounts: text = left.map(\.line).joined(separator: "、")
        }
        return PlannedNotification(
            kind: kind, day: day, moment: m.id, fireAt: at,
            title: lockScreen == .nothing ? Self.appName : m.greeting, body: text,
            listed: left.allSatisfy(\.confirmed) ? left.map(\.signature) : [],
            canSnooze: (snoozes[Self.snoozeKey(day, m.id)]?.count ?? 0) < Rules.maxSnoozes)
    }
}
