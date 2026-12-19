/**
 * Sultanganj Labs — Editable Site Configuration
 *
 * This file defines the default content for both index.html and admin.html.
 * To publish changes from the Super Admin Panel globally on GitHub Pages,
 * click "Download site-config.js" in Admin -> Publish & Backup and replace
 * docs/site-config.js in your GitHub repository.
 */
window.SULTANGANJ_DEFAULT_CONFIG = {
  version: 1,
  branding: {
    name: 'Sultanganj Labs',
    subtitle: 'Pin 813213 · Bhagalpur',
    logoUrl: 'assets/logo.jpg',
    footerTagline: 'Station Road, Near Referral Hospital Gate, Sultanganj, Bhagalpur, Bihar - 813213',
  },
  theme: {
    primaryColor: '#0A6C74',
    primaryDark: '#075258',
    accentColor: '#C93B3B',
    whatsappColor: '#128C4E',
    backgroundColor: '#F6FAFA',
  },
  announcement: {
    enabled: false,
    tone: 'info', // 'info' | 'success' | 'warning' | 'urgent'
    text: 'Free home blood sample collection across all Sultanganj wards (813213) from 6:00 AM!',
  },
  hero: {
    badge: 'Open Daily · 6:00 AM – 8:00 PM',
    titlePrefix: 'Ghar Baithe Blood Sample Collection in',
    titleAccent: 'Sultanganj',
    description:
      'Trusted pathology & complete diagnostic checkups across all Sultanganj wards (Pin 813213). Trained phlebotomists, same-day reports, and transparent prices.',
    primaryCta: 'Book Home Collection',
    secondaryCta: 'Browse All Tests',
    imageUrl: 'assets/hero.jpg',
    locationTitle: 'Station Road, Sultanganj',
    locationSub: 'Near Referral Hospital Gate · 813213',
    stat1Value: '38+',
    stat1Label: 'Tests & Packages',
    stat2Value: '6 AM',
    stat2Label: 'Fasting Slots',
    stat3Value: 'Same Day',
    stat3Label: 'Digital Reports',
  },
  centre: {
    name: 'Sultanganj Diagnostic & Blood Collection Centre',
    phoneDisplay: '+91 98012 34567',
    phoneDigits: '+919801234567',
    whatsappNumber: '919801234567',
    address: 'Station Road, Near Referral Hospital Gate, Sultanganj, Bhagalpur, Bihar - 813213',
    hours: '6:00 AM – 8:00 PM (Home pickup from 6:00 AM)',
    pinCode: '813213 (Sultanganj & nearby wards)',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sultanganj,+Bhagalpur,+Bihar+813213',
  },
  photoCards: [
    {
      id: 'card_home_collection',
      imageUrl: 'assets/home-collection.jpg',
      chip: 'Home Collection',
      chipTone: 'teal',
      title: 'Doorstep Sample Pickup',
      description:
        'Sterile vacutainer pickup from Station Road, Ajgaibinath Mandir Road, Chowk Bazar, Abjuganj, Tilakpur, Masdi & all 813213 wards.',
      buttonText: 'Schedule Pickup',
      action: 'book', // 'book' | 'tests' | 'contact' | 'whatsapp'
    },
    {
      id: 'card_fast_reports',
      imageUrl: 'assets/health-checkup.jpg',
      chip: 'Fast Reports',
      chipTone: 'coral',
      title: 'Fever, Sugar & Thyroid Panels',
      description:
        'Same-day reporting for CBC, Typhoid, Dengue, Malaria, HbA1c, LFT, KFT, Lipid Profile & Vitamin D3/B12.',
      buttonText: 'Explore Catalog',
      action: 'tests',
    },
  ],
  apkBanner: {
    title: 'Prefer the Android App?',
    description:
      'Install the native Sultanganj Labs Android app on your phone for cloud-synced booking history.',
    buttonText: 'Download APK from GitHub',
    hintText: 'Available in your GitHub repository → Actions tab',
    customUrl: '',
  },
  sections: {
    showAnnouncement: true,
    showHero: true,
    showQuickTiles: true,
    showPackages: true,
    showPhotoCards: true,
    showPopularTests: true,
    showApkBanner: true,
    showCallbackForm: true,
    enableBooking: true,
    enableCallButtons: true,
    enableWhatsappButtons: true,
    enableMapButtons: true,
    showFooterAdminLink: true,
  },
  localities: [
    'Station Road & Railway Chowk',
    'Ajgaibinath Mandir Road & Ganga Ghat',
    'Chowk Bazar & Main Market',
    'Referral Hospital & Krishi Bazar',
    'Abjuganj',
    'Akbarnagar Road',
    'Tilakpur & Mirhatti',
    'Kumarpur & Maheshpur',
    'Masdi & Bhawanathpur',
    'Other Sultanganj Ward (813213)',
  ],
  timeSlots: [
    '6:00 AM - 8:00 AM (Fasting)',
    '8:00 AM - 10:00 AM',
    '10:00 AM - 12:00 PM',
    '12:00 PM - 2:00 PM',
    '4:00 PM - 6:00 PM',
  ],
  dateOptions: ['Today', 'Tomorrow', 'Day After Tomorrow'],
  categories: [
    { key: 'PACKAGES', label: 'Full Body Packages' },
    { key: 'BLOOD', label: 'Blood & CBC' },
    { key: 'DIABETES', label: 'Diabetes' },
    { key: 'LIVER_KIDNEY', label: 'Liver & Kidney' },
    { key: 'THYROID', label: 'Thyroid & Vitamins' },
    { key: 'FEVER_INFECTION', label: 'Fever & Infection' },
    { key: 'HEART_LIPID', label: 'Heart & Lipid' },
  ],
  tests: [
    // Packages
    { id: 'pkg_full_body', name: 'Sultanganj Sampoorna Health Package', hint: 'Poora Shareer Janch (74 Parameters)', category: 'PACKAGES', price: 1299, sample: 'Blood + Urine', report: 'Same Day (6 PM)', fasting: true, params: 74, desc: 'Includes CBC, LFT, KFT, Lipid Profile, Thyroid (T3/T4/TSH), HbA1c, Fasting Sugar, Calcium, Iron & Urine Routine.', isPackage: true, popular: false, active: true },
    { id: 'pkg_fever_complete', name: 'Complete Fever Panel (Bukhar Janch)', hint: 'CBC + Typhoid + Malaria + Dengue + Urine', category: 'PACKAGES', price: 999, sample: 'Blood + Urine', report: '4–6 Hours', fasting: false, params: 34, desc: 'Essential fever diagnostic panel covering CBC, Widal/Typhidot, Malaria Antigen, Dengue NS1, and Urine R/M.', isPackage: true, popular: false, active: true },
    { id: 'pkg_anc_pregnancy', name: 'ANC Pregnancy Profile (Garbhavastha Janch)', hint: 'CBC + Blood Group + Sugar + TSH + VDRL + HIV + HBsAg', category: 'PACKAGES', price: 1150, sample: 'Blood + Urine', report: 'Same Day', fasting: false, params: 32, desc: 'Complete antenatal checkup recommended for expecting mothers in Sultanganj.', isPackage: true, popular: false, active: true },
    { id: 'pkg_senior_wellness', name: 'Senior Citizen Care Package', hint: 'Diabetes + Heart + Kidney + Liver + Vit D + B12', category: 'PACKAGES', price: 1699, sample: 'Blood + Urine', report: 'Same Day', fasting: true, params: 82, desc: 'Comprehensive screening for BP, diabetes, bone strength, thyroid, liver, and kidney health.', isPackage: true, popular: false, active: true },
    { id: 'pkg_diabetic_care', name: 'Diabetes Care Combo', hint: 'HbA1c + Fasting Sugar + KFT + Lipid + Urine Micro', category: 'PACKAGES', price: 899, sample: 'Blood + Urine', report: 'Same Day', fasting: true, params: 28, desc: 'Track 3-month blood sugar control along with kidney and cholesterol protection.', isPackage: true, popular: false, active: true },

    // Blood & CBC
    { id: 'cbc', name: 'Complete Blood Count (CBC)', hint: 'Hb, RBC, WBC, Platelets (Khoon ki janch)', category: 'BLOOD', price: 250, sample: 'Blood (EDTA)', report: '2–3 Hours', fasting: false, params: 24, desc: 'Evaluates hemoglobin, red/white blood cells, and platelet count for infection, anemia, and weakness.', isPackage: false, popular: true, active: true },
    { id: 'hemoglobin', name: 'Hemoglobin (Hb)', hint: 'Khoon ki kami (Anemia) janch', category: 'BLOOD', price: 100, sample: 'Blood (EDTA)', report: '2 Hours', fasting: false, params: 1, desc: 'Quick hemoglobin estimation to check anemia and fatigue.', isPackage: false, popular: false, active: true },
    { id: 'esr', name: 'ESR (Erythrocyte Sedimentation Rate)', hint: 'Shareer me sujan / infection janch', category: 'BLOOD', price: 120, sample: 'Blood (EDTA)', report: '2 Hours', fasting: false, params: 1, desc: 'Detects inflammation and chronic infection activity.', isPackage: false, popular: false, active: true },
    { id: 'blood_group', name: 'Blood Group & Rh Typing', hint: 'Blood Group (ABO & Rh)', category: 'BLOOD', price: 100, sample: 'Blood', report: '1 Hour', fasting: false, params: 2, desc: 'Determines your ABO blood group and Rh factor.', isPackage: false, popular: false, active: true },
    { id: 'platelet_count', name: 'Platelet Count', hint: 'Platelets janch (Dengue / Bukhar)', category: 'BLOOD', price: 150, sample: 'Blood (EDTA)', report: '2 Hours', fasting: false, params: 1, desc: 'Urgent platelet count check for viral fever and dengue monitoring.', isPackage: false, popular: false, active: true },
    { id: 'iron_ferritin', name: 'Iron Studies & Serum Ferritin', hint: 'Iron ki kami aur TIBC janch', category: 'BLOOD', price: 650, sample: 'Blood (Serum)', report: 'Same Day', fasting: true, params: 4, desc: 'Measures serum iron, TIBC, transferrin saturation, and stored ferritin.', isPackage: false, popular: false, active: true },

    // Diabetes
    { id: 'fbs', name: 'Fasting Blood Sugar (FBS)', hint: 'Khali pet sugar ki janch', category: 'DIABETES', price: 80, sample: 'Blood (Fluoride)', report: '2 Hours', fasting: true, params: 1, desc: 'Measures blood glucose after 8–10 hours overnight fasting.', isPackage: false, popular: false, active: true },
    { id: 'ppbs', name: 'Post Prandial Blood Sugar (PPBS)', hint: 'Khana khane ke 2 ghante baad sugar', category: 'DIABETES', price: 80, sample: 'Blood (Fluoride)', report: '2 Hours', fasting: false, params: 1, desc: 'Measures blood sugar exactly 2 hours after a meal.', isPackage: false, popular: false, active: true },
    { id: 'rbs', name: 'Random Blood Sugar (RBS)', hint: 'Kisi bhi samay sugar janch', category: 'DIABETES', price: 80, sample: 'Blood', report: '1 Hour', fasting: false, params: 1, desc: 'Instant blood sugar level check at any time of day.', isPackage: false, popular: false, active: true },
    { id: 'hba1c', name: 'HbA1c (Glycated Hemoglobin)', hint: '3 mahine ka average sugar', category: 'DIABETES', price: 450, sample: 'Blood (EDTA)', report: 'Same Day', fasting: false, params: 2, desc: 'Gold-standard 90-day average blood glucose control test.', isPackage: false, popular: true, active: true },
    { id: 'insulin_fasting', name: 'Fasting Serum Insulin', hint: 'Insulin resistance janch', category: 'DIABETES', price: 550, sample: 'Blood (Serum)', report: 'Same Day', fasting: true, params: 1, desc: 'Measures fasting insulin levels to assess metabolic and PCOD insulin resistance.', isPackage: false, popular: false, active: true },

    // Liver & Kidney
    { id: 'lft', name: 'Liver Function Test (LFT)', hint: 'Piliya (Jaundice), SGOT, SGPT, Bilirubin', category: 'LIVER_KIDNEY', price: 450, sample: 'Blood (Serum)', report: '4 Hours', fasting: false, params: 11, desc: 'Includes Bilirubin Total/Direct/Indirect, SGOT, SGPT, ALP, Total Protein, Albumin & Globulin.', isPackage: false, popular: true, active: true },
    { id: 'kft', name: 'Kidney Function Test (KFT / RFT)', hint: 'Urea, Creatinine, Uric Acid, Electrolytes', category: 'LIVER_KIDNEY', price: 500, sample: 'Blood (Serum)', report: '4 Hours', fasting: false, params: 10, desc: 'Checks Blood Urea, Creatinine, Uric Acid, BUN, Sodium, Potassium, Chloride & Calcium.', isPackage: false, popular: true, active: true },
    { id: 'creatinine', name: 'Serum Creatinine', hint: 'Kidney filtration janch', category: 'LIVER_KIDNEY', price: 150, sample: 'Blood (Serum)', report: '3 Hours', fasting: false, params: 1, desc: 'Key indicator for kidney filtration health.', isPackage: false, popular: false, active: true },
    { id: 'uric_acid', name: 'Serum Uric Acid', hint: 'Jodon me dard / Gathiya janch', category: 'LIVER_KIDNEY', price: 160, sample: 'Blood (Serum)', report: '3 Hours', fasting: false, params: 1, desc: 'Screens for gout, joint pain, and uric acid kidney stones.', isPackage: false, popular: false, active: true },
    { id: 'urine_rm', name: 'Urine Routine & Microscopy (Urine R/M)', hint: 'Peshab ki poori janch (UTI / Sugar)', category: 'LIVER_KIDNEY', price: 120, sample: 'Urine', report: '2 Hours', fasting: false, params: 16, desc: 'Checks urinary tract infection, pus cells, protein, sugar, and crystals.', isPackage: false, popular: false, active: true },
    { id: 'urine_culture', name: 'Urine Culture & Sensitivity', hint: 'UTI bacteria aur sahi dawa ki janch', category: 'LIVER_KIDNEY', price: 500, sample: 'Urine (Sterile)', report: '48 Hours', fasting: false, params: 1, desc: 'Identifies exact bacteria causing urinary infection and effective antibiotics.', isPackage: false, popular: false, active: true },

    // Thyroid & Vitamins
    { id: 'thyroid_profile', name: 'Thyroid Profile (Total T3, T4, TSH)', hint: 'Thyroid ki poori janch', category: 'THYROID', price: 450, sample: 'Blood (Serum)', report: 'Same Day', fasting: false, params: 3, desc: 'Complete thyroid gland assessment including Total T3, Total T4, and TSH.', isPackage: false, popular: true, active: true },
    { id: 'tsh_ultra', name: 'TSH Ultra-Sensitive', hint: 'Thyroid screening TSH', category: 'THYROID', price: 250, sample: 'Blood (Serum)', report: 'Same Day', fasting: false, params: 1, desc: 'Primary screening test for hypothyroidism or hyperthyroidism.', isPackage: false, popular: false, active: true },
    { id: 'vitamin_d', name: 'Vitamin D (25-OH)', hint: 'Haddi aur kamzori janch', category: 'THYROID', price: 850, sample: 'Blood (Serum)', report: 'Same Day', fasting: false, params: 1, desc: 'Measures Vitamin D3 levels for bone pain, immunity, and muscle strength.', isPackage: false, popular: false, active: true },
    { id: 'vitamin_b12', name: 'Vitamin B12', hint: 'Nerve kamzori / jhunjhuni janch', category: 'THYROID', price: 650, sample: 'Blood (Serum)', report: 'Same Day', fasting: false, params: 1, desc: 'Evaluates Vitamin B12 deficiency causing tingling, fatigue, or memory issues.', isPackage: false, popular: false, active: true },
    { id: 'calcium_serum', name: 'Serum Calcium', hint: 'Calcium level janch', category: 'THYROID', price: 150, sample: 'Blood (Serum)', report: '3 Hours', fasting: false, params: 1, desc: 'Checks total blood calcium levels.', isPackage: false, popular: false, active: true },
    { id: 'beta_hcg', name: 'Beta-hCG (Serum Pregnancy Test)', hint: 'Confirm pregnancy blood test', category: 'THYROID', price: 550, sample: 'Blood (Serum)', report: '4 Hours', fasting: false, params: 1, desc: 'Quantitative pregnancy confirmation hormone test.', isPackage: false, popular: false, active: true },

    // Fever & Infection
    { id: 'widal_typhoid', name: 'Typhoid (Widal + Typhidot IgM/IgG)', hint: 'Miyadi bukhar (Typhoid) janch', category: 'FEVER_INFECTION', price: 350, sample: 'Blood (Serum)', report: '3 Hours', fasting: false, params: 2, desc: 'Accurate typhoid fever detection combining Widal and rapid Typhidot card test.', isPackage: false, popular: false, active: true },
    { id: 'dengue_panel', name: 'Dengue Profile (NS1 + IgM + IgG)', hint: 'Dengue fever janch', category: 'FEVER_INFECTION', price: 750, sample: 'Blood (Serum)', report: '3 Hours', fasting: false, params: 3, desc: 'Early and late phase Dengue detection.', isPackage: false, popular: false, active: true },
    { id: 'malaria_antigen', name: 'Malaria Antigen & Slide (MP)', hint: 'Thand lag kar bukhar (Malaria)', category: 'FEVER_INFECTION', price: 250, sample: 'Blood (EDTA)', report: '2 Hours', fasting: false, params: 2, desc: 'Detects P. vivax and P. falciparum malaria parasites.', isPackage: false, popular: false, active: true },
    { id: 'crp', name: 'CRP (C-Reactive Protein)', hint: 'Tez infection aur sujan janch', category: 'FEVER_INFECTION', price: 350, sample: 'Blood (Serum)', report: '3 Hours', fasting: false, params: 1, desc: 'Quantitative inflammation marker for acute bacterial or viral infection.', isPackage: false, popular: false, active: true },
    { id: 'viral_markers', name: 'Viral Screen (HIV I/II, HBsAg, HCV)', hint: 'Operation / Pre-surgery viral janch', category: 'FEVER_INFECTION', price: 750, sample: 'Blood (Serum)', report: '4 Hours', fasting: false, params: 3, desc: 'Pre-operative and routine screening for HIV, Hepatitis B, and Hepatitis C.', isPackage: false, popular: false, active: true },
    { id: 'ra_aso', name: 'RA Factor & ASO Titre', hint: 'Gathiya aur jodon ke dard ki janch', category: 'FEVER_INFECTION', price: 550, sample: 'Blood (Serum)', report: '4 Hours', fasting: false, params: 2, desc: 'Screens for rheumatoid arthritis and post-streptococcal joint pain.', isPackage: false, popular: false, active: true },

    // Heart & Lipid
    { id: 'lipid_profile', name: 'Lipid Profile (Cholesterol)', hint: 'Cholesterol, HDL, LDL, Triglycerides', category: 'HEART_LIPID', price: 450, sample: 'Blood (Serum)', report: '4 Hours', fasting: true, params: 8, desc: 'Measures Total Cholesterol, HDL, LDL, VLDL, and Triglycerides for heart health.', isPackage: false, popular: true, active: true },
    { id: 'troponin_i', name: 'Troponin-I (Cardiac Emergency)', hint: 'Seene me dard / Heart attack marker', category: 'HEART_LIPID', price: 950, sample: 'Blood (Serum)', report: '2 Hours (Urgent)', fasting: false, params: 1, desc: 'Rapid cardiac marker for chest pain evaluation.', isPackage: false, popular: false, active: true },
    { id: 'd_dimer', name: 'D-Dimer', hint: 'Khoon thakka (Clot) janch', category: 'HEART_LIPID', price: 950, sample: 'Blood (Citrate)', report: 'Same Day', fasting: false, params: 1, desc: 'Screens for abnormal blood clotting.', isPackage: false, popular: false, active: true },
    { id: 'ecg_home', name: 'Home ECG (12-Lead)', hint: 'Ghar par ECG dil ki janch', category: 'HEART_LIPID', price: 350, sample: 'Portable ECG', report: 'Instant Print / PDF', fasting: false, params: 12, desc: 'Portable 12-lead ECG performed at your Sultanganj doorstep or lab centre.', isPackage: false, popular: false, active: true },
  ],
};
