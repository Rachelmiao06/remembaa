// Two small files, each written whole, so a crash leaves the old version or the new one.
import Foundation

/// The saved records exactly as the web app wrote them, with a number that only goes up.
struct KeptRecords: Codable, Equatable { var rev: Int; var raw: String }

struct PhoneStore {
    var folder: URL

    static var standard: PhoneStore {
        PhoneStore(folder: FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0])
    }
    private var stateFile: URL { folder.appendingPathComponent("phone-reminders.json") }
    private var keptFile: URL { folder.appendingPathComponent("records-copy.json") }

    /// nil: nothing saved yet. Throws when a file is there and cannot be read, so it is never taken for empty and written over.
    func loadState() throws -> PhoneState? { try load(stateFile) }
    func loadKept() throws -> KeptRecords? { try load(keptFile) }
    func save(_ s: PhoneState) throws { try write(s, stateFile) }
    func save(_ k: KeptRecords) throws { try write(k, keptFile) }

    private func load<T: Decodable>(_ url: URL) throws -> T? {
        guard FileManager.default.fileExists(atPath: url.path) else { return nil }
        return try JSONDecoder().decode(T.self, from: Data(contentsOf: url))
    }
    private func write<T: Encodable>(_ value: T, _ url: URL) throws {
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        /* Not `.completeFileProtection`: she answers from a locked phone, when such a file cannot be opened. */
        try JSONEncoder().encode(value).write(to: url, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
    }

    /// The answers a saved copy of the records already contains (`phoneSeen` in the web app's state).
    static func answersIn(_ raw: String) -> [String] {
        struct Seen: Decodable { var phoneSeen: [String]? }
        return (try? JSONDecoder().decode(Seen.self, from: Data(raw.utf8)))?.phoneSeen ?? []
    }
}
