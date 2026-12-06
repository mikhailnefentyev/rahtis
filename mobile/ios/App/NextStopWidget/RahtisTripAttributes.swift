import Foundation
#if canImport(ActivityKit)
import ActivityKit

/*
 * Данные Live Activity «следующая точка».
 *
 * ТОЧНАЯ КОПИЯ лежит в плагине: mobile/plugins/next-stop/ios/Sources/NextStopPlugin/RahtisTripAttributes.swift.
 * ActivityKit сопоставляет активность приложения и её вид в виджете по
 * имени типа и полям — правьте оба файла вместе.
 *
 * Подписи («План», «Прибытие», «На месте») приходят готовыми с сайта на
 * языке водителя: у виджета своих словарей нет.
 */
@available(iOS 16.1, *)
public struct RahtisTripAttributes: ActivityAttributes {
    public struct ContentState: Codable, Hashable {
        /// Вид точки и город: «Выгрузка · Хельсинки».
        public var title: String
        /// Площадка или компания.
        public var place: String
        public var address: String
        /// «2/4» — какая точка из скольких.
        public var step: String
        /// Плановое время точки (может не быть).
        public var plannedAt: Date?
        /// Оценка прибытия (может не быть).
        public var etaAt: Date?
        /// Водитель уже на точке.
        public var arrived: Bool
        public var plannedLabel: String
        public var etaLabel: String
        public var arrivedLabel: String

        public init(title: String, place: String, address: String, step: String, plannedAt: Date?, etaAt: Date?, arrived: Bool,
                    plannedLabel: String, etaLabel: String, arrivedLabel: String) {
            self.title = title
            self.place = place
            self.address = address
            self.step = step
            self.plannedAt = plannedAt
            self.etaAt = etaAt
            self.arrived = arrived
            self.plannedLabel = plannedLabel
            self.etaLabel = etaLabel
            self.arrivedLabel = arrivedLabel
        }
    }

    /// Номер рейса — не меняется, пока активность жива.
    public var ref: String

    public init(ref: String) {
        self.ref = ref
    }
}
#endif
