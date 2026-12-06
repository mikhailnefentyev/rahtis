import ActivityKit
import SwiftUI
import WidgetKit

/*
 * Следующая точка рейса на экране блокировки и в Dynamic Island
 * (06.12.2026, этап 7). Данные присылает приложение (плагин NextStop);
 * обратный отсчёт до плана идёт сам — Text(timerInterval:) обновляет
 * система, без участия приложения.
 */

@main
struct NextStopWidgetBundle: WidgetBundle {
    var body: some Widget {
        NextStopLiveActivity()
    }
}

private let accent = Color(red: 0.18, green: 0.47, blue: 1.0)

struct NextStopLiveActivity: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: RahtisTripAttributes.self) { context in
            LockScreenView(ref: context.attributes.ref, state: context.state)
                .activityBackgroundTint(Color(red: 0.02, green: 0.04, blue: 0.09))
                .activitySystemActionForegroundColor(.white)
        } dynamicIsland: { context in
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    Text(context.state.step)
                        .font(.headline)
                        .foregroundColor(accent)
                }
                DynamicIslandExpandedRegion(.trailing) {
                    TimeBadge(state: context.state)
                        .font(.headline)
                }
                DynamicIslandExpandedRegion(.center) {
                    Text(context.state.title)
                        .font(.headline)
                        .lineLimit(1)
                }
                DynamicIslandExpandedRegion(.bottom) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(context.state.place).font(.subheadline).lineLimit(1)
                        Text(context.state.address).font(.caption).foregroundColor(.secondary).lineLimit(1)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
            } compactLeading: {
                Image(systemName: "box.truck.fill").foregroundColor(accent)
            } compactTrailing: {
                TimeBadge(state: context.state)
                    .font(.caption2)
                    .frame(maxWidth: 52)
            } minimal: {
                Image(systemName: "box.truck.fill").foregroundColor(accent)
            }
            .widgetURL(URL(string: "https://www.rahtis.eu/driver"))
        }
    }
}

struct LockScreenView: View {
    let ref: String
    let state: RahtisTripAttributes.ContentState

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Text("RAHTIS · \(ref)")
                    .font(.caption.weight(.semibold))
                    .foregroundColor(.white.opacity(0.7))
                Spacer()
                Text(state.step)
                    .font(.caption.weight(.semibold))
                    .foregroundColor(accent)
            }
            Text(state.title)
                .font(.headline)
                .foregroundColor(.white)
                .lineLimit(1)
            Text(state.place)
                .font(.subheadline.weight(.semibold))
                .foregroundColor(.white)
                .lineLimit(1)
            Text(state.address)
                .font(.caption)
                .foregroundColor(.white.opacity(0.75))
                .lineLimit(1)
            HStack(spacing: 8) {
                if state.arrived {
                    Label(state.arrivedLabel, systemImage: "checkmark.circle.fill")
                        .foregroundColor(.green)
                } else if let eta = state.etaAt {
                    Text("\(state.etaLabel) \(eta, style: .time)")
                        .foregroundColor(.white)
                } else if let planned = state.plannedAt {
                    Text("\(state.plannedLabel) \(planned, style: .time)")
                        .foregroundColor(.white)
                }
                Spacer()
                TimeBadge(state: state)
                    .foregroundColor(accent)
            }
            .font(.subheadline.weight(.semibold))
        }
        .padding(14)
    }
}

/// Сколько до планового времени (или прибытия по оценке); на месте — галочка.
struct TimeBadge: View {
    let state: RahtisTripAttributes.ContentState

    var body: some View {
        if state.arrived {
            Image(systemName: "checkmark.circle.fill").foregroundColor(.green)
        } else if let target = state.etaAt ?? state.plannedAt, target > Date() {
            Text(timerInterval: Date()...target, countsDown: true)
                .monospacedDigit()
                .multilineTextAlignment(.trailing)
        } else if let target = state.etaAt ?? state.plannedAt {
            Text(target, style: .time).monospacedDigit()
        } else {
            Text("")
        }
    }
}
