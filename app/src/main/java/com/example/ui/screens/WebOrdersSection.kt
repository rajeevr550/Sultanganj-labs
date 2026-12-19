package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.Call
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Description
import androidx.compose.material.icons.filled.ErrorOutline
import androidx.compose.material.icons.filled.Key
import androidx.compose.material.icons.filled.NotificationsActive
import androidx.compose.material.icons.filled.NotificationsOff
import androidx.compose.material.icons.filled.Public
import androidx.compose.material.icons.filled.ReceiptLong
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.data.model.LiveSiteConfig
import com.example.data.model.Prescription
import com.example.data.model.UiState
import com.example.data.model.WebBooking
import com.example.ui.theme.clinicalColors

@Composable
fun WebOrdersList(
    webBookingsState: UiState<List<WebBooking>>,
    notificationsGranted: Boolean,
    isSubmitting: Boolean,
    isSuperAdmin: Boolean = false,
    onOpenAdminCodeDialog: () -> Unit = {},
    onRequestNotifications: () -> Unit,
    onUpdateStatus: (String, String) -> Unit,
    onDelete: (String) -> Unit,
    liveConfig: LiveSiteConfig = LiveSiteConfig(),
    prescriptionsState: UiState<List<Prescription>> = UiState.Success(emptyList()),
    onUpdatePaymentStatus: (String, String) -> Unit = { _, _ -> },
    onUpdatePrescriptionStatus: (String, String) -> Unit = { _, _ -> },
    onDeletePrescription: (String) -> Unit = {},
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
    var pendingDeleteRx by remember { mutableStateOf<Prescription?>(null) }
    var uploadDraft by remember { mutableStateOf<ReportUploadDraft?>(null) }

    LazyColumn(
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        modifier = modifier.fillMaxSize()
    ) {
        item(key = "app_admin_access_strip") {
            if (isSuperAdmin) {
                OutlinedButton(
                    onClick = onOpenAdminCodeDialog,
                    shape = RoundedCornerShape(14.dp),
                    contentPadding = PaddingValues(horizontal = 16.dp, vertical = 12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(min = 48.dp)
                        .testTag("manage_staff_admin_code_button")
                ) {
                    Icon(Icons.Filled.Key, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Manage Staff App Admin Code", maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
            } else {
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = MaterialTheme.colorScheme.primaryContainer,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.AdminPanelSettings,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(20.dp)
                        )
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Staff App Admin Mode",
                                style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold),
                                color = MaterialTheme.colorScheme.onPrimaryContainer
                            )
                            Text(
                                text = "App-only access active (Website Admin excluded).",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onPrimaryContainer
                            )
                        }
                        OutlinedButton(
                            onClick = onOpenAdminCodeDialog,
                            shape = RoundedCornerShape(10.dp),
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp),
                            modifier = Modifier
                                .heightIn(min = 48.dp)
                                .testTag("exit_staff_admin_banner_button")
                        ) {
                            Text("Exit", maxLines = 1, softWrap = false)
                        }
                    }
                }
            }
        }

        item(key = "web_alerts_status_banner") {
            val clinical = MaterialTheme.clinicalColors
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = if (notificationsGranted) clinical.emeraldContainer else MaterialTheme.colorScheme.secondaryContainer,
                border = BorderStroke(
                    1.dp,
                    (if (notificationsGranted) clinical.emeraldAccent else MaterialTheme.colorScheme.secondary).copy(alpha = 0.28f)
                ),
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
                        tint = if (notificationsGranted) clinical.emeraldAccent else MaterialTheme.colorScheme.onSecondaryContainer,
                        modifier = Modifier.size(22.dp)
                    )
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = if (notificationsGranted) "Web Booking Alerts Active" else "Enable Booking Alerts",
                            style = MaterialTheme.typography.titleSmall,
                            color = if (notificationsGranted) clinical.onEmeraldContainer else MaterialTheme.colorScheme.onSecondaryContainer
                        )
                        Text(
                            text = if (notificationsGranted) {
                                "New sultanganjlab.online orders trigger instant alerts while app runs."
                            } else {
                                "Allow notifications so new website bookings alert you right away."
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = if (notificationsGranted) clinical.onEmeraldContainer.copy(alpha = 0.85f) else MaterialTheme.colorScheme.onSecondaryContainer
                        )
                    }
                    if (!notificationsGranted) {
                        Button(
                            onClick = onRequestNotifications,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier
                                .heightIn(min = 48.dp)
                                .testTag("enable_web_alerts_button")
                        ) {
                            Text("Allow", maxLines = 1, softWrap = false)
                        }
                    }
                }
            }
        }

        item(key = "upload_walkin_report_cta") {
            OutlinedButton(
                onClick = { uploadDraft = ReportUploadDraft() },
                shape = RoundedCornerShape(14.dp),
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 12.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 48.dp)
                    .testTag("upload_walkin_report_button")
            ) {
                Icon(Icons.Filled.UploadFile, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "Upload Walk-in Report (PDF / Photo)",
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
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
                            onUpdatePayment = { pay -> onUpdatePaymentStatus(order.id, pay) },
                            onShareBillPdf = {
                                InvoicePdfHelper.shareInvoicePdf(
                                    context = context,
                                    order = order,
                                    liveConfig = liveConfig,
                                    onError = onShowMessage
                                )
                            },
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

        // Uploaded Doctor Prescriptions (Parchi) Inbox
        item(key = "rx_section_header") {
            Spacer(modifier = Modifier.height(6.dp))
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.padding(top = 6.dp)
            ) {
                Icon(
                    imageVector = Icons.Filled.Description,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary
                )
                Text(
                    text = "Uploaded Prescriptions (Parchi)",
                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                )
            }
        }

        when (prescriptionsState) {
            is UiState.Loading -> {
                item(key = "rx_loading") {
                    Row(
                        horizontalArrangement = Arrangement.Center,
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp)
                    ) {
                        CircularProgressIndicator()
                    }
                }
            }

            is UiState.Error -> {
                item(key = "rx_error") {
                    Text(
                        text = prescriptionsState.message,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.error
                    )
                }
            }

            is UiState.Success -> {
                val rxList = prescriptionsState.data
                if (rxList.isEmpty()) {
                    item(key = "rx_empty") {
                        Card(
                            shape = RoundedCornerShape(16.dp),
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(
                                text = "No prescriptions uploaded from sultanganjlab.online yet.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.padding(16.dp)
                            )
                        }
                    }
                } else {
                    items(rxList, key = { "rx_${it.id}" }) { rx ->
                        PrescriptionCard(
                            rx = rx,
                            isSubmitting = isSubmitting,
                            onViewFile = { InvoicePdfHelper.openPrescriptionFile(context, rx, onShowMessage) },
                            onCall = { safeDialNumber(context, rx.phone, onShowMessage) },
                            onWhatsApp = {
                                val msg = "Namaste ${rx.patientName}, Sultanganj Labs ko aapki doctor ki parchi mil gayi hai. Kripya apna preferred home sample pickup time bataye."
                                safeWhatsAppToNumber(context, rx.phone, msg, onShowMessage)
                            },
                            onMarkBooked = { onUpdatePrescriptionStatus(rx.id, "BOOKED") },
                            onDeleteClick = { pendingDeleteRx = rx }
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
    val targetDeleteRx = pendingDeleteRx
    if (targetDeleteRx != null) {
        AlertDialog(
            onDismissRequest = { pendingDeleteRx = null },
            title = { Text("Delete Prescription?") },
            text = { Text("Remove ${targetDeleteRx.patientName}'s uploaded parchi permanently?") },
            confirmButton = {
                Button(
                    onClick = {
                        onDeletePrescription(targetDeleteRx.id)
                        pendingDeleteRx = null
                    },
                    modifier = Modifier.height(48.dp)
                ) {
                    Text("Delete")
                }
            },
            dismissButton = {
                TextButton(
                    onClick = { pendingDeleteRx = null },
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
    onUpdatePayment: (String) -> Unit,
    onShareBillPdf: () -> Unit,
    onUploadReportClick: () -> Unit,
    onSendReportLink: (String) -> Unit,
    onDeleteClick: () -> Unit
) {
    val clinical = MaterialTheme.clinicalColors
    val badgeBg = when (order.status) {
        "NEW" -> MaterialTheme.colorScheme.tertiaryContainer
        "CONFIRMED", "COLLECTED", "REPORT_READY" -> clinical.emeraldContainer
        else -> MaterialTheme.colorScheme.surfaceVariant
    }
    val badgeFg = when (order.status) {
        "NEW" -> MaterialTheme.colorScheme.onTertiaryContainer
        "CONFIRMED", "COLLECTED", "REPORT_READY" -> clinical.onEmeraldContainer
        else -> MaterialTheme.colorScheme.onSurfaceVariant
    }

    Card(
        shape = RoundedCornerShape(22.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, clinical.cardBorder),
        elevation = CardDefaults.cardElevation(defaultElevation = if (clinical.isDark) 0.dp else 2.dp),
        modifier = Modifier
            .fillMaxWidth()
            .testTag("web_order_card_${order.bookingCode}")
    ) {
        Column(modifier = Modifier.fillMaxWidth()) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(3.dp)
                    .background(
                        Brush.horizontalGradient(
                            listOf(clinical.brandGradientStart, clinical.brandGradientEnd)
                        )
                    )
            )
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
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 10.dp),
                    modifier = Modifier
                        .weight(0.9f)
                        .heightIn(min = 48.dp)
                ) {
                    Icon(Icons.Filled.Call, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Call", maxLines = 1, softWrap = false, overflow = TextOverflow.Ellipsis)
                }
                OutlinedButton(
                    onClick = onWhatsApp,
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 10.dp),
                    modifier = Modifier
                        .weight(1.1f)
                        .heightIn(min = 48.dp)
                ) {
                    Text("WhatsApp", maxLines = 1, softWrap = false, overflow = TextOverflow.Ellipsis)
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
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 10.dp),
                            modifier = Modifier
                                .weight(1f)
                                .heightIn(min = 48.dp)
                        ) {
                            Icon(Icons.Filled.CheckCircle, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Confirm", maxLines = 1, softWrap = false, overflow = TextOverflow.Ellipsis)
                        }
                    }
                    OutlinedButton(
                        onClick = onMarkCollected,
                        enabled = !isSubmitting,
                        shape = RoundedCornerShape(12.dp),
                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 10.dp),
                        modifier = Modifier
                            .weight(1f)
                            .heightIn(min = 48.dp)
                    ) {
                        Icon(Icons.Filled.Science, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Collected", maxLines = 1, softWrap = false, overflow = TextOverflow.Ellipsis)
                    }
                }
            }

            Spacer(modifier = Modifier.height(8.dp))
            val curPay = order.paymentStatus.ifBlank { "PENDING" }
            Row(
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth()
            ) {
                listOf("PENDING" to "Unpaid", "CASH" to "Cash", "UPI" to "UPI").forEach { (key, label) ->
                    val active = curPay == key
                    if (active) {
                        Button(
                            onClick = { },
                            enabled = !isSubmitting,
                            shape = RoundedCornerShape(10.dp),
                            contentPadding = PaddingValues(horizontal = 8.dp, vertical = 10.dp),
                            modifier = Modifier
                                .weight(1f)
                                .heightIn(min = 48.dp)
                                .testTag("pay_${key}_${order.bookingCode}")
                        ) {
                            Text(label, style = MaterialTheme.typography.labelMedium, maxLines = 1, softWrap = false)
                        }
                    } else {
                        OutlinedButton(
                            onClick = { onUpdatePayment(key) },
                            enabled = !isSubmitting,
                            shape = RoundedCornerShape(10.dp),
                            contentPadding = PaddingValues(horizontal = 8.dp, vertical = 10.dp),
                            modifier = Modifier
                                .weight(1f)
                                .heightIn(min = 48.dp)
                                .testTag("pay_${key}_${order.bookingCode}")
                        ) {
                            Text(label, style = MaterialTheme.typography.labelMedium, maxLines = 1, softWrap = false)
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(8.dp))
            OutlinedButton(
                onClick = onShareBillPdf,
                shape = RoundedCornerShape(12.dp),
                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 48.dp)
                    .testTag("bill_pdf_${order.bookingCode}")
            ) {
                Icon(Icons.Filled.ReceiptLong, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(modifier = Modifier.width(6.dp))
                Text("Generate & Share Bill PDF", maxLines = 2, overflow = TextOverflow.Ellipsis)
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
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 10.dp),
                    modifier = Modifier
                        .weight(1f)
                        .heightIn(min = 48.dp)
                        .testTag("upload_report_${order.bookingCode}")
                ) {
                    Icon(Icons.Filled.UploadFile, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(
                        text = if (uploadedId.isNullOrBlank()) "Upload Reports" else "Add Reports",
                        maxLines = 1,
                        softWrap = false,
                        overflow = TextOverflow.Ellipsis
                    )
                }
                if (!uploadedId.isNullOrBlank()) {
                    OutlinedButton(
                        onClick = { onSendReportLink(uploadedId) },
                        shape = RoundedCornerShape(12.dp),
                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 10.dp),
                        modifier = Modifier
                            .weight(1f)
                            .heightIn(min = 48.dp)
                    ) {
                        Text("Send Report", maxLines = 1, softWrap = false, overflow = TextOverflow.Ellipsis)
                    }
                }
            }
        }
        }
    }
}

@Composable
private fun PrescriptionCard(
    rx: Prescription,
    isSubmitting: Boolean,
    onViewFile: () -> Unit,
    onCall: () -> Unit,
    onWhatsApp: () -> Unit,
    onMarkBooked: () -> Unit,
    onDeleteClick: () -> Unit
) {
    val clinical = MaterialTheme.clinicalColors
    val isBooked = rx.status == "BOOKED"
    Card(
        shape = RoundedCornerShape(18.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, clinical.cardBorder),
        elevation = CardDefaults.cardElevation(defaultElevation = if (clinical.isDark) 0.dp else 2.dp),
        modifier = Modifier
            .fillMaxWidth()
            .testTag("rx_card_${rx.id}")
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = rx.patientName,
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                    )
                    Text(
                        text = "${rx.phone} • ${rx.locality}",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                Surface(
                    shape = RoundedCornerShape(50),
                    color = if (isBooked) clinical.emeraldContainer else MaterialTheme.colorScheme.tertiaryContainer
                ) {
                    Text(
                        text = rx.status.ifBlank { "NEW" },
                        style = MaterialTheme.typography.labelMedium,
                        color = if (isBooked) clinical.onEmeraldContainer else MaterialTheme.colorScheme.onTertiaryContainer,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                    )
                }
            }
            if (!rx.notes.isNullOrBlank()) {
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = "Note: ${rx.notes}",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = "${rx.fileName} (${maxOf(1L, rx.sizeBytes / 1024L)} KB)",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Spacer(modifier = Modifier.height(10.dp))
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth()
            ) {
                Button(
                    onClick = onViewFile,
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 10.dp),
                    modifier = Modifier
                        .weight(1f)
                        .heightIn(min = 48.dp)
                ) {
                    Text("View Parchi", maxLines = 1, softWrap = false, overflow = TextOverflow.Ellipsis)
                }
                if (!isBooked) {
                    OutlinedButton(
                        onClick = onMarkBooked,
                        enabled = !isSubmitting,
                        shape = RoundedCornerShape(12.dp),
                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 10.dp),
                        modifier = Modifier
                            .weight(1f)
                            .heightIn(min = 48.dp)
                    ) {
                        Text("Mark Booked", maxLines = 1, softWrap = false, overflow = TextOverflow.Ellipsis)
                    }
                }
                IconButton(onClick = onDeleteClick) {
                    Icon(
                        imageVector = Icons.Filled.DeleteOutline,
                        contentDescription = "Delete prescription"
                    )
                }
            }
            Spacer(modifier = Modifier.height(6.dp))
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                OutlinedButton(
                    onClick = onCall,
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 10.dp),
                    modifier = Modifier
                        .weight(1f)
                        .heightIn(min = 48.dp)
                ) {
                    Icon(Icons.Filled.Call, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Call", maxLines = 1, softWrap = false)
                }
                OutlinedButton(
                    onClick = onWhatsApp,
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 10.dp),
                    modifier = Modifier
                        .weight(1f)
                        .heightIn(min = 48.dp)
                ) {
                    Text("WhatsApp", maxLines = 1, softWrap = false, overflow = TextOverflow.Ellipsis)
                }
            }
        }
    }
}
