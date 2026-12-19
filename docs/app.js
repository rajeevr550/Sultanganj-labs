(() => {
  'use strict';

  const STORAGE_CONFIG_KEY = 'sultanganj_labs_site_config_v1';
  const STORAGE_BOOKINGS_KEY = 'sultanganj_labs_bookings_v1';
  const STORAGE_CART_KEY = 'sultanganj_labs_cart_v1';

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

  const config = loadConfig();
  const activeTests = () => config.tests.filter((t) => t.active !== false);

  const state = {
    tab: 'home',
    category: 'ALL',
    search: '',
    cart: loadJsonArray(STORAGE_CART_KEY),
    bookings: loadJsonArray(STORAGE_BOOKINGS_KEY),
    collectionMode: 'Home Sample Collection',
    detailTestId: null,
    lastSlipText: '',
  };

  function categoryLabel(key) {
    if (key === 'ALL') return 'All Tests';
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

    // Branding
    const brandName = config.branding.name || 'Sultanganj Labs';
    document.title = `${brandName} — Blood Collection & Diagnostics`;
    document.getElementById('brandTitleText').textContent = brandName;
    document.getElementById('brandSubText').textContent = config.branding.subtitle || '';
    document.getElementById('footerBrandName').textContent = brandName;
    document.getElementById('footerTagline').textContent = config.branding.footerTagline || config.centre.address;
    document.getElementById('contactHeading').textContent = `Contact ${brandName}`;
    const logoUrl = safeUrl(config.branding.logoUrl, 'assets/logo.jpg');
    document.getElementById('brandLogoImg').src = logoUrl;
    document.getElementById('faviconLink').href = logoUrl;

    // Announcement banner
    const annEl = document.getElementById('announcementBar');
    const showAnn = config.sections.showAnnouncement !== false && config.announcement.enabled && config.announcement.text;
    annEl.classList.toggle('hidden', !showAnn);
    if (showAnn) {
      annEl.className = `announcement-bar tone-${config.announcement.tone || 'info'}`;
      annEl.textContent = config.announcement.text;
    }

    // Hero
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

    // Centre Contact
    const telHref = `tel:${String(config.centre.phoneDigits || '+919801234567').replace(/[^\d+]/g, '')}`;
    const mapsUrl = safeUrl(config.centre.mapsUrl, 'https://www.google.com/maps/search/?api=1&query=Sultanganj,+Bhagalpur,+Bihar+813213');
    const waIntro = whatsappUrl(`Namaste ${brandName}, mujhe blood test ki jankari chahiye.`);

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

    document.getElementById('quickMapsLink').href = mapsUrl;
    document.getElementById('contactMapBtn').href = mapsUrl;
    document.getElementById('footerMapLink').href = mapsUrl;

    // Photo cards
    const pcGrid = document.getElementById('homePhotoCardsGrid');
    pcGrid.innerHTML = (config.photoCards || [])
      .map(
        (pc) => `
          <article class="feature-photo-card">
            <img src="${escapeHtml(safeUrl(pc.imageUrl, 'assets/home-collection.jpg'))}" alt="${escapeHtml(pc.title)}" loading="lazy" />
            <div class="feature-photo-body">
              <span class="chip chip-${escapeHtml(pc.chipTone || 'teal')}">${escapeHtml(pc.chip)}</span>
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

    // APK Banner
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

    // Section & Feature toggles
    const s = config.sections;
    document.getElementById('sectionHero').classList.toggle('hidden', s.showHero === false);
    document.getElementById('sectionQuickTiles').classList.toggle('hidden', s.showQuickTiles === false);
    document.getElementById('sectionPackages').classList.toggle('hidden', s.showPackages === false);
    document.getElementById('homePhotoCardsGrid').classList.toggle('hidden', s.showPhotoCards === false);
    document.getElementById('sectionPopularTests').classList.toggle('hidden', s.showPopularTests === false);
    document.getElementById('apkBanner').classList.toggle('hidden', s.showApkBanner === false);
    document.getElementById('callbackCardSection').classList.toggle('hidden', s.showCallbackForm === false);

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

    const waOn = s.enableWhatsappButtons !== false;
    document.getElementById('quickWhatsappLink').classList.toggle('hidden', !waOn);
    document.getElementById('contactWaBtn').classList.toggle('hidden', !waOn);
    document.getElementById('footerWaLink').classList.toggle('hidden', !waOn);

    const mapOn = s.enableMapButtons !== false;
    document.getElementById('quickMapsLink').classList.toggle('hidden', !mapOn);
    document.getElementById('contactMapBtn').classList.toggle('hidden', !mapOn);
    document.getElementById('footerMapLink').classList.toggle('hidden', !mapOn);

    const adminLinkOn = s.showFooterAdminLink !== false;
    document.getElementById('footerAdminLink').classList.toggle('hidden', !adminLinkOn);
    document.getElementById('footerAdminSep').classList.toggle('hidden', !adminLinkOn);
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
    const test = activeTests().find((t) => t.id === testId);
    if (idx === -1) {
      if (!test) return;
      state.cart.push(testId);
      showToast(`Added: ${test.name}`);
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

    const actionBtn = config.sections.enableBooking !== false
      ? `<button type="button" class="btn btn-sm ${isSelected ? 'btn-primary' : 'btn-outline'}" data-toggle-cart="${escapeHtml(test.id)}">${isSelected ? '✓ Selected' : '+ Add'}</button>`
      : `<button type="button" class="btn btn-sm btn-outline" data-detail="${escapeHtml(test.id)}">Details</button>`;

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
            <span class="price-value">₹${Number(test.price) || 0}</span>
            <span class="price-label">${escapeHtml(test.sample)}</span>
          </div>
          ${actionBtn}
        </div>
      </article>
    `;
  }

  function renderCategoryChips() {
    const allCats = [{ key: 'ALL', label: 'All Tests' }, ...config.categories];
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
    return activeTests().filter((t) => {
      const catOk = state.category === 'ALL' || t.category === state.category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        String(t.name || '').toLowerCase().includes(q) ||
        String(t.hint || '').toLowerCase().includes(q) ||
        String(t.desc || '').toLowerCase().includes(q) ||
        categoryLabel(t.category).toLowerCase().includes(q)
      );
    });
  }

  function renderAllCatalogs() {
    const list = activeTests();
    const pkgs = list.filter((t) => t.isPackage).slice(0, 3);
    document.getElementById('homePackagesGrid').innerHTML = pkgs.map(renderTestCard).join('');

    const popular = list.filter((t) => t.popular);
    const popularFallback = popular.length > 0 ? popular : list.filter((t) => !t.isPackage).slice(0, 6);
    document.getElementById('homePopularTestsGrid').innerHTML = popularFallback.map(renderTestCard).join('');

    const filtered = getFilteredTests();
    document.getElementById('allTestsGrid').innerHTML = filtered.map(renderTestCard).join('');
    document.getElementById('testsCountLabel').textContent = `${filtered.length} test${filtered.length === 1 ? '' : 's'}`;
    document.getElementById('noTestsState').classList.toggle('hidden', filtered.length > 0);
  }

  function updateCartUI() {
    const selected = getSelectedTests();
    const count = selected.length;
    const total = selected.reduce((sum, t) => sum + (Number(t.price) || 0), 0);

    document.getElementById('topCartCount').textContent = String(count);
    const bar = document.getElementById('floatingCartBar');
    bar.classList.toggle('hidden', count === 0 || config.sections.enableBooking === false);
    document.getElementById('cartBarCount').textContent = `${count} test${count === 1 ? '' : 's'} selected`;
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
        const st = bk.status || 'Pending';
        const testChips = (bk.tests || [])
          .map((t) => `<span class="chip chip-muted">${escapeHtml(t.name)} (₹${Number(t.price) || 0})</span>`)
          .join('');
        return `
          <article class="booking-card">
            <div class="booking-head">
              <div>
                <span class="chip ${statusBadgeClass(st)}">${escapeHtml(st)}</span>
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
            </div>
            <div class="action-btn-group">
              ${config.sections.enableWhatsappButtons !== false ? `<a class="btn btn-whatsapp btn-sm" href="${escapeHtml(whatsappUrl(slip))}" target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>` : ''}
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
    const test = activeTests().find((t) => t.id === testId);
    if (!test) return;
    state.detailTestId = testId;
    document.getElementById('detailCategoryBadge').textContent = test.isPackage ? 'Health Package' : categoryLabel(test.category);
    document.getElementById('detailModalTitle').textContent = test.name;
    document.getElementById('detailHindiHint').textContent = test.hint;
    document.getElementById('detailPrice').textContent = `₹${Number(test.price) || 0}`;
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
      note.textContent = 'No fasting required. Sample can be collected any time during lab hours.';
    }

    const inCart = state.cart.includes(testId);
    document.getElementById('detailToggleCartBtn').textContent = inCart ? 'Remove from Booking' : 'Add to Booking';
    openModal('testDetailModal');
  }

  function renderBookingSummary() {
    const selected = getSelectedTests();
    const total = selected.reduce((s, t) => s + (Number(t.price) || 0), 0);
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
            ${escapeHtml(t.name)} · ₹${Number(t.price) || 0}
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
    document.getElementById('bkLocality').innerHTML = config.localities.map((l) => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`).join('');
    document.getElementById('cbLocality').innerHTML = config.localities.map((l) => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`).join('');
    document.getElementById('bkDate').innerHTML = config.dateOptions.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
    document.getElementById('bkSlot').innerHTML = config.timeSlots.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('');
    document.getElementById('areasList').innerHTML = config.localities.map((l) => `<li>${escapeHtml(l)}</li>`).join('');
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
      const pkgKey = config.categories.some((c) => c.key === 'PACKAGES') ? 'PACKAGES' : 'ALL';
      state.category = pkgKey;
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

    // Category chips
    document.getElementById('categoryChips').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-category]');
      if (!chip) return;
      state.category = chip.dataset.category;
      renderCategoryChips();
      renderAllCatalogs();
    });

    // Delegated clicks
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

    document.getElementById('detailToggleCartBtn').addEventListener('click', () => {
      if (!state.detailTestId) return;
      toggleCart(state.detailTestId);
      const inCart = state.cart.includes(state.detailTestId);
      document.getElementById('detailToggleCartBtn').textContent = inCart ? 'Remove from Booking' : 'Add to Booking';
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
      });
    });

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
        status: 'Pending',
        patientName,
        phone,
        mode: state.collectionMode,
        date,
        slot,
        locality: state.collectionMode === 'Home Sample Collection' ? locality : 'Centre Visit',
        address: state.collectionMode === 'Home Sample Collection' ? address : config.centre.address,
        notes,
        tests: selected.map((t) => ({ id: t.id, name: t.name, price: Number(t.price) || 0 })),
        total: selected.reduce((sum, t) => sum + (Number(t.price) || 0), 0),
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
  }

  // Init
  applyThemeAndContent();
  populateSelects();
  renderCategoryChips();
  renderAllCatalogs();
  updateCartUI();
  updateBookingsUI();
  bindEvents();
})();
