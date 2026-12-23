// One JSON file on the phone. Written whole, so a crash leaves either the old or the new version.
import Foundation

struct Store {
    let url: URL

    static var standard: Store {
        let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        return Store(url: dir.appendingPathComponent("jidemie-poc.json"))
    }

    /// nil: nothing saved yet. Throws when a file is there but cannot be read, so it is never mistaken for "empty" and written over.
    func load() throws -> AppState? {
        guard FileManager.default.fileExists(atPath: url.path) else { return nil }
        return try JSONDecoder().decode(AppState.self, from: Data(contentsOf: url))
    }

    func save(_ state: AppState) throws {
        try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
        let e = JSONEncoder()
        e.outputFormatting = [.sortedKeys]
        /* Not `.completeFileProtection`: she answers from a locked phone, when such a file cannot be opened (Apple's note on actionable notifications). */
        try e.encode(state).write(to: url, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
    }
}
