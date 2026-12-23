// The only file that talks to Apple's notification system.
import Foundation
import UserNotifications

struct Press {
    enum Choice { case taken, snooze, open }
    var choice: Choice
    var day: String
    var moment: String
    var listed: [String]
}

@MainActor
final class Reminders: NSObject, UNUserNotificationCenterDelegate {
    var onPress: (@MainActor (Press) async -> Void)?
    private var center: UNUserNotificationCenter { .current() }

    /// Must run before the app finishes launching: iOS may have started it only to deliver a press.
    func start() {
        let taken = UNNotificationAction(identifier: "TAKEN", title: "✓ 都吃好啦", options: [])
        let snooze = UNNotificationAction(identifier: "SNOOZE", title: "\(Rules.snoozeMinutes) 分钟后提醒", options: [])
        let partly = UNNotificationAction(identifier: "PARTLY", title: "只吃了一部分", options: [.foreground])
        let review = UNNotificationAction(identifier: "REVIEW", title: "查看并记录", options: [.foreground])
        func category(_ id: String, _ actions: [UNNotificationAction]) -> UNNotificationCategory {
            /* The placeholder stands in for the text when the phone itself hides previews while locked. */
            UNNotificationCategory(identifier: id, actions: actions, intentIdentifiers: [], hiddenPreviewsBodyPlaceholder: Words.neutral, options: [])
        }
        center.setNotificationCategories([
            category("TAKEN+SNOOZE", [taken, snooze, partly]), category("TAKEN", [taken, partly]),
            category("REVIEW+SNOOZE", [review, snooze]), category("REVIEW", [review]),
        ])
        center.delegate = self
    }

    func ask() async -> Bool { (try? await center.requestAuthorization(options: [.alert, .sound])) ?? false }

    func permission() async -> String {
        switch await center.notificationSettings().authorizationStatus {
        case .authorized, .provisional, .ephemeral: return "granted"
        case .denied: return "denied"
        default: return "unasked"
        }
    }

    /// Makes the waiting notifications exactly `list`. Nothing of an earlier plan stays.
    func replace(with list: [Planned], lock: LockScreen) async throws {
        let keep = Set(list.map(\.id))
        let old = await center.pendingNotificationRequests().map(\.identifier).filter { $0.hasPrefix(Planned.prefix) && !keep.contains($0) }
        center.removePendingNotificationRequests(withIdentifiers: old)
        for n in list {
            let c = content(n.title, n.body, day: n.day, moment: n.moment)
            c.categoryIdentifier = n.about.isEmpty ? "" : (n.listed.isEmpty ? "REVIEW" : "TAKEN") + (n.canSnooze ? "+SNOOZE" : "")
            c.userInfo.merge(["listed": n.listed, "about": n.about, "lock": lock.rawValue]) { $1 }
            let d = Clock.parts(n.day, "-"), t = Clock.parts(n.time, ":")
            /* No time zone in it: 08:30 stays 08:30 on the wall wherever the phone is. */
            let at = DateComponents(year: d[0], month: d[1], day: d[2], hour: t[0], minute: t[1])
            try await center.add(UNNotificationRequest(identifier: n.id, content: c, trigger: UNCalendarNotificationTrigger(dateMatching: at, repeats: false)))
        }
    }

    /// Takes reminders off the lock screen that no longer say what is true.
    func removeShown(unless stillTrue: (_ day: String, _ moment: String, _ about: [String], _ lock: String) -> Bool) async {
        let ids = await center.deliveredNotifications().map(\.request).filter { r in
            guard r.identifier.hasPrefix(Planned.prefix), let i = Optional(r.content.userInfo), let about = i["about"] as? [String], !about.isEmpty else { return false }
            return !stillTrue(i["day"] as? String ?? "", i["moment"] as? String ?? "", about, i["lock"] as? String ?? "")
        }.map(\.identifier)
        center.removeDeliveredNotifications(withIdentifiers: ids)
    }

    /// A press that recorded nothing is said out loud. Tapping this one only opens the app.
    func say(_ text: String, day: String, moment: String) async {
        let c = content(Words.app, text, day: day, moment: moment)
        c.categoryIdentifier = "REVIEW"
        try? await center.add(UNNotificationRequest(identifier: "jdm-say", content: c, trigger: nil))
    }

    func test(seconds: Double) async throws {
        let c = content(Words.app, Words.test, day: "", moment: "")
        try await center.add(UNNotificationRequest(identifier: "jdm-test", content: c, trigger: UNTimeIntervalNotificationTrigger(timeInterval: seconds, repeats: false)))
    }

    private func content(_ title: String, _ body: String, day: String, moment: String) -> UNMutableNotificationContent {
        let c = UNMutableNotificationContent()
        c.title = title
        c.body = body
        c.sound = .default
        c.threadIdentifier = moment
        c.userInfo = ["day": day, "moment": moment]
        return c
    }

    nonisolated func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification) async -> UNNotificationPresentationOptions {
        [.banner, .list, .sound]
    }

    /// iOS keeps the app awake until `done` is called, so the answer is on disk first.
    nonisolated func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse, withCompletionHandler done: @escaping () -> Void) {
        let info = response.notification.request.content.userInfo
        let choice: Press.Choice?
        switch response.actionIdentifier {
        case "TAKEN": choice = .taken
        case "SNOOZE": choice = .snooze
        case "PARTLY", "REVIEW", UNNotificationDefaultActionIdentifier: choice = .open
        default: choice = nil
        }
        let press = choice.map { Press(choice: $0, day: info["day"] as? String ?? "", moment: info["moment"] as? String ?? "", listed: info["listed"] as? [String] ?? []) }
        Task { @MainActor in
            if let press { await self.onPress?(press) }
            done()
        }
    }
}
