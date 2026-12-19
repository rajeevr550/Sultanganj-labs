package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.material.icons.filled.Cancel
import androidx.compose.material.icons.filled.EditCalendar
import androidx.compose.material.icons.filled.ErrorOutline
import androidx.compose.material.icons.filled.HomeWork
import androidx.compose.material.icons.filled.LocalHospital
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.data.model.BloodBooking
import com.example.data.model.LiveSiteConfig
import com.example.data.model.Prescription
import com.example.data.model.UiState
import com.example.data.model.WebBooking
import com.example.ui.theme.clinicalColors

@Composable
fun BookingsScreen(
    bookingsState: UiState<List<BloodBooking>>,
    isSubmitting: Boolean,
    onReschedule: (BloodBooking) -> Unit,
    onCancelBooking: (String) -> Unit,
    onBrowseTests: () -> Unit,
    modifier: Modifier = Modifier,
    liveConfig: LiveSiteConfig = LiveSiteConfig(),
    isLabAdmin: Boolean = false,
    isSuperAdmin: Boolean = false,
    onOpenAdminCodeDialog: () -> Unit = {},
    webBookingsState: UiState<List<WebBooking>> = UiState.Success(emptyList()),
    prescriptionsState: UiState<List<Prescription>> = UiState.Success(emptyList()),
    showWebOrdersTab: Boolean = false,
    onSelectWebOrdersTab: (Boolean) -> Unit = {},
    notificationsGranted: Boolean = true,
    onRequestNotifications: () -> Unit = {},
    onUpdateWebBookingStatus: (String, String) -> Unit = { _, _ -> },
    onUpdateWebBookingPaymentStatus: (String, String) -> Unit = { _, _ -> },
    onUpdatePrescriptionStatus: (String, String) -> Unit = { _, _ -> },
    onDeletePrescription: (String) -> Unit = {},
    onDeleteWebBooking: (String) -> Unit = {},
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
    onShowMessage: (String) -> Unit = {}
) {
    val context = LocalContext.current
    var pendingCancelBooking by remember { mutableStateOf<BloodBooking?>(null) }
    val newWebCount = ((webBookingsState as? UiState.Success)?.data?.count { it.status == "NEW" } ?: 0) +
        ((prescriptionsState as? UiState.Success)?.data?.count { it.status == "NEW" } ?: 0)

    val clinical = MaterialTheme.clinicalColors

    Column(modifier = modifier.fillMaxSize()) {
        if (isLabAdmin) {
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = clinical.cardMutedSurface,
                border = BorderStroke(1.dp, clinical.cardBorder),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 10.dp)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(4.dp),
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    val webLabel = if (newWebCount > 0) "Web Orders ($newWebCount)" else "Web Orders"
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = if (showWebOrdersTab) MaterialTheme.colorScheme.primary else clinical.cardMutedSurface,
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .clickable { onSelectWebOrdersTab(true) }
                            .testTag("web_orders_tab")
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text(
                                text = webLabel,
                                style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.SemiBold),
                                color = if (showWebOrdersTab) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = if (!showWebOrdersTab) MaterialTheme.colorScheme.primary else clinical.cardMutedSurface,
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .clickable { onSelectWebOrdersTab(false) }
                            .testTag("my_bookings_tab")
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text(
                                text = "My Bookings",
                                style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.SemiBold),
                                color = if (!showWebOrdersTab) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }
        }

        if (isLabAdmin && showWebOrdersTab) {
            WebOrdersList(
                webBookingsState = webBookingsState,
                notificationsGranted = notificationsGranted,
                isSubmitting = isSubmitting,
                isSuperAdmin = isSuperAdmin,
                onOpenAdminCodeDialog = onOpenAdminCodeDialog,
                onRequestNotifications = onRequestNotifications,
                onUpdateStatus = onUpdateWebBookingStatus,
                onDelete = onDeleteWebBooking,
                liveConfig = liveConfig,
                prescriptionsState = prescriptionsState,
                onUpdatePaymentStatus = onUpdateWebBookingPaymentStatus,
                onUpdatePrescriptionStatus = onUpdatePrescriptionStatus,
                onDeletePrescription = onDeletePrescription,
                onUploadReport = onUploadReport,
                onShowMessage = onShowMessage,
                modifier = Modifier.weight(1f)
            )
        } else {
            when (bookingsState) {
                is UiState.Loading -> {
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxWidth()
                    ) {
                        CircularProgressIndicator()
                    }
                }

                is UiState.Error -> {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center,
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxWidth()
                            .padding(24.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.ErrorOutline,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.tertiary,
                            modifier = Modifier.size(48.dp)
                        )
                        Spacer(modifier = Modifier.height(10.dp))
                        Text(
                            text = "Unable to load bookings",
                            style = MaterialTheme.typography.titleMedium
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = bookingsState.message,
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }

                is UiState.Success -> {
                    val bookings = bookingsState.data
                    if (bookings.isEmpty()) {
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center,
                            modifier = Modifier
                                .weight(1f)
                                .fillMaxWidth()
                                .padding(24.dp)
                        ) {
                            Image(
                                painter = painterResource(id = R.drawable.img_health_checkup_1797503047157),
                                contentDescription = "No bookings yet",
                                contentScale = ContentScale.Crop,
                                modifier = Modifier
                                    .size(180.dp)
                                    .clip(RoundedCornerShape(24.dp))
                            )
                            Spacer(modifier = Modifier.height(18.dp))
                            Text(
                                text = "No Blood Test Bookings Yet",
                                style = MaterialTheme.typography.titleLarge
                            )
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                text = "Select any blood test or health package to schedule doorstep collection in Sultanganj.",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Spacer(modifier = Modifier.height(16.dp))
                            Button(
                                onClick = onBrowseTests,
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier
                                    .height(48.dp)
                                    .testTag("empty_browse_tests_button")
                            ) {
                                Text("Explore All Tests")
                            }
                        }
                    } else {
                        LazyColumn(
                            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
                            verticalArrangement = Arrangement.spacedBy(14.dp),
                            modifier = Modifier
                                .weight(1f)
                                .fillMaxWidth()
                        ) {
                            items(bookings, key = { it.id.ifBlank { it.bookingCode } }) { booking ->
                                BookingHistoryCard(
                                    booking = booking,
                                    isSubmitting = isSubmitting,
                                    onReschedule = { onReschedule(booking) },
                                    onCancelClick = { pendingCancelBooking = booking },
                                    onShareSlip = {
                                        val slip = buildString {
                                            appendLine("${liveConfig.brandName} - Blood Collection Slip")
                                            appendLine("Ref ID: ${booking.bookingCode}")
                                            appendLine("Patient: ${booking.patientName} (${booking.patientAge} yrs, ${booking.patientGender})")
                                            appendLine("Phone: ${booking.phone}")
                                            appendLine("Mode: ${if (booking.collectionType == "HOME") "Home Sample Collection" else "Station Road Lab Visit"}")
                                            appendLine("Area: ${booking.locality}")
                                            appendLine("Address: ${booking.address}")
                                            appendLine("Slot: ${booking.preferredDate} • ${booking.timeSlot}")
                                            appendLine("Tests: ${booking.testNames.joinToString(", ")}")
                                            appendLine("Total Fee: ₹${booking.totalAmount}")
                                            append("Status: ${booking.status}")
                                        }
                                        safeShareText(
                                            context = context,
                                            subject = "Booking Slip ${booking.bookingCode}",
                                            text = slip
                                        )
                                    }
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    val targetCancel = pendingCancelBooking
    if (targetCancel != null) {
        AlertDialog(
            onDismissRequest = { pendingCancelBooking = null },
            title = { Text("Cancel Booking ${targetCancel.bookingCode}?") },
            text = {
                Text("Are you sure you want to cancel this blood collection booking for ${targetCancel.patientName}?")
            },
            confirmButton = {
                Button(
                    onClick = {
                        onCancelBooking(targetCancel.id)
                        pendingCancelBooking = null
                    },
                    modifier = Modifier.height(48.dp)
                ) {
                    Text("Yes, Cancel")
                }
            },
            dismissButton = {
                TextButton(
                    onClick = { pendingCancelBooking = null },
                    modifier = Modifier.height(48.dp)
                ) {
                    Text("Keep Booking")
                }
            }
        )
    }
}

@Composable
private fun BookingHistoryCard(
    booking: BloodBooking,
    isSubmitting: Boolean,
    onReschedule: () -> Unit,
    onCancelClick: () -> Unit,
    onShareSlip: () -> Unit
) {
    val clinical = MaterialTheme.clinicalColors
    val isConfirmed = booking.status == "CONFIRMED"
    Card(
        shape = RoundedCornerShape(22.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, clinical.cardBorder),
        elevation = CardDefaults.cardElevation(defaultElevation = if (clinical.isDark) 0.dp else 2.dp),
        modifier = Modifier
            .fillMaxWidth()
            .testTag("booking_card_${booking.bookingCode}")
    ) {
        Column(modifier = Modifier.fillMaxWidth()) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(3.dp)
                    .background(
                        Brush.horizontalGradient(
                            if (isConfirmed) {
                                listOf(clinical.brandGradientStart, clinical.brandGradientEnd)
                            } else {
                                listOf(MaterialTheme.colorScheme.tertiary, MaterialTheme.colorScheme.tertiaryContainer)
                            }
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
                            text = booking.bookingCode,
                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.primary
                        )
                        Text(
                            text = "${booking.patientName} • ${booking.patientAge} yrs, ${booking.patientGender}",
                            style = MaterialTheme.typography.titleSmall,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }
                    Surface(
                        shape = RoundedCornerShape(50),
                        color = if (isConfirmed) clinical.emeraldContainer else MaterialTheme.colorScheme.tertiaryContainer,
                        border = BorderStroke(
                            1.dp,
                            (if (isConfirmed) clinical.emeraldAccent else MaterialTheme.colorScheme.tertiary).copy(alpha = 0.25f)
                        )
                    ) {
                        Text(
                            text = if (isConfirmed) "Confirmed" else "Cancelled",
                            style = MaterialTheme.typography.labelMedium,
                            color = if (isConfirmed) clinical.onEmeraldContainer else MaterialTheme.colorScheme.onTertiaryContainer,
                            modifier = Modifier.padding(horizontal = 11.dp, vertical = 5.dp)
                        )
                    }
                }

                Spacer(modifier = Modifier.height(10.dp))
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(
                        imageVector = if (booking.collectionType == "HOME") Icons.Filled.HomeWork else Icons.Filled.LocalHospital,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(18.dp)
                    )
                    Text(
                        text = if (booking.collectionType == "HOME") {
                            "Home Collection • ${booking.locality}"
                        } else {
                            "Centre Visit • Station Road, Sultanganj"
                        },
                        style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Medium)
                    )
                }
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "Slot: ${booking.preferredDate} • ${booking.timeSlot}",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Text(
                    text = "Address: ${booking.address} (Ph: ${booking.phone})",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )

                HorizontalDivider(
                    color = clinical.cardBorder.copy(alpha = 0.7f),
                    modifier = Modifier.padding(vertical = 10.dp)
                )

                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = clinical.cardMutedSurface,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(10.dp)) {
                        Text(
                            text = "Tests (${booking.testNames.size}): ${booking.testNames.joinToString(", ")}",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "Total Diagnostic Fee: ₹${booking.totalAmount}",
                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.primary
                        )
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    OutlinedButton(
                        onClick = onShareSlip,
                        shape = RoundedCornerShape(12.dp),
                        contentPadding = PaddingValues(horizontal = 8.dp, vertical = 10.dp),
                        modifier = Modifier
                            .weight(1f)
                            .heightIn(min = 48.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Share,
                            contentDescription = null,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Slip", maxLines = 1, softWrap = false, overflow = TextOverflow.Ellipsis)
                    }
                    if (isConfirmed) {
                        OutlinedButton(
                            onClick = onReschedule,
                            enabled = !isSubmitting,
                            shape = RoundedCornerShape(12.dp),
                            contentPadding = PaddingValues(horizontal = 8.dp, vertical = 10.dp),
                            modifier = Modifier
                                .weight(1f)
                                .heightIn(min = 48.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Filled.EditCalendar,
                                contentDescription = null,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Slot", maxLines = 1, softWrap = false, overflow = TextOverflow.Ellipsis)
                        }
                        OutlinedButton(
                            onClick = onCancelClick,
                            enabled = !isSubmitting,
                            shape = RoundedCornerShape(12.dp),
                            contentPadding = PaddingValues(horizontal = 8.dp, vertical = 10.dp),
                            modifier = Modifier
                                .weight(1f)
                                .heightIn(min = 48.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Filled.Cancel,
                                contentDescription = null,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Cancel", maxLines = 1, softWrap = false, overflow = TextOverflow.Ellipsis)
                        }
                    }
                }
            }
        }
    }
}
