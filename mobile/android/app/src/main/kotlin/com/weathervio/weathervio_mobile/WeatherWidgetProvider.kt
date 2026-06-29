package com.weathervio.weathervio_mobile

import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.SharedPreferences
import android.widget.RemoteViews
import es.antonborri.home_widget.HomeWidgetLaunchIntent
import es.antonborri.home_widget.HomeWidgetProvider

/**
 * Home-screen weather widget. Display-only: it renders the pre-formatted strings
 * that the Dart side (WidgetSync) wrote to the home_widget SharedPreferences —
 * place, current temp, condition, hi/lo and the update time — already localized
 * and in the user's units, so there is no logic here beyond setting text.
 * Tapping the widget opens the app.
 */
class WeatherWidgetProvider : HomeWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray,
        widgetData: SharedPreferences,
    ) {
        for (id in appWidgetIds) {
            val views = RemoteViews(context.packageName, R.layout.weather_widget).apply {
                setTextViewText(R.id.widget_place, widgetData.getString("place", "—"))
                setTextViewText(R.id.widget_icon, widgetData.getString("icon", ""))
                setTextViewText(R.id.widget_temp, widgetData.getString("temp", "—"))
                setTextViewText(R.id.widget_condition, widgetData.getString("condition", ""))

                val high = widgetData.getString("high", "") ?: ""
                val low = widgetData.getString("low", "") ?: ""
                val hilo = if (high.isEmpty()) "" else "↑ $high   ↓ $low"
                setTextViewText(R.id.widget_hilo, hilo)

                val updated = widgetData.getString("updated", "") ?: ""
                setTextViewText(R.id.widget_updated, if (updated.isEmpty()) "" else "⟳ $updated")

                // Accessibility: a spoken summary of the whole widget for TalkBack.
                val place = widgetData.getString("place", "") ?: ""
                val temp = widgetData.getString("temp", "") ?: ""
                val condition = widgetData.getString("condition", "") ?: ""
                val a11y = listOf(place, temp, condition).filter { it.isNotEmpty() }.joinToString(", ")
                setContentDescription(R.id.widget_root, a11y)

                // Tap anywhere → open the app.
                val launch = HomeWidgetLaunchIntent.getActivity(context, MainActivity::class.java)
                setOnClickPendingIntent(R.id.widget_root, launch)
            }
            appWidgetManager.updateAppWidget(id, views)
        }
    }
}
