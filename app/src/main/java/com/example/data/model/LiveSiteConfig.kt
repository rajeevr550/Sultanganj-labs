package com.example.data.model

import org.json.JSONArray
import org.json.JSONObject

data class LiveSiteConfig(
    val brandName: String = "Sultanganj Labs",
    val centreName: String = SultanganjAreas.CENTRE_NAME,
    val phoneDisplay: String = SultanganjAreas.CENTRE_PHONE_DISPLAY,
    val phoneUri: String = SultanganjAreas.CENTRE_PHONE_URI,
    val whatsappNumber: String = SultanganjAreas.CENTRE_WHATSAPP_NUMBER,
    val address: String = SultanganjAreas.CENTRE_ADDRESS,
    val hours: String = "8:00 AM – 8:00 PM (Home pickup from 8:00 AM)",
    val mapsUrl: String = "https://www.google.com/maps/search/?api=1&query=Sultanganj,+Bhagalpur,+Bihar+813213",
    val localities: List<String> = SultanganjAreas.localities,
    val timeSlots: List<String> = SultanganjAreas.timeSlots,
    val dateOptions: List<String> = SultanganjAreas.dateOptions,
    val tests: List<DiagnosticTest> = SultanganjDiagnosticCatalog.allTests
) {
    companion object {
        fun fromConfigJson(configJson: String?): LiveSiteConfig {
            if (configJson.isNullOrBlank()) return LiveSiteConfig()
            return try {
                val root = JSONObject(configJson)
                val branding = root.optJSONObject("branding")
                val centre = root.optJSONObject("centre")

                val brandName = branding.optNonBlank("name") ?: "Sultanganj Labs"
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
                    centreName = centreName,
                    phoneDisplay = phoneDisplay,
                    phoneUri = phoneUri,
                    whatsappNumber = whatsappNumber,
                    address = address,
                    hours = hours,
                    mapsUrl = mapsUrl,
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
                        isHealthPackage = isPkg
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
