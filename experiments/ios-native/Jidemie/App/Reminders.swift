// The only file that talks to Apple's notification system.
import Foundation
import UserNotifications

enum ActionID {
    static let taken = "TAKEN", snooze = "SNOOZE", open = "OPEN", review = "REVIEW"
}

/// What came back from a notification, in plain values.
struct Response {
    enum Choice { case taken, snooze, open }
    var choice: Choice
    var moment: String
    var day: String
    var listed: [String]
}

@MainActor
final class Reminders: NSObject, UNUserNotificationCenterDelegate {
    var onResponse: (@MainActor (Response) async -> Void)?
    private var center: UNUserNotificationCenter { .current() }

    /// Must run before the app finishes launching: iOS may have started the app only to deliver a button tap.
    func start() {
        let taken = UNNotificationAction(identifier: ActionID.taken, title: "✓ 都吃好啦", options: [])
        let snooze = UNNotificationAction(identifier: ActionID.snooze, title: "\(Rules.snoozeMinutes) 分钟后提醒", options: [])
        let open = UNNotificationAction(identifier: ActionID.open, title: "查看详情", options: [.foreground])
        let review = UNNotificationAction(identifier: ActionID.review, title: "查看并记录", options: [.foreground])
        func category(_ id: String, _ actions: [UNNotificationAction]) -> UNNotificationCategory {
            /* The placeholder replaces the body when the phone itself is set to hide previews while locked. */
            UNNotificationCategory(identifier: id, actions: actions, intentIdentifiers: [], hiddenPreviewsBodyPlaceholder: AppState.privateBody, options: [])
        }
        center.setNotificationCategories([
            category("TAKEN+SNOOZE", [taken, snooze, open]), category("TAKEN", [taken, open]),
            category("REVIEW+SNOOZE", [review, snooze]), category("REVIEW", [review]),
        ])
        center.delegate = self
    }

    func askPermission() async -> Bool {
        (try? await center.requestAuthorization(options: [.alert, .sound])) ?? false
    }

    func allowed() async -> Bool {
        let status = await center.notificationSettings().authorizationStatus
        return status == .authorized || status == .provisional
    }

    /// Makes the pending notifications exactly `plan`. Leaves a running two-minute test alone.
    func replace(with plan: [PlannedNotification]) async throws {
        let keep = Set(plan.map(\.id))
        let stale = await center.pendingNotificationRequests().map(\.identifier)
            .filter { $0.hasPrefix(PlannedNotification.prefix) && !$0.hasSuffix("|test") && !keep.contains($0) }
        center.removePendingNotificationRequests(withIdentifiers: stale)
        for n in plan { try await add(n) }
    }

    func add(_ n: PlannedNotification) async throws {
        let c = UNMutableNotificationContent()
        c.title = n.title
        c.body = n.body
        c.sound = .default
        c.threadIdentifier = n.moment
        c.categoryIdentifier = (n.listed.isEmpty ? "REVIEW" : "TAKEN") + (n.canSnooze ? "+SNOOZE" : "")
        c.userInfo = ["moment": n.moment, "day": n.day, "listed": n.listed]
        /* No time zone in the components: 08:30 stays 08:30 on the wall wherever the phone is. */
        let at = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute, .second], from: n.fireAt)
        try await center.add(UNNotificationRequest(identifier: n.id, content: c, trigger: UNCalendarNotificationTrigger(dateMatching: at, repeats: false)))
    }

    /// Takes away what is still pending or on the lock screen for a group that is finished.
    func clear(moment: String, day: String) async {
        let mine = "\(PlannedNotification.prefix)\(day)|\(moment)|"
        let pending = await center.pendingNotificationRequests().map(\.identifier).filter { $0.hasPrefix(mine) }
        center.removePendingNotificationRequests(withIdentifiers: pending)
        let shown = await center.deliveredNotifications().map(\.request.identifier).filter { $0.hasPrefix(mine) }
        center.removeDeliveredNotifications(withIdentifiers: shown)
    }

    /// Takes notifications of earlier days off the lock screen, so an old button is not pressed for a new day.
    func clearShown(where old: (String) -> Bool) async {
        let ids = await center.deliveredNotifications().map(\.request).filter { r in
            r.identifier.hasPrefix(PlannedNotification.prefix) && (r.content.userInfo["day"] as? String).map(old) == true
        }.map(\.identifier)
        center.removeDeliveredNotifications(withIdentifiers: ids)
    }

    /// A press that recorded nothing is said out loud. Tapping this one only opens the group.
    func say(_ text: String, moment: String, day: String) async {
        let c = UNMutableNotificationContent()
        c.title = AppState.appName
        c.body = text
        c.sound = .default
        c.categoryIdentifier = "REVIEW"
        c.userInfo = ["moment": moment, "day": day]
        try? await center.add(UNNotificationRequest(identifier: "jdm-say", content: c, trigger: nil))
    }

    nonisolated func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification) async -> UNNotificationPresentationOptions {
        [.banner, .list, .sound]
    }

    /// iOS keeps the app awake until `done` is called, so the record is on disk first. `done` is called on the main thread, as UIKit expects.
    nonisolated func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse, withCompletionHandler done: @escaping () -> Void) {
        let answer = Self.read(response)
        Task { @MainActor in
            if let answer { await self.onResponse?(answer) }
            done()
        }
    }

    private nonisolated static func read(_ response: UNNotificationResponse) -> Response? {
        let info = response.notification.request.content.userInfo
        guard let moment = info["moment"] as? String, let day = info["day"] as? String else { return nil }
        let choice: Response.Choice
        switch response.actionIdentifier {
        case ActionID.taken: choice = .taken
        case ActionID.snooze: choice = .snooze
        case ActionID.open, ActionID.review, UNNotificationDefaultActionIdentifier: choice = .open
        default: return nil
        }
        return Response(choice: choice, moment: moment, day: day, listed: info["listed"] as? [String] ?? [])
    }
}
