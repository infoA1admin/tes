window.AdminViews = window.AdminViews || {};
window.AdminViews.home = {
  async render(container) {
    container.innerHTML = `
      <section class="stats-grid">
        <div class="stat-box"><div class="stat-val" id="statTotal">0</div><div class="stat-lbl">TOTAL KEY</div></div>
        <div class="stat-box"><div class="stat-val" id="statActive">0</div><div class="stat-lbl">AKTIF</div></div>
        <div class="stat-box"><div class="stat-val" id="statMaint">0/2</div><div class="stat-lbl">MAINT.</div></div>
      </section>

      <section class="chamfer-card">
        <div class="card-inner">
          <span class="label-muted">SAKLAR MAINTENANCE PLATFORM</span>
          <div class="switch-row">
            <div class="switch-info">
              <span class="switch-title">Android (CEB)</span>
              <span class="switch-sub" id="androidStatusText">Normal (terbuka untuk user)</span>
            </div>
            <button type="button" class="toggle-btn" id="toggleAndroid" aria-label="Toggle Android Maintenance"></button>
          </div>
          <div class="switch-row">
            <div class="switch-info">
              <span class="switch-title">iOS / iPhone (SEB)</span>
              <span class="switch-sub" id="iosStatusText">Normal (terbuka untuk user)</span>
            </div>
            <button type="button" class="toggle-btn" id="toggleIos" aria-label="Toggle iOS Maintenance"></button>
          </div>
        </div>
      </section>

      <section class="chamfer-card">
        <div class="card-inner">
          <span class="label-muted">NOTIFIKASI KE USER</span>
          <span class="field-label">JUDUL NOTIF</span>
          <input type="text" class="input-field" id="notifTitleInput" placeholder="Contoh: Update Link Ujian" />
          <span class="field-label">PESAN</span>
          <textarea class="textarea-field" id="notifBodyInput" placeholder="Tulis pesan untuk semua user..."></textarea>
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btnSendNotif" style="flex:1;">KIRIM NOTIF</button>
            <button type="button" class="btn-secondary" id="btnClearNotif" style="color:#f87171;border-color:#4c232f;">HAPUS SEMUA</button>
          </div>
          <div id="adminNotifList" style="margin-top:10px;"><div class="empty-msg">Belum ada notifikasi.</div></div>
        </div>
      </section>
    `;

    const renderNotifs = () => {
      const list = Array.isArray(settingsState.notifications) ? settingsState.notifications : [];
      const el = document.getElementById("adminNotifList");
      if (!el) return;
      if (!list.length) { el.innerHTML = `<div class="empty-msg">Belum ada notifikasi.</div>`; return; }
      el.innerHTML = list.map((n, idx) => `
        <div class="notif-item">
          <div class="notif-head">
            <span class="notif-title">${escapeHtml(n.title || "INFO")}</span>
            <span class="notif-time">${escapeHtml(n.time || "")}</span>
          </div>
          <div class="notif-body">${escapeHtml(n.message || "")}</div>
          <div style="margin-top:6px;text-align:right;">
            <button type="button" class="btn-sm danger" data-del-notif="${idx}" style="padding:4px 8px;font-size:8px;">HAPUS</button>
          </div>
        </div>
      `).join("");
      el.querySelectorAll("[data-del-notif]").forEach(btn => {
        btn.addEventListener("click", async () => {
          const idx = Number(btn.dataset.delNotif);
          const nextList = Array.isArray(settingsState.notifications) ? [...settingsState.notifications] : [];
          const removed = nextList[idx];
          nextList.splice(idx, 1);
          await patchSettings({ notifications: nextList }, "Notifikasi dihapus!", "HAPUS_NOTIF", `Hapus notif: ${removed ? removed.title || "-" : "-"}`);
          renderNotifs();
        });
      });
    };

    const syncMaintUI = () => {
      const aBtn = document.getElementById("toggleAndroid");
      const iBtn = document.getElementById("toggleIos");
      if (aBtn) aBtn.classList.toggle("on", !!settingsState.android_maintenance);
      if (iBtn) iBtn.classList.toggle("on", !!settingsState.ios_maintenance);
      const aTxt = document.getElementById("androidStatusText");
      const iTxt = document.getElementById("iosStatusText");
      if (aTxt) aTxt.textContent = settingsState.android_maintenance ? "ON — Dikunci (Maintenance)" : "Normal (terbuka untuk user)";
      if (iTxt) iTxt.textContent = settingsState.ios_maintenance ? "ON — Dikunci (Maintenance)" : "Normal (terbuka untuk user)";
      const count = (settingsState.android_maintenance ? 1 : 0) + (settingsState.ios_maintenance ? 1 : 0);
      const st = document.getElementById("statMaint");
      if (st) st.textContent = `${count}/2`;
    };

    syncMaintUI();
    renderNotifs();

    document.getElementById("toggleAndroid").addEventListener("click", async () => {
      const next = !settingsState.android_maintenance;
      await patchSettings({ android_maintenance: next }, `Android: ${next ? "MAINTENANCE" : "NORMAL"}`, "TOGGLE_MAINT", `Android (CEB) -> ${next ? "ON" : "OFF"}`);
      syncMaintUI();
    });

    document.getElementById("toggleIos").addEventListener("click", async () => {
      const next = !settingsState.ios_maintenance;
      await patchSettings({ ios_maintenance: next }, `iOS: ${next ? "MAINTENANCE" : "NORMAL"}`, "TOGGLE_MAINT", `iOS (SEB) -> ${next ? "ON" : "OFF"}`);
      syncMaintUI();
    });

    document.getElementById("btnSendNotif").addEventListener("click", async () => {
      const title = document.getElementById("notifTitleInput").value.trim() || "INFO A1";
      const message = document.getElementById("notifBodyInput").value.trim();
      if (!message) { showToast("Isi pesan notifikasi dulu!"); return; }
      const list = Array.isArray(settingsState.notifications) ? [...settingsState.notifications] : [];
      const time = new Date().toLocaleString("id-ID", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
      list.unshift({ id: String(Date.now()), title, message, time });
      const ok = await patchSettings({ notifications: list }, "Notifikasi terkirim!", "KIRIM_NOTIF", `Judul: ${title}`);
      if (ok) {
        document.getElementById("notifTitleInput").value = "";
        document.getElementById("notifBodyInput").value = "";
        renderNotifs();
      }
    });

    document.getElementById("btnClearNotif").addEventListener("click", () => {
      openConfirmModal({
        title: "HAPUS NOTIFIKASI",
        desc: "Hapus semua notifikasi user?",
        okLabel: "YA, HAPUS",
        onConfirm: async () => {
          await patchSettings({ notifications: [] }, "Semua notifikasi dihapus!", "HAPUS_SEMUA_NOTIF", "Semua notifikasi user dihapus");
          renderNotifs();
        },
      });
    });

    try {
      const res = await authFetch(`${SUPABASE_URL}/rest/v1/kunci_akses?select=aktif`);
      if (res.ok) {
        const rows = await res.json();
        const tEl = document.getElementById("statTotal");
        const aEl = document.getElementById("statActive");
        if (tEl) tEl.textContent = String(rows.length);
        if (aEl) aEl.textContent = String(rows.filter(r => r.aktif === true).length);
      }
    } catch (_) {}
  },
};
