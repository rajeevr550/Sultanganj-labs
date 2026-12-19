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

let auth = null;
let db = null;
let isAdminVerified = false;
let cloudConfigVersion = 0;
let cachedOrders = [];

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

function buildReportLink(reportId) {
  return `https://sultanganjlab.online/#report=${encodeURIComponent(reportId)}`;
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
  await Promise.all([fetchCloudSiteConfig(), refreshWebBookings(), refreshUploadedReports()]);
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
        return `
          <div style="padding:12px;border:1px solid #d5e4e5;border-radius:12px;background:#fff;">
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
              <strong>${escapeHtml(o.bookingCode)} · ${escapeHtml(o.patientName)}</strong>
              <span class="snav-pill ${ready ? '' : 'coral'}">${escapeHtml(o.status || 'NEW')}</span>
            </div>
            <p class="muted" style="margin:4px 0;">Ph: ${escapeHtml(o.phone)} · ₹${Number(o.totalAmount) || 0} · ${escapeHtml(o.testsSummary)}</p>
            <div class="btn-row" style="margin-top:8px;">
              <button class="btn btn-primary btn-sm" type="button" data-rpt-pick-order="${escapeHtml(o.id)}">${ready ? 'Replace Report' : 'Upload Report'}</button>
              ${ready && link ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(buildWhatsappUrl(o.phone, `Namaste ${o.patientName}, Sultanganj Labs se aapki report (${o.bookingCode}) ready hai. Download link: ${link}`))}" target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>` : ''}
            </div>
          </div>
        `;
      })
      .join('');
  } catch (err) {
    listEl.innerHTML = `<p class="form-error">Could not load bookings: ${escapeHtml(err.message || err)}</p>`;
  }
}

async function refreshUploadedReports() {
  if (!db) return;
  const listEl = $('rptUploadedList');
  listEl.innerHTML = '<p class="muted">Loading uploaded reports…</p>';
  try {
    const snap = await getDocs(collection(db, 'reports'));
    const reports = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    reports.sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0));
    if (reports.length === 0) {
      listEl.innerHTML = '<p class="muted">No reports uploaded yet.</p>';
      return;
    }
    listEl.innerHTML = reports
      .map((r) => {
        const link = buildReportLink(r.id);
        const waMsg = `Namaste ${r.patientName}, Sultanganj Labs se aapki diagnostic report (${r.bookingCode}) ready hai. Open / Download: ${link}`;
        return `
          <div style="padding:12px;border:1px solid #d5e4e5;border-radius:12px;background:#fff;">
            <strong>${escapeHtml(r.bookingCode)} · ${escapeHtml(r.patientName)}</strong>
            <p class="muted" style="margin:4px 0;">${escapeHtml(r.fileName)} (${Math.max(1, Math.round((r.sizeBytes || 0) / 1024))} KB) · Ph: ${escapeHtml(r.phone)}</p>
            <div class="btn-row" style="margin-top:8px;">
              <a class="btn btn-outline btn-sm" href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">Open Link</a>
              <a class="btn btn-primary btn-sm" href="${escapeHtml(buildWhatsappUrl(r.phone, waMsg))}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
              <button class="btn btn-danger-ghost btn-sm" type="button" data-rpt-del="${escapeHtml(r.id)}">Delete</button>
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
  $('rptResetFormBtn').addEventListener('click', () => {
    $('rptUploadForm').reset();
    $('rptBookingDocId').value = '';
    $('rptCustomId').value = '';
    $('rptUploadError').classList.add('hidden');
  });

  $('rptWebBookingsList').addEventListener('click', (e) => {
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

  $('rptUploadedList').addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-rpt-del]');
    if (!btn) return;
    const id = btn.dataset.rptDel;
    if (!confirm('Delete this uploaded report?')) return;
    try {
      await deleteDoc(doc(db, 'reports', id));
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
    const file = $('rptFileInput').files?.[0];

    if (bookingCode.length < 2 || patientName.length < 2 || !/^\d{10,15}$/.test(phone)) {
      errEl.textContent = 'Enter valid Booking ID, Patient Name, and 10-digit mobile number.';
      errEl.classList.remove('hidden');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Uploading…';
    try {
      const prepared = await prepareReportFile(file);
      const reportId = /^[a-zA-Z0-9_-]{16,64}$/.test(existingReportId) ? existingReportId : generateReportId();
      const reportRef = doc(db, 'reports', reportId);
      const existingSnap = await getDoc(reportRef);
      const payload = {
        bookingCode,
        patientName,
        phone,
        fileName: prepared.fileName,
        mimeType: prepared.mimeType,
        dataBase64: prepared.base64,
        sizeBytes: prepared.sizeBytes,
        createdAt: existingSnap.exists() ? existingSnap.data().createdAt : serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (testsSummary) payload.testsSummary = testsSummary;
      if (notes) payload.notes = notes;

      await setDoc(reportRef, payload);
      if (bookingDocId) {
        await updateDoc(doc(db, 'web_bookings', bookingDocId), {
          status: 'REPORT_READY',
          reportId,
          updatedAt: serverTimestamp(),
        });
      }

      const link = buildReportLink(reportId);
      const waMsg = `Namaste ${patientName}, Sultanganj Labs se aapki diagnostic report (${bookingCode}) ready hai. View / Download link: ${link}`;
      const doneBox = $('rptLastUploadedBox');
      doneBox.classList.remove('hidden');
      doneBox.innerHTML = `
        <strong>Report uploaded!</strong> ID: <code>${escapeHtml(reportId)}</code>
        <div class="btn-row" style="margin-top:8px;">
          <a class="btn btn-primary btn-sm" href="${escapeHtml(buildWhatsappUrl(phone, waMsg))}" target="_blank" rel="noopener noreferrer">Send Link on WhatsApp</a>
          <a class="btn btn-outline btn-sm" href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">Preview Report</a>
        </div>
      `;

      $('rptUploadForm').reset();
      $('rptBookingDocId').value = '';
      $('rptCustomId').value = '';
      await Promise.all([refreshWebBookings(), refreshUploadedReports()]);
    } catch (err) {
      errEl.textContent = err.message || 'Upload failed. Please check file size and connection.';
      errEl.classList.remove('hidden');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Upload Report & Notify Customer';
    }
  });
}

if (document.getElementById('panel-reports')) {
  bindReportEvents();
}
