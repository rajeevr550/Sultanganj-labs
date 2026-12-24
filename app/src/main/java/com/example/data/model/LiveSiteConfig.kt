package com.example.data.model

import org.json.JSONArray
import org.json.JSONObject

data class LiveSiteConfig(
    val brandName: String = "Sultanganj Labs",
    val brandSubtitle: String = "Blood Collection • Pin 813213",
    val centreName: String = SultanganjAreas.CENTRE_NAME,
    val phoneDisplay: String = SultanganjAreas.CENTRE_PHONE_DISPLAY,
    val phoneUri: String = SultanganjAreas.CENTRE_PHONE_URI,
    val whatsappNumber: String = SultanganjAreas.CENTRE_WHATSAPP_NUMBER,
    val address: String = SultanganjAreas.CENTRE_ADDRESS,
    val hours: String = "8:00 AM – 8:00 PM (Home pickup from 8:00 AM)",
    val mapsUrl: String = "https://www.google.com/maps/search/?api=1&query=Sultanganj,+Bhagalpur,+Bihar+813213",
    val announcementEnabled: Boolean = false,
    val announcementTone: String = "info",
    val announcementText: String = "",
    val heroBadge: String = "Sultanganj Only • Pin 813213",
    val heroTitle: String = "Doorstep Blood Collection in Sultanganj",
    val heroDescription: String = "Book any blood, sugar, thyroid, fever, or full-body test online. Trained phlebotomist reaches your home in 45 mins.",
    val heroPrimaryCta: String = "Book a Test",
    val maxHomePackages: Int = 5,
    val maxHomePopularTests: Int = 6,
    val freePickupMinAmount: Int = 0,
    val homeCollectionFee: Int = 0,
    val notesPlaceholder: String = "Doctor Name / Special Instructions (Optional)",
    val invoiceReceiptTitle: String = "LAB BILL / RECEIPT",
    val invoiceStampLabel: String = "VERIFIED",
    val invoiceStampSub: String = "Sultanganj Labs · 813213",
    val invoiceSignatoryLabel: String = "Authorized Signatory",
    val invoiceFooterNote: String = "Download your digital report online at sultanganjlab.online using Booking ID & registered mobile number.",
    val showAnnouncement: Boolean = true,
    val showHero: Boolean = true,
    val showQuickTiles: Boolean = true,
    val showPackages: Boolean = true,
    val showPopularTests: Boolean = true,
    val showAreasList: Boolean = true,
    val showCallbackForm: Boolean = true,
    val enableBooking: Boolean = true,
    val enableHomeCollection: Boolean = true,
    val enableCentreVisit: Boolean = true,
    val enableCallButtons: Boolean = true,
    val enableWhatsappButtons: Boolean = true,
    val enableMapButtons: Boolean = true,
    val enableCopyAddress: Boolean = true,
    val localities: List<String> = SultanganjAreas.localities,
    val timeSlots: List<String> = SultanganjAreas.timeSlots,
    val dateOptions: List<String> = SultanganjAreas.dateOptions,
    val tests: List<DiagnosticTest> = SultanganjDiagnosticCatalog.allTests
) {
    fun computeHomePickupFee(subtotal: Int, collectionType: String): Int {
        if (collectionType != "HOME") return 0
        if (homeCollectionFee <= 0) return 0
        if (freePickupMinAmount > 0 && subtotal >= freePickupMinAmount) return 0
        return homeCollectionFee
    }

    companion object {
        fun fromConfigJson(configJson: String?): LiveSiteConfig {
            if (configJson.isNullOrBlank()) return LiveSiteConfig()
            return try {
                val root = JSONObject(configJson)
                val branding = root.optJSONObject("branding")
                val centre = root.optJSONObject("centre")
                val announcement = root.optJSONObject("announcement")
                val hero = root.optJSONObject("hero")
                val bookingSettings = root.optJSONObject("bookingSettings")
                val invoiceSettings = root.optJSONObject("invoiceSettings")
                val sections = root.optJSONObject("sections")

                val brandName = branding.optNonBlank("name") ?: "Sultanganj Labs"
                val brandSubtitle = branding.optNonBlank("subtitle") ?: "Blood Collection • Pin 813213"
                val centreName = centre.optNonBlank("name") ?: SultanganjAreas.CENTRE_NAME
                val phoneDisplay = centre.optNonBlank("phoneDisplay") ?: SultanganjAreas.CENTRE_PHONE_DISPLAY
                val rawPhoneDigits = centre.optNonBlank("phoneDigits")
                val phoneUri = when {
                    rawPhoneDigits != null && rawPhoneDigits.startsWith("tel:") -> rawPhoneDigits
                    rawPhoneDigits != null -> "tel:$rawPhoneDigits"
                    else -> SultanganjAreas.CENTRE_PHONE_URI
                }
                val whatsappNumber = centre.optNonBlank("whatsappNumber")
                    ?.filter { it.isDigit() }
                    ?.takeIf { it.length >= 10 }
                    ?: SultanganjAreas.CENTRE_WHATSAPP_NUMBER
                val address = centre.optNonBlank("address") ?: SultanganjAreas.CENTRE_ADDRESS
                val hours = centre.optNonBlank("hours") ?: "8:00 AM – 8:00 PM (Home pickup from 8:00 AM)"
                val mapsUrl = centre.optNonBlank("mapsUrl")
                    ?.takeIf { it.startsWith("https://") || it.startsWith("http://") || it.startsWith("geo:") }
                    ?: "https://www.google.com/maps/search/?api=1&query=Sultanganj,+Bhagalpur,+Bihar+813213"

                val announcementEnabled = announcement?.optBoolean("enabled", false) ?: false
                val announcementTone = announcement.optNonBlank("tone") ?: "info"
                val announcementText = announcement.optNonBlank("text") ?: ""

                val heroBadge = hero.optNonBlank("badge") ?: "Sultanganj Only • Pin 813213"
                val heroPrefix = hero.optNonBlank("titlePrefix")
                val heroAccent = hero.optNonBlank("titleAccent")
                val heroTitle = listOfNotNull(heroPrefix, heroAccent)
                    .joinToString(" ")
                    .ifBlank { "Doorstep Blood Collection in Sultanganj" }
                val heroDescription = hero.optNonBlank("description")
                    ?: "Book any blood, sugar, thyroid, fever, or full-body test online. Trained phlebotomist reaches your home in 45 mins."
                val heroPrimaryCta = hero.optNonBlank("primaryCta") ?: "Book a Test"

                val maxHomePackages = (bookingSettings?.optInt("maxHomePackages", 5) ?: 5).coerceIn(1, 20)
                val maxHomePopularTests = (bookingSettings?.optInt("maxHomePopularTests", 6) ?: 6).coerceIn(1, 20)
                val freePickupMinAmount = (bookingSettings?.optInt("freePickupMinAmount", 0) ?: 0).coerceAtLeast(0)
                val homeCollectionFee = (bookingSettings?.optInt("homeCollectionFee", 0) ?: 0).coerceAtLeast(0)
                val notesPlaceholder = bookingSettings.optNonBlank("notesPlaceholder")
                    ?: "Doctor Name / Special Instructions (Optional)"

                val invoiceReceiptTitle = invoiceSettings.optNonBlank("receiptTitle") ?: "LAB BILL / RECEIPT"
                val invoiceStampLabel = invoiceSettings.optNonBlank("stampLabel") ?: "VERIFIED"
                val invoiceStampSub = invoiceSettings.optNonBlank("stampSub") ?: "Sultanganj Labs · 813213"
                val invoiceSignatoryLabel = invoiceSettings.optNonBlank("signatoryLabel") ?: "Authorized Signatory"
                val invoiceFooterNote = invoiceSettings.optNonBlank("footerNote")
                    ?: "Download your digital report online at sultanganjlab.online using Booking ID & registered mobile number."

                val localities = root.optJSONArray("localities").toStringList()
                    .ifEmpty { SultanganjAreas.localities }
                val timeSlots = root.optJSONArray("timeSlots").toStringList()
                    .ifEmpty { SultanganjAreas.timeSlots }
                val dateOptions = root.optJSONArray("dateOptions").toStringList()
                    .ifEmpty { SultanganjAreas.dateOptions }

                val parsedTests = parseTests(root.optJSONArray("tests"))
                    .ifEmpty { SultanganjDiagnosticCatalog.allTests }

                LiveSiteConfig(
                    brandName = brandName,
                    brandSubtitle = brandSubtitle,
                    centreName = centreName,
                    phoneDisplay = phoneDisplay,
                    phoneUri = phoneUri,
                    whatsappNumber = whatsappNumber,
                    address = address,
                    hours = hours,
                    mapsUrl = mapsUrl,
                    announcementEnabled = announcementEnabled,
                    announcementTone = announcementTone,
                    announcementText = announcementText,
                    heroBadge = heroBadge,
                    heroTitle = heroTitle,
                    heroDescription = heroDescription,
                    heroPrimaryCta = heroPrimaryCta,
                    maxHomePackages = maxHomePackages,
                    maxHomePopularTests = maxHomePopularTests,
                    freePickupMinAmount = freePickupMinAmount,
                    homeCollectionFee = homeCollectionFee,
                    notesPlaceholder = notesPlaceholder,
                    invoiceReceiptTitle = invoiceReceiptTitle,
                    invoiceStampLabel = invoiceStampLabel,
                    invoiceStampSub = invoiceStampSub,
                    invoiceSignatoryLabel = invoiceSignatoryLabel,
                    invoiceFooterNote = invoiceFooterNote,
                    showAnnouncement = sections.optFlag("showAnnouncement", true),
                    showHero = sections.optFlag("showHero", true),
                    showQuickTiles = sections.optFlag("showQuickTiles", true),
                    showPackages = sections.optFlag("showPackages", true),
                    showPopularTests = sections.optFlag("showPopularTests", true),
                    showAreasList = sections.optFlag("showAreasList", true),
                    showCallbackForm = sections.optFlag("showCallbackForm", true),
                    enableBooking = sections.optFlag("enableBooking", true),
                    enableHomeCollection = sections.optFlag("enableHomeCollection", true),
                    enableCentreVisit = sections.optFlag("enableCentreVisit", true),
                    enableCallButtons = sections.optFlag("enableCallButtons", true),
                    enableWhatsappButtons = sections.optFlag("enableWhatsappButtons", true),
                    enableMapButtons = sections.optFlag("enableMapButtons", true),
                    enableCopyAddress = sections.optFlag("enableCopyAddress", true),
                    localities = localities,
                    timeSlots = timeSlots,
                    dateOptions = dateOptions,
                    tests = parsedTests
                )
            } catch (_: Exception) {
                LiveSiteConfig()
            }
        }

        private fun parseTests(arr: JSONArray?): List<DiagnosticTest> {
            if (arr == null) return emptyList()
            val out = mutableListOf<DiagnosticTest>()
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                if (obj.has("active") && !obj.optBoolean("active", true)) continue
                val id = obj.optNonBlank("id") ?: continue
                val name = obj.optNonBlank("name") ?: continue
                val price = obj.optInt("price", -1)
                if (price <= 0) continue
                val categoryKey = obj.optNonBlank("category")?.uppercase() ?: "BLOOD"
                val category = mapCategory(categoryKey)
                val isPkg = obj.optBoolean("isPackage", category == TestCategory.PACKAGES)
                val rawOriginalPrice = if (obj.has("originalPrice") && !obj.isNull("originalPrice")) {
                    obj.optInt("originalPrice", 0)
                } else {
                    0
                }
                val validOriginalPrice = rawOriginalPrice.takeIf { it > price }
                val offerLabel = obj.optNonBlank("offerLabel") ?: ""
                val offerNote = obj.optNonBlank("offerNote") ?: ""
                val isSpecialOffer = obj.optBoolean("isSpecialOffer", false) || validOriginalPrice != null
                out.add(
                    DiagnosticTest(
                        id = id,
                        name = name,
                        shortHindiHint = obj.optNonBlank("hint") ?: name,
                        category = category,
                        priceInr = price,
                        sampleType = obj.optNonBlank("sample") ?: "Blood",
                        reportTime = obj.optNonBlank("report") ?: "Same Day",
                        fastingRequired = obj.optBoolean("fasting", false),
                        parametersCount = obj.optInt("params", 1).coerceAtLeast(1),
                        description = obj.optNonBlank("desc") ?: "",
                        isHealthPackage = isPkg,
                        isPopular = obj.optBoolean("popular", false),
                        isSpecialOffer = isSpecialOffer,
                        originalPriceInr = validOriginalPrice,
                        offerLabel = offerLabel,
                        offerNote = offerNote
                    )
                )
            }
            return out
        }

        private fun mapCategory(key: String): TestCategory {
            return when (key) {
                "PACKAGES" -> TestCategory.PACKAGES
                "BLOOD" -> TestCategory.BLOOD
                "DIABETES" -> TestCategory.DIABETES
                "LIVER_KIDNEY" -> TestCategory.LIVER_KIDNEY
                "THYROID" -> TestCategory.THYROID
                "FEVER_INFECTION" -> TestCategory.FEVER_INFECTION
                "HEART_LIPID" -> TestCategory.HEART_LIPID
                else -> TestCategory.BLOOD
            }
        }

        private fun JSONObject?.optNonBlank(key: String): String? {
            if (this == null || !has(key) || isNull(key)) return null
            val v = optString(key, "").trim()
            return v.takeIf { it.isNotEmpty() }
        }

        private fun JSONObject?.optFlag(key: String, default: Boolean): Boolean {
            if (this == null || !has(key) || isNull(key)) return default
            return optBoolean(key, default)
        }

        private fun JSONArray?.toStringList(): List<String> {
            if (this == null) return emptyList()
            val list = mutableListOf<String>()
            for (i in 0 until length()) {
                val item = optString(i, "").trim()
                if (item.isNotEmpty()) list.add(item)
            }
            return list
        }
    }
}
