package com.example.ui.screens

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.net.Uri
import android.provider.OpenableColumns
import android.util.Base64
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.ByteArrayOutputStream
import java.security.MessageDigest
import java.security.SecureRandom

data class PreparedReportFile(
    val fileName: String,
    val mimeType: String,
    val dataBase64: String,
    val sizeBytes: Int
)

object ReportFileHelper {
    const val MAX_FILES_PER_REPORT = 20
    private const val MAX_PDF_BYTES = 600 * 1024
    private const val MAX_IMAGE_BYTES = 450 * 1024
    private const val MAX_IMAGE_DIMENSION = 1400
    private val secureRandom = SecureRandom()

    fun generateReportId(): String {
        val bytes = ByteArray(12)
        secureRandom.nextBytes(bytes)
        val hex = bytes.joinToString("") { "%02x".format(it) }
        return "rpt_$hex"
    }

    fun generateFileId(): String {
        val bytes = ByteArray(6)
        secureRandom.nextBytes(bytes)
        val hex = bytes.joinToString("") { "%02x".format(it) }
        return "f_$hex"
    }

    fun buildReportLink(reportId: String): String {
        return "https://sultanganjlab.online/#report=$reportId"
    }

    fun computeReportLookupId(bookingCode: String, phone: String): String? {
        val normCode = bookingCode.trim().uppercase()
        val digits = phone.filter { it.isDigit() }
        if (normCode.isEmpty() || digits.length < 10) return null
        val last10 = digits.takeLast(10)
        val raw = "$normCode|$last10".toByteArray(Charsets.UTF_8)
        val digest = MessageDigest.getInstance("SHA-256").digest(raw)
        val hex = digest.joinToString("") { "%02x".format(it) }
        return "lkp_${hex.take(32)}"
    }

    suspend fun prepareFromUri(context: Context, uri: Uri): Result<PreparedReportFile> =
        withContext(Dispatchers.IO) {
            runCatching {
                val resolver = context.contentResolver
                val mimeType = resolver.getType(uri)?.lowercase()
                    ?: throw IllegalArgumentException("Could not detect file type. Pick a PDF, JPG, or PNG.")
                val displayName = resolveDisplayName(context, uri)

                when {
                    mimeType == "application/pdf" -> {
                        val bytes = resolver.openInputStream(uri)?.use { it.readBytes() }
                            ?: throw IllegalArgumentException("Could not read PDF file.")
                        require(bytes.isNotEmpty() && bytes.size <= MAX_PDF_BYTES) {
                            "PDF must be under 600 KB. Please compress the PDF or upload a clear photo."
                        }
                        val b64 = Base64.encodeToString(bytes, Base64.NO_WRAP)
                        PreparedReportFile(
                            fileName = displayName.ifBlank { "lab-report.pdf" }.take(120),
                            mimeType = "application/pdf",
                            dataBase64 = b64,
                            sizeBytes = bytes.size
                        )
                    }

                    mimeType.startsWith("image/") -> {
                        val rawBytes = resolver.openInputStream(uri)?.use { it.readBytes() }
                            ?: throw IllegalArgumentException("Could not read selected image.")
                        val decoded = BitmapFactory.decodeByteArray(rawBytes, 0, rawBytes.size)
                            ?: throw IllegalArgumentException("Invalid image file.")
                        val scaled = scaleBitmapIfNeeded(decoded, MAX_IMAGE_DIMENSION)
                        val whiteBg = Bitmap.createBitmap(scaled.width, scaled.height, Bitmap.Config.ARGB_8888)
                        Canvas(whiteBg).apply {
                            drawColor(Color.WHITE)
                            drawBitmap(scaled, 0f, 0f, null)
                        }

                        var quality = 78
                        var outBytes: ByteArray
                        do {
                            val out = ByteArrayOutputStream()
                            whiteBg.compress(Bitmap.CompressFormat.JPEG, quality, out)
                            outBytes = out.toByteArray()
                            quality -= 10
                        } while (outBytes.size > MAX_IMAGE_BYTES && quality >= 35)

                        if (whiteBg !== scaled) whiteBg.recycle()
                        if (scaled !== decoded) scaled.recycle()
                        decoded.recycle()

                        require(outBytes.size <= MAX_IMAGE_BYTES) {
                            "Image is still too large after compression. Please pick a smaller photo."
                        }
                        val cleanName = (displayName.substringBeforeLast('.').ifBlank { "lab-report" } + ".jpg").take(120)
                        val b64 = Base64.encodeToString(outBytes, Base64.NO_WRAP)
                        PreparedReportFile(
                            fileName = cleanName,
                            mimeType = "image/jpeg",
                            dataBase64 = b64,
                            sizeBytes = outBytes.size
                        )
                    }

                    else -> throw IllegalArgumentException("Only PDF, JPG, or PNG files are supported.")
                }
            }
        }

    private fun resolveDisplayName(context: Context, uri: Uri): String {
        context.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { cursor ->
            if (cursor.moveToFirst()) {
                val idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                if (idx >= 0) return cursor.getString(idx).orEmpty()
            }
        }
        return "lab-report"
    }

    private fun scaleBitmapIfNeeded(src: Bitmap, maxDim: Int): Bitmap {
        val w = src.width
        val h = src.height
        if (w <= maxDim && h <= maxDim) return src
        val ratio = minOf(maxDim.toFloat() / w, maxDim.toFloat() / h)
        val newW = (w * ratio).toInt().coerceAtLeast(1)
        val newH = (h * ratio).toInt().coerceAtLeast(1)
        return Bitmap.createScaledBitmap(src, newW, newH, true)
    }
}
