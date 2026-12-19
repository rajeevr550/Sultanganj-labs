package com.example.ui.screens

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.net.Uri
import com.example.data.model.SultanganjAreas

fun safeDialCentre(context: Context, onError: (String) -> Unit = {}) {
    val intent = Intent(Intent.ACTION_DIAL, Uri.parse(SultanganjAreas.CENTRE_PHONE_URI))
    try {
        context.startActivity(intent)
    } catch (_: ActivityNotFoundException) {
        onError("Dialer not available. Call ${SultanganjAreas.CENTRE_PHONE_DISPLAY}")
    }
}

fun safeOpenWhatsApp(
    context: Context,
    message: String,
    onError: (String) -> Unit = {}
) {
    val encoded = Uri.encode(message)
    val uri = Uri.parse("https://wa.me/${SultanganjAreas.CENTRE_WHATSAPP_NUMBER}?text=$encoded")
    try {
        context.startActivity(Intent(Intent.ACTION_VIEW, uri))
    } catch (_: ActivityNotFoundException) {
        onError("No app found to open WhatsApp link.")
    }
}

fun safeOpenSultanganjMap(context: Context, onError: (String) -> Unit = {}) {
    val geoIntent = Intent(Intent.ACTION_VIEW, Uri.parse(SultanganjAreas.CENTRE_GEO_URI))
    try {
        context.startActivity(geoIntent)
    } catch (_: ActivityNotFoundException) {
        val webUri = Uri.parse("https://www.google.com/maps/search/?api=1&query=Sultanganj,+Bhagalpur,+Bihar+813213")
        try {
            context.startActivity(Intent(Intent.ACTION_VIEW, webUri))
        } catch (_: ActivityNotFoundException) {
            onError("No map or browser app available.")
        }
    }
}

fun safeShareText(
    context: Context,
    subject: String,
    text: String,
    chooserTitle: String = "Share Booking Slip",
    onError: (String) -> Unit = {}
) {
    val shareIntent = Intent(Intent.ACTION_SEND).apply {
        type = "text/plain"
        putExtra(Intent.EXTRA_SUBJECT, subject)
        putExtra(Intent.EXTRA_TEXT, text)
    }
    try {
        context.startActivity(Intent.createChooser(shareIntent, chooserTitle))
    } catch (_: ActivityNotFoundException) {
        onError("No sharing app available on this device.")
    }
}

fun safeDialNumber(context: Context, phone: String, onError: (String) -> Unit = {}) {
    val digits = phone.filter { it.isDigit() }
    val uri = Uri.parse("tel:+91$digits")
    try {
        context.startActivity(Intent(Intent.ACTION_DIAL, uri))
    } catch (_: ActivityNotFoundException) {
        onError("Dialer not available. Call $phone")
    }
}

fun safeWhatsAppToNumber(
    context: Context,
    phone: String,
    message: String,
    onError: (String) -> Unit = {}
) {
    val digits = phone.filter { it.isDigit() }
    val fullNumber = if (digits.length == 10) "91$digits" else digits
    val uri = Uri.parse("https://wa.me/$fullNumber?text=${Uri.encode(message)}")
    try {
        context.startActivity(Intent(Intent.ACTION_VIEW, uri))
    } catch (_: ActivityNotFoundException) {
        onError("No app found to open WhatsApp link.")
    }
}
