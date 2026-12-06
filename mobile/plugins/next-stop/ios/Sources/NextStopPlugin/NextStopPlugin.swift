import Foundation
import Capacitor
#if canImport(ActivityKit)
import ActivityKit
#endif

/**
 * Следующая точка рейса на экране блокировки (06.12.2026, этап 7).
 *
 * iPhone: Live Activity (iOS 16.2+) — экран блокировки и Dynamic Island.
 * Сайт зовёт show() каждый раз, когда меняется следующая точка, и end(),
 * когда рейса в пути нет. Одна активность на рейс: другой рейс — старая
 * закрывается. Обратный отсчёт до планового времени идёт сам, без
 * обновлений: приложению не нужно работать в фоне.
 */
@objc(NextStopPlugin)
public class NextStopPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "NextStopPlugin"
    public let jsName = "NextStop"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "isAvailable", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "show", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "end", returnType: CAPPluginReturnPromise)
    ]

    @objc func isAvailable(_ call: CAPPluginCall) {
        #if canImport(ActivityKit)
        if #available(iOS 16.2, *) {
            call.resolve(["available": ActivityAuthorizationInfo().areActivitiesEnabled])
            return
        }
        #endif
        call.resolve(["available": false])
    }

    @objc func show(_ call: CAPPluginCall) {
        #if canImport(ActivityKit)
        if #available(iOS 16.2, *) {
            guard let ref = call.getString("ref"), !ref.isEmpty else {
                call.reject("ref is required")
                return
            }
            let state = RahtisTripAttributes.ContentState(
                title: call.getString("title") ?? "",
                place: call.getString("place") ?? "",
                address: call.getString("address") ?? "",
                step: call.getString("step") ?? "",
                plannedAt: Self.date(call.getString("plannedAt")),
                etaAt: Self.date(call.getString("etaAt")),
                arrived: call.getBool("arrived") ?? false,
                plannedLabel: call.getString("plannedLabel") ?? "",
                etaLabel: call.getString("etaLabel") ?? "",
                arrivedLabel: call.getString("arrivedLabel") ?? ""
            )
            /* Через 12 часов без обновлений система пометит карточку устаревшей. */
            let content = ActivityContent(state: state, staleDate: Date().addingTimeInterval(12 * 3600))

            Task {
                var current: Activity<RahtisTripAttributes>?
                for activity in Activity<RahtisTripAttributes>.activities {
                    if activity.attributes.ref == ref && current == nil {
                        current = activity
                    } else {
                        await activity.end(nil, dismissalPolicy: .immediate)
                    }
                }
                if let current = current {
                    await current.update(content)
                    call.resolve(["started": false])
                    return
                }
                guard ActivityAuthorizationInfo().areActivitiesEnabled else {
                    call.resolve(["started": false, "disabled": true])
                    return
                }
                do {
                    _ = try Activity.request(attributes: RahtisTripAttributes(ref: ref), content: content, pushType: nil)
                    call.resolve(["started": true])
                } catch {
                    call.reject("Live Activity not started: \(error.localizedDescription)")
                }
            }
            return
        }
        #endif
        call.resolve(["started": false, "unsupported": true])
    }

    @objc func end(_ call: CAPPluginCall) {
        #if canImport(ActivityKit)
        if #available(iOS 16.2, *) {
            Task {
                for activity in Activity<RahtisTripAttributes>.activities {
                    await activity.end(nil, dismissalPolicy: .immediate)
                }
                call.resolve()
            }
            return
        }
        #endif
        call.resolve()
    }

    private static func date(_ value: String?) -> Date? {
        guard let value = value, !value.isEmpty else { return nil }
        let precise = ISO8601DateFormatter()
        precise.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        if let date = precise.date(from: value) { return date }
        return ISO8601DateFormatter().date(from: value)
    }
}
