package com.example.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Call
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.ErrorOutline
import androidx.compose.material.icons.filled.NotificationsActive
import androidx.compose.material.icons.filled.NotificationsOff
import androidx.compose.material.icons.filled.Public
import androidx.compose.material.icons.filled.Science
import androidx.compose.material.icons.filled.UploadFile
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.model.UiState
import com.example.data.model.WebBooking
import com.example.ui.theme.SuccessGreen
import com.example.ui.theme.SuccessGreenContainer

@Composable
fun WebOrdersList(
    webBookingsState: UiState<List<WebBooking>>,
    notificationsGranted: Boolean,
    isSubmitting: Boolean,
    onRequestNotifications: () -> Unit,
    onUpdateStatus: (String, String) -> Unit,
    onDelete: (String) -> Unit,
    onUploadReport: (
        bookingDocId: String?,
        reportId: String,
        bookingCode: String,
        patientName: String,
        phone: String,
        files: List<PreparedReportFile>,
        testsSummary: String?,
        notes: String?,
        onSuccess: (String, Int) -> Unit
    ) -> Unit = { _, _, _, _, _, _, _, _, _ -> },
    onShowMessage: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    var pendingDelete by remember { mutableStateOf<WebBooking?>(null) }
    var uploadDraft by remember { mutableStateOf<ReportUploadDraft?>(null) }

    LazyColumn(
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        modifier = modifier.fillMaxSize()
    ) {
        item(key = "web_alerts_status_banner") {
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = if (notificationsGranted) SuccessGreenContainer else MaterialTheme.colorScheme.secondaryContainer,
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    modifier = Modifier.padding(14.dp)
                ) {
                    Icon(
                        imageVector = if (notificationsGranted) Icons.Filled.NotificationsActive else Icons.Filled.NotificationsOff,
                        contentDescription = null,
                        tint = if (notificationsGranted) SuccessGreen else MaterialTheme.colorScheme.onSecondaryContainer,
                        modifier = Modifier.size(22.dp)
                    )
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = if (notificationsGranted) "Web Booking Alerts Active" else "Enable Booking Alerts",
                            style = MaterialTheme.typography.titleSmall,
                            color = if (notificationsGranted) SuccessGreen else MaterialTheme.colorScheme.onSecondaryContainer
                        )
                        Text(
                            text = if (notificationsGranted) {
                                "New sultanganjlab.online orders trigger instant alerts while app runs."
                            } else {
                                "Allow notifications so new website bookings alert you right away."
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = if (notificationsGranted) SuccessGreen else MaterialTheme.colorScheme.onSecondaryContainer
                        )
                    }
                    if (!notificationsGranted) {
                        Button(
                            onClick = onRequestNotifications,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier
                                .height(48.dp)
                                .testTag("enable_web_alerts_button")
                        ) {
                            Text("Allow")
                        }
                    }
                }
            }
        }

        item(key = "upload_walkin_report_cta") {
            OutlinedButton(
                onClick = { uploadDraft = ReportUploadDraft() },
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp)
                    .testTag("upload_walkin_report_button")
            ) {
                Icon(Icons.Filled.UploadFile, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(modifier = Modifier.width(8.dp))
                Text("Upload Walk-in Report(s) (PDF or Photo)")
            }
        }

        when (webBookingsState) {
            is UiState.Loading -> {
                item(key = "web_loading") {
                    Row(
                        horizontalArrangement = Arrangement.Center,
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(32.dp)
                    ) {
                        CircularProgressIndicator()
                    }
                }
            }

            is UiState.Error -> {
                item(key = "web_error") {
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = MaterialTheme.colorScheme.errorContainer,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            modifier = Modifier.padding(14.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Filled.ErrorOutline,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.onErrorContainer
                            )
                            Text(
                                text = webBookingsState.message,
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onErrorContainer
                            )
                        }
                    }
                }
            }

            is UiState.Success -> {
                val orders = webBookingsState.data
                if (orders.isEmpty()) {
                    item(key = "web_empty") {
                        Card(
                            shape = RoundedCornerShape(20.dp),
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(28.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.Public,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.size(40.dp)
                                )
                                Spacer(modifier = Modifier.height(10.dp))
                                Text(
                                    text = "No Website Bookings Yet",
                                    style = MaterialTheme.typography.titleMedium
                                )
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(
                                    text = "Bookings submitted on sultanganjlab.online will appear here in real time.",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                } else {
                    items(orders, key = { it.id.ifBlank { it.bookingCode } }) { order ->
                        WebOrderCard(
                            order = order,
                            isSubmitting = isSubmitting,
                            onCall = { safeDialNumber(context, order.phone, onShowMessage) },
                            onWhatsApp = {
                                val msg = "Namaste ${order.patientName}, Sultanganj Labs se aapki website booking (${order.bookingCode}) confirm karne ke liye message kar rahe hain."
                                safeWhatsAppToNumber(context, order.phone, msg, onShowMessage)
                            },
                            onConfirm = { onUpdateStatus(order.id, "CONFIRMED") },
                            onMarkCollected = { onUpdateStatus(order.id, "COLLECTED") },
                            onUploadReportClick = { uploadDraft = ReportUploadDraft.fromWebBooking(order) },
                            onSendReportLink = { rptId ->
                                val link = ReportFileHelper.buildReportLink(rptId)
                                val msg = "Namaste ${order.patientName}, Sultanganj Labs se aapki diagnostic report (${order.bookingCode}) ready hai. View / Download link: $link"
                                safeWhatsAppToNumber(context, order.phone, msg, onShowMessage)
                            },
                            onDeleteClick = { pendingDelete = order }
                        )
                    }
                }
            }
        }
    }

    val targetDelete = pendingDelete
    if (targetDelete != null) {
        AlertDialog(
            onDismissRequest = { pendingDelete = null },
            title = { Text("Delete ${targetDelete.bookingCode}?") },
            text = { Text("Remove ${targetDelete.patientName}'s website booking from the inbox?") },
            confirmButton = {
                Button(
                    onClick = {
                        onDelete(targetDelete.id)
                        pendingDelete = null
                    },
                    modifier = Modifier.height(48.dp)
                ) {
                    Text("Delete")
                }
            },
            dismissButton = {
                TextButton(
                    onClick = { pendingDelete = null },
                    modifier = Modifier.height(48.dp)
                ) {
                    Text("Keep")
                }
            }
        )
    }
    val activeDraft = uploadDraft
    if (activeDraft != null) {
        UploadReportDialog(
            draft = activeDraft,
            isSubmitting = isSubmitting,
            onUpload = onUploadReport,
            onShowMessage = onShowMessage,
            onDismiss = { uploadDraft = null }
        )
    }
}

@Composable
private fun WebOrderCard(
    order: WebBooking,
    isSubmitting: Boolean,
    onCall: () -> Unit,
    onWhatsApp: () -> Unit,
    onConfirm: () -> Unit,
    onMarkCollected: () -> Unit,
    onUploadReportClick: () -> Unit,
    onSendReportLink: (String) -> Unit,
    onDeleteClick: () -> Unit
) {
    val badgeBg = when (order.status) {
        "NEW" -> MaterialTheme.colorScheme.tertiaryContainer
        "CONFIRMED", "COLLECTED", "REPORT_READY" -> SuccessGreenContainer
        else -> MaterialTheme.colorScheme.surfaceVariant
    }
    val badgeFg = when (order.status) {
        "NEW" -> MaterialTheme.colorScheme.onTertiaryContainer
        "CONFIRMED", "COLLECTED", "REPORT_READY" -> SuccessGreen
        else -> MaterialTheme.colorScheme.onSurfaceVariant
    }

    Card(
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        modifier = Modifier
            .fillMaxWidth()
            .testTag("web_order_card_${order.bookingCode}")
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "${order.bookingCode} • WEB",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                        color = MaterialTheme.colorScheme.primary
                    )
                    Text(
                        text = "${order.patientName} • ${order.phone}",
                        style = MaterialTheme.typography.titleSmall
                    )
                }
                Surface(shape = RoundedCornerShape(50), color = badgeBg) {
                    Text(
                        text = order.status,
                        style = MaterialTheme.typography.labelMedium,
                        color = badgeFg,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = "${if (order.collectionType == "HOME") "Home Pickup" else "Centre Visit"} • ${order.locality}",
                style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Medium)
            )
            Text(
                text = "Slot: ${order.preferredDate} • ${order.timeSlot}",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Text(
                text = "Address: ${order.address}",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            if (!order.notes.isNullOrBlank()) {
                Text(
                    text = "Note: ${order.notes}",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            HorizontalDivider(modifier = Modifier.padding(vertical = 10.dp))

            Text(
                text = order.testsSummary,
                style = MaterialTheme.typography.bodyMedium
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = "Total: ₹${order.totalAmount}",
                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                color = MaterialTheme.colorScheme.primary
            )

            Spacer(modifier = Modifier.height(10.dp))
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth()
            ) {
                OutlinedButton(
                    onClick = onCall,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .weight(1f)
                        .height(48.dp)
                ) {
                    Icon(Icons.Filled.Call, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Call")
                }
                OutlinedButton(
                    onClick = onWhatsApp,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .weight(1f)
                        .height(48.dp)
                ) {
                    Text("WhatsApp")
                }
                IconButton(onClick = onDeleteClick) {
                    Icon(
                        imageVector = Icons.Filled.DeleteOutline,
                        contentDescription = "Delete web booking"
                    )
                }
            }

            if (order.status == "NEW" || order.status == "CONFIRMED") {
                Spacer(modifier = Modifier.height(8.dp))
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    if (order.status == "NEW") {
                        Button(
                            onClick = onConfirm,
                            enabled = !isSubmitting,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier
                                .weight(1f)
                                .height(48.dp)
                        ) {
                            Icon(Icons.Filled.CheckCircle, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Confirm")
                        }
                    }
                    OutlinedButton(
                        onClick = onMarkCollected,
                        enabled = !isSubmitting,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                    ) {
                        Icon(Icons.Filled.Science, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Collected")
                    }
                }
            }

            Spacer(modifier = Modifier.height(8.dp))
            val uploadedId = order.reportId
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Button(
                    onClick = onUploadReportClick,
                    enabled = !isSubmitting,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .weight(1f)
                        .height(48.dp)
                        .testTag("upload_report_${order.bookingCode}")
                ) {
                    Icon(Icons.Filled.UploadFile, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(if (uploadedId.isNullOrBlank()) "Upload Reports" else "Add Reports")
                }
                if (!uploadedId.isNullOrBlank()) {
                    OutlinedButton(
                        onClick = { onSendReportLink(uploadedId) },
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                    ) {
                        Text("Send Report")
                    }
                }
            }
        }
    }
}
