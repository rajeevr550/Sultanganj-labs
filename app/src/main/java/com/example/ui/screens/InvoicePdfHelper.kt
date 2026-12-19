package com.example.ui.screens

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.graphics.pdf.PdfDocument
import android.util.Base64
import androidx.core.content.FileProvider
import com.example.data.model.LiveSiteConfig
import com.example.data.model.Prescription
import com.example.data.model.WebBooking
import java.io.File
import java.io.FileOutputStream

object InvoicePdfHelper {

    fun shareInvoicePdf(
        context: Context,
        order: WebBooking,
        liveConfig: LiveSiteConfig = LiveSiteConfig(),
        onError: (String) -> Unit
    ) {
        try {
            val invoicesDir = File(context.cacheDir, "invoices").apply { mkdirs() }
            val safeCode = order.bookingCode.replace(Regex("[^a-zA-Z0-9_-]"), "_").ifBlank { "bill" }
            val pdfFile = File(invoicesDir, "SultanganjLabs_$safeCode.pdf")

            val doc = PdfDocument()
            val pageInfo = PdfDocument.PageInfo.Builder(595, 842, 1).create() // A4 at 72 dpi
            val page = doc.startPage(pageInfo)
            val canvas = page.canvas

            val teal = Color.rgb(10, 108, 116)
            val ink = Color.rgb(19, 36, 38)
            val muted = Color.rgb(91, 112, 115)
            val line = Color.rgb(213, 228, 229)

            val titlePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = teal
                textSize = 24f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            val subPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = muted
                textSize = 11f
            }
            val labelPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = ink
                textSize = 12f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            val bodyPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = ink
                textSize = 12f
            }
            val linePaint = Paint().apply {
                color = line
                strokeWidth = 1.5f
            }
            val headerBarPaint = Paint().apply {
                color = Color.rgb(238, 248, 249)
            }

            // Top official letterhead accent bar
            val accentBarPaint = Paint().apply { color = teal }
            canvas.drawRect(0f, 0f, 595f, 12f, accentBarPaint)

            var y = 60f
            // Circular SL logo monogram badge
            canvas.drawCircle(64f, y - 8f, 20f, accentBarPaint)
            val monoPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.WHITE
                textSize = 15f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                textAlign = Paint.Align.CENTER
            }
            val monogram = liveConfig.brandName
                .split(Regex("\\s+"))
                .filter { it.isNotBlank() }
                .take(2)
                .joinToString("") { it.first().uppercaseChar().toString() }
                .ifBlank { "SL" }
            canvas.drawText(monogram, 64f, y - 3f, monoPaint)

            canvas.drawText(liveConfig.brandName, 94f, y - 8f, titlePaint)
            val badgePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = ink
                textSize = 13f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                textAlign = Paint.Align.RIGHT
            }
            canvas.drawText(liveConfig.invoiceReceiptTitle, 551f, y - 10f, badgePaint)
            subPaint.textAlign = Paint.Align.RIGHT
            canvas.drawText("Booking ID: ${order.bookingCode}", 551f, y + 8f, subPaint)
            canvas.drawText("Payment: ${order.paymentStatus.ifBlank { "PENDING" }}", 551f, y + 23f, subPaint)
            subPaint.textAlign = Paint.Align.LEFT

            y += 10f
            canvas.drawText(liveConfig.address.take(66), 94f, y, subPaint)
            y += 15f
            canvas.drawText("${liveConfig.hours}  |  ${liveConfig.phoneDisplay}", 94f, y, subPaint)

            y += 22f
            linePaint.color = teal
            linePaint.strokeWidth = 2.5f
            canvas.drawLine(44f, y, 551f, y, linePaint)
            linePaint.color = line
            linePaint.strokeWidth = 1.2f

            y += 28f
            canvas.drawText("Patient Details", 44f, y, labelPaint)
            y += 20f
            canvas.drawText("Name: ${order.patientName}", 44f, y, bodyPaint)
            canvas.drawText("Mobile: ${order.phone}", 320f, y, bodyPaint)
            y += 18f
            val modeLabel = if (order.collectionType == "HOME") "Home Sample Pickup" else "Lab Centre Visit"
            canvas.drawText("Mode: $modeLabel", 44f, y, bodyPaint)
            canvas.drawText("Slot: ${order.preferredDate} • ${order.timeSlot}", 320f, y, bodyPaint)
            y += 18f
            canvas.drawText("Locality: ${order.locality}", 44f, y, bodyPaint)
            y += 18f
            val wrappedAddress = wrapText(order.address, 74)
            wrappedAddress.take(2).forEach { ln ->
                canvas.drawText("Address: $ln".take(85), 44f, y, bodyPaint)
                y += 16f
            }

            y += 16f
            canvas.drawRect(44f, y, 551f, y + 28f, headerBarPaint)
            canvas.drawText("Diagnostic Tests / Packages", 54f, y + 18f, labelPaint)
            labelPaint.textAlign = Paint.Align.RIGHT
            canvas.drawText("Amount (INR)", 541f, y + 18f, labelPaint)
            labelPaint.textAlign = Paint.Align.LEFT

            y += 46f
            val summaryLines = wrapText(order.testsSummary.ifBlank { "Diagnostic Tests" }, 58)
            summaryLines.take(12).forEachIndexed { idx, ln ->
                canvas.drawText(ln, 54f, y, bodyPaint)
                if (idx == 0) {
                    bodyPaint.textAlign = Paint.Align.RIGHT
                    canvas.drawText("Rs. ${order.totalAmount}", 541f, y, bodyPaint)
                    bodyPaint.textAlign = Paint.Align.LEFT
                }
                y += 18f
            }

            y += 12f
            linePaint.color = teal
            linePaint.strokeWidth = 2f
            canvas.drawLine(44f, y, 551f, y, linePaint)
            y += 28f
            titlePaint.textSize = 16f
            canvas.drawText("Total Amount", 54f, y, titlePaint)
            titlePaint.textAlign = Paint.Align.RIGHT
            canvas.drawText("Rs. ${order.totalAmount}", 541f, y, titlePaint)
            titlePaint.textAlign = Paint.Align.LEFT

            y += 48f
            val footerLines = wrapText(
                liveConfig.invoiceFooterNote.ifBlank {
                    "Download your digital report online at sultanganjlab.online using Booking ID (${order.bookingCode}) & mobile."
                },
                74
            )
            footerLines.take(2).forEach { ln ->
                canvas.drawText(ln, 44f, y, subPaint)
                y += 16f
            }
            canvas.drawText("Thank you for trusting ${liveConfig.brandName}.", 44f, y, subPaint)

            // Official Verified Stamp & Authorized Signatory block
            val stampTop = y + 32f
            val stampBg = Paint().apply { color = Color.rgb(238, 248, 249) }
            val stampBorder = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = teal
                style = Paint.Style.STROKE
                strokeWidth = 1.6f
                pathEffect = android.graphics.DashPathEffect(floatArrayOf(5f, 4f), 0f)
            }
            canvas.drawRoundRect(390f, stampTop, 551f, stampTop + 44f, 8f, 8f, stampBg)
            canvas.drawRoundRect(390f, stampTop, 551f, stampTop + 44f, 8f, 8f, stampBorder)
            val stampText = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = teal
                textSize = 10.5f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                textAlign = Paint.Align.CENTER
            }
            canvas.drawText(liveConfig.invoiceStampLabel, 470.5f, stampTop + 18f, stampText)
            stampText.textSize = 9.5f
            canvas.drawText(liveConfig.invoiceStampSub.take(26), 470.5f, stampTop + 34f, stampText)
            canvas.drawLine(390f, stampTop + 56f, 551f, stampTop + 56f, linePaint)
            subPaint.textAlign = Paint.Align.CENTER
            canvas.drawText(liveConfig.invoiceSignatoryLabel, 470.5f, stampTop + 70f, subPaint)
            subPaint.textAlign = Paint.Align.LEFT

            // Bottom subtle footer bar
            canvas.drawRect(0f, 830f, 595f, 842f, accentBarPaint)

            doc.finishPage(page)
            FileOutputStream(pdfFile).use { doc.writeTo(it) }
            doc.close()

            val uri = FileProvider.getUriForFile(
                context,
                "${context.packageName}.fileprovider",
                pdfFile
            )
            val shareIntent = Intent(Intent.ACTION_SEND).apply {
                type = "application/pdf"
                putExtra(Intent.EXTRA_STREAM, uri)
                putExtra(Intent.EXTRA_SUBJECT, "${liveConfig.brandName} Bill - ${order.bookingCode}")
                putExtra(
                    Intent.EXTRA_TEXT,
                    "Namaste ${order.patientName}, ${liveConfig.brandName} bill for Booking ${order.bookingCode} (Rs. ${order.totalAmount})."
                )
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            context.startActivity(Intent.createChooser(shareIntent, "Share Lab Bill PDF"))
        } catch (e: ActivityNotFoundException) {
            onError("No app available to share PDF bills.")
        } catch (e: Exception) {
            onError(e.localizedMessage ?: "Could not generate bill PDF.")
        }
    }

    fun openPrescriptionFile(
        context: Context,
        rx: Prescription,
        onError: (String) -> Unit
    ) {
        try {
            val rxDir = File(context.cacheDir, "prescriptions").apply { mkdirs() }
            val ext = if (rx.mimeType == "application/pdf") ".pdf" else ".jpg"
            val base = rx.fileName.replace(Regex("[^a-zA-Z0-9._-]"), "_").ifBlank { "parchi$ext" }
            val fileName = if (base.contains('.')) base else "$base$ext"
            val outFile = File(rxDir, fileName)
            val bytes = Base64.decode(rx.dataBase64, Base64.DEFAULT)
            FileOutputStream(outFile).use { it.write(bytes) }

            val uri = FileProvider.getUriForFile(
                context,
                "${context.packageName}.fileprovider",
                outFile
            )
            val viewIntent = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(uri, rx.mimeType.ifBlank { "image/jpeg" })
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            context.startActivity(Intent.createChooser(viewIntent, "View Prescription"))
        } catch (e: ActivityNotFoundException) {
            onError("No app found to open this prescription file.")
        } catch (e: Exception) {
            onError(e.localizedMessage ?: "Could not open prescription file.")
        }
    }

    private fun wrapText(text: String, maxChars: Int): List<String> {
        val words = text.split(Regex("\\s+")).filter { it.isNotBlank() }
        if (words.isEmpty()) return listOf("")
        val lines = mutableListOf<String>()
        var current = StringBuilder()
        for (w in words) {
            if (current.isEmpty()) {
                current.append(w)
            } else if (current.length + 1 + w.length <= maxChars) {
                current.append(' ').append(w)
            } else {
                lines.add(current.toString())
                current = StringBuilder(w)
            }
        }
        if (current.isNotEmpty()) lines.add(current.toString())
        return lines
    }
}
