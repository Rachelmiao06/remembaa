// What the web screens can ask of the phone. Called through Capacitor as "Jidemie" (src/native/bridge.ts).
import Capacitor
import UIKit

@objc(PhonePlugin)
final class PhonePlugin: CAPPlugin, CAPBridgedPlugin {
    let identifier = "PhonePlugin"
    let jsName = "Jidemie"
    let pluginMethods: [CAPPluginMethod] = ["pull", "sync", "ask", "openSettings", "test", "share"].map {
        CAPPluginMethod(name: $0, returnType: CAPPluginReturnPromise)
    }

    override func load() {
        Task { @MainActor in
            PhoneCenter.shared.onNews = { [weak self] in self?.bridge?.triggerWindowJSEvent(eventName: "jidemie:news") }
        }
    }

    /// Answers waiting to be recorded, the group to open (told once), and whether notifications are allowed.
    @objc func pull(_ call: CAPPluginCall) {
        Task { @MainActor in
            /* As text: a cast that fails must be an error here, never "no answers". */
            guard let data = try? JSONEncoder().encode(PhoneCenter.shared.answers()) else { return call.reject("answers") }
            let answers = String(decoding: data, as: UTF8.self)
            let open = PhoneCenter.shared.takeOpened()
            var out: PluginCallResultData = ["answers": answers, "permission": await PhoneCenter.shared.permission()]
            if let open { out["open"] = ["day": open.day, "moment": open.moment] }
            call.resolve(out)
        }
    }

    @objc func sync(_ call: CAPPluginCall) {
        guard let text = call.getString("plan"), let plan = try? JSONDecoder().decode(Plan.self, from: Data(text.utf8)) else { return call.reject("plan") }
        Task { @MainActor in await PhoneCenter.shared.use(plan) ? call.resolve() : call.reject("save") }
    }

    @objc func ask(_ call: CAPPluginCall) {
        Task { @MainActor in call.resolve(["permission": await PhoneCenter.shared.ask()]) }
    }

    @objc func openSettings(_ call: CAPPluginCall) {
        Task { @MainActor in
            if let url = URL(string: UIApplication.openNotificationSettingsURLString) { await UIApplication.shared.open(url) }
            call.resolve()
        }
    }

    @objc func test(_ call: CAPPluginCall) {
        Task { @MainActor in
            do { try await PhoneCenter.shared.test(seconds: call.getDouble("seconds") ?? 20); call.resolve() } catch { call.reject("test") }
        }
    }

    /// A file made inside the page, handed to the share sheet, where "Save to Files" is.
    @objc func share(_ call: CAPPluginCall) {
        guard let name = call.getString("name"), let data = Data(base64Encoded: call.getString("data") ?? "") else { return call.reject("file") }
        Task { @MainActor in
            let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
            let file = folder.appendingPathComponent((name as NSString).lastPathComponent)
            do {
                try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
                try data.write(to: file, options: .completeFileProtection)
            } catch { return call.reject("file") }
            guard let host = self.bridge?.viewController else { return call.reject("view") }
            let sheet = UIActivityViewController(activityItems: [file], applicationActivities: nil)
            sheet.popoverPresentationController?.sourceView = host.view
            sheet.completionWithItemsHandler = { _, done, _, _ in
                try? FileManager.default.removeItem(at: folder)
                call.resolve(["done": done])
            }
            host.present(sheet, animated: true)
        }
    }
}
