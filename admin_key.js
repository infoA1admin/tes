window.AdminViews = window.AdminViews || {};
window.AdminViews.key = {
  async render(container) {
    const state = window.AdminState;
    container.innerHTML = `
      <section class="chamfer-card">
        <div class="card-inner">
          <span class="label-muted">DAFTAR KEY (<span id="keyCount">0</span>)</span>
          <div class="search-row">
            <input type="text" class="input-field" id="searchKeyInput" placeholder="Cari Kode_kunci..." />
            <button type="button" class="btn-gen" id="btnReloadKeys">REFRESH</button>
          </div>
          <div class="bulk-bar">
            <button type="button" class="btn-bulk" id="btnSelectAll">PILIH SEMUA</button>
            <button type="button" class="btn-bulk danger" id="btnBulkDelete" disabled>HAPUS TERPILIH (0)</button>
          </div>
          <div class="confirm-bar hidden" id="bulkConfirmBar">
            <span id="bulkConfirmText">Hapus key terpilih?</span>
            <div style="display:flex;gap:6px;">
              <button type="button" class="btn-sm danger" id="btnConfirmBulkDelete">YA, HAPUS</button>
              <button type="button" class="btn-sm" id="btnCancelBulkDelete">BATAL</button>
            </div>
          </div>
          <div id="keyListContainer"><div class="empty-msg">Memuat data dari Supabase...</div></div>
        </div>
      </section>
    `;

    const updateBulkUI = () => {
      const count = state.selectedKeys.size;
      const btn = document.getElementById("btnBulkDelete");
      if (!btn) return;
      btn.textContent = `HAPUS TERPILIH (${count})`;
      btn.disabled = count === 0;
      if (count === 0) document.getElementById("bulkConfirmBar").classList.add("hidden");
    };

    const resolveCreatorName = (row) => {
      const rawId = row.created_by || row.dibuat_oleh || row.user_id || "";
      if (rawId && state.profileMap[rawId]) return state.profileMap[rawId];
      if (typeof row.dibuat_oleh === "string" && row.dibuat_oleh.trim()) return row.dibuat_oleh.trim();
      return "-";
    };

    const renderKeys = () => {
      const q = (document.getElementById("searchKeyInput")?.value || "").trim().toLowerCase();
      const filtered = state.keys.filter(r => String(r.Kode_kunci || "").toLowerCase().includes(q));
      const countEl = document.getElementById("keyCount");
      if (countEl) countEl.textContent = String(filtered.length);
      const listEl = document.getElementById("keyListContainer");
      if (!listEl) return;
      if (!filtered.length) { listEl.innerHTML = `<div class="empty-msg">Tidak ada key ditemukan.</div>`; updateBulkUI(); return; }
      listEl.innerHTML = filtered.map(row => {
        const code = String(row.Kode_kunci || "");
        const isAktif = row.aktif === true;
        const dev = row.device_id ? "Terikat (1/1)" : "Kosong (0/1)";
        const creator = resolveCreatorName(row);
        const checked = state.selectedKeys.has(code) ? "checked" : "";
        return `
          <div class="key-item">
            <div class="key-top">
              <div class="key-left">
                <input type="checkbox" data-chk="${escapeHtml(code)}" ${checked} />
                <span class="key-code">${escapeHtml(code)}</span>
              </div>
              <span class="badge ${isAktif ? "active" : "off"}">${isAktif ? "ACTIVE" : "OFF"}</span>
            </div>
            <div class="key-meta">Tipe: ${escapeHtml(row.type_kunci || "-")} • Device: ${dev}<br>Expired: ${formatDate(row.expired_at)}<br>Dibuat oleh: ${escapeHtml(creator)}</div>
            <div class="key-actions">
              <button type="button" class="btn-sm" data-copy="${escapeHtml(code)}">SALIN</button>
              <button type="button" class="btn-sm" data-reset="${escapeHtml(code)}">RESET</button>
              <button type="button" class="btn-sm" data-toggle="${escapeHtml(code)}" data-next="${!isAktif}">${isAktif ? "MATIKAN" : "AKTIFKAN"}</button>
              <button type="button" class="btn-sm danger" data-del="${escapeHtml(code)}">HAPUS</button>
            </div>
          </div>
        `;
      }).join("");

      listEl.querySelectorAll("[data-chk]").forEach(chk => {
        chk.addEventListener("change", () => {
          const c = chk.dataset.chk;
          if (chk.checked) state.selectedKeys.add(c); else state.selectedKeys.delete(c);
          updateBulkUI();
        });
      });
      listEl.querySelectorAll("[data-copy]").forEach(btn => btn.addEventListener("click", () => navigator.clipboard.writeText(btn.dataset.copy).then(() => showToast("Key disalin!"))));
      listEl.querySelectorAll("[data-reset]").forEach(btn => btn.addEventListener("click", async () => {
        const code = btn.dataset.reset;
        const res = await authFetch(`${SUPABASE_URL}/rest/v1/kunci_akses?Kode_kunci=eq.${encodeURIComponent(code)}`, { method: "PATCH", body: JSON.stringify({ device_id: null }) });
        if (res.ok) { showToast(`Device ${code} direset!`); await loadKeys(); }
      }));
      listEl.querySelectorAll("[data-toggle]").forEach(btn => btn.addEventListener("click", async () => {
        const code = btn.dataset.toggle;
        const next = btn.dataset.next === "true";
        const res = await authFetch(`${SUPABASE_URL}/rest/v1/kunci_akses?Kode_kunci=eq.${encodeURIComponent(code)}`, { method: "PATCH", body: JSON.stringify({ aktif: next }) });
        if (res.ok) { showToast(`Key ${code} ${next ? "diaktifkan" : "dimatikan"}!`); await loadKeys(); }
      }));
      listEl.querySelectorAll("[data-del]").forEach(btn => btn.addEventListener("click", () => {
        const code = btn.dataset.del;
        openConfirmModal({
          title: "HAPUS KEY", desc: `Hapus key ${code}?`, okLabel: "YA, HAPUS",
          onConfirm: async () => {
            const res = await authFetch(`${SUPABASE_URL}/rest/v1/kunci_akses?Kode_kunci=eq.${encodeURIComponent(code)}`, { method: "DELETE" });
            if (res.ok) { state.selectedKeys.delete(code); showToast(`Key ${code} dihapus!`); await loadKeys(); }
          },
        });
      }));
      updateBulkUI();
    };

    const loadKeys = async () => {
      try {
        const [keysRes, profRes] = await Promise.all([
          authFetch(`${SUPABASE_URL}/rest/v1/kunci_akses?select=*&order=created_at.desc`),
          authFetch(`${SUPABASE_URL}/rest/v1/profiles?select=id,nama`),
        ]);
        if (profRes.ok) {
          const pRows = await profRes.json();
          state.profileMap = Object.fromEntries((Array.isArray(pRows) ? pRows : []).map(p => [p.id, p.nama]));
        }
        if (keysRes.ok) {
          state.keys = await keysRes.json();
          const validSet = new Set(state.keys.map(r => String(r.Kode_kunci || "")));
          state.selectedKeys = new Set([...state.selectedKeys].filter(k => validSet.has(k)));
          renderKeys();
        }
      } catch (_) {}
    };

    document.getElementById("searchKeyInput").addEventListener("input", renderKeys);
    document.getElementById("btnReloadKeys").addEventListener("click", async () => { await loadKeys(); showToast("Data diperbarui!"); });
    document.getElementById("btnSelectAll").addEventListener("click", () => {
      const q = document.getElementById("searchKeyInput").value.trim().toLowerCase();
      const filtered = state.keys.filter(r => String(r.Kode_kunci || "").toLowerCase().includes(q));
      const allSel = filtered.length > 0 && filtered.every(r => state.selectedKeys.has(String(r.Kode_kunci || "")));
      if (allSel) filtered.forEach(r => state.selectedKeys.delete(String(r.Kode_kunci || "")));
      else filtered.forEach(r => state.selectedKeys.add(String(r.Kode_kunci || "")));
      renderKeys();
    });
    document.getElementById("btnBulkDelete").addEventListener("click", () => {
      if (!state.selectedKeys.size) return;
      document.getElementById("bulkConfirmText").textContent = `Hapus ${state.selectedKeys.size} key terpilih?`;
      document.getElementById("bulkConfirmBar").classList.remove("hidden");
    });
    document.getElementById("btnCancelBulkDelete").addEventListener("click", () => document.getElementById("bulkConfirmBar").classList.add("hidden"));
    document.getElementById("btnConfirmBulkDelete").addEventListener("click", async () => {
      const codes = [...state.selectedKeys];
      for (let i = 0; i < codes.length; i += 25) {
        const chunk = codes.slice(i, i + 25);
        const orFilter = chunk.map(c => `Kode_kunci.eq.${encodeURIComponent(c)}`).join(",");
        await authFetch(`${SUPABASE_URL}/rest/v1/kunci_akses?or=(${orFilter})`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
      }
      state.selectedKeys.clear();
      document.getElementById("bulkConfirmBar").classList.add("hidden");
      showToast(`${codes.length} key dihapus!`);
      await loadKeys();
    });

    await loadKeys();
  },
};
