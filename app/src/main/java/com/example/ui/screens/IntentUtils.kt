package com.example.ui.screens

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.net.Uri
import com.example.data.model.SultanganjAreas

fun safeDialCentre(
    context: Context,
    phoneUri: String = SultanganjAreas.CENTRE_PHONE_URI,
    phoneDisplay: String = SultanganjAreas.CENTRE_PHONE_DISPLAY,
    onError: (String) -> Unit = {}
) {
    val safeUri = if (phoneUri.startsWith("tel:")) phoneUri else "tel:$phoneUri"
    val intent = Intent(Intent.ACTION_DIAL, Uri.parse(safeUri))
    try {
        context.startActivity(intent)
    } catch (_: ActivityNotFoundException) {
        onError("Dialer not available. Call $phoneDisplay")
    }
}

fun safeOpenWhatsApp(
    context: Context,
    message: String,
    whatsappNumber: String = SultanganjAreas.CENTRE_WHATSAPP_NUMBER,
    onError: (String) -> Unit = {}
) {
    val cleanNum = whatsappNumber.filter { it.isDigit() }.ifBlank { SultanganjAreas.CENTRE_WHATSAPP_NUMBER }
    val encoded = Uri.encode(message)
    val uri = Uri.parse("https://wa.me/$cleanNum?text=$encoded")
    try {
        context.startActivity(Intent(Intent.ACTION_VIEW, uri))
    } catch (_: ActivityNotFoundException) {
        onError("No app found to open WhatsApp link.")
    }
}

fun safeOpenSultanganjMap(
    context: Context,
    mapsUrl: String = "https://www.google.com/maps/search/?api=1&query=Sultanganj,+Bhagalpur,+Bihar+813213",
    onError: (String) -> Unit = {}
) {
    val targetUri = if (mapsUrl.startsWith("https://") || mapsUrl.startsWith("http://") || mapsUrl.startsWith("geo:")) {
        Uri.parse(mapsUrl)
    } else {
        Uri.parse(SultanganjAreas.CENTRE_GEO_URI)
    }
    try {
        context.startActivity(Intent(Intent.ACTION_VIEW, targetUri))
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
