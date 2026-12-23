// The web screens in their window. Adds what a page in Safari has and a page in an app does not:
// addresses without ".html", a second copy of the saved records, and files that can be saved.
import Capacitor
import WebKit

struct PageRouter: Router {
    var basePath = ""
    func route(for path: String) -> String {
        if !(path as NSString).pathExtension.isEmpty { return basePath + path }
        let name = path.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        let page = "\(basePath)/\(name).html"
        return !name.isEmpty && FileManager.default.fileExists(atPath: page) ? page : basePath + "/index.html"
    }
}

final class PhoneViewController: CAPBridgeViewController, WKScriptMessageHandler {
    override func router() -> Router { PageRouter() }

    override func webViewConfiguration(for instanceConfiguration: InstanceConfiguration) -> WKWebViewConfiguration {
        let c = super.webViewConfiguration(for: instanceConfiguration)
        c.userContentController.add(self, name: "jidemieKeep")
        let kept = PhoneCenter.shared.kept().flatMap { try? JSONEncoder().encode($0) }.flatMap { String(data: $0, encoding: .utf8) } ?? "null"
        c.userContentController.addUserScript(WKUserScript(source: Self.script.replacingOccurrences(of: "__KEPT__", with: kept), injectionTime: .atDocumentStart, forMainFrameOnly: true))
        return c
    }

    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(PhonePlugin())
        webView?.allowsBackForwardNavigationGestures = true
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let m = message.body as? [String: Any], let raw = m["raw"] as? String, let rev = m["rev"] as? Int else { return }
        PhoneCenter.shared.keep(KeptRecords(rev: rev, raw: raw))
    }

    /// iOS may clear a web view's storage, and writes it a little late. So every save is also kept as a file, and
    /// brought back before the page starts when the page's own copy is missing or older. The higher number is the newer one.
    private static let script = """
    (() => {
      const KEY = "pill-reminder-prototype-v1", REV = KEY + ".rev", kept = __KEPT__;
      const set = Storage.prototype.setItem;
      const keep = (raw, rev) => window.webkit.messageHandlers.jidemieKeep.postMessage({ raw, rev });
      let rev = Number(localStorage.getItem(REV)) || 0;
      const here = localStorage.getItem(KEY);
      if (kept && (here === null || rev < kept.rev)) {
        set.call(localStorage, KEY, kept.raw); set.call(localStorage, REV, String(kept.rev)); rev = kept.rev;
      } else if (here !== null && rev > (kept ? kept.rev : 0)) keep(here, rev);
      Storage.prototype.setItem = function (k, v) {
        set.call(this, k, v);
        if (this !== window.localStorage || k !== KEY) return;
        rev += 1; set.call(this, REV, String(rev)); keep(String(v), rev);
      };
      document.addEventListener("click", async (e) => {
        const a = e.target.closest?.("a[download]");
        if (!a || !/^(blob|data):/.test(a.href)) return;
        e.preventDefault();
        const blob = await (await fetch(a.href)).blob();
        const r = new FileReader();
        r.onload = () => window.Capacitor.nativePromise("Jidemie", "share", { name: a.download || "file", data: String(r.result).split(",")[1] });
        r.readAsDataURL(blob);
      }, true);
    })();
    """
}
