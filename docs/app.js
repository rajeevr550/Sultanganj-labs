(() => {
  'use strict';

  const CENTRE = {
    name: 'Sultanganj Diagnostic & Blood Collection Centre',
    phoneDisplay: '+91 98012 34567',
    whatsappNumber: '919801234567',
    address: 'Station Road, Near Referral Hospital Gate, Sultanganj, Bhagalpur, Bihar - 813213',
  };

  const LOCALITIES = [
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
  ];

  const TIME_SLOTS = [
    '6:00 AM - 8:00 AM (Fasting)',
    '8:00 AM - 10:00 AM',
    '10:00 AM - 12:00 PM',
    '12:00 PM - 2:00 PM',
    '4:00 PM - 6:00 PM',
  ];

  const DATE_OPTIONS = ['Today', 'Tomorrow', 'Day After Tomorrow'];

  const CATEGORIES = [
    { key: 'ALL', label: 'All Tests' },
    { key: 'PACKAGES', label: 'Full Body Packages' },
    { key: 'BLOOD', label: 'Blood & CBC' },
    { key: 'DIABETES', label: 'Diabetes' },
    { key: 'LIVER_KIDNEY', label: 'Liver & Kidney' },
    { key: 'THYROID', label: 'Thyroid & Vitamins' },
    { key: 'FEVER_INFECTION', label: 'Fever & Infection' },
    { key: 'HEART_LIPID', label: 'Heart & Lipid' },
  ];

  const TESTS = [
    // Packages
    { id: 'pkg_full_body', name: 'Sultanganj Sampoorna Health Package', hint: 'Poora Shareer Janch (74 Parameters)', category: 'PACKAGES', price: 1299, sample: 'Blood + Urine', report: 'Same Day (6 PM)', fasting: true, params: 74, desc: 'Includes CBC, LFT, KFT, Lipid Profile, Thyroid (T3/T4/TSH), HbA1c, Fasting Sugar, Calcium, Iron & Urine Routine.', isPackage: true },
    { id: 'pkg_fever_complete', name: 'Complete Fever Panel (Bukhar Janch)', hint: 'CBC + Typhoid + Malaria + Dengue + Urine', category: 'PACKAGES', price: 999, sample: 'Blood + Urine', report: '4–6 Hours', fasting: false, params: 34, desc: 'Essential fever diagnostic panel covering CBC, Widal/Typhidot, Malaria Antigen, Dengue NS1, and Urine R/M.', isPackage: true },
    { id: 'pkg_anc_pregnancy', name: 'ANC Pregnancy Profile (Garbhavastha Janch)', hint: 'CBC + Blood Group + Sugar + TSH + VDRL + HIV + HBsAg', category: 'PACKAGES', price: 1150, sample: 'Blood + Urine', report: 'Same Day', fasting: false, params: 32, desc: 'Complete antenatal checkup recommended for expecting mothers in Sultanganj.', isPackage: true },
    { id: 'pkg_senior_wellness', name: 'Senior Citizen Care Package', hint: 'Diabetes + Heart + Kidney + Liver + Vit D + B12', category: 'PACKAGES', price: 1699, sample: 'Blood + Urine', report: 'Same Day', fasting: true, params: 82, desc: 'Comprehensive screening for BP, diabetes, bone strength, thyroid, liver, and kidney health.', isPackage: true },
    { id: 'pkg_diabetic_care', name: 'Diabetes Care Combo', hint: 'HbA1c + Fasting Sugar + KFT + Lipid + Urine Micro', category: 'PACKAGES', price: 899, sample: 'Blood + Urine', report: 'Same Day', fasting: true, params: 28, desc: 'Track 3-month blood sugar control along with kidney and cholesterol protection.', isPackage: true },

    // Blood & CBC
    { id: 'cbc', name: 'Complete Blood Count (CBC)', hint: 'Hb, RBC, WBC, Platelets (Khoon ki janch)', category: 'BLOOD', price: 250, sample: 'Blood (EDTA)', report: '2–3 Hours', fasting: false, params: 24, desc: 'Evaluates hemoglobin, red/white blood cells, and platelet count for infection, anemia, and weakness.' },
    { id: 'hemoglobin', name: 'Hemoglobin (Hb)', hint: 'Khoon ki kami (Anemia) janch', category: 'BLOOD', price: 100, sample: 'Blood (EDTA)', report: '2 Hours', fasting: false, params: 1, desc: 'Quick hemoglobin estimation to check anemia and fatigue.' },
    { id: 'esr', name: 'ESR (Erythrocyte Sedimentation Rate)', hint: 'Shareer me sujan / infection janch', category: 'BLOOD', price: 120, sample: 'Blood (EDTA)', report: '2 Hours', fasting: false, params: 1, desc: 'Detects inflammation and chronic infection activity.' },
    { id: 'blood_group', name: 'Blood Group & Rh Typing', hint: 'Blood Group (ABO & Rh)', category: 'BLOOD', price: 100, sample: 'Blood', report: '1 Hour', fasting: false, params: 2, desc: 'Determines your ABO blood group and Rh factor.' },
    { id: 'platelet_count', name: 'Platelet Count', hint: 'Platelets janch (Dengue / Bukhar)', category: 'BLOOD', price: 150, sample: 'Blood (EDTA)', report: '2 Hours', fasting: false, params: 1, desc: 'Urgent platelet count check for viral fever and dengue monitoring.' },
    { id: 'iron_ferritin', name: 'Iron Studies & Serum Ferritin', hint: 'Iron ki kami aur TIBC janch', category: 'BLOOD', price: 650, sample: 'Blood (Serum)', report: 'Same Day', fasting: true, params: 4, desc: 'Measures serum iron, TIBC, transferrin saturation, and stored ferritin.' },

    // Diabetes
    { id: 'fbs', name: 'Fasting Blood Sugar (FBS)', hint: 'Khali pet sugar ki janch', category: 'DIABETES', price: 80, sample: 'Blood (Fluoride)', report: '2 Hours', fasting: true, params: 1, desc: 'Measures blood glucose after 8–10 hours overnight fasting.' },
    { id: 'ppbs', name: 'Post Prandial Blood Sugar (PPBS)', hint: 'Khana khane ke 2 ghante baad sugar', category: 'DIABETES', price: 80, sample: 'Blood (Fluoride)', report: '2 Hours', fasting: false, params: 1, desc: 'Measures blood sugar exactly 2 hours after a meal.' },
    { id: 'rbs', name: 'Random Blood Sugar (RBS)', hint: 'Kisi bhi samay sugar janch', category: 'DIABETES', price: 80, sample: 'Blood', report: '1 Hour', fasting: false, params: 1, desc: 'Instant blood sugar level check at any time of day.' },
    { id: 'hba1c', name: 'HbA1c (Glycated Hemoglobin)', hint: '3 mahine ka average sugar', category: 'DIABETES', price: 450, sample: 'Blood (EDTA)', report: 'Same Day', fasting: false, params: 2, desc: 'Gold-standard 90-day average blood glucose control test.' },
    { id: 'insulin_fasting', name: 'Fasting Serum Insulin', hint: 'Insulin resistance janch', category: 'DIABETES', price: 550, sample: 'Blood (Serum)', report: 'Same Day', fasting: true, params: 1, desc: 'Measures fasting insulin levels to assess metabolic and PCOD insulin resistance.' },

    // Liver & Kidney
    { id: 'lft', name: 'Liver Function Test (LFT)', hint: 'Piliya (Jaundice), SGOT, SGPT, Bilirubin', category: 'LIVER_KIDNEY', price: 450, sample: 'Blood (Serum)', report: '4 Hours', fasting: false, params: 11, desc: 'Includes Bilirubin Total/Direct/Indirect, SGOT, SGPT, ALP, Total Protein, Albumin & Globulin.' },
    { id: 'kft', name: 'Kidney Function Test (KFT / RFT)', hint: 'Urea, Creatinine, Uric Acid, Electrolytes', category: 'LIVER_KIDNEY', price: 500, sample: 'Blood (Serum)', report: '4 Hours', fasting: false, params: 10, desc: 'Checks Blood Urea, Creatinine, Uric Acid, BUN, Sodium, Potassium, Chloride & Calcium.' },
    { id: 'creatinine', name: 'Serum Creatinine', hint: 'Kidney filtration janch', category: 'LIVER_KIDNEY', price: 150, sample: 'Blood (Serum)', report: '3 Hours', fasting: false, params: 1, desc: 'Key indicator for kidney filtration health.' },
    { id: 'uric_acid', name: 'Serum Uric Acid', hint: 'Jodon me dard / Gathiya janch', category: 'LIVER_KIDNEY', price: 160, sample: 'Blood (Serum)', report: '3 Hours', fasting: false, params: 1, desc: 'Screens for gout, joint pain, and uric acid kidney stones.' },
    { id: 'urine_rm', name: 'Urine Routine & Microscopy (Urine R/M)', hint: 'Peshab ki poori janch (UTI / Sugar)', category: 'LIVER_KIDNEY', price: 120, sample: 'Urine', report: '2 Hours', fasting: false, params: 16, desc: 'Checks urinary tract infection, pus cells, protein, sugar, and crystals.' },
    { id: 'urine_culture', name: 'Urine Culture & Sensitivity', hint: 'UTI bacteria aur sahi dawa ki janch', category: 'LIVER_KIDNEY', price: 500, sample: 'Urine (Sterile)', report: '48 Hours', fasting: false, params: 1, desc: 'Identifies exact bacteria causing urinary infection and effective antibiotics.' },

    // Thyroid & Vitamins
    { id: 'thyroid_profile', name: 'Thyroid Profile (Total T3, T4, TSH)', hint: 'Thyroid ki poori janch', category: 'THYROID', price: 450, sample: 'Blood (Serum)', report: 'Same Day', fasting: false, params: 3, desc: 'Complete thyroid gland assessment including Total T3, Total T4, and TSH.' },
    { id: 'tsh_ultra', name: 'TSH Ultra-Sensitive', hint: 'Thyroid screening TSH', category: 'THYROID', price: 250, sample: 'Blood (Serum)', report: 'Same Day', fasting: false, params: 1, desc: 'Primary screening test for hypothyroidism or hyperthyroidism.' },
    { id: 'vitamin_d', name: 'Vitamin D (25-OH)', hint: 'Haddi aur kamzori janch', category: 'THYROID', price: 850, sample: 'Blood (Serum)', report: 'Same Day', fasting: false, params: 1, desc: 'Measures Vitamin D3 levels for bone pain, immunity, and muscle strength.' },
    { id: 'vitamin_b12', name: 'Vitamin B12', hint: 'Nerve kamzori / jhunjhuni janch', category: 'THYROID', price: 650, sample: 'Blood (Serum)', report: 'Same Day', fasting: false, params: 1, desc: 'Evaluates Vitamin B12 deficiency causing tingling, fatigue, or memory issues.' },
    { id: 'calcium_serum', name: 'Serum Calcium', hint: 'Calcium level janch', category: 'THYROID', price: 150, sample: 'Blood (Serum)', report: '3 Hours', fasting: false, params: 1, desc: 'Checks total blood calcium levels.' },
    { id: 'beta_hcg', name: 'Beta-hCG (Serum Pregnancy Test)', hint: 'Confirm pregnancy blood test', category: 'THYROID', price: 550, sample: 'Blood (Serum)', report: '4 Hours', fasting: false, params: 1, desc: 'Quantitative pregnancy confirmation hormone test.' },

    // Fever & Infection
    { id: 'widal_typhoid', name: 'Typhoid (Widal + Typhidot IgM/IgG)', hint: 'Miyadi bukhar (Typhoid) janch', category: 'FEVER_INFECTION', price: 350, sample: 'Blood (Serum)', report: '3 Hours', fasting: false, params: 2, desc: 'Accurate typhoid fever detection combining Widal and rapid Typhidot card test.' },
    { id: 'dengue_panel', name: 'Dengue Profile (NS1 + IgM + IgG)', hint: 'Dengue fever janch', category: 'FEVER_INFECTION', price: 750, sample: 'Blood (Serum)', report: '3 Hours', fasting: false, params: 3, desc: 'Early and late phase Dengue detection.' },
    { id: 'malaria_antigen', name: 'Malaria Antigen & Slide (MP)', hint: 'Thand lag kar bukhar (Malaria)', category: 'FEVER_INFECTION', price: 250, sample: 'Blood (EDTA)', report: '2 Hours', fasting: false, params: 2, desc: 'Detects P. vivax and P. falciparum malaria parasites.' },
    { id: 'crp', name: 'CRP (C-Reactive Protein)', hint: 'Tez infection aur sujan janch', category: 'FEVER_INFECTION', price: 350, sample: 'Blood (Serum)', report: '3 Hours', fasting: false, params: 1, desc: 'Quantitative inflammation marker for acute bacterial or viral infection.' },
    { id: 'viral_markers', name: 'Viral Screen (HIV I/II, HBsAg, HCV)', hint: 'Operation / Pre-surgery viral janch', category: 'FEVER_INFECTION', price: 750, sample: 'Blood (Serum)', report: '4 Hours', fasting: false, params: 3, desc: 'Pre-operative and routine screening for HIV, Hepatitis B, and Hepatitis C.' },
    { id: 'ra_aso', name: 'RA Factor & ASO Titre', hint: 'Gathiya aur jodon ke dard ki janch', category: 'FEVER_INFECTION', price: 550, sample: 'Blood (Serum)', report: '4 Hours', fasting: false, params: 2, desc: 'Screens for rheumatoid arthritis and post-streptococcal joint pain.' },

    // Heart & Lipid
    { id: 'lipid_profile', name: 'Lipid Profile (Cholesterol)', hint: 'Cholesterol, HDL, LDL, Triglycerides', category: 'HEART_LIPID', price: 450, sample: 'Blood (Serum)', report: '4 Hours', fasting: true, params: 8, desc: 'Measures Total Cholesterol, HDL, LDL, VLDL, and Triglycerides for heart health.' },
    { id: 'troponin_i', name: 'Troponin-I (Cardiac Emergency)', hint: 'Seene me dard / Heart attack marker', category: 'HEART_LIPID', price: 950, sample: 'Blood (Serum)', report: '2 Hours (Urgent)', fasting: false, params: 1, desc: 'Rapid cardiac marker for chest pain evaluation.' },
    { id: 'd_dimer', name: 'D-Dimer', hint: 'Khoon thakka (Clot) janch', category: 'HEART_LIPID', price: 950, sample: 'Blood (Citrate)', report: 'Same Day', fasting: false, params: 1, desc: 'Screens for abnormal blood clotting.' },
    { id: 'ecg_home', name: 'Home ECG (12-Lead)', hint: 'Ghar par ECG dil ki janch', category: 'HEART_LIPID', price: 350, sample: 'Portable ECG', report: 'Instant Print / PDF', fasting: false, params: 12, desc: 'Portable 12-lead ECG performed at your Sultanganj doorstep or lab centre.' },
  ];

  const POPULAR_IDS = ['cbc', 'thyroid_profile', 'hba1c', 'lft', 'kft', 'lipid_profile'];
  const STORAGE_BOOKINGS_KEY = 'sultanganj_labs_bookings_v1';
  const STORAGE_CART_KEY = 'sultanganj_labs_cart_v1';

  const state = {
    tab: 'home',
    category: 'ALL',
    search: '',
    cart: loadJson(STORAGE_CART_KEY, []),
    bookings: loadJson(STORAGE_BOOKINGS_KEY, []),
    collectionMode: 'Home Sample Collection',
    detailTestId: null,
    lastSlipText: '',
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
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

  function categoryLabel(key) {
    const found = CATEGORIES.find((c) => c.key === key);
    return found ? found.label : key;
  }

  function getSelectedTests() {
    const validIds = new Set(TESTS.map((t) => t.id));
    return state.cart
      .filter((id) => validIds.has(id))
      .map((id) => TESTS.find((t) => t.id === id))
      .filter(Boolean);
  }

  function formatSlip(booking) {
    const lines = [
      'Sultanganj Labs — Booking Slip',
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
      lines.push(`Centre: ${CENTRE.address}`);
    }
    lines.push('Tests:');
    booking.tests.forEach((t) => {
      lines.push(`- ${t.name} (₹${t.price})`);
    });
    lines.push(`Total: ₹${booking.total}`);
    if (booking.notes) {
      lines.push(`Notes: ${booking.notes}`);
    }
    return lines.join('\n');
  }

  function whatsappUrl(message) {
    return `https://wa.me/${CENTRE.whatsappNumber}?text=${encodeURIComponent(message)}`;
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

  function switchTab(tabName) {
    state.tab = tabName;
    document.querySelectorAll('.tab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `tab-${tabName}`);
    });
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleCart(testId) {
    const idx = state.cart.indexOf(testId);
    const test = TESTS.find((t) => t.id === testId);
    if (idx === -1) {
      state.cart.push(testId);
      if (test) showToast(`Added: ${test.name}`);
    } else {
      state.cart.splice(idx, 1);
      if (test) showToast(`Removed: ${test.name}`);
    }
    saveJson(STORAGE_CART_KEY, state.cart);
    renderAllCatalogs();
    updateCartUI();
    renderBookingSummary();
  }

  function renderTestCard(test) {
    const isSelected = state.cart.includes(test.id);
    const fastingBadge = test.fasting
      ? '<span class="chip chip-amber">Fasting Req.</span>'
      : '<span class="chip chip-green">No Fasting</span>';
    const pkgBadge = test.isPackage
      ? '<span class="chip chip-coral">Package</span>'
      : `<span class="chip chip-teal">${escapeHtml(categoryLabel(test.category))}</span>`;

    return `
      <article class="test-card ${isSelected ? 'selected' : ''}">
        <div class="test-card-top" data-detail="${escapeHtml(test.id)}" role="button" tabindex="0">
          <div class="badge-row">
            ${pkgBadge}
            ${fastingBadge}
          </div>
          <h3>${escapeHtml(test.name)}</h3>
          <p class="hindi-hint">${escapeHtml(test.hint)}</p>
          <div class="test-meta">
            <span>🧪 ${escapeHtml(test.params)} param${test.params > 1 ? 's' : ''}</span>
            <span>⏱ ${escapeHtml(test.report)}</span>
          </div>
        </div>
        <div class="test-card-footer">
          <div class="price-block">
            <span class="price-value">₹${test.price}</span>
            <span class="price-label">${escapeHtml(test.sample)}</span>
          </div>
          <button
            type="button"
            class="btn btn-sm ${isSelected ? 'btn-primary' : 'btn-outline'}"
            data-toggle-cart="${escapeHtml(test.id)}"
          >
            ${isSelected ? '✓ Selected' : '+ Add'}
          </button>
        </div>
      </article>
    `;
  }

  function renderCategoryChips() {
    const container = document.getElementById('categoryChips');
    container.innerHTML = CATEGORIES.map(
      (cat) => `
        <button
          type="button"
          class="cat-chip ${state.category === cat.key ? 'active' : ''}"
          data-category="${cat.key}"
          role="tab"
          aria-selected="${state.category === cat.key}"
        >
          ${escapeHtml(cat.label)}
        </button>
      `
    ).join('');
  }

  function getFilteredTests() {
    const q = state.search.trim().toLowerCase();
    return TESTS.filter((t) => {
      const catOk = state.category === 'ALL' || t.category === state.category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.hint.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q) ||
        categoryLabel(t.category).toLowerCase().includes(q)
      );
    });
  }

  function renderAllCatalogs() {
    // Home packages
    const pkgs = TESTS.filter((t) => t.isPackage).slice(0, 3);
    document.getElementById('homePackagesGrid').innerHTML = pkgs.map(renderTestCard).join('');

    // Home popular tests
    const popular = POPULAR_IDS.map((id) => TESTS.find((t) => t.id === id)).filter(Boolean);
    document.getElementById('homePopularTestsGrid').innerHTML = popular.map(renderTestCard).join('');

    // Filtered catalog
    const filtered = getFilteredTests();
    document.getElementById('allTestsGrid').innerHTML = filtered.map(renderTestCard).join('');
    document.getElementById('testsCountLabel').textContent = `${filtered.length} test${filtered.length === 1 ? '' : 's'}`;
    document.getElementById('noTestsState').classList.toggle('hidden', filtered.length > 0);
  }

  function updateCartUI() {
    const selected = getSelectedTests();
    const count = selected.length;
    const total = selected.reduce((sum, t) => sum + t.price, 0);

    document.getElementById('topCartCount').textContent = String(count);
    const bar = document.getElementById('floatingCartBar');
    bar.classList.toggle('hidden', count === 0);
    document.getElementById('cartBarCount').textContent = `${count} test${count === 1 ? '' : 's'} selected`;
    document.getElementById('cartBarTotal').textContent = `₹${total}`;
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
        const testChips = bk.tests
          .map((t) => `<span class="chip chip-muted">${escapeHtml(t.name)} (₹${t.price})</span>`)
          .join('');
        return `
          <article class="booking-card">
            <div class="booking-head">
              <div>
                <span class="chip chip-green">Saved Request</span>
                <h3>${escapeHtml(bk.patientName)} · ${escapeHtml(bk.id)}</h3>
              </div>
              <strong class="price-value">₹${bk.total}</strong>
            </div>
            <div class="booking-tests">${testChips}</div>
            <div class="booking-meta">
              <div><strong>Mode:</strong> ${escapeHtml(bk.mode)}</div>
              <div><strong>Slot:</strong> ${escapeHtml(bk.date)} · ${escapeHtml(bk.slot)}</div>
              <div><strong>Mobile:</strong> ${escapeHtml(bk.phone)}</div>
              ${bk.mode === 'Home Sample Collection' ? `<div><strong>Area:</strong> ${escapeHtml(bk.locality)}</div>` : ''}
            </div>
            <div class="action-btn-group">
              <a class="btn btn-whatsapp btn-sm" href="${escapeHtml(whatsappUrl(slip))}" target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
              <button class="btn btn-outline btn-sm" type="button" data-copy-booking="${escapeHtml(bk.id)}">Copy Slip</button>
              <button class="btn btn-danger-ghost btn-sm" type="button" data-delete-booking="${escapeHtml(bk.id)}">Remove</button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
    document.body.style.overflow = '';
  }

  function openTestDetail(testId) {
    const test = TESTS.find((t) => t.id === testId);
    if (!test) return;
    state.detailTestId = testId;
    document.getElementById('detailCategoryBadge').textContent = test.isPackage ? 'Health Package' : categoryLabel(test.category);
    document.getElementById('detailModalTitle').textContent = test.name;
    document.getElementById('detailHindiHint').textContent = test.hint;
    document.getElementById('detailPrice').textContent = `₹${test.price}`;
    document.getElementById('detailReportTime').textContent = test.report;
    document.getElementById('detailSampleType').textContent = test.sample;
    document.getElementById('detailParams').textContent = `${test.params} parameter${test.params > 1 ? 's' : ''}`;
    document.getElementById('detailDescription').textContent = test.desc;

    const note = document.getElementById('detailFastingNote');
    if (test.fasting) {
      note.className = 'fasting-note required';
      note.textContent = '8–10 hours overnight fasting required (plain water allowed).';
    } else {
      note.className = 'fasting-note none';
      note.textContent = 'No fasting required. Sample can be collected any time between 6 AM – 8 PM.';
    }

    const inCart = state.cart.includes(testId);
    document.getElementById('detailToggleCartBtn').textContent = inCart ? 'Remove from Booking' : 'Add to Booking';
    openModal('testDetailModal');
  }

  function renderBookingSummary() {
    const selected = getSelectedTests();
    const total = selected.reduce((s, t) => s + t.price, 0);
    document.getElementById('bookingSummaryTitle').textContent = `Selected Tests (${selected.length})`;
    document.getElementById('bookingSummaryTotal').textContent = `₹${total}`;
    const chipsEl = document.getElementById('bookingSelectedChips');
    if (selected.length === 0) {
      chipsEl.innerHTML = '<span class="hindi-hint">No tests selected yet. Tap below to pick tests.</span>';
      return;
    }
    chipsEl.innerHTML = selected
      .map(
        (t) => `
          <span class="sel-chip">
            ${escapeHtml(t.name)} · ₹${t.price}
            <button type="button" data-toggle-cart="${escapeHtml(t.id)}" aria-label="Remove ${escapeHtml(t.name)}">✕</button>
          </span>
        `
      )
      .join('');
  }

  function openBookingModal() {
    document.getElementById('bookingFormView').classList.remove('hidden');
    document.getElementById('bookingSuccessView').classList.add('hidden');
    document.getElementById('bkError').classList.add('hidden');
    renderBookingSummary();
    openModal('bookingModal');
  }

  function populateSelects() {
    document.getElementById('bkLocality').innerHTML = LOCALITIES.map((l) => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`).join('');
    document.getElementById('cbLocality').innerHTML = LOCALITIES.map((l) => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`).join('');
    document.getElementById('bkDate').innerHTML = DATE_OPTIONS.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
    document.getElementById('bkSlot').innerHTML = TIME_SLOTS.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('');
    document.getElementById('areasList').innerHTML = LOCALITIES.map((l) => `<li>${escapeHtml(l)}</li>`).join('');
  }

  function detectGitHubApkLink() {
    const host = window.location.hostname;
    const match = host.match(/^([^.]+)\.github\.io$/i);
    if (!match) return;
    const owner = match[1];
    const segs = window.location.pathname.split('/').filter(Boolean);
    const repo = segs[0] || `${owner}.github.io`;
    const link = document.getElementById('githubApkLink');
    const hint = document.getElementById('githubApkHint');
    link.href = `https://github.com/${owner}/${repo}/actions`;
    link.classList.remove('hidden');
    hint.classList.add('hidden');
  }

  function bindEvents() {
    document.getElementById('brandHomeBtn').addEventListener('click', () => switchTab('home'));
    document.getElementById('heroBookBtn').addEventListener('click', openBookingModal);
    document.getElementById('cardHomeBookBtn').addEventListener('click', openBookingModal);
    document.getElementById('newBookingTopBtn').addEventListener('click', openBookingModal);
    document.getElementById('topCartBtn').addEventListener('click', openBookingModal);
    document.getElementById('cartBarProceedBtn').addEventListener('click', openBookingModal);

    document.getElementById('heroBrowseBtn').addEventListener('click', () => switchTab('tests'));
    document.getElementById('cardBrowseTestsBtn').addEventListener('click', () => switchTab('tests'));
    document.getElementById('viewAllPackagesBtn').addEventListener('click', () => {
      state.category = 'ALL';
      renderCategoryChips();
      renderAllCatalogs();
      switchTab('tests');
    });
    document.getElementById('quickPackagesBtn').addEventListener('click', () => {
      state.category = 'PACKAGES';
      renderCategoryChips();
      renderAllCatalogs();
      switchTab('tests');
    });
    document.getElementById('emptyBookBtn').addEventListener('click', () => switchTab('tests'));

    document.getElementById('addMoreTestsBtn').addEventListener('click', () => {
      closeModal('bookingModal');
      switchTab('tests');
    });

    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Search
    const searchInput = document.getElementById('testSearchInput');
    const clearBtn = document.getElementById('clearSearchBtn');
    searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      clearBtn.classList.toggle('hidden', !state.search);
      renderAllCatalogs();
    });
    clearBtn.addEventListener('click', () => {
      state.search = '';
      searchInput.value = '';
      clearBtn.classList.add('hidden');
      renderAllCatalogs();
    });
    document.getElementById('resetFiltersBtn').addEventListener('click', () => {
      state.search = '';
      state.category = 'ALL';
      searchInput.value = '';
      clearBtn.classList.add('hidden');
      renderCategoryChips();
      renderAllCatalogs();
    });

    // Category chips delegation
    document.getElementById('categoryChips').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-category]');
      if (!chip) return;
      state.category = chip.dataset.category;
      renderCategoryChips();
      renderAllCatalogs();
    });

    // Global click delegation for test cards, modal close, bookings actions
    document.addEventListener('click', (e) => {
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
      } else if (e.key === 'Enter' && e.target.matches('[data-detail]')) {
        openTestDetail(e.target.dataset.detail);
      }
    });

    // Detail modal actions
    document.getElementById('detailToggleCartBtn').addEventListener('click', () => {
      if (!state.detailTestId) return;
      toggleCart(state.detailTestId);
      const inCart = state.cart.includes(state.detailTestId);
      document.getElementById('detailToggleCartBtn').textContent = inCart ? 'Remove from Booking' : 'Add to Booking';
    });
    document.getElementById('detailBookNowBtn').addEventListener('click', () => {
      if (state.detailTestId && !state.cart.includes(state.detailTestId)) {
        toggleCart(state.detailTestId);
      }
      closeModal('testDetailModal');
      openBookingModal();
    });

    // Collection mode toggle
    document.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.collectionMode = btn.dataset.mode;
        document.querySelectorAll('.mode-btn').forEach((b) => b.classList.toggle('active', b === btn));
        document.getElementById('homeAddressFields').classList.toggle('hidden', state.collectionMode !== 'Home Sample Collection');
      });
    });

    // Booking submit
    document.getElementById('bookingForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('bkError');
      errEl.classList.add('hidden');

      const selected = getSelectedTests();
      if (selected.length === 0) {
        errEl.textContent = 'Please select at least one diagnostic test or package.';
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
        errEl.textContent = 'Please enter the patient full name.';
        errEl.classList.remove('hidden');
        return;
      }
      if (!/^[6-9]\d{9}$/.test(phone)) {
        errEl.textContent = 'Please enter a valid 10-digit Indian mobile number.';
        errEl.classList.remove('hidden');
        return;
      }
      if (state.collectionMode === 'Home Sample Collection' && address.length < 5) {
        errEl.textContent = 'Please enter your house/street address or landmark for home pickup.';
        errEl.classList.remove('hidden');
        return;
      }

      const booking = {
        id: `SL-${String(Date.now()).slice(-6)}`,
        patientName,
        phone,
        mode: state.collectionMode,
        date,
        slot,
        locality: state.collectionMode === 'Home Sample Collection' ? locality : 'Station Road Centre',
        address: state.collectionMode === 'Home Sample Collection' ? address : CENTRE.address,
        notes,
        tests: selected.map((t) => ({ id: t.id, name: t.name, price: t.price })),
        total: selected.reduce((sum, t) => sum + t.price, 0),
        createdAt: new Date().toISOString(),
      };

      state.bookings.unshift(booking);
      saveJson(STORAGE_BOOKINGS_KEY, state.bookings);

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
      document.getElementById('bookingForm').reset();
    });

    document.getElementById('copySlipBtn').addEventListener('click', () => {
      copyText(state.lastSlipText, 'Booking slip copied');
    });
    document.getElementById('viewMyBookingsBtn').addEventListener('click', () => {
      closeModal('bookingModal');
      switchTab('bookings');
    });

    // Contact copy address
    document.getElementById('copyAddressBtn').addEventListener('click', () => {
      copyText(CENTRE.address, 'Centre address copied');
    });

    // Callback inquiry
    document.getElementById('callbackForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('cbError');
      errEl.classList.add('hidden');

      const name = document.getElementById('cbName').value.trim().slice(0, 60);
      const phone = document.getElementById('cbPhone').value.replace(/\D/g, '').slice(0, 10);
      const locality = document.getElementById('cbLocality').value;
      const message = document.getElementById('cbMessage').value.trim().slice(0, 300);

      if (name.length < 2) {
        errEl.textContent = 'Please enter your name.';
        errEl.classList.remove('hidden');
        return;
      }
      if (!/^[6-9]\d{9}$/.test(phone)) {
        errEl.textContent = 'Please enter a valid 10-digit mobile number.';
        errEl.classList.remove('hidden');
        return;
      }
      if (message.length < 3) {
        errEl.textContent = 'Please enter your question or test name.';
        errEl.classList.remove('hidden');
        return;
      }

      const text = [
        'Sultanganj Labs — Callback Inquiry',
        `Name: ${name}`,
        `Mobile: ${phone}`,
        `Locality: ${locality}`,
        `Inquiry: ${message}`,
      ].join('\n');

      window.open(whatsappUrl(text), '_blank', 'noopener,noreferrer');
      showToast('Opening WhatsApp inquiry…');
      document.getElementById('callbackForm').reset();
    });
  }

  // Init
  populateSelects();
  renderCategoryChips();
  renderAllCatalogs();
  updateCartUI();
  updateBookingsUI();
  detectGitHubApkLink();
  bindEvents();
})();
