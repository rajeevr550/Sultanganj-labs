import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';

const PROJECT_ID = 'gen-lang-client-0835277685';
const DATABASE_ID = 'ai-studio-android-sultanga-4964c214-72ea-41d1-a7a3-866e4a3721a4';
const AUTH_DOMAIN = `${PROJECT_ID}.firebaseapp.com`;
const ADMIN_EMAIL = 'rajeevr550@gmail.com';
const STORAGE_FB_CFG_KEY = 'sultanganj_labs_web_fb_cfg_v1';
const MAX_PDF_BYTES = 600 * 1024;
const MAX_IMG_BYTES = 450 * 1024;
const MAX_FILES_PER_REPORT = 20;

let auth = null;
let db = null;
let isAdminVerified = false;
let cloudConfigVersion = 0;
let cachedOrders = [];
let cachedReports = [];
let cachedPrescriptions = [];
let selectedFiles = [];

const $ = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function generateReportId() {
  const bytes = new Uint8Array(12);
  window.crypto.getRandomValues(bytes);
  return 'rpt_' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function generateFileId() {
  const bytes = new Uint8Array(6);
  window.crypto.getRandomValues(bytes);
  return 'f_' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function buildReportLink(reportId) {
  return `https://sultanganjlab.online/#report=${encodeURIComponent(reportId)}`;
}

async function computeReportLookupId(bookingCode, phone) {
  const normCode = String(bookingCode || '').trim().toUpperCase();
  const last10 = String(phone || '').replace(/\D/g, '').slice(-10);
  if (!normCode || last10.length !== 10 || !window.crypto?.subtle) return null;
  const buf = new TextEncoder().encode(`${normCode}|${last10}`);
  const digest = await window.crypto.subtle.digest('SHA-256', buf);
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  return `lkp_${hex.slice(0, 32)}`;
}

function base64ToBlobUrl(b64, mimeType) {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type: mimeType || 'application/octet-stream' }));
}

function buildWhatsappUrl(phone, text) {
  const digits = String(phone || '').replace(/\D/g, '').slice(-10);
  const full = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${full}?text=${encodeURIComponent(text)}`;
}

function setAuthError(msg) {
  const el = $('rptAuthError');
  if (!el) return;
  if (!msg) {
    el.classList.add('hidden');
    el.textContent = '';
  } else {
    el.textContent = msg;
    el.classList.remove('hidden');
  }
}

function loadSavedCfg() {
  try {
    const raw = localStorage.getItem(STORAGE_FB_CFG_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function initFirebaseFromCfg(cfg) {
  if (!cfg || !cfg.apiKey || !cfg.appId) return false;
  try {
    const app = initializeApp(
      {
        apiKey: cfg.apiKey,
        authDomain: AUTH_DOMAIN,
        projectId: PROJECT_ID,
        appId: cfg.appId,
      },
      'sultanganj-admin-reports'
    );
    auth = getAuth(app);
    db = getFirestore(app, DATABASE_ID);
    $('rptAuthActions').classList.remove('hidden');
    $('rptClearConfigBtn').classList.remove('hidden');
    $('rptAuthBadge').textContent = 'Sign In Required';
    onAuthStateChanged(auth, handleAuthChange);
    return true;
  } catch (err) {
    setAuthError(`Firebase init failed: ${err.message || err}`);
    return false;
  }
}

async function handleAuthChange(user) {
  setAuthError('');
  if (!user) {
    isAdminVerified = false;
    $('rptAuthBadge').textContent = 'Signed Out';
    $('rptGoogleSignInBtn').classList.remove('hidden');
    $('rptSignOutBtn').classList.add('hidden');
    $('rptUserEmail').textContent = '';
    $('rptWorkspace').classList.add('hidden');
    return;
  }
  const email = (user.email || '').toLowerCase();
  $('rptGoogleSignInBtn').classList.add('hidden');
  $('rptSignOutBtn').classList.remove('hidden');
  $('rptUserEmail').textContent = email;

  if (!user.emailVerified || email !== ADMIN_EMAIL) {
    isAdminVerified = false;
    $('rptAuthBadge').textContent = 'Unauthorized';
    $('rptWorkspace').classList.add('hidden');
    setAuthError(`Only verified ${ADMIN_EMAIL} can upload reports or update live site settings.`);
    return;
  }

  isAdminVerified = true;
  $('rptAuthBadge').textContent = 'Admin Connected';
  $('rptWorkspace').classList.remove('hidden');
  window.dispatchEvent(new CustomEvent('sultanganj-cloud-ready'));
  await Promise.all([fetchCloudSiteConfig(), refreshWebBookings(), refreshUploadedReports(), refreshPrescriptions()]);
}

async function fetchCloudSiteConfig() {
  if (!db || !isAdminVerified) return null;
  try {
    const snap = await getDoc(doc(db, 'site_config', 'public'));
    if (!snap.exists()) return null;
    const data = snap.data();
    if (typeof data.version === 'number') cloudConfigVersion = Math.max(cloudConfigVersion, data.version);
    if (data.configJson) {
      const parsed = JSON.parse(data.configJson);
      window.dispatchEvent(new CustomEvent('sultanganj-cloud-config-loaded', { detail: parsed }));
      return parsed;
    }
  } catch (err) {
    setAuthError(`Could not fetch live config: ${err.message || err}`);
  }
  return null;
}

async function publishCloudSiteConfig(cfg) {
  if (!db || !isAdminVerified) {
    throw new Error(`Sign in with verified ${ADMIN_EMAIL} first.`);
  }
  const configJson = JSON.stringify(cfg);
  if (configJson.length > 340000) {
    throw new Error('Site configuration is too large (max 340 KB). Remove extra text or unused items.');
  }
  const nextVersion = Math.max(1, cloudConfigVersion + 1);
  await setDoc(doc(db, 'site_config', 'public'), {
    configJson,
    version: nextVersion,
    updatedAt: serverTimestamp(),
  });
  cloudConfigVersion = nextVersion;
  return nextVersion;
}

window.SULTANGANJ_CLOUD_SYNC = {
  isReady: () => Boolean(db && isAdminVerified),
  fetchConfig: fetchCloudSiteConfig,
  publishConfig: publishCloudSiteConfig,
  getVersion: () => cloudConfigVersion,
};

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

async function compressImageToJpeg(file) {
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
      while (dataUrl.length * 0.75 > MAX_IMG_BYTES && quality > 0.35) {
        quality -= 0.1;
        dataUrl = canvas.toDataURL('image/jpeg', quality);
      }
      const base64 = dataUrl.split(',')[1];
      const sizeBytes = Math.round(base64.length * 0.75);
      if (sizeBytes > MAX_IMG_BYTES) {
        reject(new Error('Image is still too large after compression. Please use a clearer smaller photo.'));
        return;
      }
      resolve({
        base64,
        mimeType: 'image/jpeg',
        fileName: (file.name.replace(/\.[^.]+$/, '') || 'lab-report') + '.jpg',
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

async function prepareReportFile(file) {
  if (!file) throw new Error('Please choose a PDF or image file.');
  if (file.type === 'application/pdf') {
    if (file.size > MAX_PDF_BYTES) {
      throw new Error('PDF exceeds 600 KB limit. Please compress it or upload a clear photo.');
    }
    const buf = await file.arrayBuffer();
    return {
      base64: arrayBufferToBase64(buf),
      mimeType: 'application/pdf',
      fileName: file.name.slice(0, 120),
      sizeBytes: file.size,
    };
  }
  if (file.type === 'image/jpeg' || file.type === 'image/png') {
    return compressImageToJpeg(file);
  }
  throw new Error('Only PDF, JPG, or PNG files are supported.');
}

function renderSelectedFiles() {
  const listEl = $('rptSelectedFilesList');
  const submitBtn = $('rptUploadSubmitBtn');
  if (!listEl) return;
  if (selectedFiles.length === 0) {
    listEl.classList.add('hidden');
    listEl.innerHTML = '';
    if (submitBtn && !submitBtn.disabled) submitBtn.textContent = 'Upload Report(s) & Notify Customer';
    return;
  }
  listEl.classList.remove('hidden');
  listEl.innerHTML = selectedFiles
    .map(
      (f, idx) => `
        <span style="display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:999px;background:#eef8f9;border:1px solid #c8f0f2;font-size:0.84rem;font-weight:600;color:#075258;">
          ${escapeHtml(f.name)} (${Math.max(1, Math.round(f.size / 1024))} KB)
          <button type="button" data-rpt-remove-selected="${idx}" aria-label="Remove ${escapeHtml(f.name)}" style="border:0;background:transparent;color:#c93b3b;font-weight:800;cursor:pointer;padding:0 2px;font-size:1rem;line-height:1;">×</button>
        </span>
      `
    )
    .join('');
  if (submitBtn && !submitBtn.disabled) {
    submitBtn.textContent = `Upload ${selectedFiles.length} Report${selectedFiles.length === 1 ? '' : 's'} & Notify Customer`;
  }
}

async function refreshWebBookings() {
  if (!db) return;
  const listEl = $('rptWebBookingsList');
  listEl.innerHTML = '<p class="muted">Loading website bookings…</p>';
  try {
    const snap = await getDocs(collection(db, 'web_bookings'));
    cachedOrders = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    cachedOrders.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    if (cachedOrders.length === 0) {
      listEl.innerHTML = '<p class="muted">No website bookings yet.</p>';
      return;
    }
    listEl.innerHTML = cachedOrders
      .map((o) => {
        const ready = o.status === 'REPORT_READY' || Boolean(o.reportId);
        const rptId = o.reportId || o.reportKey || '';
        const link = rptId ? buildReportLink(rptId) : '';
        const payStatus = o.paymentStatus || 'PENDING';
        return `
          <div style="padding:12px;border:1px solid #d5e4e5;border-radius:12px;background:#fff;">
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap;">
              <strong>${escapeHtml(o.bookingCode)} · ${escapeHtml(o.patientName)}</strong>
              <div style="display:flex;gap:6px;align-items:center;">
                <span class="chip ${payStatus === 'PENDING' ? 'chip-amber' : 'chip-green'}">${escapeHtml(payStatus)}</span>
                <span class="snav-pill ${ready ? '' : 'coral'}">${escapeHtml(o.status || 'NEW')}</span>
              </div>
            </div>
            <p class="muted" style="margin:4px 0;">Ph: ${escapeHtml(o.phone)} · ₹${Number(o.totalAmount) || 0} · ${escapeHtml(o.testsSummary)}</p>
            <div class="btn-row" style="margin-top:8px;align-items:center;">
              <button class="btn btn-primary btn-sm" type="button" data-rpt-pick-order="${escapeHtml(o.id)}">${ready ? 'Add Reports' : 'Upload Report(s)'}</button>
              <select class="status-select" data-rpt-order-pay="${escapeHtml(o.id)}" aria-label="Payment status" style="min-height:34px;">
                ${['PENDING', 'CASH', 'UPI'].map((p) => `<option value="${p}" ${payStatus === p ? 'selected' : ''}>Pay: ${p}</option>`).join('')}
              </select>
              <button class="btn btn-outline btn-sm" type="button" data-rpt-order-bill="${escapeHtml(o.id)}">Bill / PDF</button>
              ${ready && link ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(buildWhatsappUrl(o.phone, `Namaste ${o.patientName}, Sultanganj Labs se aapki report (${o.bookingCode}) ready hai. Download link: ${link}`))}" target="_blank" rel="noopener noreferrer">WhatsApp</a>` : ''}
            </div>
          </div>
        `;
      })
      .join('');
  } catch (err) {
    listEl.innerHTML = `<p class="form-error">Could not load bookings: ${escapeHtml(err.message || err)}</p>`;
  }
}

async function refreshPrescriptions() {
  if (!db) return;
  const listEl = $('rptPrescriptionsList');
  if (!listEl) return;
  listEl.innerHTML = '<p class="muted">Loading prescriptions…</p>';
  try {
    const snap = await getDocs(collection(db, 'prescriptions'));
    cachedPrescriptions = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    cachedPrescriptions.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    if (cachedPrescriptions.length === 0) {
      listEl.innerHTML = '<p class="muted">No prescriptions uploaded yet.</p>';
      return;
    }
    listEl.innerHTML = cachedPrescriptions
      .map((rx) => {
        const st = rx.status || 'NEW';
        const kb = Math.max(1, Math.round((Number(rx.sizeBytes) || 0) / 1024));
        const waMsg = `Namaste ${rx.patientName}, Sultanganj Labs ko aapki doctor ki parchi mil gayi hai. Kripya apna preferred home sample pickup time bataye.`;
        return `
          <div style="padding:12px;border:1px solid #d5e4e5;border-radius:12px;background:#fff;">
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap;">
              <strong>${escapeHtml(rx.patientName)} · ${escapeHtml(rx.phone)}</strong>
              <span class="snav-pill ${st === 'BOOKED' ? '' : 'coral'}">${escapeHtml(st)}</span>
            </div>
            <p class="muted" style="margin:4px 0;">${escapeHtml(rx.locality || '')} · ${escapeHtml(rx.fileName || 'parchi')} (${kb} KB)${rx.notes ? ` · Note: ${escapeHtml(rx.notes)}` : ''}</p>
            <div class="btn-row" style="margin-top:8px;">
              <button class="btn btn-primary btn-sm" type="button" data-rx-preview="${escapeHtml(rx.id)}">View Parchi</button>
              <a class="btn btn-outline btn-sm" href="tel:${escapeHtml(String(rx.phone || '').replace(/\D/g, ''))}">Call</a>
              <a class="btn btn-outline btn-sm" href="${escapeHtml(buildWhatsappUrl(rx.phone, waMsg))}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
              ${st !== 'CONTACTED' ? `<button class="btn btn-outline btn-sm" type="button" data-rx-status="${escapeHtml(rx.id)}|CONTACTED">Mark Contacted</button>` : ''}
              ${st !== 'BOOKED' ? `<button class="btn btn-outline btn-sm" type="button" data-rx-status="${escapeHtml(rx.id)}|BOOKED">Mark Booked</button>` : ''}
              <button class="btn btn-danger-ghost btn-sm" type="button" data-rx-del="${escapeHtml(rx.id)}">Delete</button>
            </div>
          </div>
        `;
      })
      .join('');
  } catch (err) {
    listEl.innerHTML = `<p class="form-error">Could not load prescriptions: ${escapeHtml(err.message || err)}</p>`;
  }
}

async function refreshUploadedReports() {
  if (!db) return;
  const listEl = $('rptUploadedList');
  listEl.innerHTML = '<p class="muted">Loading uploaded reports…</p>';
  try {
    const snap = await getDocs(collection(db, 'reports'));
    cachedReports = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    cachedReports.sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0));
    if (cachedReports.length === 0) {
      listEl.innerHTML = '<p class="muted">No reports uploaded yet.</p>';
      return;
    }
    listEl.innerHTML = cachedReports
      .map((r) => {
        const link = buildReportLink(r.id);
        const fileIds = Array.isArray(r.fileIds) ? r.fileIds : [];
        const fileNames = Array.isArray(r.fileNames) ? r.fileNames : [];
        const isBundle = fileIds.length > 0;
        const count = isBundle ? fileIds.length : (r.dataBase64 ? 1 : 0);
        const waMsg = `Namaste ${r.patientName}, Sultanganj Labs se aapki diagnostic report${count > 1 ? 's' : ''} (${r.bookingCode}) ready hai. Open / Download: ${link}`;
        const filesHtml = isBundle
          ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">
              ${fileIds
                .map((fid, idx) => {
                  const fname = fileNames[idx] || `Report ${idx + 1}`;
                  return `
                    <span style="display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;background:#eef8f9;border:1px solid #d5e4e5;font-size:0.78rem;color:#075258;">
                      ${escapeHtml(fname)}
                      <button type="button" data-rpt-del-file="${escapeHtml(r.id)}|${escapeHtml(fid)}" aria-label="Delete ${escapeHtml(fname)}" style="border:0;background:transparent;color:#c93b3b;font-weight:800;cursor:pointer;padding:0;line-height:1;">×</button>
                    </span>
                  `;
                })
                .join('')}
            </div>`
          : `<p class="muted" style="margin:4px 0;">${escapeHtml(r.fileName || 'lab-report')} (${Math.max(1, Math.round((r.sizeBytes || 0) / 1024))} KB)</p>`;

        return `
          <div style="padding:12px;border:1px solid #d5e4e5;border-radius:12px;background:#fff;">
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
              <strong>${escapeHtml(r.bookingCode)} · ${escapeHtml(r.patientName)}</strong>
              <span class="snav-pill">${count} file${count === 1 ? '' : 's'}</span>
            </div>
            <p class="muted" style="margin:3px 0 0;">Ph: ${escapeHtml(r.phone)}</p>
            ${filesHtml}
            <div class="btn-row" style="margin-top:8px;">
              <button class="btn btn-outline btn-sm" type="button" data-rpt-add-more="${escapeHtml(r.id)}">+ Add More</button>
              <a class="btn btn-outline btn-sm" href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">Open Link</a>
              <a class="btn btn-primary btn-sm" href="${escapeHtml(buildWhatsappUrl(r.phone, waMsg))}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
              <button class="btn btn-danger-ghost btn-sm" type="button" data-rpt-del="${escapeHtml(r.id)}">Delete All</button>
            </div>
          </div>
        `;
      })
      .join('');
  } catch (err) {
    listEl.innerHTML = `<p class="form-error">Could not load reports: ${escapeHtml(err.message || err)}</p>`;
  }
}

function bindReportEvents() {
  const saved = loadSavedCfg();
  if (saved) {
    $('rptApiKeyInput').value = saved.apiKey || '';
    $('rptAppIdInput').value = saved.appId || '';
    initFirebaseFromCfg(saved);
  }

  $('rptFirebaseConfigForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const apiKey = $('rptApiKeyInput').value.trim();
    const appId = $('rptAppIdInput').value.trim();
    if (!apiKey || !appId) {
      setAuthError('Enter both Firebase Web API Key and Web App ID.');
      return;
    }
    const cfg = { apiKey, appId };
    localStorage.setItem(STORAGE_FB_CFG_KEY, JSON.stringify(cfg));
    window.location.reload();
  });

  $('rptClearConfigBtn').addEventListener('click', () => {
    localStorage.removeItem(STORAGE_FB_CFG_KEY);
    window.location.reload();
  });

  $('rptGoogleSignInBtn').addEventListener('click', async () => {
    setAuthError('');
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      setAuthError(
        `Google Sign-In failed: ${err.message || err}. Make sure sultanganjlab.online is added in Firebase Console → Authentication → Settings → Authorized domains.`
      );
    }
  });

  $('rptSignOutBtn').addEventListener('click', () => signOut(auth));
  $('rptRefreshOrdersBtn').addEventListener('click', refreshWebBookings);
  $('rptRefreshReportsBtn').addEventListener('click', refreshUploadedReports);
  const rxRefreshBtn = $('rptRefreshRxBtn');
  if (rxRefreshBtn) rxRefreshBtn.addEventListener('click', refreshPrescriptions);
  $('rptFileInput').addEventListener('change', (e) => {
    const errEl = $('rptUploadError');
    errEl.classList.add('hidden');
    const incoming = Array.from(e.target.files || []);
    if (incoming.length === 0) return;
    if (selectedFiles.length + incoming.length > MAX_FILES_PER_REPORT) {
      errEl.textContent = `Maximum ${MAX_FILES_PER_REPORT} files allowed per booking.`;
      errEl.classList.remove('hidden');
      const allowed = Math.max(0, MAX_FILES_PER_REPORT - selectedFiles.length);
      selectedFiles = selectedFiles.concat(incoming.slice(0, allowed));
    } else {
      selectedFiles = selectedFiles.concat(incoming);
    }
    e.target.value = '';
    renderSelectedFiles();
  });

  $('rptSelectedFilesList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rpt-remove-selected]');
    if (!btn) return;
    const idx = Number(btn.dataset.rptRemoveSelected);
    if (Number.isInteger(idx) && idx >= 0 && idx < selectedFiles.length) {
      selectedFiles.splice(idx, 1);
      renderSelectedFiles();
    }
  });

  $('rptResetFormBtn').addEventListener('click', () => {
    $('rptUploadForm').reset();
    $('rptBookingDocId').value = '';
    $('rptCustomId').value = '';
    selectedFiles = [];
    renderSelectedFiles();
    $('rptUploadError').classList.add('hidden');
  });

  $('rptWebBookingsList').addEventListener('click', (e) => {
    const billBtn = e.target.closest('[data-rpt-order-bill]');
    if (billBtn) {
      const order = cachedOrders.find((o) => o.id === billBtn.dataset.rptOrderBill);
      if (order && typeof window.SULTANGANJ_OPEN_BILL === 'function') {
        window.SULTANGANJ_OPEN_BILL(order);
      }
      return;
    }
    const btn = e.target.closest('[data-rpt-pick-order]');
    if (!btn) return;
    const order = cachedOrders.find((o) => o.id === btn.dataset.rptPickOrder);
    if (!order) return;
    $('rptBookingDocId').value = order.id;
    $('rptCustomId').value = order.reportId || order.reportKey || '';
    $('rptBookingCode').value = order.bookingCode || '';
    $('rptPatientName').value = order.patientName || '';
    $('rptPhone').value = String(order.phone || '').replace(/\D/g, '').slice(0, 15);
    $('rptTestsSummary').value = order.testsSummary || '';
    $('rptNotes').value = '';
    $('rptBookingCode').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  $('rptWebBookingsList').addEventListener('change', async (e) => {
    const id = e.target.dataset?.rptOrderPay;
    if (!id || !db) return;
    try {
      await updateDoc(doc(db, 'web_bookings', id), {
        paymentStatus: e.target.value,
        updatedAt: serverTimestamp(),
      });
      const ord = cachedOrders.find((o) => o.id === id);
      if (ord) ord.paymentStatus = e.target.value;
      await refreshWebBookings();
    } catch (err) {
      setAuthError(`Could not update payment status: ${err.message || err}`);
    }
  });

  const rxListEl = $('rptPrescriptionsList');
  if (rxListEl) {
    rxListEl.addEventListener('click', async (e) => {
      const prevBtn = e.target.closest('[data-rx-preview]');
      if (prevBtn) {
        const rx = cachedPrescriptions.find((x) => x.id === prevBtn.dataset.rxPreview);
        if (rx && rx.dataBase64) {
          const url = base64ToBlobUrl(rx.dataBase64, rx.mimeType || 'image/jpeg');
          window.open(url, '_blank', 'noopener,noreferrer');
          setTimeout(() => URL.revokeObjectURL(url), 60000);
        }
        return;
      }
      const stBtn = e.target.closest('[data-rx-status]');
      if (stBtn) {
        const [rxId, status] = String(stBtn.dataset.rxStatus).split('|');
        if (!rxId || !status) return;
        try {
          await updateDoc(doc(db, 'prescriptions', rxId), { status, updatedAt: serverTimestamp() });
          await refreshPrescriptions();
        } catch (err) {
          setAuthError(`Could not update prescription: ${err.message || err}`);
        }
        return;
      }
      const delBtn = e.target.closest('[data-rx-del]');
      if (delBtn) {
        if (!confirm('Delete this prescription permanently?')) return;
        try {
          await deleteDoc(doc(db, 'prescriptions', delBtn.dataset.rxDel));
          await refreshPrescriptions();
        } catch (err) {
          setAuthError(`Could not delete prescription: ${err.message || err}`);
        }
      }
    });
  }

  $('rptUploadedList').addEventListener('click', async (e) => {
    const addMoreBtn = e.target.closest('[data-rpt-add-more]');
    if (addMoreBtn) {
      const rpt = cachedReports.find((r) => r.id === addMoreBtn.dataset.rptAddMore);
      if (!rpt) return;
      $('rptBookingDocId').value = '';
      $('rptCustomId').value = rpt.id;
      $('rptBookingCode').value = rpt.bookingCode || '';
      $('rptPatientName').value = rpt.patientName || '';
      $('rptPhone').value = String(rpt.phone || '').replace(/\D/g, '').slice(0, 15);
      $('rptTestsSummary').value = rpt.testsSummary || '';
      $('rptNotes').value = rpt.notes || '';
      $('rptBookingCode').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const delFileBtn = e.target.closest('[data-rpt-del-file]');
    if (delFileBtn) {
      const [reportId, fileId] = String(delFileBtn.dataset.rptDelFile).split('|');
      if (!reportId || !fileId) return;
      if (!confirm('Delete this report file?')) return;
      try {
        await deleteDoc(doc(db, 'reports', reportId, 'files', fileId));
        const rptRef = doc(db, 'reports', reportId);
        const rptSnap = await getDoc(rptRef);
        if (rptSnap.exists()) {
          const data = rptSnap.data();
          const curIds = Array.isArray(data.fileIds) ? data.fileIds : [];
          const curNames = Array.isArray(data.fileNames) ? data.fileNames : [];
          const nextIds = [];
          const nextNames = [];
          curIds.forEach((fid, idx) => {
            if (fid !== fileId) {
              nextIds.push(fid);
              nextNames.push(curNames[idx] || `Report ${nextIds.length}`);
            }
          });
          if (nextIds.length === 0) {
            await deleteDoc(rptRef);
          } else {
            const payload = {
              bookingCode: data.bookingCode,
              patientName: data.patientName,
              phone: data.phone,
              fileCount: nextIds.length,
              fileIds: nextIds,
              fileNames: nextNames,
              createdAt: data.createdAt,
              updatedAt: serverTimestamp(),
            };
            if (data.testsSummary) payload.testsSummary = data.testsSummary;
            if (data.notes) payload.notes = data.notes;
            await setDoc(rptRef, payload);
          }
        }
        await refreshUploadedReports();
      } catch (err) {
        setAuthError(`Could not delete file: ${err.message || err}`);
      }
      return;
    }

    const btn = e.target.closest('[data-rpt-del]');
    if (!btn) return;
    const id = btn.dataset.rptDel;
    if (!confirm('Delete this entire report bundle and all its files?')) return;
    try {
      const rptObj = cachedReports.find((r) => r.id === id);
      const filesSnap = await getDocs(collection(db, 'reports', id, 'files'));
      await Promise.all(filesSnap.docs.map((fd) => deleteDoc(fd.ref)));
      await deleteDoc(doc(db, 'reports', id));
      if (rptObj?.bookingCode && rptObj?.phone) {
        const lookupId = await computeReportLookupId(rptObj.bookingCode, rptObj.phone);
        if (lookupId) {
          try {
            await deleteDoc(doc(db, 'report_lookups', lookupId));
          } catch {
            // Lookup doc may not exist for older uploads
          }
        }
      }
      await refreshUploadedReports();
    } catch (err) {
      setAuthError(`Could not delete report: ${err.message || err}`);
    }
  });

  $('rptUploadForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = $('rptUploadError');
    errEl.classList.add('hidden');
    const submitBtn = $('rptUploadSubmitBtn');

    const bookingDocId = $('rptBookingDocId').value.trim();
    const existingReportId = $('rptCustomId').value.trim();
    const bookingCode = $('rptBookingCode').value.trim().slice(0, 30);
    const patientName = $('rptPatientName').value.trim().slice(0, 60);
    const phone = $('rptPhone').value.replace(/\D/g, '').slice(0, 15);
    const testsSummary = $('rptTestsSummary').value.trim().slice(0, 500);
    const notes = $('rptNotes').value.trim().slice(0, 300);

    if (bookingCode.length < 2 || patientName.length < 2 || !/^\d{10,15}$/.test(phone)) {
      errEl.textContent = 'Enter valid Booking ID, Patient Name, and 10-digit mobile number.';
      errEl.classList.remove('hidden');
      return;
    }
    if (selectedFiles.length === 0) {
      errEl.textContent = 'Please select at least 1 PDF or image report file.';
      errEl.classList.remove('hidden');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = `Uploading 0/${selectedFiles.length}…`;
    try {
      const preparedList = [];
      for (const file of selectedFiles) {
        preparedList.push(await prepareReportFile(file));
      }

      const reportId = /^[a-zA-Z0-9_-]{16,64}$/.test(existingReportId) ? existingReportId : generateReportId();
      const reportRef = doc(db, 'reports', reportId);
      const existingSnap = await getDoc(reportRef);

      let fileIds = [];
      let fileNames = [];
      let createdAtVal = serverTimestamp();

      if (existingSnap.exists()) {
        const ex = existingSnap.data();
        if (ex.createdAt) createdAtVal = ex.createdAt;
        if (Array.isArray(ex.fileIds) && ex.fileIds.length > 0) {
          fileIds = [...ex.fileIds];
          fileNames = Array.isArray(ex.fileNames) ? [...ex.fileNames] : ex.fileIds.map((_, i) => `Report ${i + 1}`);
        } else if (ex.dataBase64) {
          // Migrate legacy single-file report into subcollection before appending
          const legacyId = 'f_legacy';
          const legacyRef = doc(db, 'reports', reportId, 'files', legacyId);
          await setDoc(legacyRef, {
            fileName: String(ex.fileName || 'lab-report').slice(0, 120),
            mimeType: ex.mimeType || 'application/pdf',
            dataBase64: ex.dataBase64,
            sizeBytes: Number(ex.sizeBytes) || Math.round(ex.dataBase64.length * 0.75),
            createdAt: createdAtVal,
            updatedAt: serverTimestamp(),
          });
          fileIds = [legacyId];
          fileNames = [String(ex.fileName || 'lab-report').slice(0, 120)];
        }
      }

      if (fileIds.length + preparedList.length > MAX_FILES_PER_REPORT) {
        throw new Error(
          `This booking already has ${fileIds.length} file(s). Max ${MAX_FILES_PER_REPORT} files allowed per booking.`
        );
      }

      for (let i = 0; i < preparedList.length; i += 1) {
        const prepared = preparedList[i];
        submitBtn.textContent = `Uploading ${i + 1}/${preparedList.length}…`;
        const fileId = generateFileId();
        await setDoc(doc(db, 'reports', reportId, 'files', fileId), {
          fileName: prepared.fileName,
          mimeType: prepared.mimeType,
          dataBase64: prepared.base64,
          sizeBytes: prepared.sizeBytes,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        fileIds.push(fileId);
        fileNames.push(prepared.fileName);
      }

      const payload = {
        bookingCode,
        patientName,
        phone,
        fileCount: fileIds.length,
        fileIds,
        fileNames,
        createdAt: createdAtVal,
        updatedAt: serverTimestamp(),
      };
      if (testsSummary) payload.testsSummary = testsSummary;
      if (notes) payload.notes = notes;

      await setDoc(reportRef, payload);
      const lookupId = await computeReportLookupId(bookingCode, phone);
      if (lookupId) {
        await setDoc(doc(db, 'report_lookups', lookupId), {
          reportId,
          bookingCode,
          updatedAt: serverTimestamp(),
        });
      }
      if (bookingDocId) {
        await updateDoc(doc(db, 'web_bookings', bookingDocId), {
          status: 'REPORT_READY',
          reportId,
          updatedAt: serverTimestamp(),
        });
      }

      const link = buildReportLink(reportId);
      const waMsg = `Namaste ${patientName}, Sultanganj Labs se aapki diagnostic report${fileIds.length > 1 ? 's' : ''} (${bookingCode}) ready hai. View / Download link: ${link}`;
      const doneBox = $('rptLastUploadedBox');
      doneBox.classList.remove('hidden');
      doneBox.innerHTML = `
        <strong>${preparedList.length} report file${preparedList.length === 1 ? '' : 's'} uploaded!</strong> Total in booking: <strong>${fileIds.length}</strong> · ID: <code>${escapeHtml(reportId)}</code>
        <div class="btn-row" style="margin-top:8px;">
          <a class="btn btn-primary btn-sm" href="${escapeHtml(buildWhatsappUrl(phone, waMsg))}" target="_blank" rel="noopener noreferrer">Send Link on WhatsApp</a>
          <a class="btn btn-outline btn-sm" href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">Preview Reports</a>
        </div>
      `;

      $('rptUploadForm').reset();
      $('rptBookingDocId').value = '';
      $('rptCustomId').value = '';
      selectedFiles = [];
      renderSelectedFiles();
      await Promise.all([refreshWebBookings(), refreshUploadedReports()]);
    } catch (err) {
      errEl.textContent = err.message || 'Upload failed. Please check file size and connection.';
      errEl.classList.remove('hidden');
    } finally {
      submitBtn.disabled = false;
      renderSelectedFiles();
    }
  });
}

if (document.getElementById('panel-reports')) {
  bindReportEvents();
}
