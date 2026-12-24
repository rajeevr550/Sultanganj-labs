/**
 * Sultanganj Labs — Live Rate List Sync
 * Keeps tests.html and full-body-checkup-sultanganj.html synchronized with
 * the live Firestore site_config/public pricing & Special Offers set in Admin.
 */
(function () {
  'use strict';

  const STORAGE_CONFIG_KEY = 'sultanganj_labs_site_config_v1';
  const FIRESTORE_PROJECT_ID = 'gen-lang-client-0835277685';
  const FIRESTORE_DB_ID = 'ai-studio-android-sultanga-4964c214-72ea-41d1-a7a3-866e4a3721a4';
  const FIRESTORE_URL =
    `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT_ID}/databases/${FIRESTORE_DB_ID}/documents/site_config/public`;

  const container = document.querySelector('[data-live-rate-container]');
  if (!container) return;
  const mode = container.getAttribute('data-live-rate-container') || 'all';

  function escapeHtml(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatInr(num) {
    const n = Math.max(0, Math.round(Number(num) || 0));
    return `₹${n.toLocaleString('en-IN')}`;
  }

  function getOfferInfo(t) {
    const price = Math.max(0, parseInt(t.price, 10) || 0);
    const rawMrp = Math.max(0, parseInt(t.originalPrice, 10) || 0);
    const mrp = rawMrp > price ? rawMrp : 0;
    const active = Boolean(t.isSpecialOffer) || mrp > price;
    const pct = mrp > price ? Math.min(99, Math.max(1, Math.round(((mrp - price) * 100) / mrp))) : 0;
    const rawLabel = String(t.offerLabel || '').trim();
    const label = rawLabel && !/^₹?\s*\d+(?:\.\d+)?$/.test(rawLabel) ? rawLabel : 'Special Offer';
    const note = String(t.offerNote || '').trim();
    return { active, mrp, pct, label, note };
  }

  function renderRow(t, isPkg) {
    const offer = getOfferInfo(t);
    const params = Math.max(1, parseInt(t.params, 10) || 1);
    const title = params > 1 && !String(t.name || '').includes('Parameter')
      ? `${t.name} (${params} Parameters)`
      : String(t.name || '');
    const hintParts = [];
    if (t.hint) hintParts.push(String(t.hint));
    if (offer.active && offer.note) hintParts.push(offer.note);
    const offerChip = offer.active
      ? `<span class="chip chip-offer rate-offer-chip">🏷 ${escapeHtml(offer.pct > 0 ? `${offer.label} · ${offer.pct}% OFF` : offer.label)}</span>`
      : '';
    const mrpHtml = offer.mrp > 0 ? `<span class="rate-mrp">${formatInr(offer.mrp)}</span>` : '';
    const fastingText = t.fasting ? 'Fasting Req.' : 'No Fasting';
    const bookHref = isPkg
      ? `index.html?tab=tests&cat=${encodeURIComponent(t.category || 'PACKAGES')}`
      : `index.html?tab=tests&q=${encodeURIComponent(String(t.name || '').split('(')[0].trim())}`;
    const btnClass = isPkg ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
    return (
      `<tr>` +
      `<td class="rate-name">${offerChip}<strong>${escapeHtml(title)}</strong><span>${escapeHtml(hintParts.join(' • '))}</span></td>` +
      `<td>${escapeHtml(fastingText)}</td>` +
      `<td>${escapeHtml(t.report || 'Same Day')}</td>` +
      `<td class="rate-price">${mrpHtml}<span>${formatInr(t.price)}</span></td>` +
      `<td><a class="${btnClass}" href="${bookHref}">Book</a></td>` +
      `</tr>`
    );
  }

  function renderAll(cfg) {
    if (!cfg || !Array.isArray(cfg.tests) || cfg.tests.length === 0) return;
    const active = cfg.tests.filter((t) => t && t.active !== false);
    if (active.length === 0) return;

    if (mode === 'packages') {
      const pkgs = active.filter((t) => t.isPackage || t.category === 'PACKAGES');
      if (pkgs.length === 0) return;
      const tbody = container.querySelector('tbody');
      if (tbody) tbody.innerHTML = pkgs.map((t) => renderRow(t, true)).join('');
      const prices = pkgs.map((t) => Number(t.price) || 0).filter((p) => p > 0);
      if (prices.length > 0) {
        const minP = Math.min(...prices);
        const pill = document.getElementById('pkgStartingPill');
        if (pill) pill.textContent = `Starting ${formatInr(minP)} · Free Home Pickup`;
      }
      return;
    }

    const categories = Array.isArray(cfg.categories) && cfg.categories.length > 0
      ? cfg.categories
      : (window.SULTANGANJ_DEFAULT_CONFIG?.categories || []);
    const sections = categories
      .map((cat) => {
        const items = active.filter((t) =>
          cat.key === 'PACKAGES' ? (t.isPackage || t.category === 'PACKAGES') : (!t.isPackage && t.category === cat.key)
        );
        if (items.length === 0) return '';
        const isPkg = cat.key === 'PACKAGES';
        return (
          `<section class="rate-category-block" aria-labelledby="cat_${escapeHtml(cat.key)}">` +
          `<h2 id="cat_${escapeHtml(cat.key)}">${escapeHtml(cat.label)}</h2>` +
          `<div class="rate-table-wrap"><table class="rate-table">` +
          `<thead><tr><th>${isPkg ? 'Package Name' : 'Test Name'}</th><th>Fasting</th><th>Report Time</th><th>Price</th><th>Action</th></tr></thead>` +
          `<tbody>${items.map((t) => renderRow(t, isPkg)).join('')}</tbody>` +
          `</table></div></section>`
        );
      })
      .filter(Boolean);

    if (sections.length > 0) {
      container.innerHTML = sections.join('');
    }
  }

  function readCached() {
    try {
      const raw = localStorage.getItem(STORAGE_CONFIG_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  const cached = readCached();
  if (cached) renderAll(cached);

  async function fetchLive() {
    try {
      const res = await fetch(FIRESTORE_URL, { cache: 'no-store' });
      if (!res.ok) return;
      const json = await res.json();
      const raw = json?.fields?.configJson?.stringValue;
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;
      renderAll(parsed);
      try {
        localStorage.setItem(STORAGE_CONFIG_KEY, raw);
      } catch {
        // Ignore storage quota errors
      }
    } catch {
      // Keep static HTML / cached rates when offline
    }
  }

  fetchLive();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) fetchLive();
  });
})();
