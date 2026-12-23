// A plain test screen. Not the product's design.
import SwiftUI

struct Screen: View {
    @ObservedObject var model: AppModel
    @Environment(\.scenePhase) private var phase

    var body: some View {
        ScrollViewReader { scroll in
            List {
                if let notice = model.notice { Text(notice).foregroundStyle(.orange) }
                ForEach(model.state.routine) { moment in
                    Section {
                        ForEach(moment.items) { row($0, moment) }
                        Button("两分钟后试一次") { Task { await model.test(moment.id, seconds: 120) } }
                        Button("二十秒后试一次") { Task { await model.test(moment.id, seconds: 20) } }
                    } header: {
                        Text("\(moment.label) \(moment.time)\(model.opened == moment.id ? "  ← 从提醒打开" : "")")
                    }
                    .id(moment.id)
                }
                Section("锁屏") {
                    Picker("显示什么", selection: Binding(get: { model.state.lockScreen }, set: { to in Task { await model.setLockScreen(to) } })) {
                        Text("都不显示").tag(LockScreen.nothing)
                        Text("只显示名字").tag(LockScreen.names)
                        Text("名字和核对过的用量").tag(LockScreen.amounts)
                    }
                    Toggle("示例辅酶：用量已核对", isOn: Binding(get: { model.state.routine[0].items[2].amount.verified }, set: { on in Task { await model.setVerified(on) } }))
                    Button("打开每天的提醒") { Task { await model.turnOn() } }
                }
                Section("记录") {
                    ForEach(model.state.intake.keys.sorted(by: >), id: \.self) { day in
                        ForEach((model.state.intake[day] ?? [:]).sorted { $0.value.at > $1.value.at }, id: \.key) { slot, record in
                            Text("\(day)  \(slot)\n\(record.mark.rawValue)  \(record.at)").font(.footnote.monospaced())
                        }
                    }
                    Button("清空测试记录", role: .destructive) { Task { await model.clearRecords() } }
                }
            }
            .onChange(of: model.opened) { id in if let id { withAnimation { scroll.scrollTo(id, anchor: .top) } } }
            .onAppear { if let id = model.opened { scroll.scrollTo(id, anchor: .top) } }
            .onChange(of: phase) { p in if p == .active { Task { await model.reschedule() } } else if p == .background { model.opened = nil } }
        }
    }

    private func row(_ item: Supplement, _ moment: Moment) -> some View {
        let record = model.state.record(model.today, moment.id, item.id)
        return Button { Task { await model.toggle(item, in: moment) } } label: {
            HStack {
                Image(systemName: record?.mark == .taken ? "checkmark.circle.fill" : "circle")
                VStack(alignment: .leading) {
                    Text(item.line)
                    if !item.confirmed { Text(item.sure ? "用量待核对" : "还没认准是哪一瓶").font(.caption).foregroundStyle(.secondary) }
                }
            }
        }
    }
}
