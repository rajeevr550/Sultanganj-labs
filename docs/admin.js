(() => {
  'use strict';

  const STORAGE_CONFIG_KEY = 'sultanganj_labs_site_config_v1';
  const STORAGE_BOOKINGS_KEY = 'sultanganj_labs_bookings_v1';
  const STORAGE_PIN_KEY = 'sultanganj_labs_admin_pin_hash_v1';

  const SECTION_META = [
    { key: 'showAnnouncement', label: 'Announcement Banner', desc: 'Top notice strip across the website & Android app' },
    { key: 'showHero', label: 'Hero Section', desc: 'Main headline, CTA buttons, stats & photo (Web + App)' },
    { key: 'showSteps', label: 'How-It-Works 3 Steps', desc: 'Pick Test → Choose Time → Sample Pickup strip' },
    { key: 'showNeedTiles', label: 'Quick Need / Symptom Tiles', desc: 'Fever, Sugar, Thyroid, Full Body tap shortcuts' },
    { key: 'showPrescriptionUpload', label: 'Upload Parchi (Prescription)', desc: 'Direct doctor parchi photo upload button on Home' },
    { key: 'showQuickTiles', label: 'Quick Contact Tiles', desc: 'Call, WhatsApp, Map & Centre shortcuts (Web + App)' },
    { key: 'showPackages', label: 'Health Packages Section', desc: 'Featured bundled checkups on Home (Web + App)' },
    { key: 'showPhotoCards', label: 'Feature Photo Cards', desc: 'Home collection & fast report highlight cards' },
    { key: 'showPopularTests', label: 'Popular Tests Section', desc: 'Frequently booked tests list on Home (Web + App)' },
    { key: 'showTrustHighlights', label: 'Why Choose Us Highlights', desc: 'Lab quality & sterile collection standards section' },
    { key: 'showReviews', label: 'Patient Feedback / Reviews', desc: 'Show real patient reviews added in Categories & Areas' },
    { key: 'showFaq', label: 'FAQs Accordion Section', desc: 'Bilingual English / Hindi questions & answers' },
    { key: 'showApkBanner', label: 'Android APK Banner', desc: 'Android APK download promotion banner' },
    { key: 'showReportLookup', label: 'Online Report Download Card', desc: 'Booking ID + Mobile report lookup inside Bookings' },
    { key: 'showBillReceipt', label: 'Customer Bill / PDF Receipt', desc: 'Show View Bill / Receipt button on customer bookings' },
    { key: 'showAreasList', label: 'Sultanganj Wards Coverage Card', desc: 'Service areas list on Contact & App Home' },
    { key: 'showCallbackForm', label: 'Callback Inquiry Form', desc: 'Callback request form on Contact screen (Web + App)' },
    { key: 'enableBooking', label: 'Online Booking & Basket', desc: 'Show Add buttons, basket & booking checkout (Web + App)' },
    { key: 'enableHomeCollection', label: 'Home Sample Collection Mode', desc: 'Allow doorstep pickup option in booking checkout (Web + App)' },
    { key: 'enableCentreVisit', label: 'Lab Centre Visit Mode', desc: 'Allow walk-in lab centre option in booking checkout (Web + App)' },
    { key: 'enableLanguageToggle', label: 'EN / हिंदी Language Switcher', desc: 'Show top language toggle button on website' },
    { key: 'enableCallButtons', label: 'Call Centre Buttons', desc: 'Enable tel: call shortcuts across site & app' },
    { key: 'enableWhatsappButtons', label: 'WhatsApp Buttons', desc: 'Enable wa.me chat & booking buttons across site & app' },
    { key: 'enableMapButtons', label: 'Google Maps Buttons', desc: 'Enable Directions / Open Maps shortcuts across site & app' },
    { key: 'enableCopyAddress', label: 'Copy Address Button', desc: 'Show Copy Address shortcut on Contact page' },
    { key: 'enablePwaInstall', label: 'Install Website App Prompt', desc: 'Show Install App button when supported by browser' },
  ];

  const THEME_PRESETS = {
    teal: { primaryColor: '#0A6C74', primaryDark: '#075258', accentColor: '#C93B3B', whatsappColor: '#128C4E', backgroundColor: '#F6FAFA' },
    royal: { primaryColor: '#1D4ED8', primaryDark: '#1E3A8A', accentColor: '#DC2626', whatsappColor: '#15803D', backgroundColor: '#F5F8FF' },
    emerald: { primaryColor: '#047857', primaryDark: '#065F46', accentColor: '#D97706', whatsappColor: '#128C4E', backgroundColor: '#F3FAF7' },
    crimson: { primaryColor: '#9F1239', primaryDark: '#881337', accentColor: '#0A6C74', whatsappColor: '#128C4E', backgroundColor: '#FDF6F7' },
  };

  const BOOKING_STATUSES = ['Pending', 'Confirmed', 'Sample Collected', 'Completed', 'Cancelled'];
  const CLOUD_BOOKING_STATUSES = ['NEW', 'CONFIRMED', 'COLLECTED', 'REPORT_READY', 'CANCELLED'];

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

  function loadBookings() {
    try {
      const raw = localStorage.getItem(STORAGE_BOOKINGS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  let config = loadConfig();
  let bookings = loadBookings();
  let itemEditCallback = null;

  let cloudSyncTimer = null;

  function scheduleCloudPublish(immediate = false) {
    const sync = window.SULTANGANJ_CLOUD_SYNC;
    const statusEl = document.getElementById('saveStatus');
    if (!sync || !sync.isReady()) {
      if (immediate) {
        showToast('Please sign in with Google to publish live.');
      }
      return;
    }
    const run = async () => {
      try {
        if (statusEl) statusEl.textContent = 'Syncing changes live to server…';
        await sync.publishConfig(config);
        const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (statusEl) statusEl.textContent = `Live on server ✓ (${ts})`;
        if (immediate) showToast('Published live for all customers!');
      } catch (err) {
        if (statusEl) statusEl.textContent = 'Saved locally · Server sync failed';
        if (immediate) showToast(err?.message || 'Server sync failed. Check login & connection.');
      }
    };
    clearTimeout(cloudSyncTimer);
    if (immediate) run();
    else cloudSyncTimer = setTimeout(run, 700);
  }

  function saveConfig(message = 'Changes saved locally') {
    try {
      localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
      const el = document.getElementById('saveStatus');
      const liveReady = Boolean(window.SULTANGANJ_CLOUD_SYNC?.isReady());
      el.textContent = liveReady
        ? 'Saving & syncing live to server…'
        : `Saved ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · Sign in required for live sync`;
      updateCounts();
      showToast(message);
      if (liveReady) scheduleCloudPublish(false);
    } catch {
      showToast('Could not save to browser storage.');
    }
  }

  function saveBookings() {
    try {
      localStorage.setItem(STORAGE_BOOKINGS_KEY, JSON.stringify(bookings));
    } catch {
      // Ignore quota errors
    }
    updateCounts();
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

  function sanitizeCsvCell(val) {
    const s = String(val ?? '');
    const neutralized = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return `"${neutralized.replace(/"/g, '""')}"`;
  }

  function slugify(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 32);
  }

  function categoryLabel(key) {
    const c = config.categories.find((x) => x.key === key);
    return c ? c.label : key;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('adminToast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
    document.body.style.overflow = '';
  }

  function switchPanel(panelKey) {
    const titles = {
      dashboard: 'Dashboard',
      tests: 'Tests & Packages',
      branding: 'Page & Branding',
      lists: 'Categories & Areas',
      features: 'Sections & Toggles',
      bookings: 'Bookings Manager',
      reports: 'Lab Reports',
      publish: 'Publish & Backup',
    };
    document.getElementById('panelTitle').textContent = titles[panelKey] || 'Admin';
    document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === `panel-${panelKey}`));
    document.querySelectorAll('.snav-btn').forEach((b) => b.classList.toggle('active', b.dataset.panel === panelKey));
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarBackdrop').classList.add('hidden');
    if (panelKey === 'dashboard') renderDashboard();
    if (panelKey === 'tests') renderTestsTable();
    if (panelKey === 'branding') populateBrandingForm();
    if (panelKey === 'lists') renderManageLists();
    if (panelKey === 'features') renderSectionToggles();
    if (panelKey === 'bookings') renderBookings();
  }

  function getCloudOrders() {
    return Array.isArray(window.SULTANGANJ_CLOUD_ORDERS?.getOrders?.())
      ? window.SULTANGANJ_CLOUD_ORDERS.getOrders()
      : [];
  }

  function updateCounts() {
    const cloudOrders = getCloudOrders();
    const totalCount = cloudOrders.length > 0 ? cloudOrders.length : bookings.length;
    document.getElementById('navTestCount').textContent = String(config.tests.length);
    document.getElementById('navBookingCount').textContent = String(totalCount);
    document.getElementById('adminBrandName').textContent = config.branding.name || 'Sultanganj Labs';
    document.getElementById('adminBrandLogo').src = safeUrl(config.branding.logoUrl, 'assets/logo.jpg');
  }

  function renderDashboard() {
    const phoneWarn = document.getElementById('placeholderPhoneStrip');
    if (phoneWarn) {
      const cleanDial = String(config.centre?.phoneDigits || '').replace(/\D/g, '');
      const cleanWa = String(config.centre?.whatsappNumber || '').replace(/\D/g, '');
      const isPlaceholder = cleanDial.endsWith('9801234567') || cleanWa.endsWith('9801234567') || !cleanDial;
      phoneWarn.classList.toggle('hidden', !isPlaceholder);
    }

    const activeTests = config.tests.filter((t) => t.active !== false).length;
    const pkgs = config.tests.filter((t) => t.isPackage).length;
    const cloudOrders = getCloudOrders();
    const displayOrders = cloudOrders.length > 0 ? cloudOrders : bookings;
    const pendingBks = cloudOrders.length > 0
      ? cloudOrders.filter((b) => (b.status || 'NEW') === 'NEW').length
      : bookings.filter((b) => (b.status || 'Pending') === 'Pending').length;
    const revenue = displayOrders
      .filter((b) => (b.status || '').toUpperCase() !== 'CANCELLED')
      .reduce((sum, b) => sum + (Number(b.totalAmount ?? b.total) || 0), 0);

    document.getElementById('kpiGrid').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Active Tests &amp; Packages</div>
        <div class="kpi-val">${activeTests}</div>
        <div class="kpi-sub">${pkgs} packages · ${config.tests.length} total</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Categories &amp; Wards</div>
        <div class="kpi-val">${config.categories.length} / ${config.localities.length}</div>
        <div class="kpi-sub">${config.timeSlots.length} daily slots · ${(config.faqs || []).length} FAQs</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${cloudOrders.length > 0 ? 'Live Cloud Bookings' : 'Saved Bookings'}</div>
        <div class="kpi-val">${displayOrders.length}</div>
        <div class="kpi-sub">${pendingBks} new / pending action</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Booking Value</div>
        <div class="kpi-val">₹${revenue}</div>
        <div class="kpi-sub">${cloudOrders.length > 0 ? 'Live server bookings total' : 'Browser bookings total'}</div>
      </div>
    `;

    document.getElementById('qaAnnEnabled').checked = Boolean(config.announcement.enabled);
    document.getElementById('qaAnnTone').value = config.announcement.tone || 'info';
    document.getElementById('qaAnnText').value = config.announcement.text || '';

    const recEl = document.getElementById('dashboardRecentBookings');
    if (displayOrders.length === 0) {
      recEl.innerHTML = '<p class="muted">No bookings received yet.</p>';
      return;
    }
    recEl.innerHTML = displayOrders
      .slice(0, 5)
      .map(
        (b) => {
          const code = b.bookingCode || b.id || 'SL';
          const amt = Number(b.totalAmount ?? b.total) || 0;
          const dateVal = b.preferredDate || b.date || '';
          const slotVal = b.timeSlot || b.slot || '';
          const st = b.status || (cloudOrders.length > 0 ? 'NEW' : 'Pending');
          return `
            <div class="manage-item" style="margin-bottom:8px;">
              <div class="manage-item-title">
                ${escapeHtml(b.patientName)} · ${escapeHtml(code)} (₹${amt})
                <small>${escapeHtml(dateVal)} · ${escapeHtml(slotVal)} · ${escapeHtml(b.phone)}</small>
              </div>
              <span class="chip ${statusChipClass(st)}">${escapeHtml(st)}</span>
            </div>
          `;
        }
      )
      .join('');
  }

  function statusChipClass(status) {
    const s = String(status || '').toUpperCase();
    if (s === 'CONFIRMED' || s === 'COMPLETED' || s === 'REPORT_READY') return 'chip-green';
    if (s === 'SAMPLE COLLECTED' || s === 'COLLECTED') return 'chip-teal';
    if (s === 'CANCELLED') return 'chip-coral';
    return 'chip-amber';
  }

  // TESTS CRUD
  function populateTestCategorySelects() {
    const filter = document.getElementById('adminTestCatFilter');
    const current = filter.value || 'ALL';
    filter.innerHTML =
      '<option value="ALL">All Categories</option>' +
      config.categories.map((c) => `<option value="${escapeHtml(c.key)}">${escapeHtml(c.label)}</option>`).join('');
    if ([...filter.options].some((o) => o.value === current)) filter.value = current;

    document.getElementById('teCategory').innerHTML = config.categories
      .map((c) => `<option value="${escapeHtml(c.key)}">${escapeHtml(c.label)}</option>`)
      .join('');
  }

  function getOfferInfo(t) {
    const price = Math.max(0, parseInt(t.price, 10) || 0);
    const rawMrp = Math.max(0, parseInt(t.originalPrice, 10) || 0);
    const mrp = rawMrp > price ? rawMrp : 0;
    const active = Boolean(t.isSpecialOffer) || mrp > price;
    const savings = mrp > price ? mrp - price : 0;
    const pct = mrp > price ? Math.min(99, Math.max(1, Math.round((savings * 100) / mrp))) : 0;
    const label = String(t.offerLabel || '').trim() || 'Special Offer';
    const note = String(t.offerNote || '').trim();
    return { active, mrp, savings, pct, label, note };
  }

  function updateOfferPreview() {
    const preview = document.getElementById('teOfferPreview');
    const bar = document.getElementById('teOfferPricePreview');
    const warn = document.getElementById('teOfferWarn');
    if (!preview || !bar || !warn) return;

    const regularPrice = Math.max(0, parseInt(document.getElementById('tePrice').value, 10) || 0);
    const offerPrice = Math.max(0, parseInt(document.getElementById('teOfferPrice').value, 10) || 0);
    const badgeRaw = document.getElementById('teOfferLabel').value.trim();
    const isChecked = document.getElementById('teIsOffer').checked;
    const badgeLooksNumeric = /^₹?\s*\d+(?:\.\d+)?$/.test(badgeRaw);

    warn.classList.add('hidden');
    warn.textContent = '';

    if (offerPrice > 0 && regularPrice > 0 && offerPrice < regularPrice) {
      const savings = regularPrice - offerPrice;
      const pct = Math.min(99, Math.max(1, Math.round((savings * 100) / regularPrice)));
      const badgeText = badgeRaw && !badgeLooksNumeric ? badgeRaw : 'Special Offer';
      preview.textContent = `${pct}% OFF • Save ₹${savings}`;
      preview.classList.remove('hidden');
      bar.innerHTML = `<span class="chip chip-offer">${escapeHtml(badgeText)}</span> <s>₹${regularPrice}</s> <strong>₹${offerPrice}</strong> <span>(${pct}% OFF • Save ₹${savings})</span>`;
      bar.classList.remove('hidden');
      if (badgeLooksNumeric) {
        warn.textContent = `Badge Text "${badgeRaw}" ek number hai — save karne par ye automatic "Special Offer" badge ban jayega.`;
        warn.classList.remove('hidden');
      }
      return;
    }

    bar.classList.add('hidden');
    if (offerPrice > 0 && regularPrice > 0 && offerPrice >= regularPrice) {
      preview.classList.add('hidden');
      warn.textContent = `Offer Price (₹${offerPrice}) ko Normal / MRP Price (₹${regularPrice}) se kam rakhein.`;
      warn.classList.remove('hidden');
      return;
    }

    if (badgeLooksNumeric) {
      warn.textContent = `Aapne "${badgeRaw}" Badge Text me likha hai — discounted price ko upar "Offer Price (₹)" box me dalein.`;
      warn.classList.remove('hidden');
    }

    if (isChecked) {
      preview.textContent = badgeRaw && !badgeLooksNumeric ? badgeRaw : 'Special Offer';
      preview.classList.remove('hidden');
    } else {
      preview.classList.add('hidden');
    }
  }

  function renderTestsTable() {
    populateTestCategorySelects();
    const q = document.getElementById('adminTestSearch').value.trim().toLowerCase();
    const cat = document.getElementById('adminTestCatFilter').value;
    const type = document.getElementById('adminTestTypeFilter').value;

    const list = config.tests.filter((t) => {
      if (cat !== 'ALL' && t.category !== cat) return false;
      if (type === 'TESTS' && t.isPackage) return false;
      if (type === 'PACKAGES' && !t.isPackage) return false;
      if (type === 'OFFERS' && !getOfferInfo(t).active) return false;
      if (type === 'POPULAR' && !t.popular) return false;
      if (type === 'HIDDEN' && t.active !== false) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.hint.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        String(t.offerLabel || '').toLowerCase().includes(q)
      );
    });

    const tbody = document.getElementById('adminTestsTableBody');
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:28px;">No matching tests found.</td></tr>';
      return;
    }

    tbody.innerHTML = list
      .map((t) => {
        const offer = getOfferInfo(t);
        const flags = [];
        if (offer.active) {
          const offerText = offer.pct > 0 ? `${offer.label} · ${offer.pct}% OFF` : offer.label;
          flags.push(`<span class="chip chip-offer">${escapeHtml(offerText)}</span>`);
        }
        if (t.isPackage) flags.push('<span class="chip chip-coral">Package</span>');
        if (t.popular) flags.push('<span class="chip chip-teal">Popular</span>');
        if (t.fasting) flags.push('<span class="chip chip-amber">Fasting</span>');
        if (t.active === false) flags.push('<span class="chip chip-muted">Hidden</span>');
        const mrpHtml = offer.mrp > 0 ? `<span class="price-mrp-admin">₹${offer.mrp}</span>` : '';
        return `
          <tr class="${t.active === false ? 'row-hidden' : ''}">
            <td>
              <span class="t-name">${escapeHtml(t.name)}</span>
              <span class="t-hint">${escapeHtml(t.hint)}</span>
            </td>
            <td>${escapeHtml(categoryLabel(t.category))}</td>
            <td><strong>₹${Number(t.price) || 0}</strong>${mrpHtml}</td>
            <td>${escapeHtml(t.report)}<br><small style="color:var(--muted)">${escapeHtml(t.params)} params</small></td>
            <td><div class="flag-group">${flags.join('') || '<span class="chip chip-green">Active</span>'}</div></td>
            <td>
              <div class="row-actions">
                <button class="icon-btn" type="button" data-edit-test="${escapeHtml(t.id)}">Edit</button>
                <button class="icon-btn" type="button" data-toggle-test="${escapeHtml(t.id)}">${t.active === false ? 'Show' : 'Hide'}</button>
                <button class="icon-btn" type="button" data-dup-test="${escapeHtml(t.id)}">Copy</button>
                <button class="icon-btn danger" type="button" data-del-test="${escapeHtml(t.id)}">Delete</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function openTestEditor(test = null, presetPackage = false) {
    populateTestCategorySelects();
    document.getElementById('testEditorTitle').textContent = test ? 'Edit Test / Package' : presetPackage ? 'Add New Health Package' : 'Add New Test';
    document.getElementById('teOriginalId').value = test ? test.id : '';
    document.getElementById('teName').value = test ? test.name : '';
    document.getElementById('teCategory').value = test ? test.category : presetPackage ? 'PACKAGES' : (config.categories[0]?.key || 'BLOOD');
    document.getElementById('teHint').value = test ? test.hint : '';
    const offer = test ? getOfferInfo(test) : { active: false, mrp: 0, label: '', note: '' };
    const hasDiscount = Boolean(test && offer.mrp > (Number(test.price) || 0));
    document.getElementById('tePrice').value = test ? (hasDiscount ? offer.mrp : test.price) : 300;
    document.getElementById('teParams').value = test ? test.params : 1;
    document.getElementById('teReport').value = test ? test.report : 'Same Day';
    document.getElementById('teSample').value = test ? test.sample : 'Blood (Serum)';
    document.getElementById('teDesc').value = test ? test.desc : '';
    document.getElementById('teFasting').checked = test ? Boolean(test.fasting) : false;
    document.getElementById('teIsPackage').checked = test ? Boolean(test.isPackage) : presetPackage;
    document.getElementById('tePopular').checked = test ? Boolean(test.popular) : false;
    document.getElementById('teActive').checked = test ? test.active !== false : true;
    document.getElementById('teIsOffer').checked = test ? Boolean(test.isSpecialOffer || hasDiscount) : false;
    document.getElementById('teOfferPrice').value = hasDiscount ? test.price : '';
    document.getElementById('teOfferLabel').value = test ? String(test.offerLabel || '') : '';
    document.getElementById('teOfferNote').value = test ? String(test.offerNote || '') : '';
    updateOfferPreview();
    openModal('testEditorModal');
  }

  // BRANDING & PAGE
  function renderPhotoCardsEditor() {
    const cards = Array.isArray(config.photoCards) ? config.photoCards : [];
    document.getElementById('photoCardsEditor').innerHTML = cards
      .map(
        (pc, idx) => `
          <div class="photo-card-box" data-pc-idx="${idx}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <strong>Photo Card #${idx + 1}</strong>
              <button class="icon-btn danger" type="button" data-pc-del="${idx}">Remove Card</button>
            </div>
            <div class="form-grid-2">
              <label class="field"><span>Title</span><input type="text" data-pc-field="title" value="${escapeHtml(pc.title)}" maxlength="80" /></label>
              <label class="field"><span>Chip Label</span><input type="text" data-pc-field="chip" value="${escapeHtml(pc.chip)}" maxlength="30" /></label>
              <label class="field"><span>Image Path / URL</span><input type="text" data-pc-field="imageUrl" value="${escapeHtml(pc.imageUrl)}" maxlength="300" /></label>
              <label class="field"><span>Button Text</span><input type="text" data-pc-field="buttonText" value="${escapeHtml(pc.buttonText)}" maxlength="40" /></label>
              <label class="field"><span>Button Action</span>
                <select data-pc-field="action">
                  <option value="book" ${pc.action === 'book' ? 'selected' : ''}>Open Booking Modal</option>
                  <option value="tests" ${pc.action === 'tests' ? 'selected' : ''}>Open All Tests Tab</option>
                  <option value="contact" ${pc.action === 'contact' ? 'selected' : ''}>Open Contact Tab</option>
                  <option value="whatsapp" ${pc.action === 'whatsapp' ? 'selected' : ''}>Open WhatsApp</option>
                </select>
              </label>
              <label class="field"><span>Chip Color</span>
                <select data-pc-field="chipTone">
                  <option value="teal" ${pc.chipTone === 'teal' ? 'selected' : ''}>Teal</option>
                  <option value="coral" ${pc.chipTone === 'coral' ? 'selected' : ''}>Coral</option>
                  <option value="green" ${pc.chipTone === 'green' ? 'selected' : ''}>Green</option>
                  <option value="amber" ${pc.chipTone === 'amber' ? 'selected' : ''}>Amber</option>
                </select>
              </label>
            </div>
            <label class="field"><span>Description</span><textarea rows="2" data-pc-field="description" maxlength="260">${escapeHtml(pc.description)}</textarea></label>
          </div>
        `
      )
      .join('');
  }

  function populateBrandingForm() {
    document.getElementById('brName').value = config.branding.name || '';
    document.getElementById('brSubtitle').value = config.branding.subtitle || '';
    document.getElementById('brLogo').value = config.branding.logoUrl || '';
    document.getElementById('brFooter').value = config.branding.footerTagline || '';
    const langSel = document.getElementById('brDefaultLang');
    if (langSel) langSel.value = config.branding.defaultLang === 'hi' ? 'hi' : 'en';

    document.getElementById('thPrimary').value = config.theme.primaryColor || '#0A6C74';
    document.getElementById('thPrimaryDark').value = config.theme.primaryDark || '#075258';
    document.getElementById('thAccent').value = config.theme.accentColor || '#C93B3B';
    document.getElementById('thWhatsapp').value = config.theme.whatsappColor || '#128C4E';
    document.getElementById('thBg').value = config.theme.backgroundColor || '#F6FAFA';

    document.getElementById('hrBadge').value = config.hero.badge || '';
    document.getElementById('hrImage').value = config.hero.imageUrl || '';
    document.getElementById('hrTitlePrefix').value = config.hero.titlePrefix || '';
    document.getElementById('hrTitleAccent').value = config.hero.titleAccent || '';
    document.getElementById('hrDesc').value = config.hero.description || '';
    document.getElementById('hrCta1').value = config.hero.primaryCta || '';
    document.getElementById('hrCta2').value = config.hero.secondaryCta || '';
    document.getElementById('hrLocTitle').value = config.hero.locationTitle || '';
    document.getElementById('hrLocSub').value = config.hero.locationSub || '';
    document.getElementById('hrStat1Val').value = config.hero.stat1Value || '';
    document.getElementById('hrStat1Lbl').value = config.hero.stat1Label || '';
    document.getElementById('hrStat2Val').value = config.hero.stat2Value || '';
    document.getElementById('hrStat2Lbl').value = config.hero.stat2Label || '';
    document.getElementById('hrStat3Val').value = config.hero.stat3Value || '';
    document.getElementById('hrStat3Lbl').value = config.hero.stat3Label || '';

    document.getElementById('ctName').value = config.centre.name || '';
    document.getElementById('ctPhoneDisplay').value = config.centre.phoneDisplay || '';
    document.getElementById('ctPhoneDigits').value = config.centre.phoneDigits || '';
    document.getElementById('ctWhatsapp').value = config.centre.whatsappNumber || '';
    document.getElementById('ctHours').value = config.centre.hours || '';
    document.getElementById('ctPin').value = config.centre.pinCode || '';
    document.getElementById('ctAddress').value = config.centre.address || '';
    document.getElementById('ctMapsUrl').value = config.centre.mapsUrl || '';

    const steps = Array.isArray(config.steps) ? config.steps : [];
    document.getElementById('step1Title').value = steps[0]?.title || '';
    document.getElementById('step1Sub').value = steps[0]?.sub || '';
    document.getElementById('step2Title').value = steps[1]?.title || '';
    document.getElementById('step2Sub').value = steps[1]?.sub || '';
    document.getElementById('step3Title').value = steps[2]?.title || '';
    document.getElementById('step3Sub').value = steps[2]?.sub || '';

    const rx = config.prescriptionCard || {};
    document.getElementById('rxCardTitleInput').value = rx.title || '';
    document.getElementById('rxCardSubInput').value = rx.subtitle || '';
    document.getElementById('rxUploadBtnInput').value = rx.uploadBtnText || '';
    document.getElementById('rxWaBtnInput').value = rx.whatsappBtnText || '';

    const bs = config.bookingSettings || {};
    document.getElementById('bkMaxPackages').value = bs.maxHomePackages ?? 3;
    document.getElementById('bkMaxPopular').value = bs.maxHomePopularTests ?? 6;
    document.getElementById('bkPickupFee').value = bs.homeCollectionFee ?? 0;
    document.getElementById('bkFreeMin').value = bs.freePickupMinAmount ?? 0;
    document.getElementById('bkNotesPlaceholderInput').value = bs.notesPlaceholder || '';

    const inv = config.invoiceSettings || {};
    document.getElementById('invReceiptTitle').value = inv.receiptTitle || 'LAB BILL / RECEIPT';
    document.getElementById('invStampLabel').value = inv.stampLabel || 'VERIFIED';
    document.getElementById('invStampSub').value = inv.stampSub || 'Sultanganj Labs · 813213';
    document.getElementById('invSignatoryLabel').value = inv.signatoryLabel || 'Authorized Signatory';
    document.getElementById('invFooterNote').value = inv.footerNote || '';

    document.getElementById('apkTitle').value = config.apkBanner.title || '';
    document.getElementById('apkBtnText').value = config.apkBanner.buttonText || '';
    document.getElementById('apkHint').value = config.apkBanner.hintText || '';
    document.getElementById('apkUrl').value = config.apkBanner.customUrl || '';
    document.getElementById('apkDesc').value = config.apkBanner.description || '';

    renderPhotoCardsEditor();
  }

  // LISTS MANAGEMENT
  function renderSimpleManageList(elId, items, listKey) {
    document.getElementById(elId).innerHTML = items
      .map(
        (item, idx) => `
          <li class="manage-item">
            <span class="manage-item-title">${escapeHtml(item)}</span>
            <div class="row-actions">
              <button class="icon-btn" type="button" data-list-move="${listKey}:${idx}:-1" ${idx === 0 ? 'disabled' : ''}>↑</button>
              <button class="icon-btn" type="button" data-list-move="${listKey}:${idx}:1" ${idx === items.length - 1 ? 'disabled' : ''}>↓</button>
              <button class="icon-btn" type="button" data-list-edit="${listKey}:${idx}">Edit</button>
              <button class="icon-btn danger" type="button" data-list-del="${listKey}:${idx}">Del</button>
            </div>
          </li>
        `
      )
      .join('');
  }

  function renderManageLists() {
    document.getElementById('categoriesManageList').innerHTML = config.categories
      .map((c, idx) => {
        const count = config.tests.filter((t) => t.category === c.key).length;
        return `
          <li class="manage-item">
            <span class="manage-item-title">
              ${escapeHtml(c.label)}
              <small>${escapeHtml(c.key)} · ${count} test${count === 1 ? '' : 's'}</small>
            </span>
            <div class="row-actions">
              <button class="icon-btn" type="button" data-cat-move="${idx}:-1" ${idx === 0 ? 'disabled' : ''}>↑</button>
              <button class="icon-btn" type="button" data-cat-move="${idx}:1" ${idx === config.categories.length - 1 ? 'disabled' : ''}>↓</button>
              <button class="icon-btn" type="button" data-cat-edit="${idx}">Edit</button>
              <button class="icon-btn danger" type="button" data-cat-del="${idx}">Del</button>
            </div>
          </li>
        `;
      })
      .join('');

    renderSimpleManageList('localitiesManageList', config.localities, 'localities');
    renderSimpleManageList('slotsManageList', config.timeSlots, 'timeSlots');
    renderSimpleManageList('datesManageList', config.dateOptions, 'dateOptions');
    renderReviewsManageList();
    renderNeedTilesManageList();
    renderTrustManageList();
    renderFaqsManageList();
  }

  function renderNeedTilesManageList() {
    const catSel = document.getElementById('ntCategoryInput');
    if (catSel) {
      const cur = catSel.value;
      catSel.innerHTML =
        config.categories.map((c) => `<option value="${escapeHtml(c.key)}">${escapeHtml(c.label)}</option>`).join('') +
        '<option value="ALL">All Tests</option>';
      if (cur && [...catSel.options].some((o) => o.value === cur)) catSel.value = cur;
    }
    const el = document.getElementById('needTilesManageList');
    if (!el) return;
    const list = Array.isArray(config.needTiles) ? config.needTiles : [];
    el.innerHTML = list.length === 0
      ? '<li class="manage-item"><span class="muted">No problem tiles added yet.</span></li>'
      : list.map((nt, idx) => `
          <li class="manage-item">
            <span class="manage-item-title">
              ${escapeHtml(nt.emoji || '🧪')} ${escapeHtml(nt.title)}
              <small>${escapeHtml(nt.sub)} · Category: ${escapeHtml(categoryLabel(nt.category))}</small>
            </span>
            <div class="row-actions">
              <button class="icon-btn" type="button" data-nt-move="${idx}:-1" ${idx === 0 ? 'disabled' : ''}>↑</button>
              <button class="icon-btn" type="button" data-nt-move="${idx}:1" ${idx === list.length - 1 ? 'disabled' : ''}>↓</button>
              <button class="icon-btn danger" type="button" data-nt-del="${idx}">Del</button>
            </div>
          </li>
        `).join('');
  }

  function renderTrustManageList() {
    const el = document.getElementById('trustManageList');
    if (!el) return;
    const list = Array.isArray(config.trustHighlights) ? config.trustHighlights : [];
    el.innerHTML = list.length === 0
      ? '<li class="manage-item"><span class="muted">No lab highlights added yet.</span></li>'
      : list.map((trItem, idx) => `
          <li class="manage-item">
            <span class="manage-item-title">
              ${escapeHtml(trItem.icon || '🩺')} ${escapeHtml(trItem.title)}
              <small>${escapeHtml(trItem.sub)}</small>
            </span>
            <div class="row-actions">
              <button class="icon-btn" type="button" data-tr-move="${idx}:-1" ${idx === 0 ? 'disabled' : ''}>↑</button>
              <button class="icon-btn" type="button" data-tr-move="${idx}:1" ${idx === list.length - 1 ? 'disabled' : ''}>↓</button>
              <button class="icon-btn danger" type="button" data-tr-del="${idx}">Del</button>
            </div>
          </li>
        `).join('');
  }

  function renderFaqsManageList() {
    const el = document.getElementById('faqsManageList');
    if (!el) return;
    const list = Array.isArray(config.faqs) ? config.faqs : [];
    el.innerHTML = list.length === 0
      ? '<li class="manage-item"><span class="muted">No FAQs added yet.</span></li>'
      : list.map((fq, idx) => `
          <li class="manage-item">
            <span class="manage-item-title">
              Q${idx + 1}. ${escapeHtml(fq.qEn || fq.qHi)}
              <small>${escapeHtml(fq.aEn || '')}${fq.qHi ? ` · HI: ${escapeHtml(fq.qHi)}` : ''}</small>
            </span>
            <div class="row-actions">
              <button class="icon-btn" type="button" data-faq-move="${idx}:-1" ${idx === 0 ? 'disabled' : ''}>↑</button>
              <button class="icon-btn" type="button" data-faq-move="${idx}:1" ${idx === list.length - 1 ? 'disabled' : ''}>↓</button>
              <button class="icon-btn" type="button" data-faq-edit="${idx}">Edit</button>
              <button class="icon-btn danger" type="button" data-faq-del="${idx}">Del</button>
            </div>
          </li>
        `).join('');
  }

  function renderReviewsManageList() {
    const el = document.getElementById('reviewsManageList');
    if (!el) return;
    const list = Array.isArray(config.reviews) ? config.reviews : [];
    if (list.length === 0) {
      el.innerHTML = '<li class="manage-item"><span class="muted">No patient reviews added yet. The reviews section stays hidden on the website until you add real feedback.</span></li>';
      return;
    }
    el.innerHTML = list
      .map((rv, idx) => {
        const stars = '★'.repeat(Math.max(1, Math.min(5, Number(rv.rating) || 5)));
        return `
          <li class="manage-item">
            <span class="manage-item-title">
              ${escapeHtml(rv.name)} ${rv.area ? `· ${escapeHtml(rv.area)}` : ''} <span style="color:#b45309;">${stars}</span>
              <small>${escapeHtml(rv.comment)}</small>
            </span>
            <div class="row-actions">
              <button class="icon-btn danger" type="button" data-review-del="${idx}">Del</button>
            </div>
          </li>
        `;
      })
      .join('');
  }

  function openAdminBillModal(order) {
    const el = document.getElementById('adminInvoiceContent');
    if (!el || !order) return;
    const brandName = config.branding?.name || 'Sultanganj Labs';
    const inv = config.invoiceSettings || {};
    const receiptTitle = inv.receiptTitle || 'LAB BILL / RECEIPT';
    const stampLabel = inv.stampLabel || 'VERIFIED';
    const stampSub = inv.stampSub || `${brandName} · 813213`;
    const signatoryLabel = inv.signatoryLabel || 'Authorized Signatory';
    const footerNote = inv.footerNote || `Download reports online at sultanganjlab.online using Booking ID ${order.bookingCode || order.id || ''} & registered mobile number.`;
    const bookingId = order.bookingCode || order.id || 'SL-BILL';
    const total = Number(order.totalAmount ?? order.total ?? 0);
    const payStatus = order.paymentStatus || 'PENDING';
    const dateLabel = order.preferredDate || order.date || new Date().toLocaleDateString('en-IN');
    const slotLabel = order.timeSlot || order.slot || '';
    const modeLabel = order.collectionType === 'HOME' ? 'Home Sample Collection' : (order.collectionType === 'CENTRE' ? 'Lab Centre Visit' : (order.mode || ''));

    let rowsHtml = '';
    if (Array.isArray(order.tests) && order.tests.length > 0) {
      rowsHtml = order.tests
        .map((t, idx) => `<tr><td>${idx + 1}</td><td>${escapeHtml(t.name)}</td><td style="text-align:right;">₹${Number(t.price) || 0}</td></tr>`)
        .join('');
    } else {
      rowsHtml = `<tr><td>1</td><td>${escapeHtml(order.testsSummary || 'Diagnostic Tests')}</td><td style="text-align:right;">₹${total}</td></tr>`;
    }

    const logoUrl = safeUrl(config.branding?.logoUrl, 'assets/logo.jpg');
    const hoursText = config.centre?.hours || 'Daily 8:00 AM – 8:00 PM';
    el.innerHTML = `
      <div class="invoice-head">
        <div class="invoice-brand-row">
          <img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(brandName)}" class="invoice-logo" />
          <div>
            <h3>${escapeHtml(brandName)}</h3>
            <p class="muted" style="margin:2px 0;">${escapeHtml(config.centre?.address || '')}</p>
            <p class="muted" style="margin:0;">Phone: ${escapeHtml(config.centre?.phoneDisplay || '')} · ${escapeHtml(hoursText)}</p>
          </div>
        </div>
        <div class="invoice-meta">
          <strong>${escapeHtml(receiptTitle)}</strong>
          <div>ID: <strong>${escapeHtml(bookingId)}</strong></div>
          <div>Date: ${escapeHtml(dateLabel)}</div>
          <div>Payment: <span class="chip ${payStatus === 'PENDING' ? 'chip-amber' : 'chip-green'}">${escapeHtml(payStatus)}</span></div>
        </div>
      </div>
      <div class="invoice-patient">
        <div><strong>Patient:</strong> ${escapeHtml(order.patientName || '')}</div>
        <div><strong>Mobile:</strong> ${escapeHtml(order.phone || '')}</div>
        ${modeLabel ? `<div><strong>Mode:</strong> ${escapeHtml(modeLabel)}</div>` : ''}
        ${slotLabel ? `<div><strong>Slot:</strong> ${escapeHtml(slotLabel)}</div>` : ''}
        ${order.locality ? `<div><strong>Area:</strong> ${escapeHtml(order.locality)}</div>` : ''}
        ${order.address ? `<div><strong>Address:</strong> ${escapeHtml(order.address)}</div>` : ''}
      </div>
      <table class="invoice-table">
        <thead><tr><th>#</th><th>Test / Package</th><th style="text-align:right;">Amount</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
        <tfoot><tr><td colspan="2" style="text-align:right;"><strong>Total</strong></td><td style="text-align:right;"><strong>₹${total}</strong></td></tr></tfoot>
      </table>
      <div class="invoice-bottom">
        <p class="invoice-foot">${escapeHtml(footerNote)} (ID: <strong>${escapeHtml(bookingId)}</strong>)</p>
        <div class="invoice-sign-box">
          <div class="invoice-stamp">
            <span>${escapeHtml(stampLabel)}</span>
            <span>${escapeHtml(stampSub)}</span>
          </div>
          <div class="invoice-sign-line">${escapeHtml(signatoryLabel)}</div>
        </div>
      </div>
    `;
    openModal('adminBillModal');
  }

  window.SULTANGANJ_OPEN_BILL = openAdminBillModal;

  // SECTION TOGGLES
  function renderSectionToggles() {
    document.getElementById('sectionTogglesGrid').innerHTML = SECTION_META.map(
      (s) => `
        <label class="switch-row">
          <span class="toggle-meta">
            ${escapeHtml(s.label)}
            <small>${escapeHtml(s.desc)}</small>
          </span>
          <input type="checkbox" data-section-toggle="${s.key}" ${config.sections[s.key] !== false ? 'checked' : ''} />
          <span class="switch-ui" aria-hidden="true"></span>
        </label>
      `
    ).join('');
  }

  // BOOKINGS (CLOUD + LOCAL)
  function renderBookings() {
    const q = document.getElementById('adminBookingSearch').value.trim().toLowerCase();
    const statusFilter = document.getElementById('adminBookingStatusFilter').value;

    // 1. Live Cloud Bookings
    const cloudOrders = getCloudOrders();
    const cloudFiltered = cloudOrders.filter((o) => {
      const st = (o.status || 'NEW').toUpperCase();
      if (statusFilter !== 'ALL' && st !== statusFilter) return false;
      if (!q) return true;
      return (
        String(o.patientName || '').toLowerCase().includes(q) ||
        String(o.phone || '').includes(q) ||
        String(o.locality || '').toLowerCase().includes(q) ||
        String(o.bookingCode || o.id || '').toLowerCase().includes(q) ||
        String(o.testsSummary || '').toLowerCase().includes(q)
      );
    });

    const cloudListEl = document.getElementById('adminCloudBookingsList');
    const cloudEmptyEl = document.getElementById('adminCloudBookingsEmpty');
    const cloudNote = document.getElementById('cloudBookingsCountNote');
    if (cloudNote) {
      cloudNote.textContent = `${cloudOrders.length} live order${cloudOrders.length === 1 ? '' : 's'} synced from sultanganjlab.online`;
    }
    if (cloudEmptyEl) cloudEmptyEl.classList.toggle('hidden', cloudFiltered.length > 0);
    if (cloudListEl) {
      cloudListEl.innerHTML = cloudFiltered
        .map((o) => {
          const st = (o.status || 'NEW').toUpperCase();
          const pay = (o.paymentStatus || 'PENDING').toUpperCase();
          const phoneClean = String(o.phone || '').replace(/\D/g, '').slice(-10);
          const waPhone = phoneClean.length === 10 ? `91${phoneClean}` : phoneClean;
          const rptId = o.reportId || o.reportKey || '';
          const rptLink = rptId ? (window.SULTANGANJ_CLOUD_ORDERS?.buildReportLink?.(rptId) || '') : '';
          const waMsg = rptLink
            ? `Namaste ${o.patientName}, Sultanganj Labs se aapki report (${o.bookingCode}) ready hai. Link: ${rptLink}`
            : `Namaste ${o.patientName}, Sultanganj Labs se aapki booking ${o.bookingCode} (${o.preferredDate} · ${o.timeSlot}) ka status "${st}" hai.`;
          const modeTxt = o.collectionType === 'HOME' ? 'Home Pickup' : 'Lab Centre Visit';
          return `
            <article class="booking-admin-card">
              <div class="bk-head">
                <div>
                  <span class="chip ${statusChipClass(st)}">${escapeHtml(st)}</span>
                  <span class="chip ${pay === 'PENDING' ? 'chip-amber' : 'chip-green'}">Pay: ${escapeHtml(pay)}</span>
                  <h3>${escapeHtml(o.patientName)} · ${escapeHtml(o.bookingCode || o.id)}</h3>
                </div>
                <strong style="font-family:Outfit,sans-serif;font-size:1.25rem;color:var(--teal);">₹${Number(o.totalAmount) || 0}</strong>
              </div>
              <div class="muted">${escapeHtml(o.testsSummary || '')}</div>
              <div class="bk-meta">
                <div><strong>Mobile:</strong> ${escapeHtml(o.phone)}</div>
                <div><strong>Mode:</strong> ${escapeHtml(modeTxt)}</div>
                <div><strong>Schedule:</strong> ${escapeHtml(o.preferredDate)} · ${escapeHtml(o.timeSlot)}</div>
                <div><strong>Area:</strong> ${escapeHtml(o.locality || '')}</div>
              </div>
              ${o.address ? `<div class="muted"><strong>Address:</strong> ${escapeHtml(o.address)}</div>` : ''}
              ${o.notes ? `<div class="muted"><strong>Notes:</strong> ${escapeHtml(o.notes)}</div>` : ''}
              <div class="bk-controls">
                <select class="status-select" data-cloud-status="${escapeHtml(o.id)}" aria-label="Cloud booking status">
                  ${CLOUD_BOOKING_STATUSES.map((opt) => `<option value="${opt}" ${st === opt ? 'selected' : ''}>${opt}</option>`).join('')}
                </select>
                <select class="status-select" data-cloud-pay="${escapeHtml(o.id)}" aria-label="Cloud payment status">
                  ${['PENDING', 'CASH', 'UPI'].map((p) => `<option value="${p}" ${pay === p ? 'selected' : ''}>Pay: ${p}</option>`).join('')}
                </select>
                <button class="btn btn-primary btn-sm" type="button" data-cloud-upload="${escapeHtml(o.id)}">${rptId ? 'Add Reports' : 'Upload Report'}</button>
                <button class="btn btn-outline btn-sm" type="button" data-cloud-bill="${escapeHtml(o.id)}">Bill / PDF</button>
                ${phoneClean ? `<a class="btn btn-outline btn-sm" href="tel:+91${escapeHtml(phoneClean)}">Call</a>` : ''}
                ${waPhone ? `<a class="btn btn-whatsapp btn-sm" href="https://wa.me/${waPhone}?text=${encodeURIComponent(waMsg)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>` : ''}
                <button class="btn btn-danger-ghost btn-sm" type="button" data-cloud-del="${escapeHtml(o.id)}">Delete</button>
              </div>
            </article>
          `;
        })
        .join('');
    }

    // 2. Local Browser Bookings
    const localMap = { Pending: 'NEW', Confirmed: 'CONFIRMED', 'Sample Collected': 'COLLECTED', Completed: 'REPORT_READY', Cancelled: 'CANCELLED' };
    const list = bookings.filter((b) => {
      const st = b.status || 'Pending';
      if (statusFilter !== 'ALL' && st !== statusFilter && localMap[st] !== statusFilter) return false;
      if (!q) return true;
      return (
        String(b.patientName || '').toLowerCase().includes(q) ||
        String(b.phone || '').includes(q) ||
        String(b.id || '').toLowerCase().includes(q)
      );
    });

    const localSection = document.getElementById('adminLocalBookingsSection');
    if (localSection) localSection.classList.toggle('hidden', bookings.length === 0);

    const el = document.getElementById('adminBookingsList');
    document.getElementById('adminBookingsEmpty').classList.toggle('hidden', list.length > 0);

    el.innerHTML = list
      .map((b) => {
        const st = b.status || 'Pending';
        const phoneClean = String(b.phone || '').replace(/\D/g, '');
        const waPhone = phoneClean.length === 10 ? `91${phoneClean}` : phoneClean;
        const waMsg = `Namaste ${b.patientName}, Sultanganj Labs se aapki booking ${b.id} (${b.date} · ${b.slot}) ka status ab "${st}" hai.`;
        const testsHtml = (b.tests || [])
          .map((t) => `<span class="chip chip-muted">${escapeHtml(t.name)} (₹${Number(t.price) || 0})</span>`)
          .join('');
        return `
          <article class="booking-admin-card">
            <div class="bk-head">
              <div>
                <span class="chip ${statusChipClass(st)}">${escapeHtml(st)}</span>
                <h3>${escapeHtml(b.patientName)} · ${escapeHtml(b.id)}</h3>
              </div>
              <strong style="font-family:Outfit,sans-serif;font-size:1.25rem;color:var(--teal);">₹${Number(b.total) || 0}</strong>
            </div>
            <div class="flag-group">${testsHtml}</div>
            <div class="bk-meta">
              <div><strong>Mobile:</strong> ${escapeHtml(b.phone)}</div>
              <div><strong>Mode:</strong> ${escapeHtml(b.mode)}</div>
              <div><strong>Schedule:</strong> ${escapeHtml(b.date)} · ${escapeHtml(b.slot)}</div>
              <div><strong>Area:</strong> ${escapeHtml(b.locality)}</div>
            </div>
            ${b.address ? `<div class="muted"><strong>Address:</strong> ${escapeHtml(b.address)}</div>` : ''}
            ${b.notes ? `<div class="muted"><strong>Notes:</strong> ${escapeHtml(b.notes)}</div>` : ''}
            <div class="bk-controls">
              <select class="status-select" data-bk-status="${escapeHtml(b.id)}" aria-label="Booking status">
                ${BOOKING_STATUSES.map((opt) => `<option value="${opt}" ${st === opt ? 'selected' : ''}>${opt}</option>`).join('')}
              </select>
              <select class="status-select" data-bk-pay="${escapeHtml(b.id)}" aria-label="Payment status">
                ${['PENDING', 'CASH', 'UPI'].map((p) => `<option value="${p}" ${(b.paymentStatus || 'PENDING') === p ? 'selected' : ''}>Pay: ${p}</option>`).join('')}
              </select>
              <button class="btn btn-outline btn-sm" type="button" data-bk-bill="${escapeHtml(b.id)}">Bill / PDF</button>
              ${waPhone ? `<a class="btn btn-whatsapp btn-sm" href="https://wa.me/${waPhone}?text=${encodeURIComponent(waMsg)}" target="_blank" rel="noopener noreferrer">Reply WhatsApp</a>` : ''}
              <button class="btn btn-danger-ghost btn-sm" type="button" data-bk-del="${escapeHtml(b.id)}">Delete</button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  // PUBLISH / EXPORT
  function generateSiteConfigJs() {
    return `/**\n * Sultanganj Labs — Site Configuration\n * Generated from Super Admin Panel on ${new Date().toISOString()}\n */\nwindow.SULTANGANJ_DEFAULT_CONFIG = ${JSON.stringify(config, null, 2)};\n`;
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function openItemEditor(title, label, initialValue, onSave) {
    document.getElementById('itemEditTitle').textContent = title;
    document.getElementById('itemEditLabel').textContent = label;
    document.getElementById('itemEditInput').value = initialValue;
    itemEditCallback = onSave;
    openModal('itemEditModal');
  }

  // Optional local PIN (SHA-256 via Web Crypto API)
  async function sha256(text) {
    if (!window.crypto?.subtle) {
      throw new Error('Secure context required for PIN hashing.');
    }
    const buf = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest('SHA-256', buf);
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  function checkPinLock() {
    const savedHash = localStorage.getItem(STORAGE_PIN_KEY);
    document.getElementById('removePinBtn').classList.toggle('hidden', !savedHash);
    if (savedHash) {
      document.getElementById('pinOverlay').classList.remove('hidden');
    }
  }

  function bindEvents() {
    document.getElementById('openSidebarBtn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.add('open');
      document.getElementById('sidebarBackdrop').classList.remove('hidden');
    });
    document.getElementById('closeSidebarBtn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.remove('open');
      document.getElementById('sidebarBackdrop').classList.add('hidden');
    });
    document.getElementById('sidebarBackdrop').addEventListener('click', () => {
      document.getElementById('sidebar').classList.remove('open');
      document.getElementById('sidebarBackdrop').classList.add('hidden');
    });

    document.querySelectorAll('.snav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchPanel(btn.dataset.panel));
    });
    document.querySelectorAll('[data-go]').forEach((btn) => {
      btn.addEventListener('click', () => switchPanel(btn.dataset.go));
    });

    // Dashboard quick actions
    document.getElementById('qaAddTest').addEventListener('click', () => { switchPanel('tests'); openTestEditor(null, false); });
    document.getElementById('qaAddPackage').addEventListener('click', () => { switchPanel('tests'); openTestEditor(null, true); });
    document.getElementById('qaEditHero').addEventListener('click', () => switchPanel('branding'));
    document.getElementById('qaEditContact').addEventListener('click', () => switchPanel('branding'));
    document.getElementById('qaManageAreas').addEventListener('click', () => switchPanel('lists'));
    document.getElementById('qaManageBookings').addEventListener('click', () => switchPanel('bookings'));

    document.getElementById('quickAnnounceForm').addEventListener('submit', (e) => {
      e.preventDefault();
      config.announcement.enabled = document.getElementById('qaAnnEnabled').checked;
      config.announcement.tone = document.getElementById('qaAnnTone').value;
      config.announcement.text = document.getElementById('qaAnnText').value.trim().slice(0, 180);
      saveConfig('Announcement banner updated');
    });

    // Tests filters
    document.getElementById('adminTestSearch').addEventListener('input', renderTestsTable);
    document.getElementById('adminTestCatFilter').addEventListener('change', renderTestsTable);
    document.getElementById('adminTestTypeFilter').addEventListener('change', renderTestsTable);
    document.getElementById('addTestBtn').addEventListener('click', () => openTestEditor(null, false));

    ['tePrice', 'teOfferPrice', 'teOfferLabel', 'teIsOffer'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        if (id === 'teOfferPrice' && (parseInt(el.value, 10) || 0) > 0) {
          document.getElementById('teIsOffer').checked = true;
        }
        updateOfferPreview();
      });
      el.addEventListener('change', updateOfferPreview);
    });

    document.getElementById('testEditorForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const origId = document.getElementById('teOriginalId').value;
      const name = document.getElementById('teName').value.trim();
      if (!name) return;

      const regularPrice = Math.max(1, parseInt(document.getElementById('tePrice').value, 10) || 1);
      const rawOfferPrice = Math.max(0, parseInt(document.getElementById('teOfferPrice').value, 10) || 0);
      const offerChecked = document.getElementById('teIsOffer').checked;
      let offerLabel = document.getElementById('teOfferLabel').value.trim();
      const offerNote = document.getElementById('teOfferNote').value.trim();

      if (rawOfferPrice > 0 && rawOfferPrice >= regularPrice) {
        updateOfferPreview();
        showToast(`Offer Price normal price (₹${regularPrice}) se kam hona chahiye`);
        document.getElementById('teOfferPrice').focus();
        return;
      }

      const useDiscount = rawOfferPrice > 0 && rawOfferPrice < regularPrice;
      const price = useDiscount ? rawOfferPrice : regularPrice;
      const originalPrice = useDiscount ? regularPrice : 0;
      const isSpecialOffer = offerChecked || useDiscount;
      if (useDiscount && /^₹?\s*\d+(?:\.\d+)?$/.test(offerLabel)) {
        offerLabel = '';
      }

      const payload = {
        id: origId || `${slugify(name)}_${Date.now().toString(36).slice(-4)}`,
        name,
        category: document.getElementById('teCategory').value,
        hint: document.getElementById('teHint').value.trim(),
        price,
        params: Math.max(1, parseInt(document.getElementById('teParams').value, 10) || 1),
        report: document.getElementById('teReport').value.trim(),
        sample: document.getElementById('teSample').value.trim(),
        desc: document.getElementById('teDesc').value.trim(),
        fasting: document.getElementById('teFasting').checked,
        isPackage: document.getElementById('teIsPackage').checked,
        popular: document.getElementById('tePopular').checked,
        active: document.getElementById('teActive').checked,
        isSpecialOffer,
        originalPrice,
        offerLabel,
        offerNote,
      };

      if (origId) {
        const idx = config.tests.findIndex((t) => t.id === origId);
        if (idx >= 0) config.tests[idx] = payload;
      } else {
        config.tests.unshift(payload);
      }

      closeModal('testEditorModal');
      saveConfig(origId ? 'Test updated' : 'New test added');
      renderTestsTable();
    });

    // Presets
    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = THEME_PRESETS[btn.dataset.preset];
        if (!p) return;
        document.getElementById('thPrimary').value = p.primaryColor;
        document.getElementById('thPrimaryDark').value = p.primaryDark;
        document.getElementById('thAccent').value = p.accentColor;
        document.getElementById('thWhatsapp').value = p.whatsappColor;
        document.getElementById('thBg').value = p.backgroundColor;
        showToast('Preset loaded — click Save All Page Changes');
      });
    });

    // Branding submit
    const addPhotoBtn = document.getElementById('addPhotoCardBtn');
    if (addPhotoBtn) {
      addPhotoBtn.addEventListener('click', () => {
        if (!Array.isArray(config.photoCards)) config.photoCards = [];
        config.photoCards.push({
          id: `card_${Date.now().toString(36)}`,
          imageUrl: 'assets/home-collection.jpg',
          chip: 'Lab Highlight',
          chipTone: 'teal',
          title: 'New Feature Card',
          description: 'Describe your lab service or special health camp offer.',
          buttonText: 'Book Now',
          action: 'book',
        });
        renderPhotoCardsEditor();
        showToast('New photo card added — edit details & click Save All Page Changes');
      });
    }

    document.getElementById('brandingForm').addEventListener('submit', (e) => {
      e.preventDefault();
      config.branding = {
        name: document.getElementById('brName').value.trim() || 'Sultanganj Labs',
        subtitle: document.getElementById('brSubtitle').value.trim(),
        logoUrl: safeUrl(document.getElementById('brLogo').value, 'assets/logo.jpg'),
        footerTagline: document.getElementById('brFooter').value.trim(),
        defaultLang: document.getElementById('brDefaultLang')?.value === 'hi' ? 'hi' : 'en',
      };
      config.theme = {
        primaryColor: document.getElementById('thPrimary').value,
        primaryDark: document.getElementById('thPrimaryDark').value,
        accentColor: document.getElementById('thAccent').value,
        whatsappColor: document.getElementById('thWhatsapp').value,
        backgroundColor: document.getElementById('thBg').value,
      };
      config.hero = {
        badge: document.getElementById('hrBadge').value.trim(),
        imageUrl: safeUrl(document.getElementById('hrImage').value, 'assets/hero.jpg'),
        titlePrefix: document.getElementById('hrTitlePrefix').value.trim(),
        titleAccent: document.getElementById('hrTitleAccent').value.trim(),
        description: document.getElementById('hrDesc').value.trim(),
        primaryCta: document.getElementById('hrCta1').value.trim() || 'Book Home Collection',
        secondaryCta: document.getElementById('hrCta2').value.trim() || 'Browse All Tests',
        locationTitle: document.getElementById('hrLocTitle').value.trim(),
        locationSub: document.getElementById('hrLocSub').value.trim(),
        stat1Value: document.getElementById('hrStat1Val').value.trim(),
        stat1Label: document.getElementById('hrStat1Lbl').value.trim(),
        stat2Value: document.getElementById('hrStat2Val').value.trim(),
        stat2Label: document.getElementById('hrStat2Lbl').value.trim(),
        stat3Value: document.getElementById('hrStat3Val').value.trim(),
        stat3Label: document.getElementById('hrStat3Lbl').value.trim(),
      };
      config.centre = {
        name: document.getElementById('ctName').value.trim(),
        phoneDisplay: document.getElementById('ctPhoneDisplay').value.trim(),
        phoneDigits: document.getElementById('ctPhoneDigits').value.replace(/[^\d+]/g, ''),
        whatsappNumber: document.getElementById('ctWhatsapp').value.replace(/\D/g, ''),
        hours: document.getElementById('ctHours').value.trim(),
        pinCode: document.getElementById('ctPin').value.trim(),
        address: document.getElementById('ctAddress').value.trim(),
        mapsUrl: safeUrl(document.getElementById('ctMapsUrl').value, 'https://www.google.com/maps/search/?api=1&query=Sultanganj,+Bhagalpur,+Bihar+813213'),
      };
      config.steps = [
        { title: document.getElementById('step1Title').value.trim() || 'Pick Test', sub: document.getElementById('step1Sub').value.trim() },
        { title: document.getElementById('step2Title').value.trim() || 'Choose Time', sub: document.getElementById('step2Sub').value.trim() },
        { title: document.getElementById('step3Title').value.trim() || 'Sample Pickup', sub: document.getElementById('step3Sub').value.trim() },
      ];
      config.prescriptionCard = {
        title: document.getElementById('rxCardTitleInput').value.trim() || "Have a Doctor's Prescription?",
        subtitle: document.getElementById('rxCardSubInput').value.trim(),
        uploadBtnText: document.getElementById('rxUploadBtnInput').value.trim() || 'Upload Parchi Photo',
        whatsappBtnText: document.getElementById('rxWaBtnInput').value.trim() || 'Send on WhatsApp',
      };
      config.bookingSettings = {
        maxHomePackages: Math.max(1, Math.min(12, parseInt(document.getElementById('bkMaxPackages').value, 10) || 3)),
        maxHomePopularTests: Math.max(1, Math.min(20, parseInt(document.getElementById('bkMaxPopular').value, 10) || 6)),
        homeCollectionFee: Math.max(0, parseInt(document.getElementById('bkPickupFee').value, 10) || 0),
        freePickupMinAmount: Math.max(0, parseInt(document.getElementById('bkFreeMin').value, 10) || 0),
        notesPlaceholder: document.getElementById('bkNotesPlaceholderInput').value.trim(),
      };
      config.invoiceSettings = {
        receiptTitle: document.getElementById('invReceiptTitle').value.trim() || 'LAB BILL / RECEIPT',
        stampLabel: document.getElementById('invStampLabel').value.trim() || 'VERIFIED',
        stampSub: document.getElementById('invStampSub').value.trim() || 'Sultanganj Labs · 813213',
        signatoryLabel: document.getElementById('invSignatoryLabel').value.trim() || 'Authorized Signatory',
        footerNote: document.getElementById('invFooterNote').value.trim(),
      };
      config.apkBanner = {
        title: document.getElementById('apkTitle').value.trim(),
        buttonText: document.getElementById('apkBtnText').value.trim(),
        hintText: document.getElementById('apkHint').value.trim(),
        customUrl: safeUrl(document.getElementById('apkUrl').value, ''),
        description: document.getElementById('apkDesc').value.trim(),
      };
      document.querySelectorAll('[data-pc-idx]').forEach((box) => {
        const idx = parseInt(box.dataset.pcIdx, 10);
        if (!config.photoCards[idx]) return;
        box.querySelectorAll('[data-pc-field]').forEach((input) => {
          const field = input.dataset.pcField;
          config.photoCards[idx][field] =
            field === 'imageUrl' ? safeUrl(input.value, config.photoCards[idx].imageUrl) : input.value.trim();
        });
      });
      saveConfig('All page, rules, invoice & branding changes saved');
    });

    // Lists add forms
    document.getElementById('addCategoryForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const label = document.getElementById('newCatLabel').value.trim();
      if (!label) return;
      let key = slugify(label).toUpperCase() || `CAT_${Date.now().toString(36).toUpperCase()}`;
      if (config.categories.some((c) => c.key === key)) key = `${key}_${config.categories.length + 1}`;
      config.categories.push({ key, label });
      document.getElementById('newCatLabel').value = '';
      saveConfig('Category added');
      renderManageLists();
    });

    document.getElementById('addLocalityForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('newLocalityInput').value.trim();
      if (!val) return;
      config.localities.push(val);
      document.getElementById('newLocalityInput').value = '';
      saveConfig('Locality added');
      renderManageLists();
    });

    document.getElementById('addSlotForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('newSlotInput').value.trim();
      if (!val) return;
      config.timeSlots.push(val);
      document.getElementById('newSlotInput').value = '';
      saveConfig('Time slot added');
      renderManageLists();
    });

    document.getElementById('addDateForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('newDateInput').value.trim();
      if (!val) return;
      config.dateOptions.push(val);
      document.getElementById('newDateInput').value = '';
      saveConfig('Date option added');
      renderManageLists();
    });

    const addNeedTileForm = document.getElementById('addNeedTileForm');
    if (addNeedTileForm) {
      addNeedTileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const emoji = document.getElementById('ntEmojiInput').value.trim() || '🧪';
        const category = document.getElementById('ntCategoryInput').value || 'ALL';
        const title = document.getElementById('ntTitleInput').value.trim();
        const sub = document.getElementById('ntSubInput').value.trim();
        if (!title || !sub) return;
        if (!Array.isArray(config.needTiles)) config.needTiles = [];
        config.needTiles.push({ emoji, title, sub, category });
        document.getElementById('ntTitleInput').value = '';
        document.getElementById('ntSubInput').value = '';
        saveConfig('Quick Need tile added');
        renderNeedTilesManageList();
      });
    }

    const addTrustForm = document.getElementById('addTrustForm');
    if (addTrustForm) {
      addTrustForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const icon = document.getElementById('trIconInput').value.trim() || '🩺';
        const title = document.getElementById('trTitleInput').value.trim();
        const sub = document.getElementById('trSubInput').value.trim();
        if (!title || !sub) return;
        if (!Array.isArray(config.trustHighlights)) config.trustHighlights = [];
        config.trustHighlights.push({ icon, title, sub });
        document.getElementById('trTitleInput').value = '';
        document.getElementById('trSubInput').value = '';
        saveConfig('Lab highlight added');
        renderTrustManageList();
      });
    }

    const addFaqForm = document.getElementById('addFaqForm');
    if (addFaqForm) {
      addFaqForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const qEn = document.getElementById('fqQEnInput').value.trim();
        const aEn = document.getElementById('fqAEnInput').value.trim();
        const qHi = document.getElementById('fqQHiInput').value.trim() || qEn;
        const aHi = document.getElementById('fqAHiInput').value.trim() || aEn;
        if (!qEn || !aEn) return;
        if (!Array.isArray(config.faqs)) config.faqs = [];
        config.faqs.push({ qEn, aEn, qHi, aHi });
        addFaqForm.reset();
        saveConfig('FAQ added');
        renderFaqsManageList();
      });
    }

    const faqEditForm = document.getElementById('faqEditForm');
    if (faqEditForm) {
      faqEditForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const idx = parseInt(document.getElementById('fqEditIdx').value, 10);
        if (!Array.isArray(config.faqs) || !config.faqs[idx]) return;
        const qEn = document.getElementById('fqEditQEn').value.trim();
        const aEn = document.getElementById('fqEditAEn').value.trim();
        const qHi = document.getElementById('fqEditQHi').value.trim() || qEn;
        const aHi = document.getElementById('fqEditAHi').value.trim() || aEn;
        config.faqs[idx] = { qEn, aEn, qHi, aHi };
        closeModal('faqEditModal');
        saveConfig('FAQ updated');
        renderFaqsManageList();
      });
    }

    const addReviewForm = document.getElementById('addReviewForm');
    if (addReviewForm) {
      addReviewForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('rvNameInput').value.trim().slice(0, 50);
        const area = document.getElementById('rvAreaInput').value.trim().slice(0, 50);
        const rating = Math.max(1, Math.min(5, parseInt(document.getElementById('rvRatingInput').value, 10) || 5));
        const comment = document.getElementById('rvCommentInput').value.trim().slice(0, 240);
        if (name.length < 2 || comment.length < 5) {
          showToast('Enter patient name and a short real review comment.');
          return;
        }
        if (!Array.isArray(config.reviews)) config.reviews = [];
        config.reviews.unshift({ id: `rv_${Date.now()}`, name, area, rating, comment });
        addReviewForm.reset();
        saveConfig('Patient review added');
        renderReviewsManageList();
      });
    }

    // Section toggles
    document.getElementById('sectionTogglesGrid').addEventListener('change', (e) => {
      const key = e.target.dataset.sectionToggle;
      if (!key) return;
      config.sections[key] = e.target.checked;
      saveConfig('Section setting updated');
    });

    // Bookings filters & actions (Cloud + Local)
    document.getElementById('adminBookingSearch').addEventListener('input', renderBookings);
    document.getElementById('adminBookingStatusFilter').addEventListener('change', renderBookings);
    const refreshCloudBtn = document.getElementById('refreshCloudBookingsBtn');
    if (refreshCloudBtn) {
      refreshCloudBtn.addEventListener('click', () => {
        window.SULTANGANJ_CLOUD_ORDERS?.refresh?.();
        showToast('Refreshing live bookings…');
      });
    }
    const cloudListEl = document.getElementById('adminCloudBookingsList');
    if (cloudListEl) {
      cloudListEl.addEventListener('change', async (e) => {
        const statusId = e.target.dataset.cloudStatus;
        if (statusId && window.SULTANGANJ_CLOUD_ORDERS) {
          try {
            await window.SULTANGANJ_CLOUD_ORDERS.updateStatus(statusId, e.target.value);
            showToast(`Booking marked ${e.target.value}`);
          } catch (err) {
            showToast(err?.message || 'Status update failed');
          }
          return;
        }
        const payId = e.target.dataset.cloudPay;
        if (payId && window.SULTANGANJ_CLOUD_ORDERS) {
          try {
            await window.SULTANGANJ_CLOUD_ORDERS.updatePayment(payId, e.target.value);
            showToast(`Payment marked ${e.target.value}`);
          } catch (err) {
            showToast(err?.message || 'Payment update failed');
          }
        }
      });
    }

    document.getElementById('adminBookingsList').addEventListener('change', (e) => {
      const payId = e.target.dataset.bkPay;
      if (payId) {
        const bk = bookings.find((b) => b.id === payId);
        if (bk) {
          bk.paymentStatus = e.target.value;
          saveBookings();
          renderBookings();
          showToast(`Payment marked ${bk.paymentStatus}`);
        }
        return;
      }
      const id = e.target.dataset.bkStatus;
      if (!id) return;
      const bk = bookings.find((b) => b.id === id);
      if (bk) {
        bk.status = e.target.value;
        saveBookings();
        renderBookings();
        showToast(`Booking ${id} marked ${bk.status}`);
      }
    });
    document.getElementById('exportBookingsCsvBtn').addEventListener('click', () => {
      const cloudOrders = getCloudOrders();
      const source = cloudOrders.length > 0 ? cloudOrders : bookings;
      if (source.length === 0) {
        showToast('No bookings to export');
        return;
      }
      const header = ['Booking ID', 'Patient', 'Mobile', 'Status', 'Payment', 'Mode', 'Date', 'Slot', 'Locality', 'Total INR', 'Tests'];
      const rows = source.map((b) => [
        b.bookingCode || b.id,
        b.patientName,
        b.phone,
        b.status || 'NEW',
        b.paymentStatus || 'PENDING',
        b.collectionType || b.mode || '',
        b.preferredDate || b.date || '',
        b.timeSlot || b.slot || '',
        b.locality || '',
        b.totalAmount ?? b.total ?? 0,
        b.testsSummary || (b.tests || []).map((t) => t.name).join(' | '),
      ]);
      const csv = [header, ...rows].map((r) => r.map(sanitizeCsvCell).join(',')).join('\n');
      downloadFile('sultanganj-labs-bookings.csv', csv, 'text/csv;charset=utf-8');
      showToast('Bookings CSV downloaded');
    });
    document.getElementById('clearCompletedBookingsBtn').addEventListener('click', () => {
      const before = bookings.length;
      bookings = bookings.filter((b) => b.status !== 'Completed');
      if (bookings.length === before) {
        showToast('No completed local bookings to clear');
        return;
      }
      saveBookings();
      renderBookings();
      showToast('Completed local bookings cleared');
    });

    // Global delegated clicks
    document.addEventListener('click', (e) => {
      const closeBtn = e.target.closest('[data-close]');
      if (closeBtn) {
        closeModal(closeBtn.dataset.close);
        return;
      }
      if (e.target.classList.contains('modal-backdrop')) {
        closeModal(e.target.id);
        return;
      }

      // Test row actions
      const editTestBtn = e.target.closest('[data-edit-test]');
      if (editTestBtn) {
        const test = config.tests.find((t) => t.id === editTestBtn.dataset.editTest);
        if (test) openTestEditor(test);
        return;
      }
      const toggleTestBtn = e.target.closest('[data-toggle-test]');
      if (toggleTestBtn) {
        const test = config.tests.find((t) => t.id === toggleTestBtn.dataset.toggleTest);
        if (test) {
          test.active = test.active === false;
          saveConfig(test.active ? 'Test visible on site' : 'Test hidden from site');
          renderTestsTable();
        }
        return;
      }
      const dupTestBtn = e.target.closest('[data-dup-test]');
      if (dupTestBtn) {
        const test = config.tests.find((t) => t.id === dupTestBtn.dataset.dupTest);
        if (test) {
          const copy = { ...clone(test), id: `${test.id}_${Date.now().toString(36).slice(-4)}`, name: `${test.name} (Copy)` };
          config.tests.unshift(copy);
          saveConfig('Test duplicated');
          renderTestsTable();
        }
        return;
      }
      const delTestBtn = e.target.closest('[data-del-test]');
      if (delTestBtn) {
        const id = delTestBtn.dataset.delTest;
        const test = config.tests.find((t) => t.id === id);
        if (test && confirm(`Delete "${test.name}" permanently?`)) {
          config.tests = config.tests.filter((t) => t.id !== id);
          saveConfig('Test deleted');
          renderTestsTable();
        }
        return;
      }

      // Category actions
      const catMove = e.target.closest('[data-cat-move]');
      if (catMove) {
        const [idxStr, dirStr] = catMove.dataset.catMove.split(':');
        const idx = parseInt(idxStr, 10);
        const target = idx + parseInt(dirStr, 10);
        if (target >= 0 && target < config.categories.length) {
          [config.categories[idx], config.categories[target]] = [config.categories[target], config.categories[idx]];
          saveConfig('Category order updated');
          renderManageLists();
        }
        return;
      }
      const catEdit = e.target.closest('[data-cat-edit]');
      if (catEdit) {
        const idx = parseInt(catEdit.dataset.catEdit, 10);
        const cat = config.categories[idx];
        if (cat) {
          openItemEditor('Edit Category', 'Category Label', cat.label, (val) => {
            cat.label = val;
            saveConfig('Category updated');
            renderManageLists();
          });
        }
        return;
      }
      const catDel = e.target.closest('[data-cat-del]');
      if (catDel) {
        const idx = parseInt(catDel.dataset.catDel, 10);
        const cat = config.categories[idx];
        if (!cat) return;
        const usedCount = config.tests.filter((t) => t.category === cat.key).length;
        if (config.categories.length <= 1) {
          showToast('Keep at least one category.');
          return;
        }
        const msg = usedCount > 0
          ? `Delete "${cat.label}"? ${usedCount} test(s) will move to the first remaining category.`
          : `Delete category "${cat.label}"?`;
        if (confirm(msg)) {
          config.categories.splice(idx, 1);
          const fallbackKey = config.categories[0].key;
          config.tests.forEach((t) => { if (t.category === cat.key) t.category = fallbackKey; });
          saveConfig('Category deleted');
          renderManageLists();
        }
        return;
      }

      // Simple lists actions
      const listMove = e.target.closest('[data-list-move]');
      if (listMove) {
        const [key, idxStr, dirStr] = listMove.dataset.listMove.split(':');
        const idx = parseInt(idxStr, 10);
        const target = idx + parseInt(dirStr, 10);
        const arr = config[key];
        if (arr && target >= 0 && target < arr.length) {
          [arr[idx], arr[target]] = [arr[target], arr[idx]];
          saveConfig('Order updated');
          renderManageLists();
        }
        return;
      }
      const listEdit = e.target.closest('[data-list-edit]');
      if (listEdit) {
        const [key, idxStr] = listEdit.dataset.listEdit.split(':');
        const idx = parseInt(idxStr, 10);
        const arr = config[key];
        if (arr && arr[idx] !== undefined) {
          openItemEditor('Edit Entry', 'Display Text', arr[idx], (val) => {
            arr[idx] = val;
            saveConfig('Entry updated');
            renderManageLists();
          });
        }
        return;
      }
      const listDel = e.target.closest('[data-list-del]');
      if (listDel) {
        const [key, idxStr] = listDel.dataset.listDel.split(':');
        const idx = parseInt(idxStr, 10);
        const arr = config[key];
        if (arr && arr.length > 1) {
          arr.splice(idx, 1);
          saveConfig('Entry deleted');
          renderManageLists();
        } else {
          showToast('Keep at least one item.');
        }
        return;
      }

      const revDel = e.target.closest('[data-review-del]');
      if (revDel) {
        const idx = parseInt(revDel.dataset.reviewDel, 10);
        if (Array.isArray(config.reviews) && config.reviews[idx]) {
          config.reviews.splice(idx, 1);
          saveConfig('Review deleted');
          renderReviewsManageList();
        }
        return;
      }

      const pcDel = e.target.closest('[data-pc-del]');
      if (pcDel) {
        const idx = parseInt(pcDel.dataset.pcDel, 10);
        if (Array.isArray(config.photoCards) && config.photoCards[idx]) {
          if (confirm('Remove this feature photo card?')) {
            config.photoCards.splice(idx, 1);
            renderPhotoCardsEditor();
            saveConfig('Photo card removed');
          }
        }
        return;
      }

      const ntMove = e.target.closest('[data-nt-move]');
      if (ntMove) {
        const [idxStr, dirStr] = ntMove.dataset.ntMove.split(':');
        const idx = parseInt(idxStr, 10);
        const target = idx + parseInt(dirStr, 10);
        if (Array.isArray(config.needTiles) && target >= 0 && target < config.needTiles.length) {
          [config.needTiles[idx], config.needTiles[target]] = [config.needTiles[target], config.needTiles[idx]];
          saveConfig('Need tile order updated');
          renderNeedTilesManageList();
        }
        return;
      }
      const ntDel = e.target.closest('[data-nt-del]');
      if (ntDel) {
        const idx = parseInt(ntDel.dataset.ntDel, 10);
        if (Array.isArray(config.needTiles) && config.needTiles[idx]) {
          config.needTiles.splice(idx, 1);
          saveConfig('Need tile deleted');
          renderNeedTilesManageList();
        }
        return;
      }

      const trMove = e.target.closest('[data-tr-move]');
      if (trMove) {
        const [idxStr, dirStr] = trMove.dataset.trMove.split(':');
        const idx = parseInt(idxStr, 10);
        const target = idx + parseInt(dirStr, 10);
        if (Array.isArray(config.trustHighlights) && target >= 0 && target < config.trustHighlights.length) {
          [config.trustHighlights[idx], config.trustHighlights[target]] = [config.trustHighlights[target], config.trustHighlights[idx]];
          saveConfig('Lab highlight order updated');
          renderTrustManageList();
        }
        return;
      }
      const trDel = e.target.closest('[data-tr-del]');
      if (trDel) {
        const idx = parseInt(trDel.dataset.trDel, 10);
        if (Array.isArray(config.trustHighlights) && config.trustHighlights[idx]) {
          config.trustHighlights.splice(idx, 1);
          saveConfig('Lab highlight deleted');
          renderTrustManageList();
        }
        return;
      }

      const faqMove = e.target.closest('[data-faq-move]');
      if (faqMove) {
        const [idxStr, dirStr] = faqMove.dataset.faqMove.split(':');
        const idx = parseInt(idxStr, 10);
        const target = idx + parseInt(dirStr, 10);
        if (Array.isArray(config.faqs) && target >= 0 && target < config.faqs.length) {
          [config.faqs[idx], config.faqs[target]] = [config.faqs[target], config.faqs[idx]];
          saveConfig('FAQ order updated');
          renderFaqsManageList();
        }
        return;
      }
      const faqEdit = e.target.closest('[data-faq-edit]');
      if (faqEdit) {
        const idx = parseInt(faqEdit.dataset.faqEdit, 10);
        const fq = Array.isArray(config.faqs) ? config.faqs[idx] : null;
        if (fq) {
          document.getElementById('fqEditIdx').value = String(idx);
          document.getElementById('fqEditQEn').value = fq.qEn || '';
          document.getElementById('fqEditAEn').value = fq.aEn || '';
          document.getElementById('fqEditQHi').value = fq.qHi || '';
          document.getElementById('fqEditAHi').value = fq.aHi || '';
          openModal('faqEditModal');
        }
        return;
      }
      const faqDel = e.target.closest('[data-faq-del]');
      if (faqDel) {
        const idx = parseInt(faqDel.dataset.faqDel, 10);
        if (Array.isArray(config.faqs) && config.faqs[idx]) {
          config.faqs.splice(idx, 1);
          saveConfig('FAQ deleted');
          renderFaqsManageList();
        }
        return;
      }

      const cloudBill = e.target.closest('[data-cloud-bill]');
      if (cloudBill) {
        const order = getCloudOrders().find((o) => o.id === cloudBill.dataset.cloudBill);
        if (order) openAdminBillModal(order);
        return;
      }
      const cloudUpload = e.target.closest('[data-cloud-upload]');
      if (cloudUpload) {
        const order = getCloudOrders().find((o) => o.id === cloudUpload.dataset.cloudUpload);
        if (order) {
          switchPanel('reports');
          window.SULTANGANJ_CLOUD_ORDERS?.prefillReport?.(order);
        }
        return;
      }
      const cloudDel = e.target.closest('[data-cloud-del]');
      if (cloudDel) {
        const id = cloudDel.dataset.cloudDel;
        const order = getCloudOrders().find((o) => o.id === id);
        if (order && confirm(`Delete live booking ${order.bookingCode || id}?`)) {
          window.SULTANGANJ_CLOUD_ORDERS?.deleteOrder?.(id)
            .then(() => showToast('Live booking deleted'))
            .catch((err) => showToast(err?.message || 'Delete failed'));
        }
        return;
      }

      const bkBill = e.target.closest('[data-bk-bill]');
      if (bkBill) {
        const bk = bookings.find((b) => b.id === bkBill.dataset.bkBill);
        if (bk) openAdminBillModal(bk);
        return;
      }

      // Booking delete
      const bkDel = e.target.closest('[data-bk-del]');
      if (bkDel) {
        const id = bkDel.dataset.bkDel;
        if (confirm(`Remove booking ${id}?`)) {
          bookings = bookings.filter((b) => b.id !== id);
          saveBookings();
          renderBookings();
          showToast('Booking deleted');
        }
      }
    });

    const adminPrintBtn = document.getElementById('adminPrintBillBtn');
    if (adminPrintBtn) adminPrintBtn.addEventListener('click', () => window.print());

    // Item editor submit
    document.getElementById('itemEditForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('itemEditInput').value.trim();
      if (!val || !itemEditCallback) return;
      itemEditCallback(val);
      itemEditCallback = null;
      closeModal('itemEditModal');
    });

    // Downloads & backup
    const triggerConfigDownload = () => {
      downloadFile('site-config.js', generateSiteConfigJs(), 'application/javascript;charset=utf-8');
      showToast('site-config.js downloaded');
    };
    document.getElementById('downloadSiteConfigBtn').addEventListener('click', triggerConfigDownload);
    document.getElementById('sidebarDownloadConfigBtn').addEventListener('click', triggerConfigDownload);
    document.getElementById('topbarDownloadBtn').addEventListener('click', triggerConfigDownload);
    const pubLiveBtn = document.getElementById('topbarPublishLiveBtn');
    if (pubLiveBtn) {
      pubLiveBtn.addEventListener('click', () => scheduleCloudPublish(true));
    }

    window.addEventListener('sultanganj-cloud-ready', () => {
      const strip = document.getElementById('cloudSyncStrip');
      if (strip) {
        strip.innerHTML = '<strong>Live Server Sync Active ✓</strong> Every change you save in this Admin Panel now updates <strong>sultanganjlab.online</strong> &amp; the Android app instantly.';
      }
      const statusEl = document.getElementById('saveStatus');
      if (statusEl) statusEl.textContent = 'Connected to live server ✓';
      checkPinLock();
    });

    window.addEventListener('sultanganj-cloud-orders-updated', () => {
      updateCounts();
      renderDashboard();
      renderBookings();
    });

    window.addEventListener('sultanganj-cloud-config-loaded', (ev) => {
      const parsed = ev.detail;
      if (!parsed || typeof parsed !== 'object') return;
      config = mergeConfig(window.SULTANGANJ_DEFAULT_CONFIG, parsed);
      try {
        localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
      } catch {
        // Ignore quota errors
      }
      updateCounts();
      renderDashboard();
      if (typeof renderTestsTable === 'function') renderTestsTable();
      if (typeof populateBrandingForm === 'function') populateBrandingForm();
      if (typeof renderManageLists === 'function') renderManageLists();
      if (typeof renderSectionToggles === 'function') renderSectionToggles();
    });

    document.getElementById('copySiteConfigBtn').addEventListener('click', () => {
      const code = generateSiteConfigJs();
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(code).then(
          () => showToast('site-config.js code copied'),
          () => showToast('Copy failed — use Download button')
        );
      } else {
        showToast('Use Download site-config.js button');
      }
    });

    document.getElementById('downloadJsonBtn').addEventListener('click', () => {
      downloadFile('sultanganj-labs-backup.json', JSON.stringify(config, null, 2), 'application/json');
      showToast('JSON backup downloaded');
    });

    document.getElementById('importJsonInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          config = mergeConfig(window.SULTANGANJ_DEFAULT_CONFIG, parsed);
          saveConfig('Backup imported successfully');
          renderDashboard();
        } catch {
          showToast('Invalid JSON backup file');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('resetDefaultsBtn').addEventListener('click', () => {
      if (!confirm('Reset all local edits back to default docs/site-config.js values?')) return;
      localStorage.removeItem(STORAGE_CONFIG_KEY);
      config = clone(window.SULTANGANJ_DEFAULT_CONFIG);
      updateCounts();
      renderDashboard();
      showToast('Reset to defaults complete');
    });

    // Optional local PIN
    document.getElementById('pinManageForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const pin = document.getElementById('newPinInput').value.trim();
      if (!/^\d{4,12}$/.test(pin)) {
        showToast('Enter a 4 to 12 digit numeric PIN');
        return;
      }
      try {
        const hash = await sha256(pin);
        localStorage.setItem(STORAGE_PIN_KEY, hash);
        document.getElementById('newPinInput').value = '';
        document.getElementById('removePinBtn').classList.remove('hidden');
        showToast('Local admin PIN saved');
      } catch {
        showToast('PIN requires HTTPS (GitHub Pages)');
      }
    });

    document.getElementById('removePinBtn').addEventListener('click', () => {
      localStorage.removeItem(STORAGE_PIN_KEY);
      document.getElementById('removePinBtn').classList.add('hidden');
      showToast('Local admin PIN removed');
    });

    document.getElementById('pinUnlockForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('pinUnlockError');
      errEl.classList.add('hidden');
      const pin = document.getElementById('pinUnlockInput').value.trim();
      try {
        const hash = await sha256(pin);
        if (hash === localStorage.getItem(STORAGE_PIN_KEY)) {
          document.getElementById('pinOverlay').classList.add('hidden');
          document.getElementById('pinUnlockInput').value = '';
        } else {
          errEl.textContent = 'Incorrect PIN. Please try again.';
          errEl.classList.remove('hidden');
        }
      } catch {
        errEl.textContent = 'Could not verify PIN in this browser.';
        errEl.classList.remove('hidden');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal('testEditorModal');
        closeModal('itemEditModal');
        closeModal('faqEditModal');
        closeModal('adminBillModal');
      }
    });
  }

  // Init
  updateCounts();
  renderDashboard();
  bindEvents();
})();
