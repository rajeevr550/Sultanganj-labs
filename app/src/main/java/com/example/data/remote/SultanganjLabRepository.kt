package com.example.data.remote

import android.content.Context
import com.example.R
import com.example.data.model.BloodBooking
import com.example.data.model.CallbackInquiry
import com.example.data.model.LiveSiteConfig
import com.example.data.model.Prescription
import com.example.data.model.WebBooking
import com.example.ui.screens.PreparedReportFile
import com.example.ui.screens.ReportFileHelper
import com.google.firebase.Firebase
import com.google.firebase.Timestamp
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.auth
import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.FirebaseFirestoreException
import com.google.firebase.firestore.snapshots
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.emitAll
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.tasks.await
import java.security.MessageDigest
import kotlin.random.Random

data class AppAdminSettingsState(
    val isConfigured: Boolean = false,
    val enabled: Boolean = false,
    val codeHash: String = ""
)

data class AppAdminStaffSession(
    val uid: String = "",
    val email: String = "",
    val displayName: String = "",
    val codeHash: String = "",
    val isCurrentCode: Boolean = true
)

class SultanganjLabRepository(
    private val db: FirebaseFirestore,
    private val auth: FirebaseAuth = Firebase.auth
) {
    constructor(context: Context) : this(
        FirebaseFirestore.getInstance(
            context.applicationContext.getString(R.string.firestore_database_id)
        )
    )

    private fun requireUserId(): String {
        return auth.currentUser?.uid
            ?: throw IllegalStateException("Please sign in with Google before accessing bookings.")
    }

    fun observeBookings(userId: String): Flow<List<BloodBooking>> = flow {
        val path = "users/$userId/bookings"
        emitAll(
            db.collection("users").document(userId).collection("bookings")
                .snapshots()
                .map { snapshot ->
                    snapshot.toObjects(
                        BloodBooking::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    ).sortedByDescending { it.createdAt ?: Timestamp(0, 0) }
                }
                .catch { error ->
                    val firestoreError = generateSequence(error) { it.cause }
                        .filterIsInstance<FirebaseFirestoreException>()
                        .firstOrNull()
                    if (firestoreError == null && error is CancellationException) throw error
                    val exceptionToLog = firestoreError ?: (error as? Exception)
                    if (exceptionToLog != null && auth.currentUser?.uid == userId) {
                        handleFirestoreError(exceptionToLog, OperationType.LIST, path)
                    }
                    throw error
                }
        )
    }

    fun observeInquiries(userId: String): Flow<List<CallbackInquiry>> = flow {
        val path = "users/$userId/inquiries"
        emitAll(
            db.collection("users").document(userId).collection("inquiries")
                .snapshots()
                .map { snapshot ->
                    snapshot.toObjects(
                        CallbackInquiry::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    ).sortedByDescending { it.createdAt ?: Timestamp(0, 0) }
                }
                .catch { error ->
                    val firestoreError = generateSequence(error) { it.cause }
                        .filterIsInstance<FirebaseFirestoreException>()
                        .firstOrNull()
                    if (firestoreError == null && error is CancellationException) throw error
                    val exceptionToLog = firestoreError ?: (error as? Exception)
                    if (exceptionToLog != null && auth.currentUser?.uid == userId) {
                        handleFirestoreError(exceptionToLog, OperationType.LIST, path)
                    }
                    throw error
                }
        )
    }

    suspend fun createBooking(
        patientName: String,
        patientAge: Int,
        patientGender: String,
        phone: String,
        locality: String,
        address: String,
        collectionType: String,
        preferredDate: String,
        timeSlot: String,
        testIds: List<String>,
        testNames: List<String>,
        totalAmount: Int,
        notes: String?
    ): Result<String> {
        var docPath = "users/${auth.currentUser?.uid ?: "unauthenticated"}/bookings"
        return try {
            val uid = requireUserId()
            val trimmedName = patientName.trim()
            val trimmedPhone = phone.filter { it.isDigit() }
            val trimmedLocality = locality.trim()
            val trimmedAddress = address.trim()
            val cleanNotes = notes?.trim()?.takeIf { it.isNotEmpty() }?.take(300)

            require(trimmedName.length in 2..60) { "Patient name must be 2 to 60 characters." }
            require(patientAge in 0..120) { "Patient age must be between 0 and 120." }
            require(patientGender in listOf("Male", "Female", "Other")) { "Invalid gender selection." }
            require(trimmedPhone.length in 10..15) { "Enter a valid 10-digit mobile number." }
            require(trimmedLocality.length in 2..80) { "Select a Sultanganj locality." }
            require(trimmedAddress.length in 3..200) { "Enter a complete Sultanganj address or landmark." }
            require(collectionType in listOf("HOME", "CENTRE")) { "Invalid collection mode." }
            require(preferredDate.length in 4..30) { "Select a valid date." }
            require(timeSlot.length in 4..50) { "Select a valid time slot." }
            require(testIds.isNotEmpty() && testIds.size <= 40) { "Select between 1 and 40 tests." }
            require(testNames.size == testIds.size) { "Test list mismatch." }
            require(totalAmount in 0..200000) { "Invalid total amount." }

            val bookingCode = "SGT-${Random.nextInt(1000, 9999)}"
            val docRef = db.collection("users").document(uid).collection("bookings").document()
            docPath = docRef.path

            val rawPayload: Map<String, Any?> = mapOf(
                "userId" to uid,
                "bookingCode" to bookingCode,
                "patientName" to trimmedName,
                "patientAge" to patientAge,
                "patientGender" to patientGender,
                "phone" to trimmedPhone,
                "locality" to trimmedLocality,
                "address" to trimmedAddress,
                "collectionType" to collectionType,
                "preferredDate" to preferredDate.trim(),
                "timeSlot" to timeSlot.trim(),
                "testIds" to testIds,
                "testNames" to testNames,
                "totalAmount" to totalAmount,
                "status" to "CONFIRMED",
                "notes" to cleanNotes,
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
            @Suppress("UNCHECKED_CAST")
            val payload = rawPayload.filterValues { it != null } as Map<String, Any>

            docRef.set(payload).await()
            Result.success(bookingCode)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun rescheduleBooking(
        bookingId: String,
        preferredDate: String,
        timeSlot: String,
        locality: String,
        address: String,
        collectionType: String,
        notes: String?
    ): Result<Unit> {
        var docPath = "users/${auth.currentUser?.uid ?: "unauthenticated"}/bookings/$bookingId"
        return try {
            val uid = requireUserId()
            require(bookingId.isNotBlank()) { "Booking ID is missing." }
            val trimmedLocality = locality.trim()
            val trimmedAddress = address.trim()
            require(preferredDate.length in 4..30) { "Select a valid date." }
            require(timeSlot.length in 4..50) { "Select a valid time slot." }
            require(trimmedLocality.length in 2..80) { "Select a Sultanganj locality." }
            require(trimmedAddress.length in 3..200) { "Address must be 3 to 200 characters." }
            require(collectionType in listOf("HOME", "CENTRE")) { "Invalid collection mode." }

            val docRef = db.collection("users").document(uid).collection("bookings").document(bookingId)
            docPath = docRef.path
            val cleanNotes = notes?.trim()?.take(300)
            val updates = buildMap<String, Any> {
                put("preferredDate", preferredDate.trim())
                put("timeSlot", timeSlot.trim())
                put("locality", trimmedLocality)
                put("address", trimmedAddress)
                put("collectionType", collectionType)
                if (cleanNotes.isNullOrEmpty()) {
                    put("notes", FieldValue.delete())
                } else {
                    put("notes", cleanNotes)
                }
                put("updatedAt", FieldValue.serverTimestamp())
            }
            docRef.update(updates).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun cancelBooking(bookingId: String): Result<Unit> {
        var docPath = "users/${auth.currentUser?.uid ?: "unauthenticated"}/bookings/$bookingId"
        return try {
            val uid = requireUserId()
            require(bookingId.isNotBlank()) { "Booking ID is missing." }
            val docRef = db.collection("users").document(uid).collection("bookings").document(bookingId)
            docPath = docRef.path
            docRef.update(
                mapOf(
                    "status" to "CANCELLED",
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun submitInquiry(
        name: String,
        phone: String,
        locality: String,
        message: String
    ): Result<Unit> {
        var docPath = "users/${auth.currentUser?.uid ?: "unauthenticated"}/inquiries"
        return try {
            val uid = requireUserId()
            val trimmedName = name.trim()
            val trimmedPhone = phone.filter { it.isDigit() }
            val trimmedLocality = locality.trim()
            val trimmedMessage = message.trim()

            require(trimmedName.length in 2..60) { "Name must be 2 to 60 characters." }
            require(trimmedPhone.length in 10..15) { "Enter a valid 10-digit mobile number." }
            require(trimmedLocality.length in 2..80) { "Select a Sultanganj locality." }
            require(trimmedMessage.length in 3..400) { "Message must be 3 to 400 characters." }

            val docRef = db.collection("users").document(uid).collection("inquiries").document()
            docPath = docRef.path
            val payload = mapOf(
                "userId" to uid,
                "name" to trimmedName,
                "phone" to trimmedPhone,
                "locality" to trimmedLocality,
                "message" to trimmedMessage,
                "status" to "SUBMITTED",
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
            docRef.set(payload).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, docPath)
            Result.failure(e)
        }
    }

    fun observeWebBookings(userId: String): Flow<List<WebBooking>> = flow {
        val path = "web_bookings"
        emitAll(
            db.collection("web_bookings")
                .snapshots()
                .map { snapshot ->
                    snapshot.toObjects(
                        WebBooking::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    ).sortedByDescending { it.createdAt ?: Timestamp(0, 0) }
                }
                .catch { error ->
                    val firestoreError = generateSequence(error) { it.cause }
                        .filterIsInstance<FirebaseFirestoreException>()
                        .firstOrNull()
                    if (firestoreError == null && error is CancellationException) throw error
                    val exceptionToLog = firestoreError ?: (error as? Exception)
                    if (exceptionToLog != null && auth.currentUser?.uid == userId) {
                        handleFirestoreError(exceptionToLog, OperationType.LIST, path)
                    }
                    throw error
                }
        )
    }

    suspend fun updateWebBookingStatus(bookingId: String, newStatus: String): Result<Unit> {
        val docPath = "web_bookings/$bookingId"
        return try {
            requireUserId()
            require(bookingId.isNotBlank()) { "Web booking ID is missing." }
            require(newStatus in listOf("NEW", "CONFIRMED", "COLLECTED", "REPORT_READY", "CANCELLED")) {
                "Invalid web booking status."
            }
            db.collection("web_bookings").document(bookingId)
                .update(
                    mapOf(
                        "status" to newStatus,
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun updateWebBookingPaymentStatus(bookingId: String, paymentStatus: String): Result<Unit> {
        val docPath = "web_bookings/$bookingId"
        return try {
            requireUserId()
            require(bookingId.isNotBlank()) { "Web booking ID is missing." }
            require(paymentStatus in listOf("PENDING", "CASH", "UPI")) {
                "Invalid payment status."
            }
            db.collection("web_bookings").document(bookingId)
                .update(
                    mapOf(
                        "paymentStatus" to paymentStatus,
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }

    fun observePrescriptions(userId: String): Flow<List<Prescription>> = flow {
        val path = "prescriptions"
        emitAll(
            db.collection("prescriptions")
                .snapshots()
                .map { snapshot ->
                    snapshot.toObjects(
                        Prescription::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    ).sortedByDescending { it.createdAt ?: Timestamp(0, 0) }
                }
                .catch { error ->
                    val firestoreError = generateSequence(error) { it.cause }
                        .filterIsInstance<FirebaseFirestoreException>()
                        .firstOrNull()
                    if (firestoreError == null && error is CancellationException) throw error
                    val exceptionToLog = firestoreError ?: (error as? Exception)
                    if (exceptionToLog != null && auth.currentUser?.uid == userId) {
                        handleFirestoreError(exceptionToLog, OperationType.LIST, path)
                    }
                    throw error
                }
        )
    }

    suspend fun updatePrescriptionStatus(rxId: String, newStatus: String): Result<Unit> {
        val docPath = "prescriptions/$rxId"
        return try {
            requireUserId()
            require(rxId.isNotBlank()) { "Prescription ID is missing." }
            require(newStatus in listOf("NEW", "CONTACTED", "BOOKED")) { "Invalid prescription status." }
            db.collection("prescriptions").document(rxId)
                .update(
                    mapOf(
                        "status" to newStatus,
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun deletePrescription(rxId: String): Result<Unit> {
        val docPath = "prescriptions/$rxId"
        return try {
            requireUserId()
            require(rxId.isNotBlank()) { "Prescription ID is missing." }
            db.collection("prescriptions").document(rxId).delete().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.DELETE, docPath)
            Result.failure(e)
        }
    }

    suspend fun uploadLabReportBundle(
        bookingDocId: String?,
        reportId: String,
        bookingCode: String,
        patientName: String,
        phone: String,
        files: List<PreparedReportFile>,
        testsSummary: String?,
        notes: String?
    ): Result<Pair<String, Int>> {
        val docPath = "reports/$reportId"
        return try {
            requireUserId()
            require(reportId.length in 16..64 && reportId.matches(Regex("^[a-zA-Z0-9_\\-]+$"))) {
                "Invalid report identifier."
            }
            val cleanCode = bookingCode.trim().take(30)
            val cleanName = patientName.trim().take(60)
            val cleanPhone = phone.filter { it.isDigit() }.take(15)
            val cleanSummary = testsSummary?.trim()?.takeIf { it.isNotEmpty() }?.take(500)
            val cleanNotes = notes?.trim()?.takeIf { it.isNotEmpty() }?.take(300)

            require(cleanCode.length in 2..30) { "Enter a valid Booking ID." }
            require(cleanName.length in 2..60) { "Enter patient name (2-60 characters)." }
            require(cleanPhone.length in 10..15) { "Enter a valid 10-digit mobile number." }
            require(files.isNotEmpty()) { "Please select at least 1 report file." }

            files.forEach { f ->
                require(f.mimeType in listOf("application/pdf", "image/jpeg", "image/png")) {
                    "Only PDF, JPG, or PNG reports are supported."
                }
                require(f.dataBase64.length in 10..900000 && f.sizeBytes in 1..680000) {
                    "${f.fileName} is too large. Keep PDFs under 600 KB or pick a clear photo."
                }
            }

            val reportRef = db.collection("reports").document(reportId)
            val filesRef = reportRef.collection("files")
            val existing = reportRef.get().await()

            val fileIds = mutableListOf<String>()
            val fileNames = mutableListOf<String>()
            val createdAtValue: Any = if (existing.exists()) {
                existing.getTimestamp("createdAt") ?: FieldValue.serverTimestamp()
            } else {
                FieldValue.serverTimestamp()
            }

            if (existing.exists()) {
                @Suppress("UNCHECKED_CAST")
                val existingIds = (existing.get("fileIds") as? List<*>)?.mapNotNull { it as? String } ?: emptyList()
                @Suppress("UNCHECKED_CAST")
                val existingNames = (existing.get("fileNames") as? List<*>)?.mapNotNull { it as? String } ?: emptyList()
                if (existingIds.isNotEmpty()) {
                    fileIds.addAll(existingIds)
                    existingIds.forEachIndexed { idx, _ ->
                        fileNames.add(existingNames.getOrElse(idx) { "Report ${idx + 1}" })
                    }
                } else {
                    val legacyB64 = existing.getString("dataBase64")
                    if (!legacyB64.isNullOrBlank()) {
                        val legacyId = "f_legacy"
                        val legacyName = (existing.getString("fileName") ?: "lab-report").take(120)
                        val legacyMime = existing.getString("mimeType") ?: "application/pdf"
                        val legacySize = (existing.getLong("sizeBytes") ?: (legacyB64.length * 3L / 4L))
                            .toInt()
                            .coerceIn(1, 680000)
                        filesRef.document(legacyId).set(
                            mapOf(
                                "fileName" to legacyName,
                                "mimeType" to legacyMime,
                                "dataBase64" to legacyB64,
                                "sizeBytes" to legacySize,
                                "createdAt" to createdAtValue,
                                "updatedAt" to FieldValue.serverTimestamp()
                            )
                        ).await()
                        fileIds.add(legacyId)
                        fileNames.add(legacyName)
                    }
                }
            }

            require(fileIds.size + files.size <= ReportFileHelper.MAX_FILES_PER_REPORT) {
                "This booking already has ${fileIds.size} file(s). Max ${ReportFileHelper.MAX_FILES_PER_REPORT} files allowed per booking."
            }

            for (file in files) {
                val cleanFile = file.fileName.trim().ifBlank { "lab-report" }.take(120)
                val fileId = ReportFileHelper.generateFileId()
                filesRef.document(fileId).set(
                    mapOf(
                        "fileName" to cleanFile,
                        "mimeType" to file.mimeType,
                        "dataBase64" to file.dataBase64,
                        "sizeBytes" to file.sizeBytes,
                        "createdAt" to FieldValue.serverTimestamp(),
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                ).await()
                fileIds.add(fileId)
                fileNames.add(cleanFile)
            }

            val rawPayload: Map<String, Any?> = mapOf(
                "bookingCode" to cleanCode,
                "patientName" to cleanName,
                "phone" to cleanPhone,
                "fileCount" to fileIds.size,
                "fileIds" to fileIds,
                "fileNames" to fileNames,
                "testsSummary" to cleanSummary,
                "notes" to cleanNotes,
                "createdAt" to createdAtValue,
                "updatedAt" to FieldValue.serverTimestamp()
            )
            @Suppress("UNCHECKED_CAST")
            val payload = rawPayload.filterValues { it != null } as Map<String, Any>
            reportRef.set(payload).await()

            val lookupId = ReportFileHelper.computeReportLookupId(cleanCode, cleanPhone)
            if (lookupId != null) {
                db.collection("report_lookups").document(lookupId)
                    .set(
                        mapOf(
                            "reportId" to reportId,
                            "bookingCode" to cleanCode,
                            "updatedAt" to FieldValue.serverTimestamp()
                        )
                    ).await()
            }

            if (!bookingDocId.isNullOrBlank()) {
                db.collection("web_bookings").document(bookingDocId)
                    .update(
                        mapOf(
                            "status" to "REPORT_READY",
                            "reportId" to reportId,
                            "updatedAt" to FieldValue.serverTimestamp()
                        )
                    ).await()
            }
            Result.success(reportId to fileIds.size)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, docPath)
            Result.failure(e)
        }
    }

    fun observeLiveSiteConfig(): Flow<LiveSiteConfig> = flow {
        emitAll(
            db.collection("site_config").document("public")
                .snapshots()
                .map { snapshot ->
                    if (!snapshot.exists()) {
                        LiveSiteConfig()
                    } else {
                        LiveSiteConfig.fromConfigJson(snapshot.getString("configJson"))
                    }
                }
                .catch { error ->
                    val firestoreError = generateSequence(error) { it.cause }
                        .filterIsInstance<FirebaseFirestoreException>()
                        .firstOrNull()
                    if (firestoreError == null && error is CancellationException) throw error
                    emit(LiveSiteConfig())
                }
        )
    }

    suspend fun deleteWebBooking(bookingId: String): Result<Unit> {
        val docPath = "web_bookings/$bookingId"
        return try {
            requireUserId()
            require(bookingId.isNotBlank()) { "Web booking ID is missing." }
            db.collection("web_bookings").document(bookingId).delete().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.DELETE, docPath)
            Result.failure(e)
        }
    }

    fun observeHasAppAdminGrant(userId: String): Flow<Boolean> = flow {
        emitAll(
            db.collection("app_admins").document(userId)
                .snapshots()
                .map { it.exists() }
                .catch { error ->
                    val firestoreError = generateSequence(error) { it.cause }
                        .filterIsInstance<FirebaseFirestoreException>()
                        .firstOrNull()
                    if (firestoreError == null && error is CancellationException) throw error
                    emit(false)
                }
        )
    }

    suspend fun unlockAppAdminWithCode(
        code: String,
        email: String,
        displayName: String
    ): Result<Unit> {
        val uid = auth.currentUser?.uid ?: "unauthenticated"
        val docPath = "app_admins/$uid"
        return try {
            val signedInUid = requireUserId()
            val cleanCode = code.trim()
            require(cleanCode.length >= 6) { "Admin code kam se kam 6 characters ka hona chahiye." }
            val codeHash = hashAppAdminCode(cleanCode)
            val safeEmail = email.trim().ifBlank { auth.currentUser?.email.orEmpty() }
                .ifBlank { "staff@sultanganjlab.online" }.take(120)
            val safeName = displayName.trim().ifBlank { auth.currentUser?.displayName.orEmpty() }
                .ifBlank { "Lab Staff" }.take(80)

            db.collection("app_admins").document(signedInUid)
                .set(
                    mapOf(
                        "uid" to signedInUid,
                        "email" to safeEmail,
                        "displayName" to safeName,
                        "codeHash" to codeHash,
                        "grantedAt" to FieldValue.serverTimestamp()
                    )
                )
                .await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: FirebaseFirestoreException) {
            handleFirestoreError(e, OperationType.WRITE, docPath)
            val msg = if (e.code == FirebaseFirestoreException.Code.PERMISSION_DENIED) {
                "Galat Admin Code, ya Lab Owner ne abhi App Code band rakha hai."
            } else {
                e.localizedMessage ?: "Admin access verify nahi ho saka."
            }
            Result.failure(IllegalStateException(msg, e))
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, docPath)
            Result.failure(e)
        }
    }

    suspend fun exitAppAdminMode(): Result<Unit> {
        val uid = auth.currentUser?.uid ?: return Result.success(Unit)
        val docPath = "app_admins/$uid"
        return try {
            db.collection("app_admins").document(uid).delete().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.DELETE, docPath)
            Result.failure(e)
        }
    }

    fun observeOwnerAppAdminSettings(): Flow<AppAdminSettingsState> = flow {
        emitAll(
            db.collection("admin_settings").document("app_access")
                .snapshots()
                .map { snap ->
                    if (!snap.exists()) {
                        AppAdminSettingsState()
                    } else {
                        val hash = snap.getString("codeHash").orEmpty()
                        AppAdminSettingsState(
                            isConfigured = hash.length == 64,
                            enabled = snap.getBoolean("enabled") ?: false,
                            codeHash = hash
                        )
                    }
                }
                .catch { error ->
                    val firestoreError = generateSequence(error) { it.cause }
                        .filterIsInstance<FirebaseFirestoreException>()
                        .firstOrNull()
                    if (firestoreError == null && error is CancellationException) throw error
                    emit(AppAdminSettingsState())
                }
        )
    }

    fun observeOwnerAppAdminsList(activeCodeHashProvider: () -> String): Flow<List<AppAdminStaffSession>> = flow {
        emitAll(
            db.collection("app_admins")
                .snapshots()
                .map { snapshot ->
                    val activeHash = activeCodeHashProvider()
                    snapshot.documents.map { doc ->
                        val docHash = doc.getString("codeHash").orEmpty()
                        AppAdminStaffSession(
                            uid = doc.id,
                            email = doc.getString("email").orEmpty(),
                            displayName = doc.getString("displayName").orEmpty().ifBlank { "Lab Staff" },
                            codeHash = docHash,
                            isCurrentCode = activeHash.isBlank() || docHash == activeHash
                        )
                    }
                }
                .catch { error ->
                    val firestoreError = generateSequence(error) { it.cause }
                        .filterIsInstance<FirebaseFirestoreException>()
                        .firstOrNull()
                    if (firestoreError == null && error is CancellationException) throw error
                    emit(emptyList())
                }
        )
    }

    suspend fun saveOwnerAppAdminCode(
        newCode: String?,
        enabled: Boolean,
        existingCodeHash: String
    ): Result<Unit> {
        val docPath = "admin_settings/app_access"
        return try {
            requireUserId()
            val trimmedNew = newCode?.trim().orEmpty()
            val nextHash = if (trimmedNew.isNotEmpty()) {
                require(trimmedNew.length >= 6) { "Access code kam se kam 6 characters ka rakhein." }
                hashAppAdminCode(trimmedNew)
            } else {
                require(existingCodeHash.length == 64) { "Pehle 6+ characters ka naya Access Code enter karein." }
                existingCodeHash
            }
            db.collection("admin_settings").document("app_access")
                .set(
                    mapOf(
                        "codeHash" to nextHash,
                        "enabled" to enabled,
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                )
                .await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, docPath)
            Result.failure(e)
        }
    }

    suspend fun revokeAppAdminSession(targetUid: String): Result<Unit> {
        val docPath = "app_admins/$targetUid"
        return try {
            requireUserId()
            require(targetUid.isNotBlank()) { "Staff user ID missing." }
            db.collection("app_admins").document(targetUid).delete().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.DELETE, docPath)
            Result.failure(e)
        }
    }

    companion object {
        private const val APP_ADMIN_HASH_PREFIX = "SULTANGANJ_APP_ADMIN_V1|"

        fun hashAppAdminCode(code: String): String {
            val clean = code.trim()
            val digest = MessageDigest.getInstance("SHA-256")
                .digest("$APP_ADMIN_HASH_PREFIX$clean".toByteArray(Charsets.UTF_8))
            return digest.joinToString("") { "%02x".format(it) }
        }
    }
}
