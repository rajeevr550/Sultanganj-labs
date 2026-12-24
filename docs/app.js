(() => {
  'use strict';

  const STORAGE_CONFIG_KEY = 'sultanganj_labs_site_config_v1';
  const STORAGE_BOOKINGS_KEY = 'sultanganj_labs_bookings_v1';
  const STORAGE_CART_KEY = 'sultanganj_labs_cart_v1';
  const STORAGE_LANG_KEY = 'sultanganj_labs_lang_v1';
  const STORAGE_PROFILE_KEY = 'sultanganj_labs_customer_profile_v1';

  const I18N = {
    en: {
      toggleBtn: 'हिंदी',
      navHome: 'Home',
      navTests: 'All Tests',
      navBookings: 'Bookings',
      navContact: 'Contact',
      callShort: 'Call',
      bookShort: 'Book',
      step1Title: 'Pick Test',
      step1Sub: 'Select test or package',
      step2Title: 'Choose Time',
      step2Sub: 'Home address & slot',
      step3Title: 'Sample Pickup',
      step3Sub: 'Same-day report',
      needTitle: 'What test do you need?',
      needSub: 'Tap any problem below to see tests instantly',
      needFever: 'Fever / Bukhar',
      needSugar: 'Sugar / Diabetes',
      needThyroid: 'Thyroid & Vitamins',
      needFullBody: 'Full Body Checkup',
      needLiver: 'Liver & Kidney',
      needBlood: 'CBC / Hemoglobin',
      rxTitle: "Have a Doctor's Prescription?",
      rxSub: "Not sure which test to pick? Send a photo of your doctor's parchi on WhatsApp — we will book it for you in 2 minutes.",
      rxBtn: 'Send Parchi on WhatsApp',
      tileCall: 'Call Centre',
      tileWa: 'WhatsApp',
      tileWaSub: 'Instant booking',
      tileMap: 'Directions',
      tileMapSub: 'Google Maps',
      tilePkg: 'Packages',
      tilePkgSub: 'Full body combos',
      popularPkgTitle: 'Popular Health Packages',
      popularPkgSub: 'Bundled diagnostics at affordable Sultanganj rates',
      viewAllTests: 'View all tests →',
      popularTestsTitle: 'Frequently Booked Tests',
      popularTestsSub: 'Tap any test to view preparation or add to booking',
      catalogTitle: 'All Diagnostic Tests',
      catalogSub: 'Search in English or Hindi (e.g. sugar, bukhar, thyroid, piliya)',
      searchPlaceholder: 'Search CBC, Sugar, Thyroid, Dengue, Bukhar...',
      noTestFound: 'No matching tests found',
      noTestSub: 'Try another word or clear your category filter.',
      showAllBtn: 'Show All Tests',
      bookingsTitle: 'My Bookings',
      bookingsSub: 'Saved on this phone. Send on WhatsApp to confirm your time slot.',
      newBookingBtn: '+ New Booking',
      emptyBkTitle: 'No bookings yet',
      emptyBkSub: 'Pick your blood tests or full-body package and book a doorstep pickup in Sultanganj.',
      browseBookBtn: 'Browse Tests & Book',
      phoneLabel: 'Phone / Helpline',
      hoursLabel: 'Daily Hours',
      pinLabel: 'Service Pin Code',
      callNowBtn: 'Call Now',
      openMapsBtn: 'Open Maps',
      copyAddrBtn: 'Copy Address',
      areasTitle: 'Home Sample Collection Areas',
      cbTitle: 'Request a Callback',
      cbSub: 'Need help choosing a test? Send your question directly on WhatsApp.',
      cbNameLabel: 'Your Name *',
      cbPhoneLabel: '10-Digit Mobile Number *',
      cbAreaLabel: 'Locality / Ward',
      cbMsgLabel: 'Message / Test Name *',
      cbSubmitBtn: 'Send Inquiry on WhatsApp',
      proceedBtn: 'Proceed to Book →',
      metaPrice: 'Price',
      metaReport: 'Report Time',
      metaSample: 'Sample',
      metaParams: 'Parameters',
      bookNowShort: 'Book Now',
      bkModalTitle: 'Book Blood Sample Collection',
      addMoreTests: '+ Add / change tests',
      modeHome: 'Home Pickup (Free)',
      modeCentre: 'Visit Lab Centre',
      bkNameLbl: 'Patient Full Name *',
      bkPhoneLbl: '10-Digit Mobile Number *',
      bkDateLbl: 'Preferred Date *',
      bkSlotLbl: 'Preferred Time Slot *',
      bkAreaLbl: 'Sultanganj Locality / Ward *',
      bkAddrLbl: 'Full Address / Landmark *',
      bkNotesLbl: 'Optional Notes (Doctor / Age / Symptoms)',
      rememberHint: 'Your name & address stay saved on this phone for faster next booking.',
      bkConfirmBtn: 'Confirm & Get Booking Slip',
      bkSavedTitle: 'Booking Saved!',
      bkIdLbl: 'Booking ID:',
      bkSavedSub: 'Tap the green WhatsApp button below to confirm your sample pickup time.',
      sendWaBtn: 'Send on WhatsApp (Confirm Slot)',
      copySlipBtn: 'Copy Slip',
      viewBookingsBtn: 'View Bookings',
      addBtn: '+ Add',
      selectedBtn: '✓ Added',
      detailsBtn: 'Details',
      fastingBadge: 'Fasting Req.',
      noFastingBadge: 'No Fasting',
      fastingNoteReq: '8–10 hours overnight fasting required (plain water allowed).',
      fastingNoteNone: 'No fasting required. Sample can be collected any time during lab hours.',
      faqTitle: 'Frequently Asked Questions',
      faqSub: 'Quick answers about home collection, fasting & reports',
      faqQ1: 'Is home blood sample collection free in Sultanganj?',
      faqA1: 'Yes, home sample collection is free across Sultanganj town wards (Pin 813213) starting from 8:00 AM daily.',
      faqQ2: 'How many hours of fasting is required?',
      faqA2: 'Fasting Sugar, Lipid Profile, and full-body packages need 8–12 hours of overnight fasting. Plain drinking water is allowed. CBC, Dengue, Typhoid, and HbA1c need no fasting.',
      faqQ3: 'How quickly will I get my digital report?',
      faqA3: 'Most routine tests (CBC, Sugar, LFT, KFT, Urine, Thyroid) are ready the same day. You receive your report link on WhatsApp and inside Bookings.',
      faqQ4: 'How can I download my lab report online?',
      faqA4: 'Go to Bookings → Check Lab Report Online, enter your Booking ID and registered 10-digit mobile number, and tap View / Download Report.',
      faqQ5: 'What payment options are accepted?',
      faqA5: 'You can pay by Cash or UPI (PhonePe, Google Pay, Paytm) during home sample pickup or at the lab centre. You also get a printed/PDF bill receipt.',
      faqQ6: "I have a doctor's prescription (parchi). How do I book?",
      faqA6: 'Tap "Upload Parchi" on Home to submit a photo of your prescription directly, or send it on WhatsApp — our team will confirm your tests and pickup time quickly.',
    },
    hi: {
      toggleBtn: 'EN',
      navHome: 'होम',
      navTests: 'सभी जांच',
      navBookings: 'बुकिंग',
      navContact: 'संपर्क',
      callShort: 'कॉल',
      bookShort: 'बुक',
      step1Title: 'जांच चुनें',
      step1Sub: 'टेस्ट या पैकेज चुनें',
      step2Title: 'समय चुनें',
      step2Sub: 'पता और स्लॉट डालें',
      step3Title: 'सैंपल पिकअप',
      step3Sub: 'उसी दिन रिपोर्ट',
      needTitle: 'कौन सी जांच करवानी है?',
      needSub: 'नीचे किसी भी समस्या पर टैप करें',
      needFever: 'बुखार (Fever)',
      needSugar: 'शुगर (Diabetes)',
      needThyroid: 'थायरॉइड / कमजोरी',
      needFullBody: 'पूरा शरीर जांच',
      needLiver: 'लिवर व किडनी',
      needBlood: 'खून / CBC जांच',
      rxTitle: 'डॉक्टर की पर्ची है?',
      rxSub: 'टेस्ट समझने में दिक्कत है? WhatsApp पर पर्ची की फोटो भेजें — हम 2 मिनट में बुक कर देंगे।',
      rxBtn: 'WhatsApp पर पर्ची भेजें',
      tileCall: 'कॉल करें',
      tileWa: 'WhatsApp',
      tileWaSub: 'तुरंत बुकिंग',
      tileMap: 'रास्ता देखें',
      tileMapSub: 'Google Maps',
      tilePkg: 'पैकेज',
      tilePkgSub: 'फुल बॉडी जांच',
      popularPkgTitle: 'लोकप्रिय हेल्थ पैकेज',
      popularPkgSub: 'सुलतानगंज में किफायती रेट पर पूरी जांच',
      viewAllTests: 'सभी जांच देखें →',
      popularTestsTitle: 'सबसे ज्यादा होने वाली जांच',
      popularTestsSub: 'जानकारी देखने या जोड़ने के लिए टैप करें',
      catalogTitle: 'सभी ब्लड और पैथोलॉजी जांच',
      catalogSub: 'अंग्रेज़ी या हिंदी में खोजें (जैसे sugar, bukhar, thyroid, piliya)',
      searchPlaceholder: 'CBC, शुगर, थायरॉइड, डेंगू, बुखार खोजें...',
      noTestFound: 'कोई जांच नहीं मिली',
      noTestSub: 'दूसरा नाम लिखें या फ़िल्टर हटाएँ।',
      showAllBtn: 'सभी जांच दिखाएँ',
      bookingsTitle: 'मेरी बुकिंग',
      bookingsSub: 'यह बुकिंग आपके फोन में सेव है। कन्फर्म करने के लिए WhatsApp पर भेजें।',
      newBookingBtn: '+ नई बुकिंग',
      emptyBkTitle: 'अभी कोई बुकिंग नहीं है',
      emptyBkSub: 'अपनी जांच चुनें और घर बैठे सैंपल कलेक्शन बुक करें।',
      browseBookBtn: 'जांच चुनें और बुक करें',
      phoneLabel: 'फोन / हेल्पलाइन',
      hoursLabel: 'समय',
      pinLabel: 'सर्विस पिन कोड',
      callNowBtn: 'अभी कॉल करें',
      openMapsBtn: 'मैप खोलें',
      copyAddrBtn: 'पता कॉपी करें',
      areasTitle: 'घर से सैंपल कलेक्शन एरिया',
      cbTitle: 'कॉल बैक मांगें',
      cbSub: 'कोई सवाल हो तो सीधे WhatsApp पर संदेश भेजें।',
      cbNameLabel: 'आपका नाम *',
      cbPhoneLabel: '10 अंकों का मोबाइल नंबर *',
      cbAreaLabel: 'मोहल्ला / वार्ड',
      cbMsgLabel: 'सवाल / जांच का नाम *',
      cbSubmitBtn: 'WhatsApp पर भेजें',
      proceedBtn: 'बुक करें →',
      metaPrice: 'शुल्क',
      metaReport: 'रिपोर्ट समय',
      metaSample: 'सैंपल',
      metaParams: 'पैरामीटर',
      bookNowShort: 'अभी बुक करें',
      bkModalTitle: 'ब्लड सैंपल कलेक्शन बुक करें',
      addMoreTests: '+ और जांच जोड़ें / बदलें',
      modeHome: 'घर से सैंपल (फ्री)',
      modeCentre: 'लैब सेंटर पर आएँ',
      bkNameLbl: 'मरीज़ का पूरा नाम *',
      bkPhoneLbl: '10 अंकों का मोबाइल नंबर *',
      bkDateLbl: 'तारीख चुनें *',
      bkSlotLbl: 'समय चुनें *',
      bkAreaLbl: 'मोहल्ला / वार्ड (813213) *',
      bkAddrLbl: 'पूरा पता / पहचान *',
      bkNotesLbl: 'कोई खास बात (डॉक्टर / उम्र / समस्या)',
      rememberHint: 'अगली बुकिंग आसान हो इसलिए आपका नाम और पता इस फोन में सेव रहेगा।',
      bkConfirmBtn: 'बुकिंग कन्फर्म करें और पर्ची पाएँ',
      bkSavedTitle: 'बुकिंग सेव हो गई!',
      bkIdLbl: 'बुकिंग आईडी:',
      bkSavedSub: 'सैंपल कलेक्शन टाइम पक्का करने के लिए नीचे WhatsApp बटन दबाएँ।',
      sendWaBtn: 'WhatsApp पर भेजें (कन्फर्म करें)',
      copySlipBtn: 'पर्ची कॉपी करें',
      viewBookingsBtn: 'मेरी बुकिंग देखें',
      addBtn: '+ जोड़ें',
      selectedBtn: '✓ जुड़ा हुआ',
      detailsBtn: 'देखें',
      fastingBadge: 'खाली पेट',
      noFastingBadge: 'खाकर भी',
      fastingNoteReq: 'रात भर 8–10 घंटे खाली पेट रहना ज़रूरी है (सादा पानी पी सकते हैं)।',
      fastingNoteNone: 'खाली पेट रहने की ज़रूरत नहीं है। कभी भी सैंपल दे सकते हैं।',
      faqTitle: 'अक्सर पूछे जाने वाले सवाल (FAQ)',
      faqSub: 'होम कलेक्शन, खाली पेट जांच और रिपोर्ट से जुड़ी जानकारी',
      faqQ1: 'क्या सुल्तानगंज में घर से सैंपल कलेक्शन फ्री है?',
      faqA1: 'जी हाँ, सुल्तानगंज टाउन (पिन 813213) में रोज़ सुबह 8:00 बजे से होम ब्लड सैंपल कलेक्शन बिल्कुल फ्री है।',
      faqQ2: 'जांच के लिए कितने घंटे खाली पेट रहना ज़रूरी है?',
      faqA2: 'फास्टिंग शुगर, लिपिड प्रोफाइल और फुल बॉडी पैकेज के लिए रात भर 8–12 घंटे खाली पेट रहना चाहिए (सादा पानी पी सकते हैं)। CBC, डेंगू, टाइफाइड और HbA1c के लिए खाली पेट ज़रूरी नहीं।',
      faqQ3: 'डिजिटल रिपोर्ट कितनी देर में मिल जाती है?',
      faqA3: 'ज़्यादातर रूटीन जांच (CBC, शुगर, LFT, KFT, यूरिन, थायरॉइड) की रिपोर्ट उसी दिन WhatsApp और वेबसाइट के Bookings सेक्शन में मिल जाती है।',
      faqQ4: 'मैं अपनी रिपोर्ट ऑनलाइन कैसे डाउनलोड करूँ?',
      faqA4: 'वेबसाइट के Bookings टैब में जाएँ, अपनी Booking ID और रजिस्टर्ड 10 अंकों का मोबाइल नंबर डालकर View / Download Report पर क्लिक करें।',
      faqQ5: 'पेमेंट कैसे कर सकते हैं?',
      faqA5: 'सैंपल कलेक्शन के समय या लैब सेंटर पर Cash या UPI (PhonePe, Google Pay, Paytm) दोनों से पेमेंट कर सकते हैं। पक्का बिल PDF भी मिलता है।',
      faqQ6: 'मेरे पास डॉक्टर की पर्ची है, बुकिंग कैसे करूँ?',
      faqA6: 'Home पेज पर "Upload Parchi" दबाकर पर्ची की फोटो सीधे अपलोड करें या WhatsApp पर भेज दें — हमारी टीम तुरंत जांच और पिकअप टाइम कन्फर्म करेगी।',
    },
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function mergeConfig(base, override) {
    if (!override || typeof override !== 'object') return clone(base);
    return {
      ...clone(base),
      ...clone(override),
      branding: { ...base.branding, ...(override.branding || {}) },
      theme: { ...base.theme, ...(override.theme || {}) },
      announcement: { ...base.announcement, ...(override.announcement || {}) },
      hero: { ...base.hero, ...(override.hero || {}) },
      centre: { ...base.centre, ...(override.centre || {}) },
      prescriptionCard: { ...(base.prescriptionCard || {}), ...(override.prescriptionCard || {}) },
      bookingSettings: { ...(base.bookingSettings || {}), ...(override.bookingSettings || {}) },
      invoiceSettings: { ...(base.invoiceSettings || {}), ...(override.invoiceSettings || {}) },
      apkBanner: { ...base.apkBanner, ...(override.apkBanner || {}) },
      sections: { ...base.sections, ...(override.sections || {}) },
      photoCards: Array.isArray(override.photoCards) ? clone(override.photoCards) : clone(base.photoCards),
      steps: Array.isArray(override.steps) ? clone(override.steps) : clone(base.steps || []),
      needTiles: Array.isArray(override.needTiles) ? clone(override.needTiles) : clone(base.needTiles || []),
      trustHighlights: Array.isArray(override.trustHighlights) ? clone(override.trustHighlights) : clone(base.trustHighlights || []),
      faqs: Array.isArray(override.faqs) ? clone(override.faqs) : clone(base.faqs || []),
      localities: Array.isArray(override.localities) ? clone(override.localities) : clone(base.localities),
      timeSlots: Array.isArray(override.timeSlots) ? clone(override.timeSlots) : clone(base.timeSlots),
      dateOptions: Array.isArray(override.dateOptions) ? clone(override.dateOptions) : clone(base.dateOptions),
      categories: Array.isArray(override.categories) ? clone(override.categories) : clone(base.categories),
      tests: Array.isArray(override.tests) ? clone(override.tests) : clone(base.tests),
      reviews: Array.isArray(override.reviews) ? clone(override.reviews) : clone(base.reviews || []),
    };
  }

  function loadConfig() {
    const base = window.SULTANGANJ_DEFAULT_CONFIG;
    try {
      const raw = localStorage.getItem(STORAGE_CONFIG_KEY);
      if (!raw) return clone(base);
      return mergeConfig(base, JSON.parse(raw));
    } catch {
      return clone(base);
    }
  }

  function loadJsonArray(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function loadProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_PROFILE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url, fallback = '') {
    const trimmed = String(url ?? '').trim();
    if (!trimmed) return fallback;
    if (/^(https?:\/\/|assets\/|\.\/)/i.test(trimmed)) return trimmed;
    return fallback;
  }

  let config = loadConfig();
  const activeTests = () => config.tests.filter((t) => t.active !== false);

  const savedLangPref = localStorage.getItem(STORAGE_LANG_KEY);
  const initialLang = savedLangPref === 'hi' || savedLangPref === 'en'
    ? savedLangPref
    : (config.branding?.defaultLang === 'hi' ? 'hi' : 'en');

  const state = {
    lang: initialLang,
    tab: 'home',
    category: 'ALL',
    search: '',
    cart: loadJsonArray(STORAGE_CART_KEY),
    bookings: loadJsonArray(STORAGE_BOOKINGS_KEY),
    collectionMode: 'Home Sample Collection',
    detailTestId: null,
    lastSlipText: '',
  };

  function tr(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
  }

  function applyLanguage() {
    document.documentElement.lang = state.lang === 'hi' ? 'hi' : 'en';
    document.getElementById('langToggleBtn').textContent = tr('toggleBtn');
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (I18N[state.lang][key] !== undefined) el.textContent = I18N[state.lang][key];
    });
    document.getElementById('testSearchInput').placeholder = tr('searchPlaceholder');
    renderDynamicSections();
    renderCategoryChips();
    renderAllCatalogs();
    updateCartUI();
  }

  function categoryLabel(key) {
    if (key === 'ALL') return state.lang === 'hi' ? 'सभी जांच' : 'All Tests';
    const found = config.categories.find((c) => c.key === key);
    return found ? found.label : key;
  }

  function getSelectedTests() {
    const map = new Map(activeTests().map((t) => [t.id, t]));
    return state.cart.map((id) => map.get(id)).filter(Boolean);
  }

  function whatsappUrl(message) {
    const digits = String(config.centre.whatsappNumber || '919801234567').replace(/\D/g, '');
    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  }

  function formatSlip(booking) {
    const lines = [
      `${config.branding.name || 'Sultanganj Labs'} — Booking Slip`,
      `Booking ID: ${booking.id}`,
      `Patient: ${booking.patientName}`,
      `Mobile: ${booking.phone}`,
      `Mode: ${booking.mode}`,
      `Schedule: ${booking.date} · ${booking.slot}`,
    ];
    if (booking.mode === 'Home Sample Collection') {
      lines.push(`Locality: ${booking.locality}`);
      lines.push(`Address: ${booking.address}`);
    } else {
      lines.push(`Centre: ${config.centre.address}`);
    }
    lines.push('Tests:');
    (booking.tests || []).forEach((t) => {
      lines.push(`- ${t.name} (₹${t.price})`);
    });
    lines.push(`Total: ₹${booking.total}`);
    if (booking.notes) lines.push(`Notes: ${booking.notes}`);
    return lines.join('\n');
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch {
      showToast('Please copy manually.');
    }
    document.body.removeChild(ta);
  }

  function applyThemeAndContent() {
    const r = document.documentElement.style;
    if (config.theme.primaryColor) r.setProperty('--teal', config.theme.primaryColor);
    if (config.theme.primaryDark) r.setProperty('--teal-dark', config.theme.primaryDark);
    if (config.theme.accentColor) r.setProperty('--coral', config.theme.accentColor);
    if (config.theme.whatsappColor) r.setProperty('--whatsapp', config.theme.whatsappColor);
    if (config.theme.backgroundColor) r.setProperty('--bg', config.theme.backgroundColor);
    const metaTheme = document.getElementById('metaThemeColor');
    if (metaTheme && config.theme.primaryColor) metaTheme.setAttribute('content', config.theme.primaryColor);

    const brandName = config.branding.name || 'Sultanganj Labs';
    document.title = `Best Pathology Lab & Blood Test in Sultanganj | ${brandName}`;
    document.getElementById('brandTitleText').textContent = brandName;
    document.getElementById('brandSubText').textContent = config.branding.subtitle || '';
    document.getElementById('footerBrandName').textContent = brandName;
    document.getElementById('footerTagline').textContent = config.branding.footerTagline || config.centre.address;
    document.getElementById('contactHeading').textContent = `Contact ${brandName}`;
    const logoUrl = safeUrl(config.branding.logoUrl, 'assets/logo.jpg');
    document.getElementById('brandLogoImg').src = logoUrl;
    const favEl = document.getElementById('faviconLink');
    if (favEl && config.branding.logoUrl && config.branding.logoUrl !== 'assets/logo.jpg') {
      favEl.href = logoUrl;
    }

    const annEl = document.getElementById('announcementBar');
    const showAnn = config.sections.showAnnouncement !== false && config.announcement.enabled && config.announcement.text;
    annEl.classList.toggle('hidden', !showAnn);
    if (showAnn) {
      annEl.className = `announcement-bar tone-${config.announcement.tone || 'info'}`;
      annEl.textContent = config.announcement.text;
    }

    document.getElementById('heroBadgeText').textContent = config.hero.badge || '';
    document.getElementById('heroTitlePrefix').textContent = config.hero.titlePrefix || '';
    document.getElementById('heroTitleAccent').textContent = config.hero.titleAccent || '';
    document.getElementById('heroDescText').textContent = config.hero.description || '';
    document.getElementById('heroBookBtn').textContent = config.hero.primaryCta || 'Book Home Collection';
    document.getElementById('heroBrowseBtn').textContent = config.hero.secondaryCta || 'Browse All Tests';
    document.getElementById('heroImg').src = safeUrl(config.hero.imageUrl, 'assets/hero.jpg');
    document.getElementById('heroLocTitle').textContent = config.hero.locationTitle || '';
    document.getElementById('heroLocSub').textContent = config.hero.locationSub || '';
    document.getElementById('heroStat1Val').textContent = config.hero.stat1Value || `${activeTests().length}+`;
    document.getElementById('heroStat1Lbl').textContent = config.hero.stat1Label || '';
    document.getElementById('heroStat2Val').textContent = config.hero.stat2Value || '';
    document.getElementById('heroStat2Lbl').textContent = config.hero.stat2Label || '';
    document.getElementById('heroStat3Val').textContent = config.hero.stat3Value || '';
    document.getElementById('heroStat3Lbl').textContent = config.hero.stat3Label || '';

    const telHref = `tel:${String(config.centre.phoneDigits || '+919801234567').replace(/[^\d+]/g, '')}`;
    const mapsUrl = safeUrl(config.centre.mapsUrl, 'https://www.google.com/maps/search/?api=1&query=Sultanganj,+Bhagalpur,+Bihar+813213');
    const waIntro = whatsappUrl(`Namaste ${brandName}, mujhe blood test ki jankari chahiye.`);
    const waRx = whatsappUrl(`Namaste ${brandName}, main apni doctor ki parchi bhej raha/rahi hoon. Kripya test aur charge bataye.`);

    document.getElementById('centreNameHeading').textContent = config.centre.name || brandName;
    document.getElementById('centreAddressText').textContent = config.centre.address || '';
    document.getElementById('contactSubheading').textContent = config.branding.subtitle || config.centre.pinCode || '';
    document.getElementById('centreHoursText').textContent = config.centre.hours || '';
    document.getElementById('centrePinText').textContent = config.centre.pinCode || '';
    document.getElementById('bookingModalSub').textContent = config.branding.subtitle || config.centre.pinCode || '';

    document.getElementById('quickCallSub').textContent = config.centre.phoneDisplay || '';
    document.getElementById('topCallBtn').href = telHref;
    document.getElementById('quickCallTile').href = telHref;
    document.getElementById('contactCallBtn').href = telHref;
    document.getElementById('centrePhoneLink').href = telHref;
    document.getElementById('centrePhoneLink').textContent = config.centre.phoneDisplay || '';
    document.getElementById('footerPhoneLink').href = telHref;
    document.getElementById('footerPhoneLink').textContent = config.centre.phoneDisplay || '';

    document.getElementById('quickWhatsappLink').href = waIntro;
    document.getElementById('contactWaBtn').href = waIntro;
    document.getElementById('footerWaLink').href = waIntro;
    document.getElementById('rxWhatsappBtn').href = waRx;

    document.getElementById('quickMapsLink').href = mapsUrl;
    document.getElementById('contactMapBtn').href = mapsUrl;
    document.getElementById('footerMapLink').href = mapsUrl;

    const pcGrid = document.getElementById('homePhotoCardsGrid');
    pcGrid.innerHTML = (config.photoCards || [])
      .map(
        (pc) => `
          <article class="feature-photo-card">
            <div class="feature-photo-media">
              <img src="${escapeHtml(safeUrl(pc.imageUrl, 'assets/home-collection.jpg'))}" alt="${escapeHtml(pc.title)}" width="720" height="538" loading="lazy" decoding="async" />
              <span class="chip chip-${escapeHtml(pc.chipTone || 'teal')} feature-photo-chip">${escapeHtml(pc.chip)}</span>
            </div>
            <div class="feature-photo-body">
              <h3>${escapeHtml(pc.title)}</h3>
              <p>${escapeHtml(pc.description)}</p>
              <button class="btn ${pc.action === 'book' ? 'btn-primary' : 'btn-outline'} btn-sm" type="button" data-card-action="${escapeHtml(pc.action || 'tests')}">
                ${escapeHtml(pc.buttonText || 'Learn More')}
              </button>
            </div>
          </article>
        `
      )
      .join('');

    document.getElementById('apkTitle').textContent = config.apkBanner.title || '';
    document.getElementById('apkDesc').textContent = config.apkBanner.description || '';
    const apkLink = document.getElementById('githubApkLink');
    const apkHint = document.getElementById('githubApkHint');
    apkLink.textContent = config.apkBanner.buttonText || 'Download APK';
    apkHint.textContent = config.apkBanner.hintText || '';
    if (config.apkBanner.customUrl) {
      apkLink.href = safeUrl(config.apkBanner.customUrl);
      apkLink.classList.remove('hidden');
      apkHint.classList.add('hidden');
    } else {
      detectGitHubApkLink();
    }

    const s = config.sections || {};
    document.getElementById('sectionHero').classList.toggle('hidden', s.showHero === false);
    const stepsEl = document.getElementById('sectionSteps');
    if (stepsEl) stepsEl.classList.toggle('hidden', s.showSteps === false);
    const needsEl = document.getElementById('sectionNeeds');
    if (needsEl) needsEl.classList.toggle('hidden', s.showNeedTiles === false);
    document.getElementById('sectionQuickTiles').classList.toggle('hidden', s.showQuickTiles === false);
    document.getElementById('sectionPackages').classList.toggle('hidden', s.showPackages === false);
    document.getElementById('homePhotoCardsGrid').classList.toggle('hidden', s.showPhotoCards === false);
    document.getElementById('sectionPopularTests').classList.toggle('hidden', s.showPopularTests === false);
    const trustEl = document.getElementById('sectionTrustHighlights');
    if (trustEl) trustEl.classList.toggle('hidden', s.showTrustHighlights === false);
    const faqEl = document.getElementById('sectionFaq');
    if (faqEl) faqEl.classList.toggle('hidden', s.showFaq === false);
    document.getElementById('apkBanner').classList.toggle('hidden', s.showApkBanner === false);
    document.getElementById('callbackCardSection').classList.toggle('hidden', s.showCallbackForm === false);
    const lookupCard = document.getElementById('reportLookupCard');
    if (lookupCard) lookupCard.classList.toggle('hidden', s.showReportLookup === false);
    const areasBox = document.getElementById('areasBox');
    if (areasBox) areasBox.classList.toggle('hidden', s.showAreasList === false);
    const langBtn = document.getElementById('langToggleBtn');
    if (langBtn) langBtn.classList.toggle('hidden', s.enableLanguageToggle === false);
    const copyAddrBtn = document.getElementById('copyAddressBtn');
    if (copyAddrBtn) copyAddrBtn.classList.toggle('hidden', s.enableCopyAddress === false);
    const pwaBtn = document.getElementById('pwaInstallBtn');
    if (pwaBtn && s.enablePwaInstall === false) pwaBtn.classList.add('hidden');

    // Prescription / Parchi card controls
    const rxCard = document.getElementById('rxHelpCard');
    const rxUploadBtn = document.getElementById('openRxUploadBtn');
    const rxWaBtn = document.getElementById('rxWhatsappBtn');
    const rxShowUpload = s.showPrescriptionUpload !== false;
    const waOn = s.enableWhatsappButtons !== false;
    if (rxUploadBtn) rxUploadBtn.classList.toggle('hidden', !rxShowUpload);
    if (rxWaBtn) rxWaBtn.classList.toggle('hidden', !waOn);
    if (rxCard) rxCard.classList.toggle('hidden', !rxShowUpload && !waOn);

    // Booking mode availability (Home Pickup vs Lab Centre Visit)
    const allowHome = s.enableHomeCollection !== false;
    const allowCentre = s.enableCentreVisit !== false;
    const homeBtn = document.getElementById('modeHomeBtn');
    const centreBtn = document.getElementById('modeCentreBtn');
    const modeToggleEl = document.getElementById('bookingModeToggle');
    if (homeBtn) homeBtn.classList.toggle('hidden', !allowHome);
    if (centreBtn) centreBtn.classList.toggle('hidden', !allowCentre);
    if (modeToggleEl) modeToggleEl.classList.toggle('hidden', !allowHome && !allowCentre);
    if (!allowHome && allowCentre) state.collectionMode = 'Lab Centre Visit';
    else if (allowHome && !allowCentre) state.collectionMode = 'Home Sample Collection';
    document.querySelectorAll('.mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === state.collectionMode));
    const homeFields = document.getElementById('homeAddressFields');
    if (homeFields) homeFields.classList.toggle('hidden', state.collectionMode !== 'Home Sample Collection');

    const bkNotes = document.getElementById('bkNotes');
    if (bkNotes && config.bookingSettings?.notesPlaceholder) {
      bkNotes.placeholder = config.bookingSettings.notesPlaceholder;
    }

    // Real admin-added patient reviews (hidden when empty)
    const revSection = document.getElementById('sectionReviews');
    const revGrid = document.getElementById('homeReviewsGrid');
    const reviewsList = Array.isArray(config.reviews) ? config.reviews : [];
    const showReviews = s.showReviews !== false && reviewsList.length > 0;
    if (revSection && revGrid) {
      revSection.classList.toggle('hidden', !showReviews);
      if (showReviews) {
        revGrid.innerHTML = reviewsList
          .slice(0, 12)
          .map((rv) => {
            const rating = Math.max(1, Math.min(5, Math.round(Number(rv.rating) || 5)));
            const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
            return `
              <article class="review-card">
                <div class="review-stars" aria-label="${rating} out of 5 stars">${stars}</div>
                <p class="review-comment">"${escapeHtml(rv.comment || '')}"</p>
                <div class="review-author">
                  <strong>${escapeHtml(rv.name || 'Patient')}</strong>
                  ${rv.area ? `<span>${escapeHtml(rv.area)}</span>` : ''}
                </div>
              </article>
            `;
          })
          .join('');
      } else {
        revGrid.innerHTML = '';
      }
    }

    const bookOn = s.enableBooking !== false;
    document.getElementById('topCartBtn').classList.toggle('hidden', !bookOn);
    document.getElementById('heroBookBtn').classList.toggle('hidden', !bookOn);
    document.getElementById('desktopBookingsNav').classList.toggle('hidden', !bookOn);
    document.getElementById('mobileBookingsNav').classList.toggle('hidden', !bookOn);
    document.getElementById('detailModalFooter').classList.toggle('hidden', !bookOn);

    const callOn = s.enableCallButtons !== false;
    document.getElementById('topCallBtn').classList.toggle('hidden', !callOn);
    document.getElementById('quickCallTile').classList.toggle('hidden', !callOn);
    document.getElementById('contactCallBtn').classList.toggle('hidden', !callOn);
    document.getElementById('footerPhoneLink').classList.toggle('hidden', !callOn);

    document.getElementById('quickWhatsappLink').classList.toggle('hidden', !waOn);
    document.getElementById('contactWaBtn').classList.toggle('hidden', !waOn);
    document.getElementById('footerWaLink').classList.toggle('hidden', !waOn);

    const mapOn = s.enableMapButtons !== false;
    document.getElementById('quickMapsLink').classList.toggle('hidden', !mapOn);
    document.getElementById('contactMapBtn').classList.toggle('hidden', !mapOn);
    document.getElementById('footerMapLink').classList.toggle('hidden', !mapOn);

    const sep1 = document.getElementById('footerSep1');
    const sep2 = document.getElementById('footerSep2');
    if (sep1) sep1.classList.toggle('hidden', !callOn || !waOn);
    if (sep2) sep2.classList.toggle('hidden', !waOn || !mapOn);
  }

  function renderDynamicSections() {
    // 1. Steps Strip
    const stepsEl = document.getElementById('sectionSteps');
    if (stepsEl && Array.isArray(config.steps) && config.steps.length > 0 && state.lang !== 'hi') {
      stepsEl.innerHTML = config.steps
        .map(
          (st, idx) => `
            <div class="step-pill">
              <span class="step-num">${idx + 1}</span>
              <div>
                <strong>${escapeHtml(st.title || '')}</strong>
                <span>${escapeHtml(st.sub || '')}</span>
              </div>
            </div>
          `
        )
        .join('');
    }

    // 2. Quick Need Tiles
    const needGridEl = document.getElementById('needGrid');
    if (needGridEl && Array.isArray(config.needTiles) && config.needTiles.length > 0) {
      needGridEl.innerHTML = config.needTiles
        .map(
          (nt) => `
            <button class="need-tile" type="button" data-quick-cat="${escapeHtml(nt.category || 'ALL')}">
              <span class="need-emoji" aria-hidden="true">${escapeHtml(nt.emoji || '🧪')}</span>
              <strong>${escapeHtml(nt.title || '')}</strong>
              <span>${escapeHtml(nt.sub || '')}</span>
            </button>
          `
        )
        .join('');
    }

    // 3. Prescription Card Copy (in English mode or when customized)
    if (config.prescriptionCard && state.lang !== 'hi') {
      const rxT = document.getElementById('rxCardTitle');
      const rxS = document.getElementById('rxCardSub');
      const rxU = document.getElementById('openRxUploadBtn');
      const rxW = document.getElementById('rxWhatsappBtn');
      if (rxT && config.prescriptionCard.title) rxT.textContent = config.prescriptionCard.title;
      if (rxS && config.prescriptionCard.subtitle) rxS.textContent = config.prescriptionCard.subtitle;
      if (rxU && config.prescriptionCard.uploadBtnText) rxU.textContent = config.prescriptionCard.uploadBtnText;
      if (rxW && config.prescriptionCard.whatsappBtnText) rxW.textContent = config.prescriptionCard.whatsappBtnText;
    }

    // 4. Trust Highlights
    const trustEl = document.getElementById('sectionTrustHighlights');
    if (trustEl && Array.isArray(config.trustHighlights) && config.trustHighlights.length > 0) {
      trustEl.innerHTML = config.trustHighlights
        .map(
          (th) => `
            <div class="trust-hl-card">
              <span class="trust-hl-icon" aria-hidden="true">${escapeHtml(th.icon || '✓')}</span>
              <div>
                <strong>${escapeHtml(th.title || '')}</strong>
                <span>${escapeHtml(th.sub || '')}</span>
              </div>
            </div>
          `
        )
        .join('');
    }

    // 5. Bilingual FAQs
    const faqListEl = document.getElementById('faqList');
    if (faqListEl && Array.isArray(config.faqs) && config.faqs.length > 0) {
      faqListEl.innerHTML = config.faqs
        .map((fq) => {
          const q = state.lang === 'hi' ? (fq.qHi || fq.qEn || '') : (fq.qEn || fq.qHi || '');
          const a = state.lang === 'hi' ? (fq.aHi || fq.aEn || '') : (fq.aEn || fq.aHi || '');
          return `
            <details class="faq-item">
              <summary>${escapeHtml(q)}</summary>
              <p>${escapeHtml(a)}</p>
            </details>
          `;
        })
        .join('');
    }
  }

  let allTestsDirty = true;
  let cachedSearchConfigRef = null;
  let cachedSearchLang = null;

  function ensureTestSearchIndex(list) {
    if (cachedSearchConfigRef === config && cachedSearchLang === state.lang) return;
    for (let i = 0; i < list.length; i += 1) {
      const t = list[i];
      const offerLabel = String(t.offerLabel || '').trim();
      t._searchBlob = `${t.name || ''}\n${t.hint || ''}\n${t.desc || ''}\n${offerLabel}\n${categoryLabel(t.category)}`.toLowerCase();
    }
    cachedSearchConfigRef = config;
    cachedSearchLang = state.lang;
  }

  function renderAllTestsGrid() {
    const filtered = getFilteredTests();
    document.getElementById('allTestsGrid').innerHTML = filtered.map(renderTestCard).join('');
    const labelUnit = state.lang === 'hi' ? 'जांच' : (filtered.length === 1 ? 'test' : 'tests');
    document.getElementById('testsCountLabel').textContent = `${filtered.length} ${labelUnit}`;
    document.getElementById('noTestsState').classList.toggle('hidden', filtered.length > 0);
    allTestsDirty = false;
  }

  function scheduleAllTestsRender() {
    allTestsDirty = true;
    if (state.tab === 'tests') {
      renderAllTestsGrid();
      return;
    }
    const defer = window.requestIdleCallback || ((fn) => setTimeout(fn, 48));
    defer(() => {
      if (allTestsDirty) renderAllTestsGrid();
    });
  }

  function switchTab(tabName) {
    state.tab = tabName;
    if (tabName === 'tests' && allTestsDirty) {
      renderAllTestsGrid();
    }
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${tabName}`));
    document.querySelectorAll('[data-tab]').forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === tabName));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (tabName === 'bookings') checkReportsForMyBookings(false);
  }

  function syncCardSelectionInDom(testId, isSelected) {
    const addLabel = tr('addBtn');
    const selLabel = tr('selectedBtn');
    document.querySelectorAll('[data-toggle-cart]').forEach((btn) => {
      if (btn.dataset.toggleCart !== testId) return;
      if (btn.classList.contains('btn')) {
        btn.classList.toggle('btn-primary', isSelected);
        btn.classList.toggle('btn-outline', !isSelected);
        btn.textContent = isSelected ? selLabel : addLabel;
        const card = btn.closest('.test-card');
        if (card) card.classList.toggle('selected', isSelected);
      }
    });
  }

  function toggleCart(testId) {
    const idx = state.cart.indexOf(testId);
    const test = activeTests().find((t) => t.id === testId);
    let isNowSelected = idx === -1;
    if (idx === -1) {
      if (!test) return;
      state.cart.push(testId);
      showToast(state.lang === 'hi' ? `जुड़ गया: ${test.name}` : `Added: ${test.name}`);
    } else {
      state.cart.splice(idx, 1);
      if (test) showToast(state.lang === 'hi' ? `हटाया गया: ${test.name}` : `Removed: ${test.name}`);
    }
    saveJson(STORAGE_CART_KEY, state.cart);
    syncCardSelectionInDom(testId, isNowSelected);
    updateCartUI();
    renderBookingSummary();
  }

  function getOfferInfo(test) {
    const price = Math.max(0, parseInt(test.price, 10) || 0);
    const rawMrp = Math.max(0, parseInt(test.originalPrice, 10) || 0);
    const mrp = rawMrp > price ? rawMrp : 0;
    const active = Boolean(test.isSpecialOffer) || mrp > price;
    const savings = mrp > price ? mrp - price : 0;
    const pct = mrp > price ? Math.min(99, Math.max(1, Math.round((savings * 100) / mrp))) : 0;
    const label = String(test.offerLabel || '').trim() || (state.lang === 'hi' ? 'स्पेशल ऑफर' : 'Special Offer');
    const note = String(test.offerNote || '').trim();
    return { active, mrp, savings, pct, label, note };
  }

  function renderTestCard(test) {
    const isSelected = state.cart.includes(test.id);
    const offer = getOfferInfo(test);
    const fastingBadge = test.fasting
      ? `<span class="chip chip-amber">${escapeHtml(tr('fastingBadge'))}</span>`
      : `<span class="chip chip-green">${escapeHtml(tr('noFastingBadge'))}</span>`;
    const pkgBadge = test.isPackage
      ? '<span class="chip chip-coral">Package</span>'
      : `<span class="chip chip-teal">${escapeHtml(categoryLabel(test.category))}</span>`;
    const offerBadge = offer.active
      ? `<span class="chip chip-offer">🏷 ${escapeHtml(offer.pct > 0 ? `${offer.label} • ${offer.pct}% OFF` : offer.label)}</span>`
      : '';
    const offerNoteHtml = offer.active && offer.note
      ? `<p class="offer-note">${escapeHtml(offer.note)}</p>`
      : '';
    const mrpHtml = offer.mrp > 0
      ? `<span class="price-mrp">₹${offer.mrp}</span>`
      : '';

    const actionBtn = config.sections.enableBooking !== false
      ? `<button type="button" class="btn btn-sm ${isSelected ? 'btn-primary' : 'btn-outline'}" data-toggle-cart="${escapeHtml(test.id)}">${isSelected ? escapeHtml(tr('selectedBtn')) : escapeHtml(tr('addBtn'))}</button>`
      : `<button type="button" class="btn btn-sm btn-outline" data-detail="${escapeHtml(test.id)}">${escapeHtml(tr('detailsBtn'))}</button>`;

    const cardClasses = [
      'test-card',
      test.isPackage ? 'test-card--package' : '',
      offer.active ? 'test-card--offer' : '',
      isSelected ? 'selected' : '',
    ].filter(Boolean).join(' ');

    return `
      <article class="${cardClasses}">
        <div class="test-card-top" data-detail="${escapeHtml(test.id)}" role="button" tabindex="0">
          <div class="badge-row">
            ${offerBadge}
            ${pkgBadge}
            ${fastingBadge}
          </div>
          <h3>${escapeHtml(test.name)}</h3>
          <p class="hindi-hint">${escapeHtml(test.hint)}</p>
          <div class="test-meta">
            <span>⏱ ${escapeHtml(test.report)}</span>
            <span>🧪 ${escapeHtml(test.params)} param${test.params > 1 ? 's' : ''}</span>
          </div>
          ${offerNoteHtml}
        </div>
        <div class="test-card-footer">
          <div class="price-block">
            <div class="price-value-row">
              <span class="price-value">₹${Number(test.price) || 0}</span>
              ${mrpHtml}
            </div>
            <span class="price-label">${escapeHtml(test.sample)}</span>
          </div>
          ${actionBtn}
        </div>
      </article>
    `;
  }

  function renderCategoryChips() {
    const hasOffers = activeTests().some((t) => getOfferInfo(t).active);
    if (!hasOffers && state.category === 'OFFERS') {
      state.category = 'ALL';
    }
    const allCats = [
      { key: 'ALL', label: state.lang === 'hi' ? 'सभी जांच' : 'All Tests' },
      ...(hasOffers ? [{ key: 'OFFERS', label: state.lang === 'hi' ? '🏷 स्पेशल ऑफर' : '🏷 Special Offers' }] : []),
      ...config.categories,
    ];
    const container = document.getElementById('categoryChips');
    container.innerHTML = allCats
      .map(
        (cat) => `
          <button
            type="button"
            class="cat-chip ${state.category === cat.key ? 'active' : ''}"
            data-category="${escapeHtml(cat.key)}"
            role="tab"
            aria-selected="${state.category === cat.key}"
          >
            ${escapeHtml(cat.label)}
          </button>
        `
      )
      .join('');
  }

  function getFilteredTests() {
    const q = state.search.trim().toLowerCase();
    const list = activeTests();
    if (q) ensureTestSearchIndex(list);
    return list.filter((t) => {
      if (state.category === 'OFFERS') {
        if (!getOfferInfo(t).active) return false;
      } else if (state.category !== 'ALL' && t.category !== state.category) {
        return false;
      }
      if (!q) return true;
      return (t._searchBlob || '').includes(q);
    });
  }

  function renderAllCatalogs() {
    const list = activeTests();
    const maxPkgs = Math.max(1, Math.min(12, Number(config.bookingSettings?.maxHomePackages) || 3));
    const maxPopular = Math.max(1, Math.min(20, Number(config.bookingSettings?.maxHomePopularTests) || 6));
    const pkgs = list.filter((t) => t.isPackage).slice(0, maxPkgs);
    document.getElementById('homePackagesGrid').innerHTML = pkgs.map(renderTestCard).join('');

    const popular = list.filter((t) => t.popular);
    const popularFallback = (popular.length > 0 ? popular : list.filter((t) => !t.isPackage)).slice(0, maxPopular);
    document.getElementById('homePopularTestsGrid').innerHTML = popularFallback.map(renderTestCard).join('');

    scheduleAllTestsRender();
  }

  function computeCollectionFee(subtotal, mode) {
    if (mode !== 'Home Sample Collection') return 0;
    const fee = Math.max(0, Number(config.bookingSettings?.homeCollectionFee) || 0);
    const minFree = Math.max(0, Number(config.bookingSettings?.freePickupMinAmount) || 0);
    if (fee <= 0) return 0;
    if (minFree > 0 && subtotal >= minFree) return 0;
    return fee;
  }

  function updateCartUI() {
    const selected = getSelectedTests();
    const count = selected.length;
    const total = selected.reduce((sum, t) => sum + (Number(t.price) || 0), 0);

    document.getElementById('topCartCount').textContent = String(count);
    const bar = document.getElementById('floatingCartBar');
    bar.classList.toggle('hidden', count === 0 || config.sections.enableBooking === false);
    const countLabel = state.lang === 'hi' ? `${count} जांच चुनी गई` : `${count} test${count === 1 ? '' : 's'} selected`;
    document.getElementById('cartBarCount').textContent = countLabel;
    document.getElementById('cartBarTotal').textContent = `₹${total}`;
  }

  function statusBadgeClass(status) {
    if (status === 'Confirmed' || status === 'Completed') return 'chip-green';
    if (status === 'Sample Collected') return 'chip-teal';
    if (status === 'Cancelled') return 'chip-coral';
    return 'chip-amber';
  }

  function updateBookingsUI() {
    const count = state.bookings.length;
    const deskBadge = document.getElementById('desktopBookingBadge');
    const mobBadge = document.getElementById('mobileBookingBadge');
    deskBadge.textContent = String(count);
    mobBadge.textContent = String(count);
    deskBadge.classList.toggle('hidden', count === 0);
    mobBadge.classList.toggle('hidden', count === 0);

    const listEl = document.getElementById('bookingsList');
    const emptyEl = document.getElementById('emptyBookingsState');
    emptyEl.classList.toggle('hidden', count > 0);

    if (count === 0) {
      listEl.innerHTML = '';
      return;
    }

    listEl.innerHTML = state.bookings
      .map((bk) => {
        const slip = formatSlip(bk);
        const rptId = bk.reportKey || '';
        const reportData = rptId ? reportCache.get(rptId) : null;
        const rptCount = reportData ? (reportData.files?.length || 1) : 0;
        const st = reportData ? (rptCount > 1 ? `Report Ready (${rptCount} files)` : 'Report Ready') : (bk.status || 'Pending');
        const badgeCls = reportData ? 'report-ready-chip' : statusBadgeClass(st);
        const testChips = (bk.tests || [])
          .map((t) => `<span class="chip chip-muted">${escapeHtml(t.name)} (₹${Number(t.price) || 0})</span>`)
          .join('');
        return `
          <article class="booking-card">
            <div class="booking-head">
              <div>
                <span class="chip ${badgeCls}">${escapeHtml(st)}</span>
                <h3>${escapeHtml(bk.patientName)} · ${escapeHtml(bk.id)}</h3>
              </div>
              <strong class="price-value">₹${Number(bk.total) || 0}</strong>
            </div>
            <div class="booking-tests">${testChips}</div>
            <div class="booking-meta">
              <div><strong>Mode:</strong> ${escapeHtml(bk.mode)}</div>
              <div><strong>Slot:</strong> ${escapeHtml(bk.date)} · ${escapeHtml(bk.slot)}</div>
              <div><strong>Mobile:</strong> ${escapeHtml(bk.phone)}</div>
              ${bk.mode === 'Home Sample Collection' ? `<div><strong>Area:</strong> ${escapeHtml(bk.locality)}</div>` : ''}
              ${rptId ? `<div><strong>Report ID:</strong> ${escapeHtml(rptId)}</div>` : ''}
            </div>
            <div class="action-btn-group">
              ${reportData ? `<button class="btn btn-primary btn-sm" type="button" data-open-report="${escapeHtml(rptId)}">${rptCount > 1 ? `View / Download Reports (${rptCount})` : 'View / Download Report'}</button>` : ''}
              ${config.sections?.showBillReceipt !== false ? `<button class="btn btn-outline btn-sm" type="button" data-open-bill="${escapeHtml(bk.id)}">Bill / Receipt</button>` : ''}
              ${config.sections.enableWhatsappButtons !== false ? `<a class="btn btn-whatsapp btn-sm" href="${escapeHtml(whatsappUrl(slip))}" target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>` : ''}
              <button class="btn btn-outline btn-sm" type="button" data-copy-booking="${escapeHtml(bk.id)}">Copy Slip</button>
              <button class="btn btn-danger-ghost btn-sm" type="button" data-delete-booking="${escapeHtml(bk.id)}">Remove</button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  const FIRESTORE_PROJECT_ID = 'gen-lang-client-0835277685';
  const FIRESTORE_DB_ID = 'ai-studio-android-sultanga-4964c214-72ea-41d1-a7a3-866e4a3721a4';
  const reportCache = new Map();
  let activeReportBlobUrl = null;
  let reportsCheckInFlight = false;

  function generateReportKey() {
    const bytes = new Uint8Array(12);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
    }
    return 'rpt_' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  function extractStringList(fieldVal) {
    const values = fieldVal?.arrayValue?.values;
    if (!Array.isArray(values)) return [];
    return values.map((v) => v?.stringValue || '').filter(Boolean);
  }

  function decodeFirestoreReportDoc(doc) {
    const f = doc && doc.fields;
    if (!f) return null;
    const fileIds = extractStringList(f.fileIds);
    const fileNames = extractStringList(f.fileNames);
    const base = {
      bookingCode: f.bookingCode?.stringValue || '',
      patientName: f.patientName?.stringValue || 'Patient',
      phone: f.phone?.stringValue || '',
      fileIds,
      fileNames,
      fileCount: Number(f.fileCount?.integerValue || fileIds.length || 0),
      testsSummary: f.testsSummary?.stringValue || '',
      notes: f.notes?.stringValue || '',
      updatedAt: f.updatedAt?.timestampValue || f.createdAt?.timestampValue || '',
      files: [],
    };
    if (fileIds.length > 0) return base;
    // Legacy single-file report fallback
    if (f.dataBase64?.stringValue) {
      base.files = [
        {
          fileName: f.fileName?.stringValue || 'lab-report',
          mimeType: f.mimeType?.stringValue || 'application/pdf',
          dataBase64: f.dataBase64.stringValue,
          sizeBytes: Number(f.sizeBytes?.integerValue || 0),
        },
      ];
      base.fileCount = 1;
      return base;
    }
    return null;
  }

  function decodeFirestoreReportFileDoc(doc, fallbackName) {
    const f = doc && doc.fields;
    if (!f || !f.dataBase64?.stringValue) return null;
    return {
      fileName: f.fileName?.stringValue || fallbackName || 'lab-report',
      mimeType: f.mimeType?.stringValue || 'application/pdf',
      dataBase64: f.dataBase64.stringValue,
      sizeBytes: Number(f.sizeBytes?.integerValue || 0),
    };
  }

  async function fetchReportById(reportId, force = false) {
    const cleanId = String(reportId || '').trim();
    if (!/^[a-zA-Z0-9_-]{16,64}$/.test(cleanId)) return null;
    if (!force && reportCache.has(cleanId) && reportCache.get(cleanId)) return reportCache.get(cleanId);
    const baseUrl = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT_ID}/databases/${FIRESTORE_DB_ID}/documents/reports/${encodeURIComponent(cleanId)}`;
    const res = await fetch(baseUrl, { cache: 'no-store' });
    if (!res.ok) {
      if (res.status === 404) reportCache.set(cleanId, null);
      return null;
    }
    const json = await res.json();
    const manifest = decodeFirestoreReportDoc(json);
    if (!manifest) {
      reportCache.set(cleanId, null);
      return null;
    }
    if (manifest.fileIds.length > 0) {
      const fetched = await Promise.all(
        manifest.fileIds.map(async (fid, idx) => {
          if (!/^[a-zA-Z0-9_-]{1,128}$/.test(fid)) return null;
          const fres = await fetch(`${baseUrl}/files/${encodeURIComponent(fid)}`, { cache: 'no-store' });
          if (!fres.ok) return null;
          const fjson = await fres.json();
          return decodeFirestoreReportFileDoc(fjson, manifest.fileNames[idx] || `report-${idx + 1}`);
        })
      );
      manifest.files = fetched.filter(Boolean);
      manifest.fileCount = manifest.files.length;
    }
    if (manifest.files.length === 0) {
      reportCache.set(cleanId, null);
      return null;
    }
    reportCache.set(cleanId, manifest);
    return manifest;
  }

  function base64ToBlobUrl(b64, mimeType) {
    const binary = atob(b64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i += 1) bytes[i] = binary.charCodeAt(i);
    const blob = new Blob([bytes], { type: mimeType });
    return URL.createObjectURL(blob);
  }

  function revokeActiveReportUrl() {
    if (activeReportBlobUrl) {
      URL.revokeObjectURL(activeReportBlobUrl);
      activeReportBlobUrl = null;
    }
  }

  function showReportModal(report) {
    const files = Array.isArray(report.files) ? report.files : [];
    if (files.length === 0) return;

    document.getElementById('reportModalCodeBadge').textContent = report.bookingCode || 'REPORT';
    document.getElementById('reportModalTitle').textContent =
      files.length > 1
        ? `${report.patientName} — Lab Reports (${files.length})`
        : `${report.patientName} — Lab Report`;
    const dateLabel = report.updatedAt ? new Date(report.updatedAt).toLocaleString() : '';

    const notesEl = document.getElementById('reportModalNotes');
    if (report.notes) {
      notesEl.textContent = `Lab Note: ${report.notes}`;
      notesEl.classList.remove('hidden');
    } else {
      notesEl.classList.add('hidden');
    }

    const tabsEl = document.getElementById('reportFilesTabs');
    const dlAllBtn = document.getElementById('reportDownloadAllBtn');

    function renderSelectedReportFile(index) {
      const file = files[index] || files[0];
      revokeActiveReportUrl();
      const blobUrl = base64ToBlobUrl(file.dataBase64, file.mimeType);
      activeReportBlobUrl = blobUrl;

      document.getElementById('reportModalMeta').textContent = [report.testsSummary, file.fileName, dateLabel]
        .filter(Boolean)
        .join(' · ');

      const previewBox = document.getElementById('reportPreviewBox');
      previewBox.innerHTML = '';
      if (file.mimeType.startsWith('image/')) {
        const img = document.createElement('img');
        img.src = blobUrl;
        img.alt = `${report.patientName} — ${file.fileName}`;
        previewBox.appendChild(img);
      } else {
        const iframe = document.createElement('iframe');
        iframe.src = blobUrl;
        iframe.title = `${report.patientName} — ${file.fileName}`;
        previewBox.appendChild(iframe);
      }

      const dlBtn = document.getElementById('reportDownloadBtn');
      dlBtn.href = blobUrl;
      dlBtn.download = file.fileName || 'sultanganj-lab-report';
      dlBtn.textContent = files.length > 1 ? `Download This File (${index + 1}/${files.length})` : 'Download Report';
      document.getElementById('reportOpenTabBtn').onclick = () => {
        window.open(blobUrl, '_blank', 'noopener,noreferrer');
      };

      if (tabsEl) {
        tabsEl.querySelectorAll('.report-file-tab').forEach((btn, idx) => {
          const isActive = idx === index;
          btn.classList.toggle('active', isActive);
          btn.setAttribute('aria-selected', String(isActive));
        });
      }
    }

    if (files.length > 1) {
      tabsEl.classList.remove('hidden');
      tabsEl.innerHTML = files
        .map(
          (f, idx) =>
            `<button type="button" role="tab" class="report-file-tab ${idx === 0 ? 'active' : ''}" data-rpt-tab-idx="${idx}" aria-selected="${idx === 0}">${idx + 1}. ${escapeHtml(f.fileName)}</button>`
        )
        .join('');
      tabsEl.onclick = (e) => {
        const tab = e.target.closest('[data-rpt-tab-idx]');
        if (!tab) return;
        renderSelectedReportFile(Number(tab.dataset.rptTabIdx) || 0);
      };

      dlAllBtn.classList.remove('hidden');
      dlAllBtn.textContent = `Download All (${files.length})`;
      dlAllBtn.onclick = () => {
        files.forEach((f, idx) => {
          setTimeout(() => {
            const tempUrl = base64ToBlobUrl(f.dataBase64, f.mimeType);
            const a = document.createElement('a');
            a.href = tempUrl;
            a.download = f.fileName || `lab-report-${idx + 1}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(tempUrl), 4000);
          }, idx * 450);
        });
      };
    } else {
      tabsEl.classList.add('hidden');
      tabsEl.innerHTML = '';
      tabsEl.onclick = null;
      dlAllBtn.classList.add('hidden');
      dlAllBtn.onclick = null;
    }

    renderSelectedReportFile(0);
    openModal('reportViewerModal');
  }

  async function checkReportsForMyBookings(force = false) {
    if (reportsCheckInFlight) return;
    const keys = state.bookings.map((b) => b.reportKey).filter((k) => k && /^[a-zA-Z0-9_-]{16,64}$/.test(k));
    if (keys.length === 0) return;
    reportsCheckInFlight = true;
    let foundNew = false;
    try {
      for (const k of keys) {
        if (!force && reportCache.get(k)) continue;
        const had = Boolean(reportCache.get(k));
        const rpt = await fetchReportById(k, force);
        if (rpt && !had) foundNew = true;
      }
      if (foundNew || force) updateBookingsUI();
      if (force) {
        const readyCount = keys.filter((k) => Boolean(reportCache.get(k))).length;
        showToast(readyCount > 0 ? `${readyCount} report(s) ready to download!` : 'No new reports uploaded yet.');
      }
    } catch {
      if (force) showToast('Could not check reports right now.');
    } finally {
      reportsCheckInFlight = false;
    }
  }

  async function computeReportLookupId(bookingCode, phone) {
    const normCode = String(bookingCode || '').trim().toUpperCase();
    const last10 = String(phone || '').replace(/\D/g, '').slice(-10);
    if (!normCode || last10.length !== 10 || !window.crypto?.subtle) return null;
    const data = new TextEncoder().encode(`${normCode}|${last10}`);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
    return `lkp_${hex.slice(0, 32)}`;
  }

  async function lookupReportByBookingAndPhone(bookingCode, phone) {
    const lookupId = await computeReportLookupId(bookingCode, phone);
    if (!lookupId) return null;
    const url = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT_ID}/databases/${FIRESTORE_DB_ID}/documents/report_lookups/${encodeURIComponent(lookupId)}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return null;
    const json = await res.json();
    const reportId = json?.fields?.reportId?.stringValue || '';
    if (!/^[a-zA-Z0-9_-]{16,64}$/.test(reportId)) return null;
    return fetchReportById(reportId, true);
  }

  function openBillModal(booking) {
    const contentEl = document.getElementById('invoiceSheetContent');
    if (!contentEl || !booking) return;
    const brandName = config.branding.name || 'Sultanganj Labs';
    const createdDate = booking.createdAt ? new Date(booking.createdAt).toLocaleDateString('en-IN') : new Date().toLocaleDateString('en-IN');
    const testsRows = (booking.tests || [])
      .map(
        (t, idx) => `
          <tr>
            <td>${idx + 1}</td>
            <td>${escapeHtml(t.name)}</td>
            <td style="text-align:right;">₹${Number(t.price) || 0}</td>
          </tr>
        `
      )
      .join('');
    const total = Number(booking.total) || 0;
    const payStatus = booking.paymentStatus || 'PENDING';
    const logoUrl = config.branding?.logoUrl || 'assets/logo.jpg';
    const hoursText = config.centre?.hours || 'Daily 8:00 AM – 8:00 PM';
    const inv = config.invoiceSettings || {};
    const receiptTitle = inv.receiptTitle || 'BOOKING RECEIPT';
    const stampLabel = inv.stampLabel || 'VERIFIED';
    const stampSub = inv.stampSub || `${brandName} · 813213`;
    const signatoryLabel = inv.signatoryLabel || 'Authorized Signatory';
    const footerNote = inv.footerNote || `Thank you for choosing ${brandName}. Keep this receipt & Booking ID (${booking.id}) handy to download your lab report online at sultanganjlab.online.`;
    contentEl.innerHTML = `
      <div class="invoice-head">
        <div class="invoice-brand-row">
          <img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(brandName)}" class="invoice-logo" width="46" height="46" decoding="async" />
          <div>
            <h3>${escapeHtml(brandName)}</h3>
            <p class="small-muted">${escapeHtml(config.centre.address || '')}</p>
            <p class="small-muted">Phone: ${escapeHtml(config.centre.phoneDisplay || '')} · ${escapeHtml(hoursText)}</p>
          </div>
        </div>
        <div class="invoice-meta">
          <strong>${escapeHtml(receiptTitle)}</strong>
          <div>ID: <strong>${escapeHtml(booking.id)}</strong></div>
          <div>Date: ${escapeHtml(createdDate)}</div>
          <div>Payment: <span class="chip ${payStatus === 'PENDING' ? 'chip-amber' : 'chip-green'}">${escapeHtml(payStatus)}</span></div>
        </div>
      </div>
      <div class="invoice-patient">
        <div><strong>Patient:</strong> ${escapeHtml(booking.patientName)}</div>
        <div><strong>Mobile:</strong> ${escapeHtml(booking.phone)}</div>
        <div><strong>Mode:</strong> ${escapeHtml(booking.mode)}</div>
        <div><strong>Slot:</strong> ${escapeHtml(booking.date)} · ${escapeHtml(booking.slot)}</div>
        ${booking.mode === 'Home Sample Collection' ? `<div><strong>Area:</strong> ${escapeHtml(booking.locality)}</div>` : ''}
        ${booking.address ? `<div><strong>Address:</strong> ${escapeHtml(booking.address)}</div>` : ''}
      </div>
      <table class="invoice-table">
        <thead>
          <tr><th>#</th><th>Test / Package</th><th style="text-align:right;">Amount</th></tr>
        </thead>
        <tbody>${testsRows}</tbody>
        <tfoot>
          <tr><td colspan="2" style="text-align:right;"><strong>Total</strong></td><td style="text-align:right;"><strong>₹${total}</strong></td></tr>
        </tfoot>
      </table>
      <div class="invoice-bottom">
        <p class="invoice-foot">${escapeHtml(footerNote)}</p>
        <div class="invoice-sign-box">
          <div class="invoice-stamp">
            <span>${escapeHtml(stampLabel)}</span>
            <span>${escapeHtml(stampSub)}</span>
          </div>
          <div class="invoice-sign-line">${escapeHtml(signatoryLabel)}</div>
        </div>
      </div>
    `;
    openModal('billReceiptModal');
  }

  const MAX_RX_PDF_BYTES = 600 * 1024;
  const MAX_RX_IMG_BYTES = 450 * 1024;

  function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  async function compressRxImage(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const maxDim = 1400;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const scale = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        let quality = 0.78;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length * 0.75 > MAX_RX_IMG_BYTES && quality > 0.35) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        const base64 = dataUrl.split(',')[1];
        const sizeBytes = Math.round(base64.length * 0.75);
        if (sizeBytes > MAX_RX_IMG_BYTES) {
          reject(new Error('Photo is too large even after compression. Please retake closer to the parchi.'));
          return;
        }
        resolve({
          base64,
          mimeType: 'image/jpeg',
          fileName: (file.name.replace(/\.[^.]+$/, '') || 'prescription') + '.jpg',
          sizeBytes,
        });
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Could not read the selected image.'));
      };
      img.src = objectUrl;
    });
  }

  async function preparePrescriptionFile(file) {
    if (!file) throw new Error('Please attach your prescription photo or PDF.');
    if (file.type === 'application/pdf') {
      if (file.size > MAX_RX_PDF_BYTES) {
        throw new Error('PDF must be 600 KB or smaller. Please upload a photo instead.');
      }
      const buf = await file.arrayBuffer();
      return {
        base64: arrayBufferToBase64(buf),
        mimeType: 'application/pdf',
        fileName: String(file.name || 'prescription.pdf').slice(0, 120),
        sizeBytes: file.size,
      };
    }
    if (file.type === 'image/jpeg' || file.type === 'image/png') {
      return compressRxImage(file);
    }
    throw new Error('Only JPG, PNG, or PDF files are accepted.');
  }

  async function handleReportHash() {
    const hash = window.location.hash || '';
    const match = hash.match(/report=([a-zA-Z0-9_-]{16,64})/);
    if (!match) return;
    const reportId = match[1];
    try {
      const rpt = await fetchReportById(reportId, true);
      if (rpt) {
        showReportModal(rpt);
      } else {
        showToast('Report not found or still being prepared.');
      }
    } catch {
      showToast('Unable to load report. Please check your internet.');
    }
  }

  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
    document.body.style.overflow = '';
    if (id === 'reportViewerModal') revokeActiveReportUrl();
  }

  function openTestDetail(testId) {
    const test = activeTests().find((t) => t.id === testId);
    if (!test) return;
    state.detailTestId = testId;
    document.getElementById('detailCategoryBadge').textContent = test.isPackage ? 'Health Package' : categoryLabel(test.category);
    document.getElementById('detailModalTitle').textContent = test.name;
    document.getElementById('detailHindiHint').textContent = test.hint;
    document.getElementById('detailPrice').textContent = `₹${Number(test.price) || 0}`;
    const offer = getOfferInfo(test);
    const mrpEl = document.getElementById('detailMrpPrice');
    if (mrpEl) {
      if (offer.mrp > 0) {
        mrpEl.textContent = `₹${offer.mrp}`;
        mrpEl.classList.remove('hidden');
      } else {
        mrpEl.classList.add('hidden');
      }
    }
    const offerBanner = document.getElementById('detailOfferBanner');
    const offerTitle = document.getElementById('detailOfferTitle');
    const offerSub = document.getElementById('detailOfferSub');
    if (offerBanner && offerTitle && offerSub) {
      if (offer.active) {
        offerTitle.textContent = offer.pct > 0
          ? `🏷 ${offer.label} • Save ₹${offer.savings} (${offer.pct}% OFF)`
          : `🏷 ${offer.label}`;
        if (offer.note) {
          offerSub.textContent = offer.note;
          offerSub.classList.remove('hidden');
        } else {
          offerSub.classList.add('hidden');
        }
        offerBanner.classList.remove('hidden');
      } else {
        offerBanner.classList.add('hidden');
      }
    }
    document.getElementById('detailReportTime').textContent = test.report;
    document.getElementById('detailSampleType').textContent = test.sample;
    document.getElementById('detailParams').textContent = `${test.params} parameter${test.params > 1 ? 's' : ''}`;
    document.getElementById('detailDescription').textContent = test.desc;

    const note = document.getElementById('detailFastingNote');
    if (test.fasting) {
      note.className = 'fasting-note required';
      note.textContent = tr('fastingNoteReq');
    } else {
      note.className = 'fasting-note none';
      note.textContent = tr('fastingNoteNone');
    }

    const inCart = state.cart.includes(testId);
    document.getElementById('detailToggleCartBtn').textContent = inCart ? tr('selectedBtn') : tr('addBtn');
    openModal('testDetailModal');
  }

  function renderBookingSummary() {
    const selected = getSelectedTests();
    const subtotal = selected.reduce((s, t) => s + (Number(t.price) || 0), 0);
    const fee = selected.length > 0 ? computeCollectionFee(subtotal, state.collectionMode) : 0;
    const total = subtotal + fee;
    document.getElementById('bookingSummaryTitle').textContent =
      state.lang === 'hi' ? `चुनी गई जांच (${selected.length})` : `Selected Tests (${selected.length})`;
    document.getElementById('bookingSummaryTotal').textContent = fee > 0 ? `₹${total} (incl. ₹${fee} pickup)` : `₹${total}`;
    const modeHomeLbl = document.getElementById('modeHomeLabel');
    if (modeHomeLbl) {
      const cfgFee = Number(config.bookingSettings?.homeCollectionFee) || 0;
      const cfgMin = Number(config.bookingSettings?.freePickupMinAmount) || 0;
      if (cfgFee > 0 && cfgMin > 0) modeHomeLbl.textContent = `Home Pickup (Free ₹${cfgMin}+)`;
      else if (cfgFee > 0) modeHomeLbl.textContent = `Home Pickup (+₹${cfgFee})`;
      else modeHomeLbl.textContent = tr('modeHome');
    }
    const chipsEl = document.getElementById('bookingSelectedChips');
    if (selected.length === 0) {
      chipsEl.innerHTML = `<span class="hindi-hint">${state.lang === 'hi' ? 'अभी कोई जांच नहीं चुनी गई है।' : 'No tests selected yet. Tap below to pick tests.'}</span>`;
      return;
    }
    chipsEl.innerHTML = selected
      .map(
        (t) => `
          <span class="sel-chip">
            ${escapeHtml(t.name)} · ₹${Number(t.price) || 0}
            <button type="button" data-toggle-cart="${escapeHtml(t.id)}" aria-label="Remove ${escapeHtml(t.name)}">✕</button>
          </span>
        `
      )
      .join('');
  }

  function prefillCustomerProfile() {
    const prof = loadProfile();
    if (prof.name && !document.getElementById('bkName').value) document.getElementById('bkName').value = prof.name;
    if (prof.phone && !document.getElementById('bkPhone').value) document.getElementById('bkPhone').value = prof.phone;
    if (prof.address && !document.getElementById('bkAddress').value) document.getElementById('bkAddress').value = prof.address;
    if (prof.locality) {
      const sel = document.getElementById('bkLocality');
      if ([...sel.options].some((o) => o.value === prof.locality)) sel.value = prof.locality;
    }
  }

  function openBookingModal() {
    document.getElementById('bookingFormView').classList.remove('hidden');
    document.getElementById('bookingSuccessView').classList.add('hidden');
    document.getElementById('bkError').classList.add('hidden');
    prefillCustomerProfile();
    renderBookingSummary();
    openModal('bookingModal');
  }

  function populateSelects() {
    const locOptions = config.localities.map((l) => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`).join('');
    document.getElementById('bkLocality').innerHTML = locOptions;
    document.getElementById('cbLocality').innerHTML = locOptions;
    const rxLoc = document.getElementById('rxLocality');
    if (rxLoc) rxLoc.innerHTML = locOptions;
    document.getElementById('bkDate').innerHTML = config.dateOptions.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
    document.getElementById('bkSlot').innerHTML = config.timeSlots.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('');
    document.getElementById('areasList').innerHTML = config.localities.map((l) => `<li>${escapeHtml(l)}</li>`).join('');
  }

  function detectGitHubApkLink() {
    const host = window.location.hostname;
    const link = document.getElementById('githubApkLink');
    const hint = document.getElementById('githubApkHint');
    if (/^(www\.)?sultanganjlab\.online$/i.test(host)) {
      link.href = 'https://github.com/rajeevr550/Sultanganj-labs/releases/latest/download/sultanganj-labs.apk';
      link.classList.remove('hidden');
      hint.classList.add('hidden');
      return;
    }
    const match = host.match(/^([^.]+)\.github\.io$/i);
    if (!match) return;
    const owner = match[1];
    const segs = window.location.pathname.split('/').filter(Boolean);
    const repo = segs[0] || `${owner}.github.io`;
    link.href = `https://github.com/${owner}/${repo}/actions`;
    link.classList.remove('hidden');
    hint.classList.add('hidden');
  }

  function bindEvents() {
    document.getElementById('langToggleBtn').addEventListener('click', () => {
      state.lang = state.lang === 'en' ? 'hi' : 'en';
      localStorage.setItem(STORAGE_LANG_KEY, state.lang);
      applyLanguage();
      showToast(state.lang === 'hi' ? 'भाषा: हिंदी' : 'Language: English');
    });

    document.getElementById('brandHomeBtn').addEventListener('click', () => switchTab('home'));
    document.getElementById('heroBookBtn').addEventListener('click', openBookingModal);
    document.getElementById('newBookingTopBtn').addEventListener('click', openBookingModal);
    document.getElementById('topCartBtn').addEventListener('click', openBookingModal);
    document.getElementById('cartBarProceedBtn').addEventListener('click', openBookingModal);
    document.getElementById('heroBrowseBtn').addEventListener('click', () => switchTab('tests'));

    document.getElementById('viewAllPackagesBtn').addEventListener('click', () => {
      state.category = 'ALL';
      renderCategoryChips();
      renderAllCatalogs();
      switchTab('tests');
    });
    document.getElementById('quickPackagesBtn').addEventListener('click', () => {
      state.category = config.categories.some((c) => c.key === 'PACKAGES') ? 'PACKAGES' : 'ALL';
      renderCategoryChips();
      renderAllCatalogs();
      switchTab('tests');
    });

    // Quick Need tiles (delegated so Admin-added tiles work too)
    const needGrid = document.getElementById('needGrid');
    if (needGrid) {
      needGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-quick-cat]');
        if (!btn) return;
        const key = btn.dataset.quickCat;
        state.category = config.categories.some((c) => c.key === key) ? key : 'ALL';
        state.search = '';
        document.getElementById('testSearchInput').value = '';
        document.getElementById('clearSearchBtn').classList.add('hidden');
        renderCategoryChips();
        renderAllCatalogs();
        switchTab('tests');
      });
    }

    document.getElementById('emptyBookBtn').addEventListener('click', () => switchTab('tests'));
    document.getElementById('addMoreTestsBtn').addEventListener('click', () => {
      closeModal('bookingModal');
      switchTab('tests');
    });

    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    const searchInput = document.getElementById('testSearchInput');
    const clearBtn = document.getElementById('clearSearchBtn');
    let searchDebounceTimer = null;
    searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      clearBtn.classList.toggle('hidden', !state.search);
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(renderAllTestsGrid, 85);
    });
    clearBtn.addEventListener('click', () => {
      clearTimeout(searchDebounceTimer);
      state.search = '';
      searchInput.value = '';
      clearBtn.classList.add('hidden');
      renderAllTestsGrid();
    });
    document.getElementById('resetFiltersBtn').addEventListener('click', () => {
      clearTimeout(searchDebounceTimer);
      state.search = '';
      state.category = 'ALL';
      searchInput.value = '';
      clearBtn.classList.add('hidden');
      renderCategoryChips();
      renderAllTestsGrid();
    });

    document.getElementById('categoryChips').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-category]');
      if (!chip) return;
      state.category = chip.dataset.category;
      renderCategoryChips();
      renderAllTestsGrid();
    });

    document.addEventListener('click', (e) => {
      const cardAct = e.target.closest('[data-card-action]');
      if (cardAct) {
        const act = cardAct.dataset.cardAction;
        if (act === 'book' && config.sections.enableBooking !== false) openBookingModal();
        else if (act === 'contact') switchTab('contact');
        else switchTab('tests');
        return;
      }

      const closeTarget = e.target.closest('[data-close]');
      if (closeTarget) {
        closeModal(closeTarget.dataset.close);
        return;
      }
      if (e.target.classList.contains('modal-backdrop')) {
        closeModal(e.target.id);
        return;
      }

      const cartBtn = e.target.closest('[data-toggle-cart]');
      if (cartBtn) {
        toggleCart(cartBtn.dataset.toggleCart);
        return;
      }

      const detailBtn = e.target.closest('[data-detail]');
      if (detailBtn) {
        openTestDetail(detailBtn.dataset.detail);
        return;
      }

      const copyBkBtn = e.target.closest('[data-copy-booking]');
      if (copyBkBtn) {
        const bk = state.bookings.find((b) => b.id === copyBkBtn.dataset.copyBooking);
        if (bk) copyText(formatSlip(bk), 'Booking slip copied');
        return;
      }

      const openRptBtn = e.target.closest('[data-open-report]');
      if (openRptBtn) {
        const rptId = openRptBtn.dataset.openReport;
        const cached = reportCache.get(rptId);
        if (cached) {
          showReportModal(cached);
        } else {
          fetchReportById(rptId, true).then((r) => {
            if (r) showReportModal(r);
            else showToast('Report not ready yet.');
          });
        }
        return;
      }

      const openBillBtn = e.target.closest('[data-open-bill]');
      if (openBillBtn) {
        const bk = state.bookings.find((b) => b.id === openBillBtn.dataset.openBill);
        if (bk) openBillModal(bk);
        return;
      }

      const delBkBtn = e.target.closest('[data-delete-booking]');
      if (delBkBtn) {
        state.bookings = state.bookings.filter((b) => b.id !== delBkBtn.dataset.deleteBooking);
        saveJson(STORAGE_BOOKINGS_KEY, state.bookings);
        updateBookingsUI();
        showToast('Booking removed');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal('testDetailModal');
        closeModal('bookingModal');
        closeModal('reportViewerModal');
        closeModal('prescriptionModal');
        closeModal('billReceiptModal');
      } else if (e.key === 'Enter' && e.target.matches('[data-detail]')) {
        openTestDetail(e.target.dataset.detail);
      }
    });

    document.getElementById('detailToggleCartBtn').addEventListener('click', () => {
      if (!state.detailTestId) return;
      toggleCart(state.detailTestId);
      const inCart = state.cart.includes(state.detailTestId);
      document.getElementById('detailToggleCartBtn').textContent = inCart ? tr('selectedBtn') : tr('addBtn');
    });
    document.getElementById('detailBookNowBtn').addEventListener('click', () => {
      if (state.detailTestId && !state.cart.includes(state.detailTestId)) toggleCart(state.detailTestId);
      closeModal('testDetailModal');
      openBookingModal();
    });

    document.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.collectionMode = btn.dataset.mode;
        document.querySelectorAll('.mode-btn').forEach((b) => b.classList.toggle('active', b === btn));
        document.getElementById('homeAddressFields').classList.toggle('hidden', state.collectionMode !== 'Home Sample Collection');
        renderBookingSummary();
      });
    });

    document.getElementById('bookingForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('bkError');
      errEl.classList.add('hidden');

      const selected = getSelectedTests();
      if (selected.length === 0) {
        errEl.textContent = state.lang === 'hi' ? 'कृपया कम से कम एक जांच चुनें।' : 'Please select at least one diagnostic test or package.';
        errEl.classList.remove('hidden');
        return;
      }

      const patientName = document.getElementById('bkName').value.trim().slice(0, 60);
      const phone = document.getElementById('bkPhone').value.replace(/\D/g, '').slice(0, 10);
      const date = document.getElementById('bkDate').value;
      const slot = document.getElementById('bkSlot').value;
      const locality = document.getElementById('bkLocality').value;
      const address = document.getElementById('bkAddress').value.trim().slice(0, 200);
      const notes = document.getElementById('bkNotes').value.trim().slice(0, 200);

      if (patientName.length < 2) {
        errEl.textContent = state.lang === 'hi' ? 'कृपया मरीज़ का पूरा नाम लिखें।' : 'Please enter the patient full name.';
        errEl.classList.remove('hidden');
        return;
      }
      if (!/^[6-9]\d{9}$/.test(phone)) {
        errEl.textContent = state.lang === 'hi' ? 'कृपया सही 10 अंकों का मोबाइल नंबर लिखें।' : 'Please enter a valid 10-digit Indian mobile number.';
        errEl.classList.remove('hidden');
        return;
      }
      if (state.collectionMode === 'Home Sample Collection' && address.length < 5) {
        errEl.textContent = state.lang === 'hi' ? 'कृपया घर का पूरा पता या पास की पहचान लिखें।' : 'Please enter your house/street address or landmark for home pickup.';
        errEl.classList.remove('hidden');
        return;
      }

      // Save customer profile for super-fast repeat bookings
      saveJson(STORAGE_PROFILE_KEY, { name: patientName, phone, locality, address });

      const testsSubtotal = selected.reduce((sum, t) => sum + (Number(t.price) || 0), 0);
      const pickupFee = computeCollectionFee(testsSubtotal, state.collectionMode);
      const mappedTests = selected.map((t) => ({ id: t.id, name: t.name, price: Number(t.price) || 0 }));
      if (pickupFee > 0) {
        mappedTests.push({ id: 'home_pickup_fee', name: 'Home Sample Pickup Fee', price: pickupFee });
      }

      const booking = {
        id: `SL-${String(Date.now()).slice(-6)}`,
        reportKey: generateReportKey(),
        status: 'Pending',
        patientName,
        phone,
        mode: state.collectionMode,
        date,
        slot,
        locality: state.collectionMode === 'Home Sample Collection' ? locality : 'Centre Visit',
        address: state.collectionMode === 'Home Sample Collection' ? address : config.centre.address,
        notes,
        tests: mappedTests,
        total: testsSubtotal + pickupFee,
        createdAt: new Date().toISOString(),
      };

      state.bookings.unshift(booking);
      saveJson(STORAGE_BOOKINGS_KEY, state.bookings);

      // Push booking slip to Firestore dropbox so the Android app notifies the lab instantly
      const FIRESTORE_PROJECT = 'gen-lang-client-0835277685';
      const FIRESTORE_DB = 'ai-studio-android-sultanga-4964c214-72ea-41d1-a7a3-866e4a3721a4';
      const docId = `wb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const docName = `projects/${FIRESTORE_PROJECT}/databases/${FIRESTORE_DB}/documents/web_bookings/${docId}`;
      const testsSummary = (booking.tests || [])
        .map((t) => `${t.name} (₹${Number(t.price) || 0})`)
        .join(', ')
        .slice(0, 500);
      const fields = {
        bookingCode: { stringValue: String(booking.id).slice(0, 20) },
        patientName: { stringValue: String(booking.patientName).slice(0, 60) },
        phone: { stringValue: String(booking.phone).replace(/\D/g, '').slice(0, 15) },
        collectionType: {
          stringValue: booking.mode === 'Home Sample Collection' ? 'HOME' : 'CENTRE',
        },
        locality: { stringValue: String(booking.locality).slice(0, 80) },
        address: { stringValue: String(booking.address).slice(0, 200) },
        preferredDate: { stringValue: String(booking.date).slice(0, 30) },
        timeSlot: { stringValue: String(booking.slot).slice(0, 50) },
        testsSummary: { stringValue: (testsSummary || 'Diagnostic Test').slice(0, 500) },
        totalAmount: { integerValue: String(Math.max(0, Math.round(Number(booking.total) || 0))) },
        status: { stringValue: 'NEW' },
        source: { stringValue: 'WEB' },
        reportKey: { stringValue: booking.reportKey },
      };
      if (booking.notes) {
        fields.notes = { stringValue: String(booking.notes).slice(0, 300) };
      }
      fetch(
        `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT}/databases/${FIRESTORE_DB}/documents:commit`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            writes: [
              {
                update: { name: docName, fields },
                currentDocument: { exists: false },
              },
              {
                transform: {
                  document: docName,
                  fieldTransforms: [
                    { fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' },
                    { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' },
                  ],
                },
              },
            ],
          }),
        }
      )
        .then((res) => {
          if (res.ok) {
            showToast(state.lang === 'hi' ? 'लैब ऐप पर सूचना भेजी गई!' : 'Lab app notified!');
          }
        })
        .catch(() => {
          // Offline or network blocked; local booking & WhatsApp slip remain available
        });

      state.cart = [];
      saveJson(STORAGE_CART_KEY, state.cart);
      renderAllCatalogs();
      updateCartUI();
      updateBookingsUI();

      const slip = formatSlip(booking);
      state.lastSlipText = slip;
      document.getElementById('confirmedBookingId').textContent = booking.id;
      document.getElementById('confirmedSlipPreview').textContent = slip;
      document.getElementById('confirmedWhatsappBtn').href = whatsappUrl(slip);

      document.getElementById('bookingFormView').classList.add('hidden');
      document.getElementById('bookingSuccessView').classList.remove('hidden');
      document.getElementById('bkNotes').value = '';
    });

    document.getElementById('copySlipBtn').addEventListener('click', () => copyText(state.lastSlipText, 'Booking slip copied'));
    document.getElementById('viewMyBookingsBtn').addEventListener('click', () => {
      closeModal('bookingModal');
      switchTab('bookings');
    });
    document.getElementById('copyAddressBtn').addEventListener('click', () => copyText(config.centre.address, 'Centre address copied'));

    document.getElementById('callbackForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('cbError');
      errEl.classList.add('hidden');

      const name = document.getElementById('cbName').value.trim().slice(0, 60);
      const phone = document.getElementById('cbPhone').value.replace(/\D/g, '').slice(0, 10);
      const locality = document.getElementById('cbLocality').value;
      const message = document.getElementById('cbMessage').value.trim().slice(0, 300);

      if (name.length < 2) {
        errEl.textContent = state.lang === 'hi' ? 'कृपया अपना नाम लिखें।' : 'Please enter your name.';
        errEl.classList.remove('hidden');
        return;
      }
      if (!/^[6-9]\d{9}$/.test(phone)) {
        errEl.textContent = state.lang === 'hi' ? 'कृपया सही 10 अंकों का मोबाइल नंबर लिखें।' : 'Please enter a valid 10-digit mobile number.';
        errEl.classList.remove('hidden');
        return;
      }
      if (message.length < 3) {
        errEl.textContent = state.lang === 'hi' ? 'कृपया अपना सवाल या जांच का नाम लिखें।' : 'Please enter your question or test name.';
        errEl.classList.remove('hidden');
        return;
      }

      const text = [
        `${config.branding.name || 'Sultanganj Labs'} — Callback Inquiry`,
        `Name: ${name}`,
        `Mobile: ${phone}`,
        `Locality: ${locality}`,
        `Inquiry: ${message}`,
      ].join('\n');

      window.open(whatsappUrl(text), '_blank', 'noopener,noreferrer');
      showToast('Opening WhatsApp inquiry…');
      document.getElementById('callbackForm').reset();
    });
    document.getElementById('refreshReportsBtn').addEventListener('click', () => {
      checkReportsForMyBookings(true);
    });

    // Report lookup mode toggle
    document.querySelectorAll('.lookup-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const mode = tab.dataset.lookupMode;
        document.querySelectorAll('.lookup-tab').forEach((t) => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        document.getElementById('reportLookupByBookingForm').classList.toggle('hidden', mode !== 'booking');
        document.getElementById('reportLookupForm').classList.toggle('hidden', mode !== 'code');
        document.getElementById('reportLookupError').classList.add('hidden');
      });
    });

    document.getElementById('reportLookupByBookingForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('reportLookupError');
      errEl.classList.add('hidden');
      const bookingCode = document.getElementById('lookupBookingCodeInput').value.trim();
      const phone = document.getElementById('lookupPhoneInput').value.replace(/\D/g, '').slice(-10);
      if (bookingCode.length < 3 || phone.length !== 10) {
        errEl.textContent = 'Enter both your Booking ID (e.g. SL-482910) and 10-digit mobile number.';
        errEl.classList.remove('hidden');
        return;
      }
      try {
        const rpt = await lookupReportByBookingAndPhone(bookingCode, phone);
        if (rpt) {
          showReportModal(rpt);
        } else {
          errEl.textContent = 'No report found for that Booking ID and mobile number yet. Check details or contact the lab.';
          errEl.classList.remove('hidden');
        }
      } catch {
        errEl.textContent = 'Could not search reports right now. Please check your internet.';
        errEl.classList.remove('hidden');
      }
    });

    document.getElementById('reportLookupForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('reportLookupError');
      errEl.classList.add('hidden');
      const raw = document.getElementById('reportCodeInput').value.trim();
      const extracted = (raw.match(/report=([a-zA-Z0-9_-]{16,64})/) || [])[1] || raw;
      if (!/^[a-zA-Z0-9_-]{16,64}$/.test(extracted)) {
        errEl.textContent = 'Please paste the valid Report ID (starts with rpt_...).';
        errEl.classList.remove('hidden');
        return;
      }
      try {
        const rpt = await fetchReportById(extracted, true);
        if (rpt) {
          showReportModal(rpt);
          document.getElementById('reportCodeInput').value = '';
        } else {
          errEl.textContent = 'Report not found yet. Please double-check your Report ID or contact the lab.';
          errEl.classList.remove('hidden');
        }
      } catch {
        errEl.textContent = 'Network error while fetching report. Please try again.';
        errEl.classList.remove('hidden');
      }
    });

    // Prescription (Parchi) Upload Modal
    const openRxBtn = document.getElementById('openRxUploadBtn');
    if (openRxBtn) {
      openRxBtn.addEventListener('click', () => {
        const form = document.getElementById('rxUploadForm');
        form.reset();
        form.classList.remove('hidden');
        document.getElementById('rxSuccessBox').classList.add('hidden');
        document.getElementById('rxError').classList.add('hidden');
        const prof = loadProfile();
        if (prof.name) document.getElementById('rxName').value = prof.name;
        if (prof.phone) document.getElementById('rxPhone').value = prof.phone;
        if (prof.locality) {
          const sel = document.getElementById('rxLocality');
          if ([...sel.options].some((o) => o.value === prof.locality)) sel.value = prof.locality;
        }
        openModal('prescriptionModal');
      });
    }

    const rxForm = document.getElementById('rxUploadForm');
    if (rxForm) {
      rxForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const errEl = document.getElementById('rxError');
        const submitBtn = document.getElementById('rxSubmitBtn');
        errEl.classList.add('hidden');

        const patientName = document.getElementById('rxName').value.trim().slice(0, 60);
        const phone = document.getElementById('rxPhone').value.replace(/\D/g, '').slice(0, 10);
        const locality = document.getElementById('rxLocality').value.trim().slice(0, 80);
        const notes = document.getElementById('rxNotes').value.trim().slice(0, 300);
        const file = document.getElementById('rxFileInput').files?.[0];

        if (patientName.length < 2) {
          errEl.textContent = 'Please enter patient name.';
          errEl.classList.remove('hidden');
          return;
        }
        if (!/^[6-9]\d{9}$/.test(phone)) {
          errEl.textContent = 'Please enter a valid 10-digit mobile number.';
          errEl.classList.remove('hidden');
          return;
        }
        if (!file) {
          errEl.textContent = 'Please choose your prescription photo or PDF.';
          errEl.classList.remove('hidden');
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Uploading…';
        try {
          const prepared = await preparePrescriptionFile(file);
          const rxId = `rx_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
          const docName = `projects/${FIRESTORE_PROJECT_ID}/databases/${FIRESTORE_DB_ID}/documents/prescriptions/${rxId}`;
          const fields = {
            patientName: { stringValue: patientName },
            phone: { stringValue: phone },
            locality: { stringValue: locality || 'Sultanganj' },
            fileName: { stringValue: prepared.fileName },
            mimeType: { stringValue: prepared.mimeType },
            dataBase64: { stringValue: prepared.base64 },
            sizeBytes: { integerValue: String(prepared.sizeBytes) },
            status: { stringValue: 'NEW' },
          };
          if (notes) fields.notes = { stringValue: notes };

          const res = await fetch(
            `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT_ID}/databases/${FIRESTORE_DB_ID}/documents:commit`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                writes: [
                  { update: { name: docName, fields }, currentDocument: { exists: false } },
                  {
                    transform: {
                      document: docName,
                      fieldTransforms: [
                        { fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' },
                        { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' },
                      ],
                    },
                  },
                ],
              }),
            }
          );
          if (!res.ok) throw new Error('Upload could not be saved. Please try WhatsApp instead.');
          rxForm.classList.add('hidden');
          document.getElementById('rxSuccessBox').classList.remove('hidden');
          showToast('Prescription sent to Sultanganj Labs!');
        } catch (err) {
          errEl.textContent = err.message || 'Could not upload prescription. Please try WhatsApp.';
          errEl.classList.remove('hidden');
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send Prescription to Lab';
        }
      });
    }

    // Printable Bill / Invoice modal print trigger
    const printBillBtn = document.getElementById('printBillBtn');
    if (printBillBtn) {
      printBillBtn.addEventListener('click', () => window.print());
    }

    window.addEventListener('hashchange', handleReportHash);
  }

  // PWA Service Worker + Install Prompt
  let deferredInstallPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const btn = document.getElementById('pwaInstallBtn');
    if (btn && config.sections?.enablePwaInstall !== false) btn.classList.remove('hidden');
  });
  const installBtn = document.getElementById('pwaInstallBtn');
  if (installBtn) {
    installBtn.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      if (outcome === 'accepted') installBtn.classList.add('hidden');
    });
  }
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (installBtn) installBtn.classList.add('hidden');
    showToast('Sultanganj Labs added to Home Screen!');
  });
  if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Ignore SW errors in restricted browsers
      });
    });
  }

  let lastLiveConfigVersion = 0;
  let lastAppliedConfigRaw = (() => {
    try {
      return localStorage.getItem(STORAGE_CONFIG_KEY) || '';
    } catch {
      return '';
    }
  })();

  function fetchWithTimeout(url, options = {}, timeoutMs = 7000) {
    if (typeof AbortController === 'undefined') return fetch(url, options);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    return fetch(url, { ...options, signal: ctrl.signal }).finally(() => clearTimeout(timer));
  }

  async function fetchLiveServerConfig() {
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT_ID}/databases/${FIRESTORE_DB_ID}/documents/site_config/public`;
      const res = await fetchWithTimeout(url, { cache: 'no-store' }, 7000);
      if (!res.ok) return;
      const json = await res.json();
      const rawJson = json?.fields?.configJson?.stringValue;
      const ver = Number(json?.fields?.version?.integerValue || 0);
      if (!rawJson || (ver > 0 && ver === lastLiveConfigVersion)) return;
      if (rawJson === lastAppliedConfigRaw) {
        if (ver > 0) lastLiveConfigVersion = ver;
        return;
      }
      const parsed = JSON.parse(rawJson);
      if (!parsed || typeof parsed !== 'object') return;
      lastAppliedConfigRaw = rawJson;
      config = mergeConfig(window.SULTANGANJ_DEFAULT_CONFIG, parsed);
      saveJson(STORAGE_CONFIG_KEY, parsed);
      if (ver > 0) lastLiveConfigVersion = ver;
      applyThemeAndContent();
      populateSelects();
      applyLanguage();
      updateCartUI();
      updateBookingsUI();
    } catch {
      // Offline or not yet published; keep cached / default site-config.js
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) fetchLiveServerConfig();
  });

  function handleUrlQueryParams() {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = (params.get('q') || '').trim();
      const cat = (params.get('cat') || '').trim().toUpperCase();
      const tab = (params.get('tab') || '').trim().toLowerCase();
      let openTests = false;

      if (q) {
        state.search = q;
        const searchInput = document.getElementById('testSearchInput');
        const clearBtn = document.getElementById('clearSearchBtn');
        if (searchInput) searchInput.value = q;
        if (clearBtn) clearBtn.classList.remove('hidden');
        openTests = true;
      }
      if (cat && (cat === 'ALL' || (config.categories || []).some((c) => c.key === cat))) {
        state.category = cat;
        renderCategoryChips();
        openTests = true;
      }
      if (openTests) {
        renderAllTestsGrid();
        switchTab('tests');
      } else if (tab === 'tests' || tab === 'bookings' || tab === 'contact' || tab === 'home') {
        switchTab(tab);
      }
    } catch {
      // Ignore malformed query strings
    }
  }

  // Init
  applyThemeAndContent();
  populateSelects();
  applyLanguage();
  updateBookingsUI();
  bindEvents();
  handleUrlQueryParams();
  fetchLiveServerConfig();
  if (state.bookings.some((b) => b.reportKey)) {
    checkReportsForMyBookings(false);
  }
  handleReportHash();
})();
