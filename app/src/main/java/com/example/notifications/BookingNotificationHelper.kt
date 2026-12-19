package com.example.notifications

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.example.MainActivity
import com.example.R
import com.example.data.model.WebBooking

object BookingNotificationHelper {
    const val CHANNEL_ID = "web_bookings_channel"
    const val EXTRA_OPEN_WEB_BOOKINGS = "open_web_bookings"
    private const val PREFS_NAME = "sultanganj_web_alerts_prefs"
    private const val KEY_INITIALIZED = "seen_initialized"
    private const val KEY_SEEN_IDS = "seen_booking_ids"

    fun ensureChannel(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                context.getString(R.string.notification_channel_web_bookings),
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = context.getString(R.string.notification_channel_web_bookings_desc)
                enableVibration(true)
            }
            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
            manager?.createNotificationChannel(channel)
        }
    }

    fun hasNotificationPermission(context: Context): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
        } else {
            true
        }
    }

    /**
     * Compares incoming web bookings against previously seen IDs in SharedPreferences.
     * On the very first sync, records existing IDs without firing a burst of old alerts.
     * Returns newly arrived booking objects (with status == "NEW") so callers can notify and toast.
     */
    fun filterAndMarkNewBookings(context: Context, bookings: List<WebBooking>): List<WebBooking> {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val initialized = prefs.getBoolean(KEY_INITIALIZED, false)
        val existingIds = prefs.getStringSet(KEY_SEEN_IDS, emptySet()).orEmpty().toMutableSet()

        if (!initialized) {
            bookings.forEach { if (it.id.isNotBlank()) existingIds.add(it.id) }
            prefs.edit()
                .putBoolean(KEY_INITIALIZED, true)
                .putStringSet(KEY_SEEN_IDS, existingIds.take(200).toSet())
                .apply()
            return emptyList()
        }

        val freshBookings = bookings.filter { bk ->
            bk.id.isNotBlank() && bk.id !in existingIds && bk.status == "NEW"
        }

        if (bookings.any { it.id.isNotBlank() && it.id !in existingIds }) {
            bookings.forEach { if (it.id.isNotBlank()) existingIds.add(it.id) }
            prefs.edit()
                .putStringSet(KEY_SEEN_IDS, existingIds.takeLastOrRecent(200))
                .apply()
        }
        return freshBookings
    }

    private fun Set<String>.takeLastOrRecent(limit: Int): Set<String> {
        return if (size <= limit) this else toList().takeLast(limit).toSet()
    }

    fun showNewWebBookingNotification(context: Context, booking: WebBooking) {
        ensureChannel(context)
        if (!hasNotificationPermission(context)) return

        val openIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra(EXTRA_OPEN_WEB_BOOKINGS, true)
        }
        val pendingIntent = PendingIntent.getActivity(
            context,
            booking.id.hashCode(),
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val title = "New Web Booking: ${booking.patientName}"
        val shortText = "${booking.bookingCode} • ₹${booking.totalAmount} • ${booking.locality}"
        val detailText = buildString {
            appendLine("${booking.bookingCode} • ₹${booking.totalAmount}")
            appendLine("Ph: ${booking.phone} • ${booking.preferredDate} (${booking.timeSlot})")
            appendLine("Area: ${booking.locality}")
            appendLine("Tests: ${booking.testsSummary}")
            if (booking.collectionType == "HOME") {
                append("Address: ${booking.address}")
            } else {
                append("Mode: Lab Centre Visit")
            }
        }

        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_booking)
            .setContentTitle(title)
            .setContentText(shortText)
            .setStyle(NotificationCompat.BigTextStyle().bigText(detailText))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_MESSAGE)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .build()

        try {
            NotificationManagerCompat.from(context).notify(booking.id.hashCode(), notification)
        } catch (e: SecurityException) {
            Log.w("BookingAlerts", "Notification permission revoked before notify: ${e.message}")
        }
    }
}
