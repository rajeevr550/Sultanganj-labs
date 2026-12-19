package com.example.data.remote

import android.content.Context
import com.example.R
import com.example.data.model.BloodBooking
import com.example.data.model.CallbackInquiry
import com.example.data.model.WebBooking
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
import kotlin.random.Random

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
            require(newStatus in listOf("NEW", "CONFIRMED", "COLLECTED", "CANCELLED")) {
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
}
