// What the web app says should be on the phone, and what was answered from a notification since.
// No Apple UI or notification code here, so these rules run and are checked on any Mac (ios-app/checks).
//
// The web app's own records are the only records. This side keeps two things: the last plan it was given,
// and an outbox of answers. An answer leaves the outbox only once a saved copy of the records contains it.
import Foundation

struct PlanItem: Codable, Equatable {
    var id: String
    var name: String
    /// Only an amount checked against the bottle. nil: never shown. The group can still be recorded: that something was taken says nothing about how much.
    var amount: String?
    /// Known which bottle it is. Without that the group cannot be recorded in one press.
    var confirmed: Bool
    /// Taken, skipped or unsure: any answer counts, so it is not asked about again.
    var recorded: Bool
    /// What a notification promised about this item. Another name, amount or product makes an older notification out of date.
    var sig: String
}

struct Snooze: Codable, Equatable { var until: String }

/// One moment of one day.
struct PlanGroup: Codable, Equatable {
    var day: String
    var moment: String
    var time: String
    var title: String
    var items: [PlanItem]
    var snooze: Snooze?
    var snoozesUsed: Int
    /// HH:MM of the single follow-up. nil: none.
    var followUp: String?
    /// She said to be left alone about this one today.
    var quiet: Bool

    var left: [PlanItem] { items.filter { !$0.recorded } }
}

struct PlanNotice: Codable, Equatable { var id: String; var day: String; var time: String }

/// How much the lock screen may say.
enum LockScreen: String, Codable { case nothing, names, amounts }

struct Plan: Codable, Equatable {
    var on: Bool
    var lock: LockScreen
    var quietAfter: String
    var groups: [PlanGroup]
    var notices: [PlanNotice]
    /// Something is planned after the last of these days too. A course that ends inside them has nothing to be opened for.
    var more: Bool? = nil

    static let none = Plan(on: false, lock: .nothing, quietAfter: "21:30", groups: [], notices: [])
}

/// An answer given from a notification. `uid` is what makes it count once.
struct Answer: Codable, Equatable {
    enum Kind: String, Codable { case taken, snooze }
    var uid: String
    var kind: Kind
    var day: String
    var moment: String
    var ids: [String]
    /// When the button was pressed, ISO time.
    var at: String
    var until: String?
    var count: Int?
}

struct PhoneState: Codable, Equatable {
    var plan = Plan.none
    var outbox: [Answer] = []
}

enum Clock {
    /// The days in the records are Gregorian, whatever calendar the phone shows (Buddhist, Japanese and others count years differently).
    static var calendar: Calendar {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = .current
        return c
    }

    /// When a notification fires. No time zone in it: 08:30 stays 08:30 on the wall wherever the phone is.
    /// iOS reads these numbers in the phone's own calendar unless told otherwise, so only a phone with another one is told.
    static func trigger(_ day: String, _ time: String, phone: Calendar = .current) -> DateComponents {
        let d = parts(day, "-"), t = parts(time, ":")
        return DateComponents(calendar: phone.identifier == .gregorian ? nil : calendar, year: d[0], month: d[1], day: d[2], hour: t[0], minute: t[1])
    }

    static func parts(_ s: String, _ separator: Character) -> [Int] { s.split(separator: separator).compactMap { Int($0) } }

    static func day(_ date: Date, _ cal: Calendar) -> String {
        let c = cal.dateComponents([.year, .month, .day], from: date)
        return String(format: "%04d-%02d-%02d", c.year!, c.month!, c.day!)
    }
    static func time(_ date: Date, _ cal: Calendar) -> String {
        let c = cal.dateComponents([.hour, .minute], from: date)
        return String(format: "%02d:%02d", c.hour!, c.minute!)
    }
    static func date(_ day: String, _ time: String, _ cal: Calendar) -> Date? {
        let d = parts(day, "-"), t = parts(time, ":")
        guard d.count == 3, t.count == 2 else { return nil }
        return cal.date(from: DateComponents(year: d[0], month: d[1], day: d[2], hour: t[0], minute: t[1]))
    }
    /// Like JavaScript's toISOString(), which the records use.
    static func iso(_ date: Date) -> String {
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        return f.string(from: date)
    }
}
