package com.example.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AttachFile
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.CloudUpload
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.data.model.WebBooking
import com.example.ui.theme.SuccessGreen
import com.example.ui.theme.SuccessGreenContainer
import kotlinx.coroutines.launch

data class ReportUploadDraft(
    val bookingDocId: String? = null,
    val existingReportId: String? = null,
    val bookingCode: String = "",
    val patientName: String = "",
    val phone: String = "",
    val testsSummary: String = ""
) {
    companion object {
        fun fromWebBooking(order: WebBooking): ReportUploadDraft = ReportUploadDraft(
            bookingDocId = order.id,
            existingReportId = order.reportId ?: order.reportKey,
            bookingCode = order.bookingCode,
            patientName = order.patientName,
            phone = order.phone,
            testsSummary = order.testsSummary
        )
    }
}

@Composable
fun UploadReportDialog(
    draft: ReportUploadDraft,
    isSubmitting: Boolean,
    onUpload: (
        bookingDocId: String?,
        reportId: String,
        bookingCode: String,
        patientName: String,
        phone: String,
        files: List<PreparedReportFile>,
        testsSummary: String?,
        notes: String?,
        onSuccess: (String, Int) -> Unit
    ) -> Unit,
    onShowMessage: (String) -> Unit,
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    var bookingCode by remember(draft) { mutableStateOf(draft.bookingCode) }
    var patientName by remember(draft) { mutableStateOf(draft.patientName) }
    var phone by remember(draft) { mutableStateOf(draft.phone) }
    var testsSummary by remember(draft) { mutableStateOf(draft.testsSummary) }
    var labNotes by remember(draft) { mutableStateOf("") }
    var selectedFiles by remember(draft) { mutableStateOf<List<PreparedReportFile>>(emptyList()) }
    var isPreparingFile by remember { mutableStateOf(false) }
    var errorText by remember { mutableStateOf<String?>(null) }
    var uploadedResult by remember { mutableStateOf<Pair<String, Int>?>(null) }

    val documentPicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenMultipleDocuments()
    ) { uris: List<Uri> ->
        if (uris.isEmpty()) return@rememberLauncherForActivityResult
        errorText = null
        isPreparingFile = true
        scope.launch {
            val remaining = (ReportFileHelper.MAX_FILES_PER_REPORT - selectedFiles.size).coerceAtLeast(0)
            val targets = uris.take(remaining)
            val added = mutableListOf<PreparedReportFile>()
            var firstError: String? = null
            for (uri in targets) {
                val res = ReportFileHelper.prepareFromUri(context, uri)
                res.onSuccess { added.add(it) }
                    .onFailure { err ->
                        if (firstError == null) {
                            firstError = err.localizedMessage ?: "Could not prepare selected file."
                        }
                    }
            }
            isPreparingFile = false
            if (added.isNotEmpty()) {
                selectedFiles = selectedFiles + added
            }
            errorText = when {
                uris.size > remaining -> "Maximum ${ReportFileHelper.MAX_FILES_PER_REPORT} files allowed per booking."
                firstError != null -> firstError
                else -> null
            }
        }
    }

    val done = uploadedResult
    if (done != null) {
        val (doneId, totalCount) = done
        val link = ReportFileHelper.buildReportLink(doneId)
        val waMsg = "Namaste ${patientName.trim()}, Sultanganj Labs se aapki diagnostic report${if (totalCount > 1) "s" else ""} (${bookingCode.trim()}) ready hai. View / Download link: $link"
        AlertDialog(
            onDismissRequest = onDismiss,
            icon = {
                Icon(
                    imageVector = Icons.Filled.CheckCircle,
                    contentDescription = null,
                    tint = SuccessGreen,
                    modifier = Modifier.size(36.dp)
                )
            },
            title = { Text(if (totalCount > 1) "$totalCount Reports Delivered!" else "Report Delivered!") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("$totalCount report file(s) are live for ${patientName.trim()} (${bookingCode.trim()}). Website bookings automatically show all files inside My Bookings.")
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = SuccessGreenContainer,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = "Report ID: $doneId",
                            style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.SemiBold),
                            color = SuccessGreen,
                            modifier = Modifier.padding(10.dp)
                        )
                    }
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        safeWhatsAppToNumber(context, phone, waMsg, onShowMessage)
                        onDismiss()
                    },
                    modifier = Modifier.height(48.dp)
                ) {
                    Text("Send on WhatsApp")
                }
            },
            dismissButton = {
                TextButton(
                    onClick = {
                        safeShareText(context, "Lab Report ${bookingCode.trim()}", waMsg)
                        onDismiss()
                    },
                    modifier = Modifier.height(48.dp)
                ) {
                    Text("Share Link")
                }
            }
        )
        return
    }

    AlertDialog(
        onDismissRequest = { if (!isSubmitting && !isPreparingFile) onDismiss() },
        title = {
            Text(
                if (draft.bookingDocId != null) "Upload Patient Report(s)" else "Upload Walk-in Report(s)"
            )
        },
        text = {
            Column(
                verticalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState())
            ) {
                OutlinedTextField(
                    value = bookingCode,
                    onValueChange = { bookingCode = it.take(30) },
                    label = { Text("Booking / Lab ID *") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = patientName,
                    onValueChange = { patientName = it.take(60) },
                    label = { Text("Patient Name *") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = phone,
                    onValueChange = { phone = it.filter { ch -> ch.isDigit() }.take(10) },
                    label = { Text("10-Digit Mobile *") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = testsSummary,
                    onValueChange = { testsSummary = it.take(500) },
                    label = { Text("Tests Summary (optional)") },
                    maxLines = 2,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = labNotes,
                    onValueChange = { labNotes = it.take(300) },
                    label = { Text("Lab Note for Patient (optional)") },
                    maxLines = 2,
                    modifier = Modifier.fillMaxWidth()
                )

                OutlinedButton(
                    onClick = {
                        documentPicker.launch(arrayOf("application/pdf", "image/jpeg", "image/png"))
                    },
                    enabled = !isSubmitting && !isPreparingFile && selectedFiles.size < ReportFileHelper.MAX_FILES_PER_REPORT,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(48.dp)
                        .testTag("pick_report_file_button")
                ) {
                    if (isPreparingFile) {
                        CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Preparing file(s)…")
                    } else {
                        Icon(Icons.Filled.AttachFile, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            if (selectedFiles.isEmpty()) "Choose PDF(s) or Photo(s)"
                            else "Add More Files (${selectedFiles.size}/${ReportFileHelper.MAX_FILES_PER_REPORT})"
                        )
                    }
                }

                if (selectedFiles.isNotEmpty()) {
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        selectedFiles.forEachIndexed { index, file ->
                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = SuccessGreenContainer,
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    modifier = Modifier.padding(start = 10.dp, end = 2.dp)
                                ) {
                                    Text(
                                        text = "${index + 1}. ${file.fileName} (${maxOf(1, file.sizeBytes / 1024)} KB)",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = SuccessGreen,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                        modifier = Modifier.weight(1f)
                                    )
                                    IconButton(
                                        onClick = {
                                            selectedFiles = selectedFiles.toMutableList().also { it.removeAt(index) }
                                        },
                                        enabled = !isSubmitting
                                    ) {
                                        Icon(
                                            imageVector = Icons.Filled.Close,
                                            contentDescription = "Remove ${file.fileName}",
                                            tint = MaterialTheme.colorScheme.error,
                                            modifier = Modifier.size(18.dp)
                                        )
                                    }
                                }
                            }
                        }
                    }
                } else {
                    Text(
                        text = "Select 1 or more PDF (≤ 600 KB) or JPG/PNG photos. Max ${ReportFileHelper.MAX_FILES_PER_REPORT} files per booking.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                val err = errorText
                if (err != null) {
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = MaterialTheme.colorScheme.errorContainer,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = err,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onErrorContainer,
                            modifier = Modifier.padding(10.dp)
                        )
                    }
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val cleanCode = bookingCode.trim()
                    val cleanName = patientName.trim()
                    val cleanPhone = phone.filter { it.isDigit() }
                    when {
                        cleanCode.length < 2 -> errorText = "Enter Booking or Lab ID."
                        cleanName.length < 2 -> errorText = "Enter Patient Name."
                        cleanPhone.length !in 10..15 -> errorText = "Enter a valid 10-digit mobile number."
                        selectedFiles.isEmpty() -> errorText = "Pick at least 1 PDF or photo report first."
                        else -> {
                            errorText = null
                            val reportId = draft.existingReportId?.takeIf {
                                it.length in 16..64 && it.matches(Regex("^[a-zA-Z0-9_\\-]+$"))
                            } ?: ReportFileHelper.generateReportId()
                            onUpload(
                                draft.bookingDocId,
                                reportId,
                                cleanCode,
                                cleanName,
                                cleanPhone,
                                selectedFiles,
                                testsSummary.trim().ifBlank { null },
                                labNotes.trim().ifBlank { null }
                            ) { uploadedId, totalCount ->
                                uploadedResult = uploadedId to totalCount
                            }
                        }
                    }
                },
                enabled = !isSubmitting && !isPreparingFile,
                modifier = Modifier
                    .height(48.dp)
                    .testTag("confirm_upload_report_button")
            ) {
                if (isSubmitting) {
                    CircularProgressIndicator(
                        modifier = Modifier.size(18.dp),
                        strokeWidth = 2.dp,
                        color = MaterialTheme.colorScheme.onPrimary
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Uploading…")
                } else {
                    Icon(Icons.Filled.CloudUpload, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(if (selectedFiles.size > 1) "Upload (${selectedFiles.size})" else "Upload")
                }
            }
        },
        dismissButton = {
            TextButton(
                onClick = onDismiss,
                enabled = !isSubmitting,
                modifier = Modifier.height(48.dp)
            ) {
                Text("Cancel")
            }
        }
    )
}
