window.AdminViews = window.AdminViews || {};
window.AdminViews.akun = {
  async render(container) {
    const state = window.AdminState;
    let currentLogCat = "semua";

    container.innerHTML = `
      <section class="chamfer-card">
        <div class="card-inner">
          <span class="label-muted">INFO SESI ADMIN</span>
          <div class="info-row"><span class="info-key">Role</span><span class="info-val">Super Admin</span></div>
          <div class="info-row"><span class="info-key">Email</span><span class="info-val" id="sessionEmailInfo">-</span></div>
          <div class="info-row"><span class="info-key">Auth</span><span class="info-val" style="color:#4ade80;">Aktif (Supabase Auth)</span></div>
          <div class="info-row"><span class="info-key">Database</span><span class="info-val">rjiyfdllgmwbrcdpwydd</span></div>
          <div class="info-row"><span class="info-key">Perangkat</span><span class="info-val" id="sessionDeviceInfo">-</span></div>
        </div>
      </section>

      <section class="chamfer-card">
        <div class="card-inner">
          <span class="label-muted">GANTI PASSWORD ADMIN (SUPABASE AUTH)</span>
          <input type="password" class="input-field" id="newPassInput" placeholder="Password baru (min. 6 karakter)..." style="margin-bottom:10px;" />
          <button type="button" class="btn-primary" id="btnChangePass">SIMPAN PASSWORD BARU</button>
        </div>
      </section>

      <section class="chamfer-card">
        <div class="card-inner">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">
            <span class="label-muted" style="margin-bottom:0;">RIWAYAT LOGIN &amp; TINDAKAN</span>
            <button type="button" class="btn-sm" id="btnReloadLogs" style="padding:5px 8px;font-size:8px;">REFRESH</button>
          </div>
          <div class="filter-row" id="logFilters">
            <button type="button" class="filter-chip active" data-cat="semua">Semua</button>
            <button type="button" class="filter-chip" data-cat="login">Login</button>
            <button type="button" class="filter-chip" data-cat="key">Key</button>
            <button type="button" class="filter-chip" data-cat="sistem">Sistem</button>
          </div>
          <div class="log-scroll" id="adminLogList"><div class="empty-msg">Memuat riwayat log...</div></div>
        </div>
      </section>

      <section class="chamfer-card">
        <div class="card-inner">
          <span class="label-muted">SESI &amp; KEAMANAN</span>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <button type="button" class="btn-secondary" id="btnRefreshAll">REFRESH KONEKSI SUPABASE</button>
            <button type="button" class="btn-danger-full" id="btnLogoutAkun">KELUAR DARI ADMIN PANEL</button>
          </div>
        </div>
      </section>
    `;

    document.getElementById("sessionEmailInfo").textContent = (authSession && authSession.user && authSession.user.email) ? authSession.user.email : "-";
    document.getElementById("sessionDeviceInfo").textContent = getDeviceSummary();

    const renderLogs = () => {
      const el = document.getElementById("adminLogList");
      if (!el) return;
      const filtered = currentLogCat === "semua" ? state.logs : state.logs.filter(l => String(l.kategori || "").toLowerCase() === currentLogCat);
      if (!filtered.length) { el.innerHTML = `<div class="empty-msg">Belum ada riwayat pada kategori ini.</div>`; return; }
      el.innerHTML = filtered.map(item => {
        const aksi = String(item.aksi || "-");
        let cls = "";
        if (aksi === "LOGIN_OK" || aksi === "GANTI_PASS") cls = "login";
        else if (aksi === "LOGIN_GAGAL" || aksi.includes("HAPUS") || aksi === "LOGOUT" || aksi === "TOLAK_SALDO") cls = "warn";
        else if (item.kategori === "key") cls = "key";
        return `<div class="log-item"><div class="log-head"><span class="log-aksi ${cls}">${escapeHtml(aksi)}</span><span class="log-time">${formatDate(item.created_at)}</span></div><div class="log-body">${escapeHtml(item.detail || "-")}</div><div class="log-device">${escapeHtml(item.device_info || "-")}</div></div>`;
      }).join("");
    };

    const loadLogs = async () => {
      const res = await authFetch(`${SUPABASE_URL}/rest/v1/admin_logs?select=*&order=created_at.desc&limit=50`);
      if (res.ok) state.logs = await res.json();
      renderLogs();
    };

    document.querySelectorAll("#logFilters .filter-chip").forEach(btn => btn.addEventListener("click", () => {
      document.querySelectorAll("#logFilters .filter-chip").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentLogCat = btn.dataset.cat;
      renderLogs();
    }));
    document.getElementById("btnReloadLogs").addEventListener("click", async () => { await loadLogs(); showToast("Riwayat log diperbarui!"); });
    document.getElementById("btnRefreshAll").addEventListener("click", async () => {
      await Promise.all([loadCommonSettings(), loadPendingBadge(), loadLogs()]);
      showToast("Koneksi & log diperbarui!");
    });
    document.getElementById("btnLogoutAkun").addEventListener("click", doLogout);
    document.getElementById("btnChangePass").addEventListener("click", async () => {
      const newP = document.getElementById("newPassInput").value.trim();
      if (newP.length < 6) { showToast("Password baru minimal 6 karakter!"); return; }
      const btn = document.getElementById("btnChangePass");
      btn.disabled = true;
      try {
        const res = await authFetch(`${SUPABASE_URL}/auth/v1/user`, { method: "PUT", body: JSON.stringify({ password: newP }) });
        if (res.ok) {
          document.getElementById("newPassInput").value = "";
          await logAdminAction("GANTI_PASS", "login", "Password akun Supabase Auth diperbarui");
          await loadLogs();
          showToast("Password admin berhasil diganti!");
        } else showToast("Gagal ganti password!");
      } finally {
        btn.disabled = false;
      }
    });

    await loadLogs();
  },
};
