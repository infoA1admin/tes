const SUPABASE_URL = "https://rjiyfdllgmwbrcdpwydd.supabase.co";
const SUPABASE_KEY = "sb_publishable_fPO3MmJEPo-uww8NnP1BSA_gVxm1ojd";
const DEFAULT_THEME_COLOR = "#a855f7";
const AUTH_STORAGE_KEY = "infoa1_auth_session";
const ADMIN_SESSION_ID_KEY = "infoa1_admin_session_id";
const IDLE_MENIT = 15;
const IDLE_MS = IDLE_MENIT * 60 * 1000;
const SESSION_CHECK_MS = 30 * 1000;

const PACKAGE_PRICES = {
  "6 JAM": 3000,
  "3 HARI": 8000,
  "7 HARI": 15000,
};

let authSession = null;
let pendingCount = 0;
let _lastActivity = Date.now();
let _adaInteraksiBaru = false;
let _sessionGuardTimer = null;

function _catatAktivitas() {
  _lastActivity = Date.now();
  _adaInteraksiBaru = true;
}

["click", "keydown", "scroll", "touchstart", "mousemove"].forEach(evt => {
  window.addEventListener(evt, _catatAktivitas, { passive: true });
});

let settingsState = {
  android_maintenance: false,
  ios_maintenance: false,
  theme_color: DEFAULT_THEME_COLOR,
  brand_name: "INFO A1",
  brand_logo_text: "A1",
  brand_logo_url: "",
  android_icon_url: "",
  android_name: "CEB - CBT Exam Browser",
  android_bio: "Platform aktif: Android (CEB)",
  android_url: "",
  ios_icon_url: "",
  ios_name: "SEB - Safe Exam Browser",
  ios_bio: "Platform aktif: iOS / iPhone (.seb)",
  ios_url: "",
  web2_icon_url: "",
  web2_name: "CEB - CBT Exam Browser",
  web2_bio: "Platform aktif: Android (CEB)",
  web2_url: "",
  wa_url: "",
  qris_url: "",
  notifications: [],
};

window.AdminState = {
  profiles: [],
  keys: [],
  transfers: [],
  permintaan: [],
  logs: [],
  selectedKeys: new Set(),
  profileMap: {},
};

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
}

function formatRp(num) {
  return "Rp" + Number(num || 0).toLocaleString("id-ID");
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDate(iso) {
  if (!iso) return "-";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "-";
  return dt.toLocaleString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function adjustHex(hex, amount) {
  const clean = (hex || DEFAULT_THEME_COLOR).replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return hex;
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0x0000ff) + amount));
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function hexToRgba(hex, alpha) {
  const clean = (hex || DEFAULT_THEME_COLOR).replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return `rgba(168,85,247,${alpha})`;
  const num = parseInt(clean, 16);
  return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
}

function applyThemeColor(hex) {
  const valid = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : DEFAULT_THEME_COLOR;
  const root = document.documentElement.style;
  root.setProperty("--accent", valid);
  root.setProperty("--accent-light", adjustHex(valid, 28));
  root.setProperty("--accent-dark", adjustHex(valid, -28));
  root.setProperty("--accent-soft", hexToRgba(valid, 0.18));
  root.setProperty("--accent-glow", hexToRgba(valid, 0.45));
  const p = document.getElementById("themeColorPicker");
  const h = document.getElementById("themeColorHex");
  if (p) p.value = valid;
  if (h) h.value = valid;
}

function renderThumb(el, url, fallback) {
  if (!el) return;
  if (url) el.innerHTML = `<img src="${escapeHtml(url)}" alt="preview" />`;
  else el.textContent = fallback;
}

function stopSessionGuard() {
  if (_sessionGuardTimer) {
    clearInterval(_sessionGuardTimer);
    _sessionGuardTimer = null;
  }
}

function loadStoredSession() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.access_token) return parsed;
  } catch (_) {}
  return null;
}

function saveSession(sessionObj) {
  authSession = sessionObj;
  if (sessionObj) localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionObj));
  else {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(ADMIN_SESSION_ID_KEY);
    stopSessionGuard();
  }
}

function getAuthHeaders(extra = {}) {
  const token = (authSession && authSession.access_token) ? authSession.access_token : SUPABASE_KEY;
  return {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    ...extra,
  };
}

function getDeviceSummary() {
  const ua = navigator.userAgent || "";
  let os = "Unknown OS";
  if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Mac OS/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";
  let browser = "Browser";
  if (/Edg/i.test(ua)) browser = "Edge";
  else if (/Chrome/i.test(ua)) browser = "Chrome";
  else if (/Safari/i.test(ua)) browser = "Safari";
  else if (/Firefox/i.test(ua)) browser = "Firefox";
  return `${browser} • ${os}`;
}

async function refreshAuthSession() {
  if (!authSession || !authSession.refresh_token) return false;
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: authSession.refresh_token }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    if (data && data.access_token) {
      saveSession(data);
      return true;
    }
  } catch (_) {}
  return false;
}

async function authFetch(url, options = {}) {
  const makeHeaders = () => getAuthHeaders(options.headers || {});
  let res = await fetch(url, { ...options, headers: makeHeaders() });
  if (res.status === 401 && authSession && authSession.refresh_token) {
    const refreshed = await refreshAuthSession();
    if (refreshed) res = await fetch(url, { ...options, headers: makeHeaders() });
  }
  return res;
}

async function rpcCall(fnName, bodyObj) {
  const res = await authFetch(`${SUPABASE_URL}/rest/v1/rpc/${fnName}`, {
    method: "POST",
    body: JSON.stringify(bodyObj || {}),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error((data && (data.message || data.error)) || `HTTP ${res.status}`);
  return data;
}

async function klaimSesiAdmin() {
  const sessionId = await rpcCall("klaim_sesi_login", {
    p_device: getDeviceSummary(),
    p_timeout_menit: IDLE_MENIT,
  });
  localStorage.setItem(ADMIN_SESSION_ID_KEY, sessionId);
  _lastActivity = Date.now();
  _adaInteraksiBaru = false;
  return sessionId;
}

async function paksaLogoutAdmin(pesan) {
  stopSessionGuard();
  const sid = localStorage.getItem(ADMIN_SESSION_ID_KEY);
  if (sid && authSession && authSession.access_token) {
    try { await rpcCall("hapus_sesi_login", { p_session_id: sid }); } catch (_) {}
    try {
      await fetch(`${SUPABASE_URL}/auth/v1/logout`, { method: "POST", headers: getAuthHeaders() });
    } catch (_) {}
  }
  saveSession(null);
  sessionStorage.removeItem("infoa1_admin_ok");
  window.AdminState.profiles = [];
  window.AdminState.keys = [];
  window.AdminState.transfers = [];
  window.AdminState.permintaan = [];
  window.AdminState.logs = [];
  window.AdminState.selectedKeys.clear();
  if (pesan) alert(pesan);
  if (typeof window.showAdminLoginShell === "function") {
    window.location.hash = "";
    window.showAdminLoginShell();
  }
}

async function validasiSesiAdmin() {
  if (!authSession) return false;
  const sid = localStorage.getItem(ADMIN_SESSION_ID_KEY);
  if (!sid) {
    await paksaLogoutAdmin("Sesi admin tidak ditemukan. Silakan login ulang.");
    return false;
  }
  if (Date.now() - _lastActivity >= IDLE_MS) {
    await paksaLogoutAdmin("Tidak ada aktivitas selama 15 menit. Sesi admin berakhir.");
    return false;
  }
  const perluPerpanjang = _adaInteraksiBaru;
  _adaInteraksiBaru = false;
  try {
    const data = await rpcCall("cek_dan_perpanjang_sesi", {
      p_session_id: sid,
      p_timeout_menit: IDLE_MENIT,
      p_perpanjang: perluPerpanjang,
    });
    if (!data || !data.valid) {
      const pesan = (data && data.reason === "KICKED")
        ? "Akun admin login di perangkat lain. Sesi ini dikeluarkan."
        : "Sesi admin sudah habis (15 menit tanpa aktivitas). Silakan login ulang.";
      await paksaLogoutAdmin(pesan);
      return false;
    }
    return true;
  } catch (_) {
    return false;
  }
}

function mulaiSessionGuardAdmin() {
  stopSessionGuard();
  _lastActivity = Date.now();
  _adaInteraksiBaru = false;
  validasiSesiAdmin();
  _sessionGuardTimer = setInterval(validasiSesiAdmin, SESSION_CHECK_MS);
}

async function logAdminAction(aksi, kategori, detail) {
  if (!authSession || !authSession.access_token) return;
  try {
    await authFetch(`${SUPABASE_URL}/rest/v1/admin_logs`, {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        aksi,
        kategori,
        detail: detail || "",
        device_info: getDeviceSummary(),
      }),
    });
  } catch (_) {}
}

async function verifyAdminRole(session) {
  const uid = session && session.user && session.user.id;
  const token = session && session.access_token;
  if (!uid || !token) return false;
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(uid)}&select=role`,
      { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` } }
    );
    if (!res.ok) return false;
    const rows = await res.json();
    return Array.isArray(rows) && rows.length > 0 && rows[0].role === "admin";
  } catch (_) {
    return false;
  }
}

async function doLogout() {
  await logAdminAction("LOGOUT", "login", "Keluar dari panel admin");
  await paksaLogoutAdmin();
}

function applyBrandAndTheme() {
  applyThemeColor(settingsState.theme_color || DEFAULT_THEME_COLOR);
  const bText = settingsState.brand_logo_text || "A1";
  const bName = settingsState.brand_name || "INFO A1";
  const bUrl = settingsState.brand_logo_url || "";
  renderThumb(document.getElementById("topBrandLogo"), bUrl, bText);
  renderThumb(document.getElementById("loginBrandLogo"), bUrl, bText);
  const tn = document.getElementById("topBrandName");
  const ln = document.getElementById("loginBrandName");
  if (tn) tn.textContent = bName;
  if (ln) ln.textContent = bName;
}

async function loadCommonSettings() {
  try {
    const res = await authFetch(`${SUPABASE_URL}/rest/v1/pengaturan_sistem?id=eq.1&select=*`);
    if (!res.ok) return;
    const rows = await res.json();
    if (Array.isArray(rows) && rows.length > 0) {
      settingsState = { ...settingsState, ...rows[0] };
      if (!Array.isArray(settingsState.notifications)) settingsState.notifications = [];
      applyBrandAndTheme();
    }
  } catch (_) {}
}

function syncPendingBadgeUI() {
  const count = Number(pendingCount || 0);
  const topBadge = document.getElementById("menuPendingBadge");
  const drawerBadge = document.getElementById("drawerPendingCount");
  if (drawerBadge) drawerBadge.textContent = String(count);
  if (topBadge) {
    topBadge.textContent = String(count);
    topBadge.classList.toggle("hidden", count === 0);
  }
}

async function loadPendingBadge() {
  try {
    const res = await authFetch(`${SUPABASE_URL}/rest/v1/permintaan_saldo?select=id&status=eq.pending`);
    if (!res.ok) return;
    const rows = await res.json();
    pendingCount = Array.isArray(rows) ? rows.length : 0;
    syncPendingBadgeUI();
  } catch (_) {}
}

async function patchSettings(payload, okMsg, logAksi, logDetail) {
  try {
    const res = await authFetch(`${SUPABASE_URL}/rest/v1/pengaturan_sistem?id=eq.1`, {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error((await res.text()) || ("HTTP " + res.status));
    settingsState = { ...settingsState, ...payload };
    applyBrandAndTheme();
    if (logAksi) await logAdminAction(logAksi, "sistem", logDetail || okMsg);
    if (okMsg) showToast(okMsg);
    return true;
  } catch (err) {
    showToast("Gagal simpan: " + err.message);
    return false;
  }
}

let pendingModalAction = null;
function openConfirmModal({ title, desc, withNote = false, okLabel = "LANJUTKAN", onConfirm }) {
  document.getElementById("confirmModalTitle").textContent = title || "KONFIRMASI";
  document.getElementById("confirmModalDesc").textContent = desc || "";
  document.getElementById("confirmModalOk").textContent = okLabel;
  const noteEl = document.getElementById("confirmModalNote");
  noteEl.value = "";
  noteEl.classList.toggle("hidden", !withNote);
  pendingModalAction = onConfirm;
  document.getElementById("confirmModalBackdrop").classList.remove("hidden");
}

function closeConfirmModal() {
  pendingModalAction = null;
  document.getElementById("confirmModalBackdrop").classList.add("hidden");
}

function initAdminShellEvents() {
  if (window.__adminShellBound) return;
  window.__adminShellBound = true;

  const drawer = document.getElementById("drawerBackdrop");
  const btnOpen = document.getElementById("btnMenuOpen");
  const btnClose = document.getElementById("btnMenuClose");
  if (btnOpen && drawer) btnOpen.addEventListener("click", () => drawer.classList.remove("hidden"));
  if (btnClose && drawer) btnClose.addEventListener("click", () => drawer.classList.add("hidden"));
  if (drawer) drawer.addEventListener("click", () => drawer.classList.add("hidden"));

  document.querySelectorAll("#drawerBackdrop [data-route], #bottomNav [data-route]").forEach(el => {
    el.addEventListener("click", (e) => {
      const route = el.dataset.route;
      if (!route || typeof window.AdminNavigate !== "function") return;
      e.preventDefault();
      if (drawer) drawer.classList.add("hidden");
      window.AdminNavigate(route, true);
    });
  });

  const btnRef = document.getElementById("drawerRefreshBtn");
  if (btnRef) {
    btnRef.addEventListener("click", async () => {
      if (drawer) drawer.classList.add("hidden");
      await Promise.all([loadCommonSettings(), loadPendingBadge()]);
      const active = window.AdminCurrentRoute || "home";
      if (window.AdminViews && window.AdminViews[active] && typeof window.AdminViews[active].render === "function") {
        window.AdminViews[active].render(document.getElementById("viewContainer"));
      }
      showToast("Data diperbarui!");
    });
  }

  const btnLogout = document.getElementById("drawerLogoutBtn");
  if (btnLogout) btnLogout.addEventListener("click", doLogout);

  const btnCancel = document.getElementById("confirmModalCancel");
  const backdrop = document.getElementById("confirmModalBackdrop");
  const btnOk = document.getElementById("confirmModalOk");
  if (btnCancel) btnCancel.addEventListener("click", closeConfirmModal);
  if (backdrop) backdrop.addEventListener("click", (e) => { if (e.target.id === "confirmModalBackdrop") closeConfirmModal(); });
  if (btnOk) {
    btnOk.addEventListener("click", async () => {
      const fn = pendingModalAction;
      const note = document.getElementById("confirmModalNote").value.trim();
      closeConfirmModal();
      if (typeof fn === "function") await fn(note);
    });
  }
}
