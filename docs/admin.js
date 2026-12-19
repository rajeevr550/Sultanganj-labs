(() => {
  'use strict';

  const STORAGE_CONFIG_KEY = 'sultanganj_labs_site_config_v1';
  const STORAGE_BOOKINGS_KEY = 'sultanganj_labs_bookings_v1';
  const STORAGE_PIN_KEY = 'sultanganj_labs_admin_pin_hash_v1';

  const SECTION_META = [
    { key: 'showAnnouncement', label: 'Announcement Banner', desc: 'Top notice strip across the website' },
    { key: 'showHero', label: 'Hero Section', desc: 'Main headline, CTA buttons, stats & photo' },
    { key: 'showQuickTiles', label: 'Quick Action Tiles', desc: 'Call, WhatsApp, Directions & Packages cards' },
    { key: 'showPackages', label: 'Health Packages Section', desc: 'Featured bundled checkups on Home' },
    { key: 'showPhotoCards', label: 'Feature Photo Cards', desc: 'Home collection & fast report highlight cards' },
    { key: 'showPopularTests', label: 'Popular Tests Section', desc: 'Frequently booked tests grid on Home' },
    { key: 'showReviews', label: 'Patient Feedback / Reviews', desc: 'Show real patient reviews added in Categories & Areas' },
    { key: 'showApkBanner', label: 'Android APK Banner', desc: 'GitHub APK download promotion card' },
    { key: 'showCallbackForm', label: 'Callback Inquiry Form', desc: 'WhatsApp inquiry form on Contact page' },
    { key: 'enableBooking', label: 'Online Booking & Cart', desc: 'Show Add buttons, cart bag & booking modal' },
    { key: 'enableCallButtons', label: 'Call Centre Buttons', desc: 'Enable tel: call shortcuts across site' },
    { key: 'enableWhatsappButtons', label: 'WhatsApp Buttons', desc: 'Enable wa.me chat & booking buttons' },
    { key: 'enableMapButtons', label: 'Google Maps Buttons', desc: 'Enable Directions / Open Maps shortcuts' },
  ];

  const THEME_PRESETS = {
    teal: { primaryColor: '#0A6C74', primaryDark: '#075258', accentColor: '#C93B3B', whatsappColor: '#128C4E', backgroundColor: '#F6FAFA' },
    royal: { primaryColor: '#1D4ED8', primaryDark: '#1E3A8A', accentColor: '#DC2626', whatsappColor: '#15803D', backgroundColor: '#F5F8FF' },
    emerald: { primaryColor: '#047857', primaryDark: '#065F46', accentColor: '#D97706', whatsappColor: '#128C4E', backgroundColor: '#F3FAF7' },
    crimson: { primaryColor: '#9F1239', primaryDark: '#881337', accentColor: '#0A6C74', whatsappColor: '#128C4E', backgroundColor: '#FDF6F7' },
  };

  const BOOKING_STATUSES = ['Pending', 'Confirmed', 'Sample Collected', 'Completed', 'Cancelled'];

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
      apkBanner: { ...base.apkBanner, ...(override.apkBanner || {}) },
      sections: { ...base.sections, ...(override.sections || {}) },
      photoCards: Array.isArray(override.photoCards) ? clone(override.photoCards) : clone(base.photoCards),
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

  function updateCounts() {
    document.getElementById('navTestCount').textContent = String(config.tests.length);
    document.getElementById('navBookingCount').textContent = String(bookings.length);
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
    const pendingBks = bookings.filter((b) => (b.status || 'Pending') === 'Pending').length;
    const revenue = bookings
      .filter((b) => b.status !== 'Cancelled')
      .reduce((sum, b) => sum + (Number(b.total) || 0), 0);

    document.getElementById('kpiGrid').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Active Tests &amp; Packages</div>
        <div class="kpi-val">${activeTests}</div>
        <div class="kpi-sub">${pkgs} packages · ${config.tests.length} total</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Categories &amp; Wards</div>
        <div class="kpi-val">${config.categories.length} / ${config.localities.length}</div>
        <div class="kpi-sub">${config.timeSlots.length} daily time slots</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Saved Bookings</div>
        <div class="kpi-val">${bookings.length}</div>
        <div class="kpi-sub">${pendingBks} pending confirmation</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Booking Value</div>
        <div class="kpi-val">₹${revenue}</div>
        <div class="kpi-sub">Browser bookings total</div>
      </div>
    `;

    document.getElementById('qaAnnEnabled').checked = Boolean(config.announcement.enabled);
    document.getElementById('qaAnnTone').value = config.announcement.tone || 'info';
    document.getElementById('qaAnnText').value = config.announcement.text || '';

    const recEl = document.getElementById('dashboardRecentBookings');
    if (bookings.length === 0) {
      recEl.innerHTML = '<p class="muted">No bookings saved in this browser yet.</p>';
      return;
    }
    recEl.innerHTML = bookings
      .slice(0, 4)
      .map(
        (b) => `
          <div class="manage-item" style="margin-bottom:8px;">
            <div class="manage-item-title">
              ${escapeHtml(b.patientName)} · ${escapeHtml(b.id)} (₹${Number(b.total) || 0})
              <small>${escapeHtml(b.date)} · ${escapeHtml(b.slot)} · ${escapeHtml(b.phone)}</small>
            </div>
            <span class="chip ${statusChipClass(b.status || 'Pending')}">${escapeHtml(b.status || 'Pending')}</span>
          </div>
        `
      )
      .join('');
  }

  function statusChipClass(status) {
    if (status === 'Confirmed' || status === 'Completed') return 'chip-green';
    if (status === 'Sample Collected') return 'chip-teal';
    if (status === 'Cancelled') return 'chip-coral';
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

  function renderTestsTable() {
    populateTestCategorySelects();
    const q = document.getElementById('adminTestSearch').value.trim().toLowerCase();
    const cat = document.getElementById('adminTestCatFilter').value;
    const type = document.getElementById('adminTestTypeFilter').value;

    const list = config.tests.filter((t) => {
      if (cat !== 'ALL' && t.category !== cat) return false;
      if (type === 'TESTS' && t.isPackage) return false;
      if (type === 'PACKAGES' && !t.isPackage) return false;
      if (type === 'POPULAR' && !t.popular) return false;
      if (type === 'HIDDEN' && t.active !== false) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.hint.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
      );
    });

    const tbody = document.getElementById('adminTestsTableBody');
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:28px;">No matching tests found.</td></tr>';
      return;
    }

    tbody.innerHTML = list
      .map((t) => {
        const flags = [];
        if (t.isPackage) flags.push('<span class="chip chip-coral">Package</span>');
        if (t.popular) flags.push('<span class="chip chip-teal">Popular</span>');
        if (t.fasting) flags.push('<span class="chip chip-amber">Fasting</span>');
        if (t.active === false) flags.push('<span class="chip chip-muted">Hidden</span>');
        return `
          <tr class="${t.active === false ? 'row-hidden' : ''}">
            <td>
              <span class="t-name">${escapeHtml(t.name)}</span>
              <span class="t-hint">${escapeHtml(t.hint)}</span>
            </td>
            <td>${escapeHtml(categoryLabel(t.category))}</td>
            <td><strong>₹${Number(t.price) || 0}</strong></td>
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
    document.getElementById('tePrice').value = test ? test.price : 300;
    document.getElementById('teParams').value = test ? test.params : 1;
    document.getElementById('teReport').value = test ? test.report : 'Same Day';
    document.getElementById('teSample').value = test ? test.sample : 'Blood (Serum)';
    document.getElementById('teDesc').value = test ? test.desc : '';
    document.getElementById('teFasting').checked = test ? Boolean(test.fasting) : false;
    document.getElementById('teIsPackage').checked = test ? Boolean(test.isPackage) : presetPackage;
    document.getElementById('tePopular').checked = test ? Boolean(test.popular) : false;
    document.getElementById('teActive').checked = test ? test.active !== false : true;
    openModal('testEditorModal');
  }

  // BRANDING & PAGE
  function populateBrandingForm() {
    document.getElementById('brName').value = config.branding.name || '';
    document.getElementById('brSubtitle').value = config.branding.subtitle || '';
    document.getElementById('brLogo').value = config.branding.logoUrl || '';
    document.getElementById('brFooter').value = config.branding.footerTagline || '';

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

    document.getElementById('apkTitle').value = config.apkBanner.title || '';
    document.getElementById('apkBtnText').value = config.apkBanner.buttonText || '';
    document.getElementById('apkHint').value = config.apkBanner.hintText || '';
    document.getElementById('apkUrl').value = config.apkBanner.customUrl || '';
    document.getElementById('apkDesc').value = config.apkBanner.description || '';

    document.getElementById('photoCardsEditor').innerHTML = config.photoCards
      .map(
        (pc, idx) => `
          <div class="photo-card-box" data-pc-idx="${idx}">
            <strong>Photo Card #${idx + 1}</strong>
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

    const logoUrl = config.branding?.logoUrl || 'assets/logo.jpg';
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
          <strong>LAB BILL / RECEIPT</strong>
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
        <p class="invoice-foot">Download reports online at <strong>sultanganjlab.online</strong> using Booking ID <strong>${escapeHtml(bookingId)}</strong> &amp; registered mobile number.</p>
        <div class="invoice-sign-box">
          <div class="invoice-stamp">
            <span>VERIFIED</span>
            <span>${escapeHtml(brandName)} · 813213</span>
          </div>
          <div class="invoice-sign-line">Authorized Signatory</div>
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

  // BOOKINGS
  function renderBookings() {
    const q = document.getElementById('adminBookingSearch').value.trim().toLowerCase();
    const statusFilter = document.getElementById('adminBookingStatusFilter').value;

    const list = bookings.filter((b) => {
      const st = b.status || 'Pending';
      if (statusFilter !== 'ALL' && st !== statusFilter) return false;
      if (!q) return true;
      return (
        String(b.patientName || '').toLowerCase().includes(q) ||
        String(b.phone || '').includes(q) ||
        String(b.id || '').toLowerCase().includes(q)
      );
    });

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

    document.getElementById('testEditorForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const origId = document.getElementById('teOriginalId').value;
      const name = document.getElementById('teName').value.trim();
      if (!name) return;

      const payload = {
        id: origId || `${slugify(name)}_${Date.now().toString(36).slice(-4)}`,
        name,
        category: document.getElementById('teCategory').value,
        hint: document.getElementById('teHint').value.trim(),
        price: Math.max(1, parseInt(document.getElementById('tePrice').value, 10) || 1),
        params: Math.max(1, parseInt(document.getElementById('teParams').value, 10) || 1),
        report: document.getElementById('teReport').value.trim(),
        sample: document.getElementById('teSample').value.trim(),
        desc: document.getElementById('teDesc').value.trim(),
        fasting: document.getElementById('teFasting').checked,
        isPackage: document.getElementById('teIsPackage').checked,
        popular: document.getElementById('tePopular').checked,
        active: document.getElementById('teActive').checked,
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
    document.getElementById('brandingForm').addEventListener('submit', (e) => {
      e.preventDefault();
      config.branding = {
        name: document.getElementById('brName').value.trim() || 'Sultanganj Labs',
        subtitle: document.getElementById('brSubtitle').value.trim(),
        logoUrl: safeUrl(document.getElementById('brLogo').value, 'assets/logo.jpg'),
        footerTagline: document.getElementById('brFooter').value.trim(),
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
      saveConfig('All page & branding changes saved');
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

    // Bookings filters & actions
    document.getElementById('adminBookingSearch').addEventListener('input', renderBookings);
    document.getElementById('adminBookingStatusFilter').addEventListener('change', renderBookings);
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
      if (bookings.length === 0) {
        showToast('No bookings to export');
        return;
      }
      const header = ['Booking ID', 'Patient', 'Mobile', 'Status', 'Mode', 'Date', 'Slot', 'Locality', 'Total INR', 'Tests'];
      const rows = bookings.map((b) => [
        b.id,
        b.patientName,
        b.phone,
        b.status || 'Pending',
        b.mode,
        b.date,
        b.slot,
        b.locality,
        b.total,
        (b.tests || []).map((t) => t.name).join(' | '),
      ]);
      const csv = [header, ...rows].map((r) => r.map(sanitizeCsvCell).join(',')).join('\n');
      downloadFile('sultanganj-labs-bookings.csv', csv, 'text/csv;charset=utf-8');
      showToast('Bookings CSV downloaded');
    });
    document.getElementById('clearCompletedBookingsBtn').addEventListener('click', () => {
      const before = bookings.length;
      bookings = bookings.filter((b) => b.status !== 'Completed');
      if (bookings.length === before) {
        showToast('No completed bookings to clear');
        return;
      }
      saveBookings();
      renderBookings();
      showToast('Completed bookings cleared');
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
        strip.innerHTML = '<strong>Live Server Sync Active ✓</strong> Every change you save in this Admin Panel now updates <strong>sultanganjlab.online</strong> instantly for all customers.';
      }
      const statusEl = document.getElementById('saveStatus');
      if (statusEl) statusEl.textContent = 'Connected to live server ✓';
      checkPinLock();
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
        closeModal('adminBillModal');
      }
    });
  }

  // Init
  updateCounts();
  renderDashboard();
  bindEvents();
})();
