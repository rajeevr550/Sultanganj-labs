package com.example.ui.screens

import android.Manifest
import android.os.Build
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.Bloodtype
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Key
import androidx.compose.material.icons.filled.PhoneInTalk
import androidx.compose.material.icons.filled.Science
import androidx.compose.material.icons.filled.ShoppingBag
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.PhoneInTalk
import androidx.compose.material.icons.outlined.Science
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.NavigationRailItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.material3.VerticalDivider
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.credentials.CredentialManager
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.data.model.BloodBooking
import com.example.data.model.DiagnosticTest
import com.example.data.model.TestCategory
import com.example.data.model.UiState
import com.example.notifications.BookingNotificationHelper
import com.example.ui.auth.signOutUser
import com.example.ui.theme.clinicalColors
import com.example.ui.viewmodel.SultanganjLabViewModel
import kotlinx.coroutines.launch

enum class AppTab(
    val label: String,
    val selectedIcon: ImageVector,
    val unselectedIcon: ImageVector
) {
    HOME("Home", Icons.Filled.Home, Icons.Outlined.Home),
    TESTS("Sabhi Janch", Icons.Filled.Science, Icons.Outlined.Science),
    BOOKINGS("Bookings", Icons.Filled.CalendarMonth, Icons.Outlined.CalendarMonth),
    CONTACT("Contact", Icons.Filled.PhoneInTalk, Icons.Outlined.PhoneInTalk)
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SultanganjAppShell(
    viewModel: SultanganjLabViewModel,
    userDisplayName: String,
    userPhone: String = "",
    openWebBookingsTrigger: Int = 0
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    val scope = rememberCoroutineScope()
    val credentialManager = remember(context) { CredentialManager.create(context) }

    val isLabAdmin by viewModel.isLabAdminState.collectAsStateWithLifecycle()
    val ownerAppAccess by viewModel.ownerAppAccessState.collectAsStateWithLifecycle()
    val ownerStaffSessions by viewModel.ownerStaffSessionsState.collectAsStateWithLifecycle()
    val catalogState by viewModel.catalogState.collectAsStateWithLifecycle()
    val liveConfig by viewModel.liveConfigState.collectAsStateWithLifecycle()
    val bookingsState by viewModel.bookingsState.collectAsStateWithLifecycle()
    val inquiriesState by viewModel.inquiriesState.collectAsStateWithLifecycle()
    val webBookingsState by viewModel.webBookingsState.collectAsStateWithLifecycle()
    val prescriptionsState by viewModel.prescriptionsState.collectAsStateWithLifecycle()
    val isSubmitting by viewModel.isSubmitting.collectAsStateWithLifecycle()
    val statusMessage by viewModel.statusMessage.collectAsStateWithLifecycle()
    val lastBookedCode by viewModel.lastBookedCode.collectAsStateWithLifecycle()

    val confirmedBookingsCount = (bookingsState as? UiState.Success)
        ?.data
        ?.count { it.status == "CONFIRMED" }
        ?: 0
    val newWebBookingsCount = if (isLabAdmin) {
        ((webBookingsState as? UiState.Success)?.data?.count { it.status == "NEW" } ?: 0) +
            ((prescriptionsState as? UiState.Success)?.data?.count { it.status == "NEW" } ?: 0)
    } else {
        0
    }
    val bookingsBadgeCount = confirmedBookingsCount + newWebBookingsCount

    var selectedTab by remember { mutableStateOf(AppTab.HOME) }
    var showWebOrdersTab by remember { mutableStateOf(isLabAdmin) }
    var inspectedTest by remember { mutableStateOf<DiagnosticTest?>(null) }
    var showBookingSheet by remember { mutableStateOf(false) }
    var bookingToReschedule by remember { mutableStateOf<BloodBooking?>(null) }
    var showSignOutConfirm by remember { mutableStateOf(false) }
    var showAdminCodeDialog by remember { mutableStateOf(false) }

    var notificationsGranted by remember {
        mutableStateOf(BookingNotificationHelper.hasNotificationPermission(context))
    }
    var promptedNotificationsOnce by remember { mutableStateOf(false) }
    val notificationPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { granted ->
        notificationsGranted = granted
    }

    val snackbarHostState = remember { SnackbarHostState() }

    DisposableEffect(lifecycleOwner, context) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) {
                notificationsGranted = BookingNotificationHelper.hasNotificationPermission(context)
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    LaunchedEffect(isLabAdmin) {
        showWebOrdersTab = isLabAdmin
        if (isLabAdmin) {
            BookingNotificationHelper.ensureChannel(context)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
                !notificationsGranted &&
                !promptedNotificationsOnce
            ) {
                promptedNotificationsOnce = true
                notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
            }
        }
    }

    LaunchedEffect(openWebBookingsTrigger, isLabAdmin) {
        if (openWebBookingsTrigger > 0 && isLabAdmin) {
            selectedTab = AppTab.BOOKINGS
            showWebOrdersTab = true
        }
    }

    LaunchedEffect(webBookingsState, isLabAdmin) {
        if (isLabAdmin) {
            val state = webBookingsState
            if (state is UiState.Success) {
                val freshOrders = BookingNotificationHelper.filterAndMarkNewBookings(context, state.data)
                if (freshOrders.isNotEmpty()) {
                    freshOrders.forEach { order ->
                        BookingNotificationHelper.showNewWebBookingNotification(context, order)
                    }
                    val first = freshOrders.first()
                    val summary = if (freshOrders.size == 1) {
                        "New Web Booking: ${first.patientName} (₹${first.totalAmount})"
                    } else {
                        "${freshOrders.size} new website bookings received!"
                    }
                    snackbarHostState.showSnackbar(summary)
                }
            }
        }
    }

    LaunchedEffect(statusMessage) {
        val msg = statusMessage
        if (msg != null) {
            snackbarHostState.showSnackbar(msg)
            viewModel.clearStatusMessage()
        }
    }

    // Back from secondary tabs returns to Home
    BackHandler(enabled = selectedTab != AppTab.HOME && !showBookingSheet && inspectedTest == null && bookingToReschedule == null) {
        selectedTab = AppTab.HOME
    }

    val clinical = MaterialTheme.clinicalColors

    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
        val useRail = maxWidth >= 600.dp

        Scaffold(
            containerColor = MaterialTheme.colorScheme.background,
            contentWindowInsets = WindowInsets.safeDrawing,
            snackbarHost = { SnackbarHost(snackbarHostState) },
            topBar = {
                Column(modifier = Modifier.fillMaxWidth()) {
                    TopAppBar(
                        colors = TopAppBarDefaults.topAppBarColors(
                            containerColor = MaterialTheme.colorScheme.surface
                        ),
                        title = {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                Box(
                                    contentAlignment = Alignment.Center,
                                    modifier = Modifier
                                        .size(38.dp)
                                        .clip(RoundedCornerShape(12.dp))
                                        .background(
                                            Brush.linearGradient(
                                                colors = listOf(
                                                    clinical.brandGradientStart,
                                                    clinical.brandGradientEnd
                                                )
                                            )
                                        )
                                        .border(
                                            width = 1.dp,
                                            color = MaterialTheme.colorScheme.primary.copy(alpha = 0.35f),
                                            shape = RoundedCornerShape(12.dp)
                                        )
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.Bloodtype,
                                        contentDescription = null,
                                        tint = Color.White,
                                        modifier = Modifier.size(21.dp)
                                    )
                                }
                                Column {
                                    Text(
                                        text = liveConfig.brandName,
                                        style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold),
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .size(6.dp)
                                                .clip(CircleShape)
                                                .background(clinical.emeraldAccent)
                                        )
                                        Text(
                                            text = liveConfig.brandSubtitle,
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    }
                                }
                            }
                        },
                        actions = {
                            if (liveConfig.enableBooking && catalogState.selectedTests.isNotEmpty()) {
                                Surface(
                                    shape = RoundedCornerShape(50),
                                    color = MaterialTheme.colorScheme.primaryContainer,
                                    border = BorderStroke(
                                        1.dp,
                                        MaterialTheme.colorScheme.primary.copy(alpha = 0.45f)
                                    ),
                                    modifier = Modifier
                                        .padding(end = 4.dp)
                                        .heightIn(min = 48.dp)
                                        .clip(RoundedCornerShape(50))
                                        .clickable { showBookingSheet = true }
                                        .testTag("topbar_basket_button")
                                ) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)
                                    ) {
                                        Icon(
                                            imageVector = Icons.Filled.ShoppingBag,
                                            contentDescription = "Open booking basket",
                                            tint = MaterialTheme.colorScheme.primary,
                                            modifier = Modifier.size(18.dp)
                                        )
                                        Text(
                                            text = catalogState.selectedTests.size.toString(),
                                            style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold),
                                            color = MaterialTheme.colorScheme.onPrimaryContainer
                                        )
                                    }
                                }
                            }
                            IconButton(
                                onClick = { showAdminCodeDialog = true },
                                modifier = Modifier.testTag("admin_code_action_button")
                            ) {
                                Box(
                                    contentAlignment = Alignment.Center,
                                    modifier = Modifier
                                        .size(36.dp)
                                        .clip(RoundedCornerShape(11.dp))
                                        .background(
                                            if (isLabAdmin) {
                                                MaterialTheme.colorScheme.primaryContainer
                                            } else {
                                                clinical.cardMutedSurface
                                            }
                                        )
                                        .border(
                                            width = 1.dp,
                                            color = if (isLabAdmin) {
                                                MaterialTheme.colorScheme.primary.copy(alpha = 0.55f)
                                            } else {
                                                clinical.cardBorder
                                            },
                                            shape = RoundedCornerShape(11.dp)
                                        )
                                ) {
                                    Icon(
                                        imageVector = if (isLabAdmin) Icons.Filled.AdminPanelSettings else Icons.Filled.Key,
                                        contentDescription = if (isLabAdmin) "Admin access settings" else "Enter admin code",
                                        tint = if (isLabAdmin) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                                        modifier = Modifier.size(18.dp)
                                    )
                                }
                            }
                            IconButton(
                                onClick = { showSignOutConfirm = true },
                                modifier = Modifier.testTag("sign_out_button")
                            ) {
                                Box(
                                    contentAlignment = Alignment.Center,
                                    modifier = Modifier
                                        .size(36.dp)
                                        .clip(RoundedCornerShape(11.dp))
                                        .background(clinical.cardMutedSurface)
                                        .border(
                                            width = 1.dp,
                                            color = clinical.cardBorder,
                                            shape = RoundedCornerShape(11.dp)
                                        )
                                ) {
                                    Icon(
                                        imageVector = Icons.AutoMirrored.Filled.Logout,
                                        contentDescription = "Sign out",
                                        tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                        modifier = Modifier.size(18.dp)
                                    )
                                }
                            }
                            Spacer(modifier = Modifier.width(4.dp))
                        }
                    )
                    HorizontalDivider(
                        thickness = 1.dp,
                        color = clinical.cardBorder.copy(alpha = 0.85f)
                    )
                }
            },
            bottomBar = {
                if (!useRail) {
                    Column(modifier = Modifier.fillMaxWidth()) {
                        HorizontalDivider(
                            thickness = 1.dp,
                            color = clinical.cardBorder.copy(alpha = 0.85f)
                        )
                        NavigationBar(
                            containerColor = MaterialTheme.colorScheme.surface,
                            tonalElevation = 0.dp
                        ) {
                            AppTab.entries.forEach { tab ->
                                val selected = selectedTab == tab
                                NavigationBarItem(
                                    selected = selected,
                                    onClick = { selectedTab = tab },
                                    colors = NavigationBarItemDefaults.colors(
                                        selectedIconColor = MaterialTheme.colorScheme.primary,
                                        selectedTextColor = MaterialTheme.colorScheme.primary,
                                        indicatorColor = MaterialTheme.colorScheme.primaryContainer,
                                        unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                                        unselectedTextColor = MaterialTheme.colorScheme.onSurfaceVariant
                                    ),
                                    icon = {
                                        if (tab == AppTab.BOOKINGS && bookingsBadgeCount > 0) {
                                            BadgedBox(badge = { Badge { Text(bookingsBadgeCount.toString()) } }) {
                                                Icon(
                                                    imageVector = if (selected) tab.selectedIcon else tab.unselectedIcon,
                                                    contentDescription = tab.label
                                                )
                                            }
                                        } else {
                                            Icon(
                                                imageVector = if (selected) tab.selectedIcon else tab.unselectedIcon,
                                                contentDescription = tab.label
                                            )
                                        }
                                    },
                                    label = {
                                        Text(
                                            text = tab.label,
                                            style = MaterialTheme.typography.labelSmall.copy(
                                                fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium
                                            ),
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    },
                                    modifier = Modifier.testTag("nav_${tab.name.lowercase()}")
                                )
                            }
                        }
                    }
                }
            }
        ) { innerPadding ->
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
            ) {
                if (useRail) {
                    NavigationRail(
                        containerColor = MaterialTheme.colorScheme.surface,
                        modifier = Modifier
                            .fillMaxHeight()
                            .navigationBarsPadding()
                    ) {
                        Spacer(modifier = Modifier.height(8.dp))
                        AppTab.entries.forEach { tab ->
                            val selected = selectedTab == tab
                            NavigationRailItem(
                                selected = selected,
                                onClick = { selectedTab = tab },
                                colors = NavigationRailItemDefaults.colors(
                                    selectedIconColor = MaterialTheme.colorScheme.primary,
                                    selectedTextColor = MaterialTheme.colorScheme.primary,
                                    indicatorColor = MaterialTheme.colorScheme.primaryContainer,
                                    unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                                    unselectedTextColor = MaterialTheme.colorScheme.onSurfaceVariant
                                ),
                                icon = {
                                    if (tab == AppTab.BOOKINGS && bookingsBadgeCount > 0) {
                                        BadgedBox(badge = { Badge { Text(bookingsBadgeCount.toString()) } }) {
                                            Icon(
                                                imageVector = if (selected) tab.selectedIcon else tab.unselectedIcon,
                                                contentDescription = tab.label
                                            )
                                        }
                                    } else {
                                        Icon(
                                            imageVector = if (selected) tab.selectedIcon else tab.unselectedIcon,
                                            contentDescription = tab.label
                                        )
                                    }
                                },
                                label = { Text(tab.label) },
                                modifier = Modifier.testTag("rail_${tab.name.lowercase()}")
                            )
                        }
                    }
                    VerticalDivider(
                        thickness = 1.dp,
                        color = clinical.cardBorder.copy(alpha = 0.85f)
                    )
                }

                Box(
                    contentAlignment = Alignment.TopCenter,
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxHeight()
                ) {
                    val contentModifier = Modifier
                        .widthIn(max = 760.dp)
                        .fillMaxSize()

                    when (selectedTab) {
                        AppTab.HOME -> HomeScreen(
                            liveConfig = liveConfig,
                            selectedTestIds = catalogState.selectedTestIds,
                            onToggleTest = { id ->
                                if (liveConfig.enableBooking) {
                                    viewModel.toggleTestSelection(id)
                                }
                            },
                            onQuickBookTest = { testId ->
                                if (liveConfig.enableBooking) {
                                    viewModel.selectOnlyTest(testId)
                                    showBookingSheet = true
                                }
                            },
                            onOpenCategory = { category ->
                                viewModel.selectCategory(category)
                                selectedTab = AppTab.TESTS
                            },
                            onOpenAllTests = {
                                viewModel.selectCategory(TestCategory.ALL)
                                selectedTab = AppTab.TESTS
                            },
                            onOpenContact = {
                                selectedTab = AppTab.CONTACT
                            },
                            modifier = contentModifier
                        )

                        AppTab.TESTS -> TestsCatalogScreen(
                            liveConfig = liveConfig,
                            catalogState = catalogState,
                            onSearchChange = viewModel::updateSearchQuery,
                            onCategorySelect = viewModel::selectCategory,
                            onToggleFasting = viewModel::toggleFastingFilter,
                            onToggleOffers = viewModel::toggleOffersFilter,
                            onToggleTest = { id ->
                                if (liveConfig.enableBooking) {
                                    viewModel.toggleTestSelection(id)
                                }
                            },
                            onInspectTest = { inspectedTest = it },
                            onProceedToBook = {
                                if (liveConfig.enableBooking) {
                                    showBookingSheet = true
                                }
                            },
                            modifier = contentModifier
                        )

                        AppTab.BOOKINGS -> BookingsScreen(
                            liveConfig = liveConfig,
                            bookingsState = bookingsState,
                            isSubmitting = isSubmitting,
                            onReschedule = { bookingToReschedule = it },
                            onCancelBooking = viewModel::cancelBooking,
                            onBrowseTests = { selectedTab = AppTab.TESTS },
                            isLabAdmin = isLabAdmin,
                            isSuperAdmin = viewModel.isSuperAdmin,
                            onOpenAdminCodeDialog = { showAdminCodeDialog = true },
                            webBookingsState = webBookingsState,
                            prescriptionsState = prescriptionsState,
                            showWebOrdersTab = showWebOrdersTab,
                            onSelectWebOrdersTab = { showWebOrdersTab = it },
                            notificationsGranted = notificationsGranted,
                            onRequestNotifications = {
                                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                                    notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                                } else {
                                    notificationsGranted = BookingNotificationHelper.hasNotificationPermission(context)
                                }
                            },
                            onUpdateWebBookingStatus = viewModel::updateWebBookingStatus,
                            onUpdateWebBookingPaymentStatus = viewModel::updateWebBookingPaymentStatus,
                            onUpdatePrescriptionStatus = viewModel::updatePrescriptionStatus,
                            onDeletePrescription = viewModel::deletePrescription,
                            onDeleteWebBooking = viewModel::deleteWebBooking,
                            onUploadReport = { bookingDocId, reportId, bookingCode, patientName, phone, files, testsSummary, notes, onSuccess ->
                                viewModel.uploadLabReportBundle(
                                    bookingDocId = bookingDocId,
                                    reportId = reportId,
                                    bookingCode = bookingCode,
                                    patientName = patientName,
                                    phone = phone,
                                    files = files,
                                    testsSummary = testsSummary,
                                    notes = notes,
                                    onSuccess = onSuccess
                                )
                            },
                            onShowMessage = { msg ->
                                scope.launch { snackbarHostState.showSnackbar(msg) }
                            },
                            modifier = contentModifier
                        )

                        AppTab.CONTACT -> ContactScreen(
                            liveConfig = liveConfig,
                            defaultName = userDisplayName,
                            defaultPhone = userPhone,
                            inquiriesState = inquiriesState,
                            isSubmitting = isSubmitting,
                            onSubmitInquiry = { name, phone, locality, msg, onDone ->
                                viewModel.submitInquiry(name, phone, locality, msg, onDone)
                            },
                            onShowMessage = { msg ->
                                scope.launch { snackbarHostState.showSnackbar(msg) }
                            },
                            modifier = contentModifier
                        )
                    }
                }
            }
        }
    }

    val currentInspected = inspectedTest
    if (currentInspected != null) {
        TestDetailSheet(
            test = currentInspected,
            isSelected = currentInspected.id in catalogState.selectedTestIds,
            enableBooking = liveConfig.enableBooking,
            onToggle = {
                if (liveConfig.enableBooking) {
                    viewModel.toggleTestSelection(currentInspected.id)
                }
            },
            onQuickBook = {
                if (liveConfig.enableBooking) {
                    if (currentInspected.id !in catalogState.selectedTestIds) {
                        viewModel.toggleTestSelection(currentInspected.id)
                    }
                    inspectedTest = null
                    showBookingSheet = true
                }
            },
            onDismiss = { inspectedTest = null }
        )
    }

    if (showBookingSheet && liveConfig.enableBooking) {
        OnlineBookingModalSheet(
            liveConfig = liveConfig,
            defaultName = userDisplayName,
            defaultPhone = userPhone,
            selectedTests = catalogState.selectedTests,
            totalAmount = catalogState.totalAmountInr,
            isSubmitting = isSubmitting,
            onRemoveTest = { id ->
                viewModel.toggleTestSelection(id)
                if (catalogState.selectedTests.size <= 1) {
                    showBookingSheet = false
                }
            },
            onConfirmBooking = { patientName, ageText, gender, phone, locality, address, type, date, slot, notes ->
                viewModel.submitBooking(
                    patientName = patientName,
                    patientAgeText = ageText,
                    patientGender = gender,
                    phone = phone,
                    locality = locality,
                    address = address,
                    collectionType = type,
                    preferredDate = date,
                    timeSlot = slot,
                    notes = notes,
                    onSuccess = {
                        showBookingSheet = false
                    }
                )
            },
            onDismiss = { showBookingSheet = false }
        )
    }

    val rescheduleTarget = bookingToReschedule
    if (rescheduleTarget != null) {
        RescheduleBookingSheet(
            liveConfig = liveConfig,
            booking = rescheduleTarget,
            isSubmitting = isSubmitting,
            onSave = { date, slot, locality, address, type, notes ->
                viewModel.rescheduleBooking(
                    bookingId = rescheduleTarget.id,
                    preferredDate = date,
                    timeSlot = slot,
                    locality = locality,
                    address = address,
                    collectionType = type,
                    notes = notes,
                    onSuccess = { bookingToReschedule = null }
                )
            },
            onDismiss = { bookingToReschedule = null }
        )
    }

    val confirmedCode = lastBookedCode
    if (confirmedCode != null) {
        AlertDialog(
            onDismissRequest = { viewModel.clearLastBookedCode() },
            title = { Text("Booking Confirmed!") },
            text = {
                Text(
                    "Your Sultanganj blood sample collection is confirmed.\n\nReference Code: $confirmedCode\n\nOur Sultanganj phlebotomist will call you before arriving for your slot."
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        viewModel.clearLastBookedCode()
                        selectedTab = AppTab.BOOKINGS
                    },
                    modifier = Modifier.height(48.dp)
                ) {
                    Text("View Booking")
                }
            },
            dismissButton = {
                TextButton(
                    onClick = { viewModel.clearLastBookedCode() },
                    modifier = Modifier.height(48.dp)
                ) {
                    Text("Close")
                }
            }
        )
    }

    if (showAdminCodeDialog) {
        when {
            viewModel.isSuperAdmin -> OwnerAppAdminCodeDialog(
                settings = ownerAppAccess,
                staffSessions = ownerStaffSessions,
                isSubmitting = isSubmitting,
                onSaveCode = viewModel::saveOwnerAppAdminCode,
                onRevokeStaff = viewModel::revokeAppAdminSession,
                onDismiss = { showAdminCodeDialog = false }
            )

            isLabAdmin -> StaffAdminActiveDialog(
                isSubmitting = isSubmitting,
                onOpenWebOrders = {
                    selectedTab = AppTab.BOOKINGS
                    showWebOrdersTab = true
                },
                onExitAdminMode = {
                    viewModel.exitAppAdminMode()
                    showWebOrdersTab = false
                },
                onDismiss = { showAdminCodeDialog = false }
            )

            else -> EnterAppAdminCodeDialog(
                isSubmitting = isSubmitting,
                onUnlock = viewModel::unlockAppAdminWithCode,
                onUnlocked = {
                    showAdminCodeDialog = false
                    selectedTab = AppTab.BOOKINGS
                    showWebOrdersTab = true
                },
                onDismiss = { showAdminCodeDialog = false }
            )
        }
    }

    if (showSignOutConfirm) {
        AlertDialog(
            onDismissRequest = { showSignOutConfirm = false },
            title = { Text("Sign Out?") },
            text = { Text("Sign out of your Google account on Sultanganj Labs?") },
            confirmButton = {
                Button(
                    onClick = {
                        showSignOutConfirm = false
                        signOutUser(credentialManager, scope)
                    },
                    modifier = Modifier.height(48.dp)
                ) {
                    Text("Sign Out")
                }
            },
            dismissButton = {
                TextButton(
                    onClick = { showSignOutConfirm = false },
                    modifier = Modifier.height(48.dp)
                ) {
                    Text("Stay")
                }
            }
        )
    }
}
