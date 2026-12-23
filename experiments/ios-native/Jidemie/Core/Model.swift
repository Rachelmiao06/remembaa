// The prototype's data. No Apple UI or notification code here, so these rules run and can be tested on any Mac.
import Foundation

/// An amount is text from a label plus whether a person checked it against the bottle. Only a checked amount is ever shown.
struct Amount: Codable, Equatable {
    var text: String
    var verified: Bool
}

struct Supplement: Codable, Equatable, Identifiable {
    var id: String
    var name: String
    var amount: Amount
    /// False: we are not sure which product this is.
    var sure: Bool

    /// Identity known and amount checked. One item without both takes the group button away.
    var confirmed: Bool { sure && amount.verified }
    var line: String { amount.verified ? "\(name) \(amount.text)" : name }
    /// What a notification promised about this item. A new name or amount makes an older notification out of date.
    var signature: String { "\(id)|\(name)|\(amount.text)" }
}

struct Moment: Codable, Equatable, Identifiable {
    var id: String          // "morning" | "afternoon" | "evening", as in the web app
    var label: String
    var greeting: String
    var time: String        // "HH:MM", wall clock
    var items: [Supplement]
}

/// Same shape as the web app's IntakeRecord (src/lib/intake.ts), so records can move across without conversion.
struct IntakeRecord: Codable, Equatable {
    enum Mark: String, Codable { case taken, skipped, unsure }
    var mark: Mark
    var at: String          // ISO time of the actual tap
    var edited: Bool?       // recorded after that day
}

struct Snooze: Codable, Equatable {
    var until: Date
    var count: Int
}

/// How much the lock screen may say. Amounts only when she turns them on.
enum LockScreen: String, Codable, CaseIterable {
    case nothing, names, amounts
}

struct AppState: Codable, Equatable {
    var routine: [Moment]
    /// day "YYYY-MM-DD" → "moment:supplementId" → record. Same shape as the web app's IntakeLog.
    var intake: [String: [String: IntakeRecord]] = [:]
    /// "day|moment" → the current snooze.
    var snoozes: [String: Snooze] = [:]
    var lockScreen = LockScreen.names
    var remindersOn = true
}

enum Clock {
    static func dayKey(_ date: Date, _ cal: Calendar) -> String {
        let c = cal.dateComponents([.year, .month, .day], from: date)
        return String(format: "%04d-%02d-%02d", c.year!, c.month!, c.day!)
    }

    static func date(day: String, time: String, _ cal: Calendar) -> Date? {
        let d = day.split(separator: "-").compactMap { Int($0) }, t = time.split(separator: ":").compactMap { Int($0) }
        guard d.count == 3, t.count == 2 else { return nil }
        return cal.date(from: DateComponents(year: d[0], month: d[1], day: d[2], hour: t[0], minute: t[1]))
    }

    /// Like JavaScript's toISOString(), which the web app writes.
    static func iso(_ date: Date) -> String {
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        return f.string(from: date)
    }
}

extension AppState {
    static func slot(_ moment: String, _ id: String) -> String { "\(moment):\(id)" }
    func moment(_ id: String) -> Moment? { routine.first { $0.id == id } }
    func record(_ day: String, _ moment: String, _ id: String) -> IntakeRecord? { intake[day]?[Self.slot(moment, id)] }
    func unrecorded(_ m: Moment, _ day: String) -> [Supplement] { m.items.filter { record(day, m.id, $0.id) == nil } }

    /// Synthetic data only. Not anyone's real routine.
    static let sample = AppState(routine: [
        Moment(id: "morning", label: "早饭后", greeting: "妈，早饭吃好了吗？", time: "08:30", items: [
            Supplement(id: "sample-a", name: "示例鱼油", amount: Amount(text: "1 粒", verified: true), sure: true),
            Supplement(id: "sample-b", name: "示例维生素 D", amount: Amount(text: "1 粒", verified: true), sure: true),
            Supplement(id: "sample-c", name: "示例辅酶", amount: Amount(text: "2 粒", verified: false), sure: true),
        ]),
        Moment(id: "evening", label: "晚饭后", greeting: "妈，晚饭吃好了吗？", time: "19:00", items: [
            Supplement(id: "sample-d", name: "示例镁", amount: Amount(text: "1 片", verified: true), sure: true),
        ]),
    ])
}
