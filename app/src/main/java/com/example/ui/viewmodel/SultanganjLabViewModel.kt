package com.example.ui.viewmodel

import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.model.BloodBooking
import com.example.data.model.CallbackInquiry
import com.example.data.model.DiagnosticTest
import com.example.data.model.LiveSiteConfig
import com.example.data.model.Prescription
import com.example.data.model.SultanganjDiagnosticCatalog
import com.example.data.model.TestCategory
import com.example.data.model.UiState
import com.example.data.model.WebBooking
import com.example.data.remote.AppAdminSettingsState
import com.example.data.remote.AppAdminStaffSession
import com.example.data.remote.SultanganjLabRepository
import com.example.ui.screens.PreparedReportFile
import com.google.firebase.firestore.FirebaseFirestoreException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class CatalogUiState(
    val searchQuery: String = "",
    val selectedCategory: TestCategory = TestCategory.ALL,
    val fastingOnly: Boolean = false,
    val offersOnly: Boolean = false,
    val hasAnySpecialOffers: Boolean = false,
    val selectedTestIds: Set<String> = emptySet(),
    val filteredTests: List<DiagnosticTest> = SultanganjDiagnosticCatalog.allTests,
    val selectedTests: List<DiagnosticTest> = emptyList(),
    val totalAmountInr: Int = 0
)

@OptIn(ExperimentalCoroutinesApi::class)
class SultanganjLabViewModel(
    private val repository: SultanganjLabRepository,
    private val currentUserId: String,
    val isSuperAdmin: Boolean = false,
    private val userEmail: String = "",
    private val userDisplayName: String = ""
) : ViewModel() {

    private val hasAppAdminGrant: StateFlow<Boolean> = if (isSuperAdmin) {
        MutableStateFlow(false)
    } else {
        repository.observeHasAppAdminGrant(currentUserId)
            .stateIn(
                scope = viewModelScope,
                started = SharingStarted.Eagerly,
                initialValue = false
            )
    }

    val isLabAdminState: StateFlow<Boolean> = hasAppAdminGrant
        .map { granted -> isSuperAdmin || granted }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.Eagerly,
            initialValue = isSuperAdmin
        )

    val ownerAppAccessState: StateFlow<AppAdminSettingsState> = if (isSuperAdmin) {
        repository.observeOwnerAppAdminSettings()
            .stateIn(
                scope = viewModelScope,
                started = SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS),
                initialValue = AppAdminSettingsState()
            )
    } else {
        MutableStateFlow(AppAdminSettingsState())
    }

    val ownerStaffSessionsState: StateFlow<List<AppAdminStaffSession>> = if (isSuperAdmin) {
        combine(
            repository.observeOwnerAppAdminsList { "" },
            ownerAppAccessState
        ) { sessions, access ->
            sessions.map { s ->
                s.copy(isCurrentCode = access.codeHash.isBlank() || s.codeHash == access.codeHash)
            }
        }.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS),
            initialValue = emptyList()
        )
    } else {
        MutableStateFlow(emptyList())
    }

    val liveConfigState: StateFlow<LiveSiteConfig> = repository.observeLiveSiteConfig()
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.Eagerly,
            initialValue = LiveSiteConfig()
        )

    private val _searchQuery = MutableStateFlow("")
    private val _selectedCategory = MutableStateFlow(TestCategory.ALL)
    private val _fastingOnly = MutableStateFlow(false)
    private val _offersOnly = MutableStateFlow(false)
    private val _selectedTestIds = MutableStateFlow<Set<String>>(emptySet())

    val catalogState: StateFlow<CatalogUiState> = combine(
        combine(_searchQuery, _selectedCategory, _fastingOnly, _offersOnly) { q, cat, fast, offers ->
            FilterParams(q, cat, fast, offers)
        },
        _selectedTestIds,
        liveConfigState
    ) { filters, selectedIds, liveConfig ->
        val sourceTests = liveConfig.tests.ifEmpty { SultanganjDiagnosticCatalog.allTests }
        val hasOffers = sourceTests.any { it.hasValidOffer }
        val effectiveOffersOnly = filters.offersOnly && hasOffers
        val trimmed = filters.query.trim().lowercase()
        val filtered = sourceTests.filter { test ->
            val matchesCategory = filters.category == TestCategory.ALL || test.category == filters.category
            val matchesFasting = !filters.fastingOnly || test.fastingRequired
            val matchesOffers = !effectiveOffersOnly || test.hasValidOffer
            val matchesQuery = trimmed.isEmpty() ||
                test.name.lowercase().contains(trimmed) ||
                test.shortHindiHint.lowercase().contains(trimmed) ||
                test.description.lowercase().contains(trimmed) ||
                (test.hasValidOffer && test.displayOfferLabel.lowercase().contains(trimmed))
            matchesCategory && matchesFasting && matchesOffers && matchesQuery
        }
        val selectedTests = sourceTests.filter { it.id in selectedIds }
        CatalogUiState(
            searchQuery = filters.query,
            selectedCategory = filters.category,
            fastingOnly = filters.fastingOnly,
            offersOnly = effectiveOffersOnly,
            hasAnySpecialOffers = hasOffers,
            selectedTestIds = selectedIds.intersect(sourceTests.map { it.id }.toSet()),
            filteredTests = filtered,
            selectedTests = selectedTests,
            totalAmountInr = selectedTests.sumOf { it.priceInr }
        )
    }.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS),
        initialValue = CatalogUiState()
    )

    private data class FilterParams(
        val query: String,
        val category: TestCategory,
        val fastingOnly: Boolean,
        val offersOnly: Boolean
    )

    val bookingsState: StateFlow<UiState<List<BloodBooking>>> = repository.observeBookings(currentUserId)
        .map<List<BloodBooking>, UiState<List<BloodBooking>>> { UiState.Success(it) }
        .catch { error ->
            val firestoreError = generateSequence(error) { it.cause }
                .filterIsInstance<FirebaseFirestoreException>()
                .firstOrNull()
            if (firestoreError == null && error is CancellationException) throw error
            val rootError = firestoreError ?: error
            Log.w(TAG, "Error observing bookings", rootError)
            emit(UiState.Error(rootError.localizedMessage ?: "Failed to load bookings"))
        }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS),
            initialValue = UiState.Loading
        )

    val inquiriesState: StateFlow<UiState<List<CallbackInquiry>>> = repository.observeInquiries(currentUserId)
        .map<List<CallbackInquiry>, UiState<List<CallbackInquiry>>> { UiState.Success(it) }
        .catch { error ->
            val firestoreError = generateSequence(error) { it.cause }
                .filterIsInstance<FirebaseFirestoreException>()
                .firstOrNull()
            if (firestoreError == null && error is CancellationException) throw error
            val rootError = firestoreError ?: error
            Log.w(TAG, "Error observing inquiries", rootError)
            emit(UiState.Error(rootError.localizedMessage ?: "Failed to load inquiries"))
        }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS),
            initialValue = UiState.Loading
        )

    val webBookingsState: StateFlow<UiState<List<WebBooking>>> = isLabAdminState
        .flatMapLatest { isAdmin ->
            if (!isAdmin) {
                flowOf(UiState.Success(emptyList()))
            } else {
                repository.observeWebBookings(currentUserId)
                    .map<List<WebBooking>, UiState<List<WebBooking>>> { UiState.Success(it) }
                    .catch { error ->
                        val firestoreError = generateSequence(error) { it.cause }
                            .filterIsInstance<FirebaseFirestoreException>()
                            .firstOrNull()
                        if (firestoreError == null && error is CancellationException) throw error
                        val rootError = firestoreError ?: error
                        Log.w(TAG, "Error observing web bookings", rootError)
                        if (!isSuperAdmin && firestoreError?.code == FirebaseFirestoreException.Code.PERMISSION_DENIED) {
                            repository.exitAppAdminMode()
                            _statusMessage.value = "Admin Code expired ya Lab Owner ne band kiya hai. Naya code dalein."
                            emit(UiState.Success(emptyList()))
                        } else {
                            emit(UiState.Error(rootError.localizedMessage ?: "Failed to load web bookings"))
                        }
                    }
            }
        }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.Eagerly,
            initialValue = if (isSuperAdmin) UiState.Loading else UiState.Success(emptyList())
        )

    val prescriptionsState: StateFlow<UiState<List<Prescription>>> = isLabAdminState
        .flatMapLatest { isAdmin ->
            if (!isAdmin) {
                flowOf(UiState.Success(emptyList()))
            } else {
                repository.observePrescriptions(currentUserId)
                    .map<List<Prescription>, UiState<List<Prescription>>> { UiState.Success(it) }
                    .catch { error ->
                        val firestoreError = generateSequence(error) { it.cause }
                            .filterIsInstance<FirebaseFirestoreException>()
                            .firstOrNull()
                        if (firestoreError == null && error is CancellationException) throw error
                        val rootError = firestoreError ?: error
                        Log.w(TAG, "Error observing prescriptions", rootError)
                        if (!isSuperAdmin && firestoreError?.code == FirebaseFirestoreException.Code.PERMISSION_DENIED) {
                            emit(UiState.Success(emptyList()))
                        } else {
                            emit(UiState.Error(rootError.localizedMessage ?: "Failed to load prescriptions"))
                        }
                    }
            }
        }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS),
            initialValue = if (isSuperAdmin) UiState.Loading else UiState.Success(emptyList())
        )

    private val _isSubmitting = MutableStateFlow(false)
    val isSubmitting: StateFlow<Boolean> = _isSubmitting.asStateFlow()

    private val _statusMessage = MutableStateFlow<String?>(null)
    val statusMessage: StateFlow<String?> = _statusMessage.asStateFlow()

    private val _lastBookedCode = MutableStateFlow<String?>(null)
    val lastBookedCode: StateFlow<String?> = _lastBookedCode.asStateFlow()

    fun updateSearchQuery(query: String) {
        _searchQuery.value = query
    }

    fun selectCategory(category: TestCategory) {
        _selectedCategory.value = category
    }

    fun toggleFastingFilter() {
        _fastingOnly.update { !it }
    }

    fun toggleOffersFilter() {
        _offersOnly.update { !it }
    }

    fun toggleTestSelection(testId: String) {
        _selectedTestIds.update { current ->
            if (testId in current) current - testId else current + testId
        }
    }

    fun selectOnlyTest(testId: String) {
        _selectedTestIds.value = setOf(testId)
    }

    fun clearSelectedTests() {
        _selectedTestIds.value = emptySet()
    }

    fun clearStatusMessage() {
        _statusMessage.value = null
    }

    fun clearLastBookedCode() {
        _lastBookedCode.value = null
    }

    fun submitBooking(
        patientName: String,
        patientAgeText: String,
        patientGender: String,
        phone: String,
        locality: String,
        address: String,
        collectionType: String,
        preferredDate: String,
        timeSlot: String,
        notes: String?,
        onSuccess: (String) -> Unit
    ) {
        val selectedTests = catalogState.value.selectedTests
        if (selectedTests.isEmpty()) {
            _statusMessage.value = "Please select at least one blood test or health package."
            return
        }
        val parsedAge = patientAgeText.trim().toIntOrNull()
        if (parsedAge == null || parsedAge !in 0..120) {
            _statusMessage.value = "Enter a valid age between 0 and 120."
            return
        }
        val digitsPhone = phone.filter { it.isDigit() }
        if (digitsPhone.length != 10) {
            _statusMessage.value = "Enter a valid 10-digit mobile number."
            return
        }
        if (patientName.trim().length !in 2..60) {
            _statusMessage.value = "Patient name must be 2 to 60 characters."
            return
        }
        if (address.trim().length !in 3..200) {
            _statusMessage.value = "Enter a Sultanganj address (3 to 200 characters)."
            return
        }

        val config = liveConfigState.value
        if (!config.enableBooking) {
            _statusMessage.value = "Online booking is currently paused by the lab."
            return
        }
        val subtotal = selectedTests.sumOf { it.priceInr }
        val pickupFee = config.computeHomePickupFee(subtotal, collectionType)

        viewModelScope.launch {
            _isSubmitting.value = true
            val result = repository.createBooking(
                patientName = patientName,
                patientAge = parsedAge,
                patientGender = patientGender,
                phone = digitsPhone,
                locality = locality,
                address = address,
                collectionType = collectionType,
                preferredDate = preferredDate,
                timeSlot = timeSlot,
                testIds = selectedTests.map { it.id },
                testNames = selectedTests.map { it.name },
                totalAmount = subtotal + pickupFee,
                notes = notes
            )
            _isSubmitting.value = false
            result.onSuccess { code ->
                _selectedTestIds.value = emptySet()
                _lastBookedCode.value = code
                _statusMessage.value = "Booking confirmed! Reference ID: $code"
                onSuccess(code)
            }.onFailure { err ->
                _statusMessage.value = err.localizedMessage ?: "Could not confirm booking. Please try again."
            }
        }
    }

    fun rescheduleBooking(
        bookingId: String,
        preferredDate: String,
        timeSlot: String,
        locality: String,
        address: String,
        collectionType: String,
        notes: String?,
        onSuccess: () -> Unit
    ) {
        if (address.trim().length < 3) {
            _statusMessage.value = "Enter complete Sultanganj address."
            return
        }
        viewModelScope.launch {
            _isSubmitting.value = true
            val result = repository.rescheduleBooking(
                bookingId = bookingId,
                preferredDate = preferredDate,
                timeSlot = timeSlot,
                locality = locality,
                address = address,
                collectionType = collectionType,
                notes = notes
            )
            _isSubmitting.value = false
            result.onSuccess {
                _statusMessage.value = "Collection slot updated successfully."
                onSuccess()
            }.onFailure { err ->
                _statusMessage.value = err.localizedMessage ?: "Could not update slot."
            }
        }
    }

    fun cancelBooking(bookingId: String) {
        viewModelScope.launch {
            _isSubmitting.value = true
            val result = repository.cancelBooking(bookingId)
            _isSubmitting.value = false
            result.onSuccess {
                _statusMessage.value = "Booking cancelled."
            }.onFailure { err ->
                _statusMessage.value = err.localizedMessage ?: "Could not cancel booking."
            }
        }
    }

    fun submitInquiry(
        name: String,
        phone: String,
        locality: String,
        message: String,
        onSuccess: () -> Unit
    ) {
        val digitsPhone = phone.filter { it.isDigit() }
        if (name.trim().length < 2) {
            _statusMessage.value = "Please enter your name."
            return
        }
        if (digitsPhone.length < 10 || digitsPhone.length > 15) {
            _statusMessage.value = "Please enter a valid 10-digit mobile number."
            return
        }
        if (message.trim().length < 3) {
            _statusMessage.value = "Please write your question or callback note."
            return
        }
        viewModelScope.launch {
            _isSubmitting.value = true
            val result = repository.submitInquiry(name, digitsPhone, locality, message)
            _isSubmitting.value = false
            result.onSuccess {
                _statusMessage.value = "Callback request sent! Sultanganj desk will call you shortly."
                onSuccess()
            }.onFailure { err ->
                _statusMessage.value = err.localizedMessage ?: "Could not send request."
            }
        }
    }

    fun updateWebBookingStatus(bookingId: String, newStatus: String) {
        if (!isLabAdminState.value) return
        viewModelScope.launch {
            _isSubmitting.value = true
            val result = repository.updateWebBookingStatus(bookingId, newStatus)
            _isSubmitting.value = false
            result.onSuccess {
                _statusMessage.value = "Web booking marked as $newStatus."
            }.onFailure { err ->
                _statusMessage.value = err.localizedMessage ?: "Could not update web booking."
            }
        }
    }

    fun updateWebBookingPaymentStatus(bookingId: String, paymentStatus: String) {
        if (!isLabAdminState.value) return
        viewModelScope.launch {
            _isSubmitting.value = true
            val result = repository.updateWebBookingPaymentStatus(bookingId, paymentStatus)
            _isSubmitting.value = false
            result.onSuccess {
                _statusMessage.value = "Payment marked as $paymentStatus."
            }.onFailure { err ->
                _statusMessage.value = err.localizedMessage ?: "Could not update payment status."
            }
        }
    }

    fun updatePrescriptionStatus(rxId: String, newStatus: String) {
        if (!isLabAdminState.value) return
        viewModelScope.launch {
            _isSubmitting.value = true
            val result = repository.updatePrescriptionStatus(rxId, newStatus)
            _isSubmitting.value = false
            result.onSuccess {
                _statusMessage.value = "Prescription marked as $newStatus."
            }.onFailure { err ->
                _statusMessage.value = err.localizedMessage ?: "Could not update prescription."
            }
        }
    }

    fun deletePrescription(rxId: String) {
        if (!isLabAdminState.value) return
        viewModelScope.launch {
            _isSubmitting.value = true
            val result = repository.deletePrescription(rxId)
            _isSubmitting.value = false
            result.onSuccess {
                _statusMessage.value = "Prescription deleted."
            }.onFailure { err ->
                _statusMessage.value = err.localizedMessage ?: "Could not delete prescription."
            }
        }
    }

    fun uploadLabReportBundle(
        bookingDocId: String?,
        reportId: String,
        bookingCode: String,
        patientName: String,
        phone: String,
        files: List<PreparedReportFile>,
        testsSummary: String?,
        notes: String?,
        onSuccess: (String, Int) -> Unit
    ) {
        if (!isLabAdminState.value) return
        viewModelScope.launch {
            _isSubmitting.value = true
            val result = repository.uploadLabReportBundle(
                bookingDocId = bookingDocId,
                reportId = reportId,
                bookingCode = bookingCode,
                patientName = patientName,
                phone = phone,
                files = files,
                testsSummary = testsSummary,
                notes = notes
            )
            _isSubmitting.value = false
            result.onSuccess { (uploadedId, totalCount) ->
                _statusMessage.value = "$totalCount report file(s) live for customer booking!"
                onSuccess(uploadedId, totalCount)
            }.onFailure { err ->
                _statusMessage.value = err.localizedMessage ?: "Could not upload report(s)."
            }
        }
    }

    fun deleteWebBooking(bookingId: String) {
        if (!isLabAdminState.value) return
        viewModelScope.launch {
            _isSubmitting.value = true
            val result = repository.deleteWebBooking(bookingId)
            _isSubmitting.value = false
            result.onSuccess {
                _statusMessage.value = "Web booking removed."
            }.onFailure { err ->
                _statusMessage.value = err.localizedMessage ?: "Could not delete web booking."
            }
        }
    }

    fun unlockAppAdminWithCode(
        code: String,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            _isSubmitting.value = true
            val result = repository.unlockAppAdminWithCode(
                code = code,
                email = userEmail,
                displayName = userDisplayName
            )
            _isSubmitting.value = false
            result.onSuccess {
                _statusMessage.value = "App Admin Access unlocked! Web Orders aur Reports manage kar sakte hain."
                onSuccess()
            }.onFailure { err ->
                onError(err.localizedMessage ?: "Galat Admin Code.")
            }
        }
    }

    fun exitAppAdminMode() {
        if (isSuperAdmin) return
        viewModelScope.launch {
            _isSubmitting.value = true
            val result = repository.exitAppAdminMode()
            _isSubmitting.value = false
            result.onSuccess {
                _statusMessage.value = "App Admin Mode band kar diya gaya."
            }.onFailure { err ->
                _statusMessage.value = err.localizedMessage ?: "Could not exit Admin Mode."
            }
        }
    }

    fun saveOwnerAppAdminCode(
        newCode: String?,
        enabled: Boolean,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        if (!isSuperAdmin) return
        viewModelScope.launch {
            _isSubmitting.value = true
            val result = repository.saveOwnerAppAdminCode(
                newCode = newCode,
                enabled = enabled,
                existingCodeHash = ownerAppAccessState.value.codeHash
            )
            _isSubmitting.value = false
            result.onSuccess {
                _statusMessage.value = if (!newCode.isNullOrBlank()) {
                    "App Staff Admin Code saved (${if (enabled) "Enabled" else "Disabled"})."
                } else {
                    "App Staff Admin Code ${if (enabled) "Enabled" else "Disabled"}."
                }
                onSuccess()
            }.onFailure { err ->
                onError(err.localizedMessage ?: "Could not save App Admin Code.")
            }
        }
    }

    fun revokeAppAdminSession(targetUid: String) {
        if (!isSuperAdmin) return
        viewModelScope.launch {
            _isSubmitting.value = true
            val result = repository.revokeAppAdminSession(targetUid)
            _isSubmitting.value = false
            result.onSuccess {
                _statusMessage.value = "Staff app admin access revoked."
            }.onFailure { err ->
                _statusMessage.value = err.localizedMessage ?: "Could not revoke staff access."
            }
        }
    }

    private companion object {
        const val TAG = "SultanganjLabVM"
        const val STOP_TIMEOUT_MILLIS = 5000L
    }
}
