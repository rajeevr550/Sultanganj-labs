package com.example.data.model

import androidx.annotation.Keep
import com.google.firebase.Timestamp
import com.google.firebase.firestore.DocumentId
import com.google.firebase.firestore.IgnoreExtraProperties
import com.google.firebase.firestore.ServerTimestamp

@Keep
@IgnoreExtraProperties
data class BloodBooking(
    @DocumentId val id: String = "",
    val userId: String = "",
    val bookingCode: String = "",
    val patientName: String = "",
    val patientAge: Long = 0L,
    val patientGender: String = "Male",
    val phone: String = "",
    val locality: String = "",
    val address: String = "",
    val collectionType: String = "HOME",
    val preferredDate: String = "",
    val timeSlot: String = "",
    val testIds: List<String> = emptyList(),
    val testNames: List<String> = emptyList(),
    val totalAmount: Long = 0L,
    val status: String = "CONFIRMED",
    val notes: String? = null,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class CallbackInquiry(
    @DocumentId val id: String = "",
    val userId: String = "",
    val name: String = "",
    val phone: String = "",
    val locality: String = "",
    val message: String = "",
    val status: String = "SUBMITTED",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class WebBooking(
    @DocumentId val id: String = "",
    val bookingCode: String = "",
    val patientName: String = "",
    val phone: String = "",
    val collectionType: String = "HOME",
    val locality: String = "",
    val address: String = "",
    val preferredDate: String = "",
    val timeSlot: String = "",
    val testsSummary: String = "",
    val totalAmount: Long = 0L,
    val status: String = "NEW",
    val source: String = "WEB",
    val reportKey: String? = null,
    val reportId: String? = null,
    val paymentStatus: String = "PENDING",
    val notes: String? = null,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class Prescription(
    @DocumentId val id: String = "",
    val patientName: String = "",
    val phone: String = "",
    val locality: String = "",
    val notes: String? = null,
    val fileName: String = "prescription.jpg",
    val mimeType: String = "image/jpeg",
    val dataBase64: String = "",
    val sizeBytes: Long = 0L,
    val status: String = "NEW",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

sealed interface UiState<out T> {
    data object Loading : UiState<Nothing>
    data class Success<T>(val data: T) : UiState<T>
    data class Error(val message: String) : UiState<Nothing>
}
