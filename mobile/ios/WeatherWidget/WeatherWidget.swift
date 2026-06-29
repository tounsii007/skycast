import WidgetKit
import SwiftUI

// Home-screen + lock-screen weather widget. Display-only: it reads the strings the
// Flutter side (WidgetSync) wrote to the shared App Group, already localized and in
// the user's units. The app refreshes it via home_widget's updateWidget(iOSName:
// "WeatherWidget"), which calls WidgetCenter.reloadTimelines(ofKind: "WeatherWidget").

private let appGroupId = "group.com.weathervio.weathervio_mobile"

struct WeatherEntry: TimelineEntry {
    let date: Date
    let place: String
    let temp: String
    let condition: String
    let icon: String
    let high: String
    let low: String
    let updated: String
}

private func loadEntry() -> WeatherEntry {
    let d = UserDefaults(suiteName: appGroupId)
    return WeatherEntry(
        date: Date(),
        place: d?.string(forKey: "place") ?? "—",
        temp: d?.string(forKey: "temp") ?? "—",
        condition: d?.string(forKey: "condition") ?? "",
        icon: d?.string(forKey: "icon") ?? "",
        high: d?.string(forKey: "high") ?? "",
        low: d?.string(forKey: "low") ?? "",
        updated: d?.string(forKey: "updated") ?? ""
    )
}

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> WeatherEntry {
        WeatherEntry(date: Date(), place: "—", temp: "—", condition: "", icon: "☀️", high: "", low: "", updated: "")
    }
    func getSnapshot(in context: Context, completion: @escaping (WeatherEntry) -> Void) {
        completion(loadEntry())
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<WeatherEntry>) -> Void) {
        // Single entry; the app drives refreshes via reloadTimelines on new forecasts.
        // A safety reload is scheduled in ~1h in case the app hasn't run.
        let next = Calendar.current.date(byAdding: .hour, value: 1, to: Date()) ?? Date()
        completion(Timeline(entries: [loadEntry()], policy: .after(next)))
    }
}

struct WeatherWidgetEntryView: View {
    @Environment(\.widgetFamily) var family
    var entry: Provider.Entry

    var body: some View {
        switch family {
        case .accessoryInline:
            Text("\(entry.icon) \(entry.temp) \(entry.condition)")
        case .accessoryCircular:
            VStack(spacing: 0) {
                Text(entry.icon).font(.system(size: 14))
                Text(entry.temp).font(.system(size: 15, weight: .bold))
            }
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 2) {
                Text("\(entry.icon) \(entry.place)").font(.headline).lineLimit(1)
                Text("\(entry.temp) · \(entry.condition)").font(.caption).lineLimit(1)
                if !entry.high.isEmpty { Text("↑\(entry.high) ↓\(entry.low)").font(.caption2) }
            }
        default:
            homeView
        }
    }

    private var homeView: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(entry.place).font(.system(size: 14, weight: .semibold)).lineLimit(1)
            HStack(alignment: .firstTextBaseline, spacing: 8) {
                Text(entry.icon).font(.system(size: 30))
                Text(entry.temp).font(.system(size: 40, weight: .bold))
            }
            Text(entry.condition).font(.system(size: 13)).lineLimit(1).opacity(0.9)
            if !entry.high.isEmpty {
                Text("↑ \(entry.high)   ↓ \(entry.low)").font(.system(size: 12)).opacity(0.8)
            }
            Spacer(minLength: 0)
            if !entry.updated.isEmpty {
                Text("⟳ \(entry.updated)").font(.system(size: 10)).opacity(0.6)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .padding(14)
        .foregroundStyle(.white)
        .containerBackground(for: .widget) {
            LinearGradient(colors: [Color(red: 0.12, green: 0.23, blue: 0.54),
                                    Color(red: 0.15, green: 0.39, blue: 0.92)],
                           startPoint: .topLeading, endPoint: .bottomTrailing)
        }
    }
}

@main
struct WeatherWidget: Widget {
    let kind = "WeatherWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Provider()) { entry in
            WeatherWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Weather")
        .description("Current weather for your selected place.")
        .supportedFamilies([
            .systemSmall, .systemMedium,
            .accessoryInline, .accessoryCircular, .accessoryRectangular,
        ])
    }
}
