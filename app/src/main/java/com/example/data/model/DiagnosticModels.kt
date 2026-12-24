package com.example.data.model

enum class TestCategory(val label: String, val hindiHint: String) {
    ALL("All Tests", "Sabhi Janch"),
    BLOOD("Blood & CBC", "Khoon Ki Janch"),
    DIABETES("Diabetes", "Sugar Janch"),
    LIVER_KIDNEY("Liver & Kidney", "LFT / KFT"),
    THYROID("Thyroid & Vitamins", "Hormone & Vitamin"),
    FEVER_INFECTION("Fever & Infection", "Bukhar / Infection"),
    HEART_LIPID("Heart & Lipid", "Heart & Cholesterol"),
    PACKAGES("Full Body Packages", "Health Packages")
}

data class DiagnosticTest(
    val id: String,
    val name: String,
    val shortHindiHint: String,
    val category: TestCategory,
    val priceInr: Int,
    val sampleType: String,
    val reportTime: String,
    val fastingRequired: Boolean,
    val parametersCount: Int,
    val description: String,
    val isHealthPackage: Boolean = false,
    val isPopular: Boolean = false,
    val isSpecialOffer: Boolean = false,
    val originalPriceInr: Int? = null,
    val offerLabel: String = "",
    val offerNote: String = ""
) {
    val hasValidOffer: Boolean
        get() = isSpecialOffer || (originalPriceInr != null && originalPriceInr > priceInr)

    val savingsInr: Int?
        get() = originalPriceInr?.takeIf { it > priceInr }?.let { it - priceInr }

    val discountPercent: Int?
        get() = originalPriceInr?.takeIf { it > priceInr && it > 0 }?.let { mrp ->
            (((mrp - priceInr) * 100f) / mrp).toInt().coerceIn(1, 99)
        }

    val displayOfferLabel: String
        get() = offerLabel.trim().ifBlank { "Special Offer" }
}

object SultanganjAreas {
    val localities: List<String> = listOf(
        "Station Road & Railway Chowk",
        "Ajgaibinath Mandir Road & Ganga Ghat",
        "Chowk Bazar & Main Market",
        "Referral Hospital & Krishi Bazar",
        "Abjuganj",
        "Akbarnagar Road",
        "Tilakpur & Mirhatti",
        "Kumarpur & Maheshpur",
        "Masdi & Bhawanathpur",
        "Other Sultanganj Ward (813213)"
    )

    val timeSlots: List<String> = listOf(
        "8:00 AM - 10:00 AM (Fasting)",
        "10:00 AM - 12:00 PM",
        "12:00 PM - 2:00 PM",
        "4:00 PM - 6:00 PM"
    )

    val dateOptions: List<String> = listOf(
        "Today",
        "Tomorrow",
        "Day After Tomorrow"
    )

    const val CENTRE_PHONE_DISPLAY = "+91 98012 34567"
    const val CENTRE_PHONE_URI = "tel:+919801234567"
    const val CENTRE_WHATSAPP_NUMBER = "919801234567"
    const val CENTRE_NAME = "Sultanganj Diagnostic & Blood Collection Centre"
    const val CENTRE_ADDRESS = "Station Road, Near Referral Hospital Gate, Sultanganj, Bhagalpur, Bihar - 813213"
    const val CENTRE_GEO_URI = "geo:25.2435,86.7365?q=Sultanganj,+Bhagalpur,+Bihar+813213"
}

object SultanganjDiagnosticCatalog {
    val allTests: List<DiagnosticTest> = listOf(
        // Packages
        DiagnosticTest(
            id = "pkg_full_body",
            name = "Sultanganj Sampoorna Health Package",
            shortHindiHint = "Poora Shareer Janch (74 Parameters)",
            category = TestCategory.PACKAGES,
            priceInr = 1299,
            sampleType = "Blood + Urine",
            reportTime = "Same Day (6 PM)",
            fastingRequired = true,
            parametersCount = 74,
            description = "Includes CBC, LFT, KFT, Lipid Profile, Thyroid (T3/T4/TSH), HbA1c, Fasting Sugar, Calcium, Iron & Urine Routine.",
            isHealthPackage = true
        ),
        DiagnosticTest(
            id = "pkg_fever_complete",
            name = "Complete Fever Panel (Bukhar Janch)",
            shortHindiHint = "CBC + Typhoid + Malaria + Dengue + Urine",
            category = TestCategory.PACKAGES,
            priceInr = 999,
            sampleType = "Blood + Urine",
            reportTime = "4–6 Hours",
            fastingRequired = false,
            parametersCount = 34,
            description = "Essential fever diagnostic panel covering CBC, Widal/Typhidot, Malaria Antigen, Dengue NS1, and Urine R/M.",
            isHealthPackage = true
        ),
        DiagnosticTest(
            id = "pkg_anc_pregnancy",
            name = "ANC Pregnancy Profile (Garbhavastha Janch)",
            shortHindiHint = "CBC + Blood Group + Sugar + TSH + VDRL + HIV + HBsAg",
            category = TestCategory.PACKAGES,
            priceInr = 1150,
            sampleType = "Blood + Urine",
            reportTime = "Same Day",
            fastingRequired = false,
            parametersCount = 32,
            description = "Complete antenatal checkup recommended for expecting mothers in Sultanganj.",
            isHealthPackage = true
        ),
        DiagnosticTest(
            id = "pkg_senior_wellness",
            name = "Senior Citizen Care Package",
            shortHindiHint = "Diabetes + Heart + Kidney + Liver + Vit D + B12",
            category = TestCategory.PACKAGES,
            priceInr = 1699,
            sampleType = "Blood + Urine",
            reportTime = "Same Day",
            fastingRequired = true,
            parametersCount = 82,
            description = "Comprehensive screening for BP, diabetes, bone strength, thyroid, liver, and kidney health.",
            isHealthPackage = true
        ),
        DiagnosticTest(
            id = "pkg_diabetic_care",
            name = "Diabetes Care Combo",
            shortHindiHint = "HbA1c + Fasting Sugar + KFT + Lipid + Urine Micro",
            category = TestCategory.PACKAGES,
            priceInr = 899,
            sampleType = "Blood + Urine",
            reportTime = "Same Day",
            fastingRequired = true,
            parametersCount = 28,
            description = "Track 3-month blood sugar control along with kidney and cholesterol protection.",
            isHealthPackage = true
        ),

        // Blood & Hematology
        DiagnosticTest(
            id = "cbc",
            name = "Complete Blood Count (CBC)",
            shortHindiHint = "Hb, RBC, WBC, Platelets (Khoon ki janch)",
            category = TestCategory.BLOOD,
            priceInr = 250,
            sampleType = "Blood (EDTA)",
            reportTime = "2–3 Hours",
            fastingRequired = false,
            parametersCount = 24,
            description = "Evaluates hemoglobin, red/white blood cells, and platelet count for infection, anemia, and weakness.",
            isPopular = true
        ),
        DiagnosticTest(
            id = "hemoglobin",
            name = "Hemoglobin (Hb)",
            shortHindiHint = "Khoon ki kami (Anemia) janch",
            category = TestCategory.BLOOD,
            priceInr = 100,
            sampleType = "Blood (EDTA)",
            reportTime = "2 Hours",
            fastingRequired = false,
            parametersCount = 1,
            description = "Quick hemoglobin estimation to check anemia and fatigue."
        ),
        DiagnosticTest(
            id = "esr",
            name = "ESR (Erythrocyte Sedimentation Rate)",
            shortHindiHint = "Shareer me sujan / infection janch",
            category = TestCategory.BLOOD,
            priceInr = 120,
            sampleType = "Blood (EDTA)",
            reportTime = "2 Hours",
            fastingRequired = false,
            parametersCount = 1,
            description = "Detects inflammation and chronic infection activity."
        ),
        DiagnosticTest(
            id = "blood_group",
            name = "Blood Group & Rh Typing",
            shortHindiHint = "Blood Group (ABO & Rh)",
            category = TestCategory.BLOOD,
            priceInr = 100,
            sampleType = "Blood",
            reportTime = "1 Hour",
            fastingRequired = false,
            parametersCount = 2,
            description = "Determines your ABO blood group and Rh factor."
        ),
        DiagnosticTest(
            id = "platelet_count",
            name = "Platelet Count",
            shortHindiHint = "Platelets janch (Dengue / Bukhar)",
            category = TestCategory.BLOOD,
            priceInr = 150,
            sampleType = "Blood (EDTA)",
            reportTime = "2 Hours",
            fastingRequired = false,
            parametersCount = 1,
            description = "Urgent platelet count check for viral fever and dengue monitoring."
        ),
        DiagnosticTest(
            id = "iron_ferritin",
            name = "Iron Studies & Serum Ferritin",
            shortHindiHint = "Iron ki kami aur TIBC janch",
            category = TestCategory.BLOOD,
            priceInr = 650,
            sampleType = "Blood (Serum)",
            reportTime = "Same Day",
            fastingRequired = true,
            parametersCount = 4,
            description = "Measures serum iron, TIBC, transferrin saturation, and stored ferritin."
        ),

        // Diabetes
        DiagnosticTest(
            id = "fbs",
            name = "Fasting Blood Sugar (FBS)",
            shortHindiHint = "Khali pet sugar ki janch",
            category = TestCategory.DIABETES,
            priceInr = 80,
            sampleType = "Blood (Fluoride)",
            reportTime = "2 Hours",
            fastingRequired = true,
            parametersCount = 1,
            description = "Measures blood glucose after 8–10 hours overnight fasting."
        ),
        DiagnosticTest(
            id = "ppbs",
            name = "Post Prandial Blood Sugar (PPBS)",
            shortHindiHint = "Khana khane ke 2 ghante baad sugar",
            category = TestCategory.DIABETES,
            priceInr = 80,
            sampleType = "Blood (Fluoride)",
            reportTime = "2 Hours",
            fastingRequired = false,
            parametersCount = 1,
            description = "Measures blood sugar exactly 2 hours after a meal."
        ),
        DiagnosticTest(
            id = "rbs",
            name = "Random Blood Sugar (RBS)",
            shortHindiHint = "Kisi bhi samay sugar janch",
            category = TestCategory.DIABETES,
            priceInr = 80,
            sampleType = "Blood",
            reportTime = "1 Hour",
            fastingRequired = false,
            parametersCount = 1,
            description = "Instant blood sugar level check at any time of day."
        ),
        DiagnosticTest(
            id = "hba1c",
            name = "HbA1c (Glycated Hemoglobin)",
            shortHindiHint = "3 mahine ka average sugar",
            category = TestCategory.DIABETES,
            priceInr = 450,
            sampleType = "Blood (EDTA)",
            reportTime = "Same Day",
            fastingRequired = false,
            parametersCount = 2,
            description = "Gold-standard 90-day average blood glucose control test.",
            isPopular = true
        ),
        DiagnosticTest(
            id = "insulin_fasting",
            name = "Fasting Serum Insulin",
            shortHindiHint = "Insulin resistance janch",
            category = TestCategory.DIABETES,
            priceInr = 550,
            sampleType = "Blood (Serum)",
            reportTime = "Same Day",
            fastingRequired = true,
            parametersCount = 1,
            description = "Measures fasting insulin levels to assess metabolic and PCOD insulin resistance."
        ),

        // Liver & Kidney
        DiagnosticTest(
            id = "lft",
            name = "Liver Function Test (LFT)",
            shortHindiHint = "Piliya (Jaundice), SGOT, SGPT, Bilirubin",
            category = TestCategory.LIVER_KIDNEY,
            priceInr = 450,
            sampleType = "Blood (Serum)",
            reportTime = "4 Hours",
            fastingRequired = false,
            parametersCount = 11,
            description = "Includes Bilirubin Total/Direct/Indirect, SGOT, SGPT, ALP, Total Protein, Albumin & Globulin.",
            isPopular = true
        ),
        DiagnosticTest(
            id = "kft",
            name = "Kidney Function Test (KFT / RFT)",
            shortHindiHint = "Urea, Creatinine, Uric Acid, Electrolytes",
            category = TestCategory.LIVER_KIDNEY,
            priceInr = 500,
            sampleType = "Blood (Serum)",
            reportTime = "4 Hours",
            fastingRequired = false,
            parametersCount = 10,
            description = "Checks Blood Urea, Creatinine, Uric Acid, BUN, Sodium, Potassium, Chloride & Calcium.",
            isPopular = true
        ),
        DiagnosticTest(
            id = "creatinine",
            name = "Serum Creatinine",
            shortHindiHint = "Kidney filtration janch",
            category = TestCategory.LIVER_KIDNEY,
            priceInr = 150,
            sampleType = "Blood (Serum)",
            reportTime = "3 Hours",
            fastingRequired = false,
            parametersCount = 1,
            description = "Key indicator for kidney filtration health."
        ),
        DiagnosticTest(
            id = "uric_acid",
            name = "Serum Uric Acid",
            shortHindiHint = "Jodon me dard / Gathiya janch",
            category = TestCategory.LIVER_KIDNEY,
            priceInr = 160,
            sampleType = "Blood (Serum)",
            reportTime = "3 Hours",
            fastingRequired = false,
            parametersCount = 1,
            description = "Screens for gout, joint pain, and uric acid kidney stones."
        ),
        DiagnosticTest(
            id = "urine_rm",
            name = "Urine Routine & Microscopy (Urine R/M)",
            shortHindiHint = "Peshab ki poori janch (UTI / Sugar)",
            category = TestCategory.LIVER_KIDNEY,
            priceInr = 120,
            sampleType = "Urine",
            reportTime = "2 Hours",
            fastingRequired = false,
            parametersCount = 16,
            description = "Checks urinary tract infection, pus cells, protein, sugar, and crystals."
        ),
        DiagnosticTest(
            id = "urine_culture",
            name = "Urine Culture & Sensitivity",
            shortHindiHint = "UTI bacteria aur sahi dawa ki janch",
            category = TestCategory.LIVER_KIDNEY,
            priceInr = 500,
            sampleType = "Urine (Sterile)",
            reportTime = "48 Hours",
            fastingRequired = false,
            parametersCount = 1,
            description = "Identifies exact bacteria causing urinary infection and effective antibiotics."
        ),

        // Thyroid & Vitamins
        DiagnosticTest(
            id = "thyroid_profile",
            name = "Thyroid Profile (Total T3, T4, TSH)",
            shortHindiHint = "Thyroid ki poori janch",
            category = TestCategory.THYROID,
            priceInr = 450,
            sampleType = "Blood (Serum)",
            reportTime = "Same Day",
            fastingRequired = false,
            parametersCount = 3,
            description = "Complete thyroid gland assessment including Total T3, Total T4, and TSH.",
            isPopular = true
        ),
        DiagnosticTest(
            id = "tsh_ultra",
            name = "TSH Ultra-Sensitive",
            shortHindiHint = "Thyroid screening TSH",
            category = TestCategory.THYROID,
            priceInr = 250,
            sampleType = "Blood (Serum)",
            reportTime = "Same Day",
            fastingRequired = false,
            parametersCount = 1,
            description = "Primary screening test for hypothyroidism or hyperthyroidism."
        ),
        DiagnosticTest(
            id = "vitamin_d",
            name = "Vitamin D (25-OH)",
            shortHindiHint = "Haddi aur kamzori janch",
            category = TestCategory.THYROID,
            priceInr = 850,
            sampleType = "Blood (Serum)",
            reportTime = "Same Day",
            fastingRequired = false,
            parametersCount = 1,
            description = "Measures Vitamin D3 levels for bone pain, immunity, and muscle strength."
        ),
        DiagnosticTest(
            id = "vitamin_b12",
            name = "Vitamin B12",
            shortHindiHint = "Nerve kamzori / jhunjhuni janch",
            category = TestCategory.THYROID,
            priceInr = 650,
            sampleType = "Blood (Serum)",
            reportTime = "Same Day",
            fastingRequired = false,
            parametersCount = 1,
            description = "Evaluates Vitamin B12 deficiency causing tingling, fatigue, or memory issues."
        ),
        DiagnosticTest(
            id = "calcium_serum",
            name = "Serum Calcium",
            shortHindiHint = "Calcium level janch",
            category = TestCategory.THYROID,
            priceInr = 150,
            sampleType = "Blood (Serum)",
            reportTime = "3 Hours",
            fastingRequired = false,
            parametersCount = 1,
            description = "Checks total blood calcium levels."
        ),
        DiagnosticTest(
            id = "beta_hcg",
            name = "Beta-hCG (Serum Pregnancy Test)",
            shortHindiHint = "Confirm pregnancy blood test",
            category = TestCategory.THYROID,
            priceInr = 550,
            sampleType = "Blood (Serum)",
            reportTime = "4 Hours",
            fastingRequired = false,
            parametersCount = 1,
            description = "Quantitative pregnancy confirmation hormone test."
        ),

        // Fever & Infection
        DiagnosticTest(
            id = "widal_typhoid",
            name = "Typhoid (Widal + Typhidot IgM/IgG)",
            shortHindiHint = "Miyadi bukhar (Typhoid) janch",
            category = TestCategory.FEVER_INFECTION,
            priceInr = 350,
            sampleType = "Blood (Serum)",
            reportTime = "3 Hours",
            fastingRequired = false,
            parametersCount = 2,
            description = "Accurate typhoid fever detection combining Widal and rapid Typhidot card test."
        ),
        DiagnosticTest(
            id = "dengue_panel",
            name = "Dengue Profile (NS1 + IgM + IgG)",
            shortHindiHint = "Dengue fever janch",
            category = TestCategory.FEVER_INFECTION,
            priceInr = 750,
            sampleType = "Blood (Serum)",
            reportTime = "3 Hours",
            fastingRequired = false,
            parametersCount = 3,
            description = "Early and late phase Dengue detection."
        ),
        DiagnosticTest(
            id = "malaria_antigen",
            name = "Malaria Antigen & Slide (MP)",
            shortHindiHint = "Thand lag kar bukhar (Malaria)",
            category = TestCategory.FEVER_INFECTION,
            priceInr = 250,
            sampleType = "Blood (EDTA)",
            reportTime = "2 Hours",
            fastingRequired = false,
            parametersCount = 2,
            description = "Detects P. vivax and P. falciparum malaria parasites."
        ),
        DiagnosticTest(
            id = "crp",
            name = "CRP (C-Reactive Protein)",
            shortHindiHint = "Tez infection aur sujan janch",
            category = TestCategory.FEVER_INFECTION,
            priceInr = 350,
            sampleType = "Blood (Serum)",
            reportTime = "3 Hours",
            fastingRequired = false,
            parametersCount = 1,
            description = "Quantitative inflammation marker for acute bacterial or viral infection."
        ),
        DiagnosticTest(
            id = "viral_markers",
            name = "Viral Screen (HIV I/II, HBsAg, HCV)",
            shortHindiHint = "Operation / Pre-surgery viral janch",
            category = TestCategory.FEVER_INFECTION,
            priceInr = 750,
            sampleType = "Blood (Serum)",
            reportTime = "4 Hours",
            fastingRequired = false,
            parametersCount = 3,
            description = "Pre-operative and routine screening for HIV, Hepatitis B, and Hepatitis C."
        ),
        DiagnosticTest(
            id = "ra_aso",
            name = "RA Factor & ASO Titre",
            shortHindiHint = "Gathiya aur jodon ke dard ki janch",
            category = TestCategory.FEVER_INFECTION,
            priceInr = 550,
            sampleType = "Blood (Serum)",
            reportTime = "4 Hours",
            fastingRequired = false,
            parametersCount = 2,
            description = "Screens for rheumatoid arthritis and post-streptococcal joint pain."
        ),

        // Heart & Lipid
        DiagnosticTest(
            id = "lipid_profile",
            name = "Lipid Profile (Cholesterol)",
            shortHindiHint = "Cholesterol, HDL, LDL, Triglycerides",
            category = TestCategory.HEART_LIPID,
            priceInr = 450,
            sampleType = "Blood (Serum)",
            reportTime = "4 Hours",
            fastingRequired = true,
            parametersCount = 8,
            description = "Measures Total Cholesterol, HDL, LDL, VLDL, and Triglycerides for heart health.",
            isPopular = true
        ),
        DiagnosticTest(
            id = "troponin_i",
            name = "Troponin-I (Cardiac Emergency)",
            shortHindiHint = "Seene me dard / Heart attack marker",
            category = TestCategory.HEART_LIPID,
            priceInr = 950,
            sampleType = "Blood (Serum)",
            reportTime = "2 Hours (Urgent)",
            fastingRequired = false,
            parametersCount = 1,
            description = "Rapid cardiac marker for chest pain evaluation."
        ),
        DiagnosticTest(
            id = "d_dimer",
            name = "D-Dimer",
            shortHindiHint = "Khoon thakka (Clot) janch",
            category = TestCategory.HEART_LIPID,
            priceInr = 950,
            sampleType = "Blood (Citrate)",
            reportTime = "Same Day",
            fastingRequired = false,
            parametersCount = 1,
            description = "Screens for abnormal blood clotting."
        ),
        DiagnosticTest(
            id = "ecg_home",
            name = "Home ECG (12-Lead)",
            shortHindiHint = "Ghar par ECG dil ki janch",
            category = TestCategory.HEART_LIPID,
            priceInr = 350,
            sampleType = "Portable ECG",
            reportTime = "Instant Print / PDF",
            fastingRequired = false,
            parametersCount = 12,
            description = "Portable 12-lead ECG performed at your Sultanganj doorstep or lab centre."
        )
    )
}
