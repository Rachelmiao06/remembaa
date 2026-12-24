// What a press does, and which notifications should exist. Pure: the time is always passed in.
import Foundation

enum Rules {
    static let snoozeMinutes = 15
    static let maxSnoozes = 2
    static let followUpMinutes = 60
    /// Follow-ups are planned this many days ahead only, so that the reminders themselves reach further. Every answer and every opening moves it on.
    static let followUpDays = 3
    static let lateUntilHour = 4
    /// iOS keeps about 64 waiting notifications for one app. A few are left free for the test and for notices.
    static let maxPlanned = 56

    /// A notification can be answered on its own day, and until 04:00 the next morning. Later the press could mean either day.
    static func answerable(_ day: String, _ now: Date, _ cal: Calendar) -> Bool {
        if day == Clock.day(now, cal) { return true }
        guard cal.component(.hour, from: now) < lateUntilHour, let before = cal.date(byAdding: .day, value: -1, to: now) else { return false }
        return day == Clock.day(before, cal)
    }
}

enum Completion: Equatable {
    case recorded
    /// Everything was answered before. Nothing changed.
    case already
    /// The notification no longer matches the plan, or it is not known which bottle something is. Nothing was recorded.
    case needsLook
}

enum Snoozing: Equatable {
    case until(String)
    /// The quiet hour comes first: nothing more tonight.
    case tooLate
    /// Nothing left to remind of, used twice already, or a notification of another day.
    case outdated
}

extension PhoneState {
    private func index(_ day: String, _ moment: String) -> Int? { plan.groups.firstIndex { $0.day == day && $0.moment == moment } }

    /// ✓ 都吃了. All or nothing. `listed`: the signatures the notification was made with, checked again now.
    mutating func complete(day: String, moment: String, listed: [String], uid: String, now: Date, calendar: Calendar) -> Completion {
        guard Rules.answerable(day, now, calendar), let i = index(day, moment) else { return .needsLook }
        let g = plan.groups[i]
        if g.left.isEmpty { return .already }
        guard g.left.allSatisfy({ $0.confirmed && listed.contains($0.sig) }), Set(listed).isSubset(of: Set(g.items.map(\.sig))) else { return .needsLook }
        take(Answer(uid: uid, kind: .taken, day: day, moment: moment, ids: g.left.map(\.id), at: Clock.iso(now)))
        return .recorded
    }

    /// 15 分钟后提醒. Records nothing about taking.
    mutating func snooze(day: String, moment: String, uid: String, now: Date, calendar: Calendar) -> Snoozing {
        guard let i = index(day, moment), let minute = Clock.time(now, of: day, calendar), day == Clock.day(now, calendar) || plan.groups[i].until.map({ minute < $0 }) == true, !plan.groups[i].left.isEmpty, !plan.groups[i].quiet,
              plan.groups[i].snoozesUsed < Rules.maxSnoozes else { return .outdated }
        let at = now.addingTimeInterval(Double(Rules.snoozeMinutes) * 60)
        guard let until = Clock.time(at, of: day, calendar), until < plan.quiet(plan.groups[i]), plan.groups[i].until != nil || Clock.day(at, calendar) == day else { return .tooLate }
        take(Answer(uid: uid, kind: .snooze, day: day, moment: moment, ids: [], at: Clock.iso(now), until: until, count: plan.groups[i].snoozesUsed + 1))
        return .until(until)
    }

    private mutating func take(_ a: Answer) {
        outbox.append(a)
        apply(a)
    }

    /// Safe to repeat: it sets, it never adds.
    private mutating func apply(_ a: Answer) {
        guard let i = index(a.day, a.moment) else { return }
        switch a.kind {
        case .taken:
            for k in plan.groups[i].items.indices where a.ids.contains(plan.groups[i].items[k].id) { plan.groups[i].items[k].recorded = true }
        case .snooze:
            plan.groups[i].snooze = a.until.map { Snooze(until: $0) }
            plan.groups[i].snoozesUsed = max(plan.groups[i].snoozesUsed, a.count ?? 0)
            plan.groups[i].followUp = plan.groups[i].until != nil ? nil : plan.groups[i].snoozesUsed < Rules.maxSnoozes ? a.until.flatMap(Self.anHourAfter) : nil
        }
    }

    private static func anHourAfter(_ t: String) -> String? {
        let p = Clock.parts(t, ":")
        guard p.count == 2 else { return nil }
        let m = p[0] * 60 + p[1] + Rules.followUpMinutes
        return m < 1440 ? String(format: "%02d:%02d", m / 60, m % 60) : nil
    }

    /// A new plan replaces the old one whole. Answers the web app has not saved yet still count.
    mutating func replacePlan(with next: Plan) {
        plan = next
        outbox.forEach { apply($0) }
    }

    /// The records are safe on this phone with these answers in them.
    mutating func saved(_ uids: [String]) { outbox.removeAll { uids.contains($0.uid) } }
}

struct Planned: Equatable {
    enum Kind: String { case due, snooze, followup, notice, end }
    var kind: Kind
    var day: String
    var moment: String
    /// Wall clock, so 08:30 stays 08:30 wherever the phone is.
    var time: String
    var title: String
    var body: String
    /// Everything it speaks about.
    var about: [String] = []
    /// What ✓ 都吃了 would record. Empty: the button is not there, 查看并记录 is.
    var listed: [String] = []
    var canSnooze = false

    static let prefix = "jdm|"
    /// The same reminder always has the same id, so planning it again replaces it and never adds a second one.
    var id: String { "\(Self.prefix)\(day)|\(moment)|\(kind.rawValue)" }
}

enum Words {
    static let app = "记得咩？"
    static let neutral = "该看看今天的安排啦"
    static let notice = "有一条计划提醒，点开看看。"
    static let end = "有些日子没打开了。点开看看，提醒才会接着来。"
    static let changed = "安排有变化，还没有记录。点开看看再记。"
    static let failed = "刚才那一下没记上，点开再记一次。"
    static let snoozeFailed = "刚才没排上提醒，点开看看。"
    static let snoozeOld = "这条提醒过时了，点开看看今天的。"
    static let tooLate = "今晚不再提醒了。还没有记录，方便时点开记一下。"
    static let test = "这是一条试发的提醒，不会记录任何东西。"
}

extension Plan {
    /// From when on nothing rings for this group.
    func quiet(_ g: PlanGroup) -> String { g.until ?? quietAfter }

    /// Every notification that should be waiting from `now` on. Computed whole after each change.
    func notifications(now: Date, calendar: Calendar) -> [Planned] {
        guard on else { return [] }
        let today = Clock.day(now, calendar), minute = Clock.time(now, calendar)
        let lastFollowUp = calendar.date(byAdding: .day, value: Rules.followUpDays - 1, to: now).map { Clock.day($0, calendar) } ?? today
        let later = { (day: String, time: String) in let r = Clock.real(day, time); return r.day > today || (r.day == today && r.time > minute) }
        var out: [Planned] = []
        for g in groups where !g.left.isEmpty && !g.quiet {
            var times: [(Planned.Kind, String)] = [(.due, g.time)]
            if let s = g.snooze { times.append((.snooze, s.until)) }
            if let f = g.followUp, g.day <= lastFollowUp { times.append((.followup, f)) }
            for (kind, time) in times where time < quiet(g) && later(g.day, time) { out.append(planned(kind, g, time)) }
        }
        for n in notices where n.time < quietAfter && later(n.day, n.time) {
            out.append(Planned(kind: .notice, day: n.day, moment: n.id, time: n.time, title: Words.app, body: Words.notice))
        }
        guard !out.isEmpty else { return [] }
        out.sort { ($0.day, $0.time, $0.id) < ($1.day, $1.time, $1.id) }
        /* When the list ends before the plan does, that is said once, in place of the first reminder that no longer fits. */
        let goesOn = more ?? true
        var end: (day: String, time: String)?
        if out.count > Rules.maxPlanned || (out.count == Rules.maxPlanned && goesOn) {
            let cut = out[Rules.maxPlanned - 1]
            end = (cut.day, cut.time)
            out = Array(out.prefix(Rules.maxPlanned - 1))
        } else if goesOn, let last = out.last?.day, let earliest = out.first(where: { $0.day == last })?.time,
                  let d = Clock.date(last, "12:00", calendar), let next = calendar.date(byAdding: .day, value: 1, to: d) {
            /* 睡前 alone in a day: the last word comes at noon, not at night. */
            end = (Clock.day(next, calendar), earliest < quietAfter ? earliest : "12:00")
        }
        if let end { out.append(Planned(kind: .end, day: end.day, moment: "all", time: end.time, title: Words.app, body: Words.end)) }
        return out
    }

    private func planned(_ kind: Planned.Kind, _ g: PlanGroup, _ time: String) -> Planned {
        let left = g.left
        let body: String
        switch lock {
        case .nothing: body = Words.neutral
        case .names: body = left.map(\.name).joined(separator: "、")
        case .amounts: body = left.map { i in i.amount.map { "\(i.name) \($0)" } ?? i.name }.joined(separator: " · ")
        }
        let fits = Clock.plus(time, Rules.snoozeMinutes) < quiet(g)
        let used = g.snoozesUsed
        return Planned(
            kind: kind, day: g.day, moment: g.moment, time: time, title: lock == .nothing ? Words.app : g.title, body: body,
            about: left.map(\.sig), listed: left.allSatisfy(\.confirmed) ? left.map(\.sig) : [], canSnooze: fits && used < Rules.maxSnoozes)
    }

    /// Whether a notification already on the lock screen still says what is true. If not, it is taken away.
    func stillTrue(day: String, moment: String, about: [String], lock shown: String, now: Date, calendar: Calendar) -> Bool {
        guard on, shown == lock.rawValue, Rules.answerable(day, now, calendar) else { return false }
        guard let g = groups.first(where: { $0.day == day && $0.moment == moment }), !g.quiet else { return false }
        return !about.isEmpty && Set(about).isSubset(of: Set(g.left.map(\.sig)))
    }
}
