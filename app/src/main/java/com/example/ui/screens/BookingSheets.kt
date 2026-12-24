package com.example.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.HomeWork
import androidx.compose.material.icons.filled.LocalHospital
import androidx.compose.material.icons.filled.LocalOffer
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.MenuAnchorType
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import com.example.data.model.BloodBooking
import com.example.data.model.DiagnosticTest
import com.example.data.model.SultanganjAreas
import com.example.ui.theme.clinicalColors

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TestDetailSheet(
    test: DiagnosticTest,
    isSelected: Boolean,
    onToggle: () -> Unit,
    onQuickBook: () -> Unit,
    onDismiss: () -> Unit,
    enableBooking: Boolean = true
) {
    BackHandler(onBack = onDismiss)
    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    ) {
        Column(
            verticalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier
                .fillMaxWidth()
                .navigationBarsPadding()
                .padding(horizontal = 20.dp, vertical = 8.dp)
        ) {
            Row(
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Top,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = test.name,
                        style = MaterialTheme.typography.headlineSmall
                    )
                    Text(
                        text = test.shortHindiHint,
                        style = MaterialTheme.typography.titleSmall,
                        color = MaterialTheme.colorScheme.primary
                    )
                }
                Column(horizontalAlignment = Alignment.End) {
                    Text(
                        text = "₹${test.priceInr}",
                        style = MaterialTheme.typography.headlineMedium,
                        color = MaterialTheme.colorScheme.primary
                    )
                    test.originalPriceInr?.takeIf { it > test.priceInr }?.let { mrp ->
                        Text(
                            text = "₹$mrp",
                            style = MaterialTheme.typography.labelLarge.copy(
                                textDecoration = TextDecoration.LineThrough
                            ),
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }

            if (test.hasValidOffer) {
                val clinical = MaterialTheme.clinicalColors
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = clinical.goldContainer,
                    border = BorderStroke(1.dp, clinical.goldAccent.copy(alpha = 0.45f)),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.LocalOffer,
                            contentDescription = null,
                            tint = clinical.onGoldContainer,
                            modifier = Modifier.size(20.dp)
                        )
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = buildString {
                                    append(test.displayOfferLabel)
                                    val savings = test.savingsInr
                                    val pct = test.discountPercent
                                    if (savings != null && pct != null) {
                                        append(" • Save ₹$savings ($pct% OFF)")
                                    }
                                },
                                style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold),
                                color = clinical.onGoldContainer
                            )
                            if (test.offerNote.isNotBlank()) {
                                Text(
                                    text = test.offerNote,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = clinical.onGoldContainer.copy(alpha = 0.88f)
                                )
                            }
                        }
                    }
                }
            }

            Surface(
                shape = RoundedCornerShape(14.dp),
                color = MaterialTheme.colorScheme.surfaceVariant,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                    modifier = Modifier.padding(14.dp)
                ) {
                    DetailRow("Sample Type", test.sampleType)
                    DetailRow("Parameters Covered", "${test.parametersCount} Parameters")
                    DetailRow("Report Delivery", test.reportTime)
                    DetailRow(
                        "Fasting Preparation",
                        if (test.fastingRequired) "8–12 hours fasting required (Water allowed)" else "No fasting required"
                    )
                }
            }

            Text(
                text = test.description,
                style = MaterialTheme.typography.bodyLarge,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )

            if (enableBooking) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 4.dp, bottom = 12.dp)
                ) {
                    OutlinedButton(
                        onClick = onToggle,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(50.dp)
                    ) {
                        Icon(
                            imageVector = if (isSelected) Icons.Filled.Check else Icons.Filled.Add,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(if (isSelected) "Added" else "Add to List")
                    }
                    Button(
                        onClick = onQuickBook,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(50.dp)
                    ) {
                        Text("Book Now")
                    }
                }
            } else {
                Spacer(modifier = Modifier.height(12.dp))
            }
        }
    }
}

@Composable
private fun DetailRow(label: String, value: String) {
    Row(
        horizontalArrangement = Arrangement.SpaceBetween,
        modifier = Modifier.fillMaxWidth()
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Text(
            text = value,
            style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.SemiBold),
            color = MaterialTheme.colorScheme.onSurface
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun OnlineBookingModalSheet(
    defaultName: String,
    defaultPhone: String = "",
    selectedTests: List<DiagnosticTest>,
    totalAmount: Int,
    isSubmitting: Boolean,
    onRemoveTest: (String) -> Unit,
    onConfirmBooking: (
        patientName: String,
        patientAgeText: String,
        patientGender: String,
        phone: String,
        locality: String,
        address: String,
        collectionType: String,
        preferredDate: String,
        timeSlot: String,
        notes: String?
    ) -> Unit,
    onDismiss: () -> Unit,
    liveConfig: com.example.data.model.LiveSiteConfig = com.example.data.model.LiveSiteConfig()
) {
    BackHandler(onBack = onDismiss)
    var patientName by remember(defaultName) { mutableStateOf(defaultName) }
    var patientAge by remember { mutableStateOf("") }
    var patientGender by remember { mutableStateOf("Male") }
    var phone by remember(defaultPhone) { mutableStateOf(defaultPhone) }
    val initialMode = if (!liveConfig.enableHomeCollection && liveConfig.enableCentreVisit) "CENTRE" else "HOME"
    var collectionType by remember(liveConfig.enableHomeCollection, liveConfig.enableCentreVisit) {
        mutableStateOf(initialMode)
    }
    var selectedLocality by remember(liveConfig.localities) {
        mutableStateOf(liveConfig.localities.firstOrNull() ?: SultanganjAreas.localities.first())
    }
    var localityExpanded by remember { mutableStateOf(false) }
    var address by remember { mutableStateOf("") }
    var preferredDate by remember(liveConfig.dateOptions) {
        mutableStateOf(liveConfig.dateOptions.firstOrNull() ?: SultanganjAreas.dateOptions.first())
    }
    var timeSlot by remember(liveConfig.timeSlots) {
        mutableStateOf(liveConfig.timeSlots.firstOrNull() ?: SultanganjAreas.timeSlots.first())
    }
    var notes by remember { mutableStateOf("") }
    val pickupFee = liveConfig.computeHomePickupFee(totalAmount, collectionType)
    val finalTotal = totalAmount + pickupFee

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    ) {
        Column(
            verticalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier
                .fillMaxWidth()
                .navigationBarsPadding()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 8.dp)
        ) {
            Row(
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column {
                    Text(
                        text = "Online Blood Collection Booking",
                        style = MaterialTheme.typography.titleLarge
                    )
                    Text(
                        text = if (pickupFee > 0) {
                            "Sultanganj (813213) • Tests ₹$totalAmount + Pickup ₹$pickupFee = ₹$finalTotal"
                        } else {
                            "Sultanganj (Pin 813213) • Total ₹$finalTotal"
                        },
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.primary
                    )
                }
                IconButton(onClick = onDismiss) {
                    Icon(Icons.Filled.Close, contentDescription = "Close booking form")
                }
            }

            // Selected tests summary
            Surface(
                shape = RoundedCornerShape(14.dp),
                color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.4f),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                    modifier = Modifier.padding(12.dp)
                ) {
                    Text(
                        text = "Selected Tests (${selectedTests.size})",
                        style = MaterialTheme.typography.labelLarge,
                        color = MaterialTheme.colorScheme.primary
                    )
                    selectedTests.forEach { test ->
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(
                                text = "${test.name} (₹${test.priceInr})",
                                style = MaterialTheme.typography.bodyMedium,
                                modifier = Modifier.weight(1f)
                            )
                            IconButton(
                                onClick = { onRemoveTest(test.id) }
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.Close,
                                    contentDescription = "Remove ${test.name}",
                                    modifier = Modifier.size(18.dp)
                                )
                            }
                        }
                    }
                    if (selectedTests.any { it.fastingRequired }) {
                        Text(
                            text = "Note: One or more selected tests require 8–12 hrs fasting.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.tertiary
                        )
                    }
                }
            }

            // Collection Mode
            Text(
                text = "Collection Mode",
                style = MaterialTheme.typography.titleSmall
            )
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                if (liveConfig.enableHomeCollection) {
                    val homeLabel = if (liveConfig.homeCollectionFee > 0 && !(liveConfig.freePickupMinAmount > 0 && totalAmount >= liveConfig.freePickupMinAmount)) {
                        "Home (+₹${liveConfig.homeCollectionFee})"
                    } else {
                        "Home Collection"
                    }
                    FilterChip(
                        selected = collectionType == "HOME",
                        onClick = { collectionType = "HOME" },
                        leadingIcon = { Icon(Icons.Filled.HomeWork, contentDescription = null, modifier = Modifier.size(18.dp)) },
                        label = { Text(homeLabel) },
                        modifier = Modifier.weight(1f)
                    )
                }
                if (liveConfig.enableCentreVisit) {
                    FilterChip(
                        selected = collectionType == "CENTRE",
                        onClick = { collectionType = "CENTRE" },
                        leadingIcon = { Icon(Icons.Filled.LocalHospital, contentDescription = null, modifier = Modifier.size(18.dp)) },
                        label = { Text("Lab Centre") },
                        modifier = Modifier.weight(1f)
                    )
                }
            }

            OutlinedTextField(
                value = patientName,
                onValueChange = { patientName = it.take(60) },
                label = { Text("Patient Full Name") },
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("booking_patient_name_input")
            )

            Row(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                OutlinedTextField(
                    value = patientAge,
                    onValueChange = { input -> patientAge = input.filter { it.isDigit() }.take(3) },
                    label = { Text("Age") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .weight(0.35f)
                        .testTag("booking_age_input")
                )
                OutlinedTextField(
                    value = phone,
                    onValueChange = { input -> phone = input.filter { it.isDigit() }.take(10) },
                    label = { Text("10-Digit Mobile") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .weight(0.65f)
                        .testTag("booking_phone_input")
                )
            }

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("Male", "Female", "Other").forEach { gender ->
                    FilterChip(
                        selected = patientGender == gender,
                        onClick = { patientGender = gender },
                        label = { Text(gender) }
                    )
                }
            }

            ExposedDropdownMenuBox(
                expanded = localityExpanded,
                onExpandedChange = { localityExpanded = !localityExpanded }
            ) {
                OutlinedTextField(
                    value = selectedLocality,
                    onValueChange = {},
                    readOnly = true,
                    label = { Text("Sultanganj Locality / Ward") },
                    trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = localityExpanded) },
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .menuAnchor(MenuAnchorType.PrimaryNotEditable)
                        .fillMaxWidth()
                )
                ExposedDropdownMenu(
                    expanded = localityExpanded,
                    onDismissRequest = { localityExpanded = false }
                ) {
                    liveConfig.localities.forEach { area ->
                        DropdownMenuItem(
                            text = { Text(area) },
                            onClick = {
                                selectedLocality = area
                                localityExpanded = false
                            }
                        )
                    }
                }
            }

            OutlinedTextField(
                value = address,
                onValueChange = { address = it.take(200) },
                label = {
                    Text(
                        if (collectionType == "HOME") "House No. / Mohalla / Landmark in Sultanganj"
                        else "Landmark / Note for Station Road Centre Visit"
                    )
                },
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("booking_address_input")
            )

            HorizontalDivider()

            Text("Preferred Date", style = MaterialTheme.typography.titleSmall)
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.horizontalScroll(rememberScrollState())
            ) {
                liveConfig.dateOptions.forEach { dateOpt ->
                    FilterChip(
                        selected = preferredDate == dateOpt,
                        onClick = { preferredDate = dateOpt },
                        label = { Text(dateOpt) }
                    )
                }
            }

            Text("Sample Collection Time Slot", style = MaterialTheme.typography.titleSmall)
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.horizontalScroll(rememberScrollState())
            ) {
                liveConfig.timeSlots.forEach { slot ->
                    FilterChip(
                        selected = timeSlot == slot,
                        onClick = { timeSlot = slot },
                        label = { Text(slot) }
                    )
                }
            }

            OutlinedTextField(
                value = notes,
                onValueChange = { notes = it.take(300) },
                label = { Text(liveConfig.notesPlaceholder) },
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth()
            )

            Button(
                onClick = {
                    onConfirmBooking(
                        patientName,
                        patientAge,
                        patientGender,
                        phone,
                        selectedLocality,
                        address,
                        collectionType,
                        preferredDate,
                        timeSlot,
                        notes
                    )
                },
                enabled = !isSubmitting && selectedTests.isNotEmpty() && (liveConfig.enableHomeCollection || liveConfig.enableCentreVisit),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(54.dp)
                    .padding(bottom = 4.dp)
                    .testTag("confirm_booking_button")
            ) {
                if (isSubmitting) {
                    CircularProgressIndicator(
                        color = MaterialTheme.colorScheme.onPrimary,
                        strokeWidth = 2.dp,
                        modifier = Modifier.size(20.dp)
                    )
                } else {
                    Text(
                        text = "Confirm Online Booking • ₹$finalTotal",
                        style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold)
                    )
                }
            }
            Spacer(modifier = Modifier.height(10.dp))
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RescheduleBookingSheet(
    booking: BloodBooking,
    isSubmitting: Boolean,
    onSave: (
        preferredDate: String,
        timeSlot: String,
        locality: String,
        address: String,
        collectionType: String,
        notes: String?
    ) -> Unit,
    onDismiss: () -> Unit,
    liveConfig: com.example.data.model.LiveSiteConfig = com.example.data.model.LiveSiteConfig()
) {
    BackHandler(onBack = onDismiss)
    var preferredDate by remember(booking.id) { mutableStateOf(booking.preferredDate) }
    var timeSlot by remember(booking.id) { mutableStateOf(booking.timeSlot) }
    var locality by remember(booking.id) { mutableStateOf(booking.locality) }
    var localityExpanded by remember { mutableStateOf(false) }
    var address by remember(booking.id) { mutableStateOf(booking.address) }
    var collectionType by remember(booking.id) { mutableStateOf(booking.collectionType) }
    var notes by remember(booking.id) { mutableStateOf(booking.notes ?: "") }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    ) {
        Column(
            verticalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier
                .fillMaxWidth()
                .navigationBarsPadding()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 8.dp)
        ) {
            Text(
                text = "Update Slot (${booking.bookingCode})",
                style = MaterialTheme.typography.titleLarge
            )

            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                if (liveConfig.enableHomeCollection) {
                    FilterChip(
                        selected = collectionType == "HOME",
                        onClick = { collectionType = "HOME" },
                        label = { Text("Home Collection") },
                        modifier = Modifier.weight(1f)
                    )
                }
                if (liveConfig.enableCentreVisit) {
                    FilterChip(
                        selected = collectionType == "CENTRE",
                        onClick = { collectionType = "CENTRE" },
                        label = { Text("Lab Centre") },
                        modifier = Modifier.weight(1f)
                    )
                }
            }

            ExposedDropdownMenuBox(
                expanded = localityExpanded,
                onExpandedChange = { localityExpanded = !localityExpanded }
            ) {
                OutlinedTextField(
                    value = locality,
                    onValueChange = {},
                    readOnly = true,
                    label = { Text("Sultanganj Locality") },
                    trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = localityExpanded) },
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .menuAnchor(MenuAnchorType.PrimaryNotEditable)
                        .fillMaxWidth()
                )
                ExposedDropdownMenu(
                    expanded = localityExpanded,
                    onDismissRequest = { localityExpanded = false }
                ) {
                    liveConfig.localities.forEach { area ->
                        DropdownMenuItem(
                            text = { Text(area) },
                            onClick = {
                                locality = area
                                localityExpanded = false
                            }
                        )
                    }
                }
            }

            OutlinedTextField(
                value = address,
                onValueChange = { address = it.take(200) },
                label = { Text("Sultanganj Address / Landmark") },
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth()
            )

            Text("Preferred Date", style = MaterialTheme.typography.titleSmall)
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.horizontalScroll(rememberScrollState())
            ) {
                liveConfig.dateOptions.forEach { dateOpt ->
                    FilterChip(
                        selected = preferredDate == dateOpt,
                        onClick = { preferredDate = dateOpt },
                        label = { Text(dateOpt) }
                    )
                }
            }

            Text("Time Slot", style = MaterialTheme.typography.titleSmall)
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.horizontalScroll(rememberScrollState())
            ) {
                liveConfig.timeSlots.forEach { slot ->
                    FilterChip(
                        selected = timeSlot == slot,
                        onClick = { timeSlot = slot },
                        label = { Text(slot) }
                    )
                }
            }

            OutlinedTextField(
                value = notes,
                onValueChange = { notes = it.take(300) },
                label = { Text("Notes (Optional)") },
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth()
            )

            Button(
                onClick = {
                    onSave(preferredDate, timeSlot, locality, address, collectionType, notes)
                },
                enabled = !isSubmitting,
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp)
            ) {
                Text(if (isSubmitting) "Updating..." else "Save Updated Slot")
            }
            Spacer(modifier = Modifier.height(10.dp))
        }
    }
}
