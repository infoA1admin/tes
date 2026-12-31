window.AdminViews = window.AdminViews || {};

window.AdminViews.buyer = (function () {
  let activeFilter = "pending";
  let searchQuery = "";
  let orders = [];
  let selectedIds = new Set();

  function genKeyCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const part = (n) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
    return `A1-${part(4)}-${part(4)}`;
  }

  function mapPackageToType(order) {
    const jam = Number(order.durasi_jam || 0);
    const lbl = String(order.durasi_label || "").toLowerCase();
    if (jam >= 168 || lbl.includes("7")) return "7 HARI";
    if (jam >= 72 || lbl.includes("3")) return "3 HARI";
    return "6 JAM";
  }

  function updateDrawerBadge() {
    const pend = orders.filter(o => (o.status || "").toLowerCase() === "pending").length;
    const el = document.getElementById("drawerBuyerPendingCount");
    if (el) el.textContent = String(pend);
  }

  function getFilteredOrders() {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter(o => {
      const st = (o.status || "pending").toLowerCase();
      if (activeFilter !== "semua" && st !== activeFilter) return false;
      if (!q) return true;
      return (
        String(o.kode_order || "").toLowerCase().includes(q) ||
        String(o.nama_pembeli || "").toLowerCase().includes(q) ||
        String(o.kontak_wa || "").toLowerCase().includes(q)
      );
    });
  }

  function syncBulkBar(container, filtered) {
    const selectAllCb = container.querySelector("#buyerSelectAll");
    const delBtn = container.querySelector("#buyerDeleteSelectedBtn");
    const countEl = container.querySelector("#buyerSelectedCount");

    const visibleIds = filtered.map(o => String(o.id));
    const selectedVisibleCount = visibleIds.filter(id => selectedIds.has(id)).length;

    if (selectAllCb) {
      selectAllCb.disabled = visibleIds.length === 0;
      selectAllCb.checked = visibleIds.length > 0 && selectedVisibleCount === visibleIds.length;
      selectAllCb.indeterminate = selectedVisibleCount > 0 && selectedVisibleCount < visibleIds.length;
    }

    if (countEl) {
      countEl.textContent = selectedIds.size > 0 ? `${selectedIds.size} dipilih` : "";
    }

    if (delBtn) {
      delBtn.disabled = selectedIds.size === 0;
      delBtn.textContent = selectedIds.size > 0 ? `Hapus Terpilih (${selectedIds.size})` : "Hapus Terpilih";
    }
  }

  async function fetchOrders() {
    const res = await authFetch(`${SUPABASE_URL}/rest/v1/permintaan_key?select=*&order=created_at.desc`);
    if (!res.ok) throw new Error((await res.text()) || `HTTP ${res.status}`);
    const data = await res.json();
    orders = Array.isArray(data) ? data : [];

    // Bersihkan ID terpilih yang sudah tidak ada
    const validIds = new Set(orders.map(o => String(o.id)));
    selectedIds = new Set([...selectedIds].filter(id => validIds.has(id)));

    updateDrawerBadge();
    return orders;
  }

  function renderOrderList(container) {
    const listEl = container.querySelector("#buyerOrderList");
    if (!listEl) return;

    const filtered = getFilteredOrders();

    const countPending = orders.filter(o => (o.status || "").toLowerCase() === "pending").length;
    const countSelesai = orders.filter(o => (o.status || "").toLowerCase() === "selesai").length;
    const countDitolak = orders.filter(o => (o.status || "").toLowerCase() === "ditolak").length;

    const statPending = container.querySelector("#buyerStatPending");
    const statSelesai = container.querySelector("#buyerStatSelesai");
    const statOmzet = container.querySelector("#buyerStatOmzet");
    if (statPending) statPending.textContent = String(countPending);
    if (statSelesai) statSelesai.textContent = String(countSelesai);
    if (statOmzet) {
      const omzet = orders
        .filter(o => (o.status || "").toLowerCase() === "selesai")
        .reduce((acc, o) => acc + Number(o.total_bayar || o.nominal || 0), 0);
      statOmzet.textContent = formatRp(omzet);
    }

    container.querySelectorAll("[data-bfilter]").forEach(btn => {
      const f = btn.dataset.bfilter;
      btn.classList.toggle("active", f === activeFilter);
      if (f === "pending") btn.textContent = `Pending (${countPending})`;
      else if (f === "selesai") btn.textContent = `Selesai (${countSelesai})`;
      else if (f === "ditolak") btn.textContent = `Ditolak (${countDitolak})`;
      else btn.textContent = `Semua (${orders.length})`;
    });

    syncBulkBar(container, filtered);

    if (!filtered.length) {
      listEl.innerHTML = `<div class="empty-msg">Belum ada order pada filter ini.</div>`;
      return;
    }

    listEl.innerHTML = filtered.map(o => {
      const st = (o.status || "pending").toLowerCase();
      const oid = String(o.id);
      const isSelected = selectedIds.has(oid);
      const badgeCls = st === "selesai" ? "active" : st === "ditolak" ? "off" : "info";
      const waRaw = String(o.kontak_wa || "").replace(/\D/g, "");
      const waLink = waRaw
        ? `https://wa.me/${waRaw.startsWith("0") ? "62" + waRaw.slice(1) : waRaw}?text=${encodeURIComponent(
            `Halo ${o.nama_pembeli || ""}, pesanan ${o.kode_order} (${o.durasi_label}) sudah aktif. Key: ${o.kode_key_dihasilkan || "-"}`
          )}`
        : "";

      return `
        <div class="perm-item${isSelected ? " selected" : ""}" data-oid="${escapeHtml(oid)}" style="${isSelected ? "border-color:#fde047;background:rgba(253,224,71,0.05);" : ""}">
          <div class="key-top" style="gap:8px;">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer;min-width:0;">
              <input type="checkbox" class="buyer-row-cb" data-id="${escapeHtml(oid)}" ${isSelected ? "checked" : ""} style="width:16px;height:16px;accent-color:#fde047;cursor:pointer;flex-shrink:0;" />
              <span class="key-code">${escapeHtml(o.kode_order)}</span>
            </label>
            <span class="badge ${badgeCls}">${escapeHtml(st.toUpperCase())}</span>
          </div>
          <div class="key-meta">
            <div>Pembeli: <strong style="color:var(--text);">${escapeHtml(o.nama_pembeli || "-")}</strong> &bull; WA: ${escapeHtml(o.kontak_wa || "-")}</div>
            <div>Paket: <strong style="color:var(--accent-light);">${escapeHtml(o.durasi_label || "-")}</strong> &bull; Total: <strong style="color:#4ade80;">${formatRp(o.total_bayar || o.nominal)}</strong> (unik: <span style="color:#fde047;font-weight:700;">${Number(o.kode_unik || 0)}</span>)</div>
            <div>Masuk: ${formatDate(o.created_at)}</div>
            ${o.catatan_admin ? `<div style="color:#f87171;">Catatan: ${escapeHtml(o.catatan_admin)}</div>` : ""}
            ${st === "selesai" && o.kode_key_dihasilkan ? `<div style="margin-top:4px;">Key: <strong style="color:#4ade80;">${escapeHtml(o.kode_key_dihasilkan)}</strong></div>` : ""}
          </div>
          <div class="perm-actions">
            ${st === "pending" ? `
              <button type="button" class="btn-sm ok" data-baction="acc" data-id="${escapeHtml(oid)}">ACC &amp; Buat Key</button>
              <button type="button" class="btn-sm danger" data-baction="tolak" data-id="${escapeHtml(oid)}">Tolak</button>
            ` : ""}
            ${st === "selesai" && o.kode_key_dihasilkan ? `
              <button type="button" class="btn-sm" data-baction="copy" data-key="${escapeHtml(o.kode_key_dihasilkan)}">Salin Key</button>
              ${waLink ? `<a class="btn-sm ok" style="text-decoration:none;" href="${waLink}" target="_blank" rel="noopener">Kirim WA</a>` : ""}
            ` : ""}
          </div>
        </div>
      `;
    }).join("");

    listEl.querySelectorAll(".buyer-row-cb").forEach(cb => {
      cb.addEventListener("change", () => {
        const id = String(cb.dataset.id);
        const itemEl = cb.closest(".perm-item");
        if (cb.checked) {
          selectedIds.add(id);
          if (itemEl) {
            itemEl.classList.add("selected");
            itemEl.style.borderColor = "#fde047";
            itemEl.style.background = "rgba(253,224,71,0.05)";
          }
        } else {
          selectedIds.delete(id);
          if (itemEl) {
            itemEl.classList.remove("selected");
            itemEl.style.borderColor = "";
            itemEl.style.background = "";
          }
        }
        syncBulkBar(container, getFilteredOrders());
      });
    });

    listEl.querySelectorAll("[data-baction]").forEach(btn => {
      btn.addEventListener("click", async () => {
        const act = btn.dataset.baction;
        if (act === "copy") {
          navigator.clipboard?.writeText(btn.dataset.key || "");
          showToast("Key disalin!");
          return;
        }
        const order = orders.find(x => String(x.id) === String(btn.dataset.id));
        if (!order) return;

        if (act === "acc") {
          openConfirmModal({
            title: "ACC ORDER BUYER",
            desc: `Setujui ${order.kode_order} (${order.nama_pembeli} • ${order.durasi_label} • ${formatRp(order.total_bayar)}) dan buatkan key baru otomatis?`,
            okLabel: "ACC & BUAT KEY",
            onConfirm: async () => {
              const newKey = genKeyCode();
              const adminUid = authSession?.user?.id || null;
              const tipeKunci = mapPackageToType(order);
              try {
                const insRes = await authFetch(`${SUPABASE_URL}/rest/v1/kunci_akses`, {
                  method: "POST",
                  headers: { Prefer: "return=minimal" },
                  body: JSON.stringify({
                    Kode_kunci: newKey,
                    type_kunci: tipeKunci,
                    aktif: true,
                    device_id: null,
                    dipakai_at: null,
                    expired_at: null,
                    created_by: adminUid,
                  }),
                });
                if (!insRes.ok) {
                  throw new Error("Gagal buat key di kunci_akses: " + (await insRes.text()));
                }

                const updRes = await authFetch(`${SUPABASE_URL}/rest/v1/permintaan_key?id=eq.${encodeURIComponent(order.id)}`, {
                  method: "PATCH",
                  headers: { Prefer: "return=minimal" },
                  body: JSON.stringify({
                    status: "selesai",
                    kode_key_dihasilkan: newKey,
                    diproses_at: new Date().toISOString(),
                  }),
                });
                if (!updRes.ok) {
                  throw new Error("Key dibuat tapi gagal update order: " + (await updRes.text()));
                }

                await logAdminAction("ACC_BUYER", "key", `ACC ${order.kode_order} -> ${newKey} (${tipeKunci})`);
                showToast(`Order di-ACC! Key: ${newKey}`);
                await fetchOrders();
                renderOrderList(container);
              } catch (err) {
                showToast("Gagal: " + err.message);
              }
            }
          });
        } else if (act === "tolak") {
          openConfirmModal({
            title: "TOLAK ORDER BUYER",
            desc: `Tolak pesanan ${order.kode_order} dari ${order.nama_pembeli}?`,
            withNote: true,
            okLabel: "TOLAK ORDER",
            onConfirm: async (note) => {
              try {
                const updRes = await authFetch(`${SUPABASE_URL}/rest/v1/permintaan_key?id=eq.${encodeURIComponent(order.id)}`, {
                  method: "PATCH",
                  headers: { Prefer: "return=minimal" },
                  body: JSON.stringify({
                    status: "ditolak",
                    catatan_admin: note || "Mutasi belum masuk",
                    diproses_at: new Date().toISOString(),
                  }),
                });
                if (!updRes.ok) throw new Error(await updRes.text());
                await logAdminAction("TOLAK_BUYER", "sistem", `Tolak ${order.kode_order}: ${note || "Mutasi belum masuk"}`);
                showToast("Order ditolak.");
                await fetchOrders();
                renderOrderList(container);
              } catch (err) {
                showToast("Gagal: " + err.message);
              }
            }
          });
        }
      });
    });
  }

  async function render(container) {
    selectedIds.clear();

    container.innerHTML = `
      <div class="stats-grid">
        <div class="stat-box">
          <div class="stat-val" id="buyerStatPending">0</div>
          <div class="stat-lbl">PENDING</div>
        </div>
        <div class="stat-box">
          <div class="stat-val" id="buyerStatSelesai">0</div>
          <div class="stat-lbl">SELESAI</div>
        </div>
        <div class="stat-box">
          <div class="stat-val" id="buyerStatOmzet" style="font-size:13px;">Rp0</div>
          <div class="stat-lbl">OMZET</div>
        </div>
      </div>

      <div class="chamfer-card">
        <div class="card-inner">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="label-muted" style="margin:0;">ORDER BUYER (BUY KEY)</span>
            <button type="button" class="btn-sm" id="buyerRefreshBtn">↻ Refresh</button>
          </div>
          <div class="search-row">
            <input type="text" class="input-field" id="buyerSearchInput" placeholder="Cari kode order / nama / WA..." value="${escapeHtml(searchQuery)}" />
          </div>
          <div class="filter-row">
            <button type="button" class="filter-chip active" data-bfilter="pending">Pending (0)</button>
            <button type="button" class="filter-chip" data-bfilter="selesai">Selesai (0)</button>
            <button type="button" class="filter-chip" data-bfilter="ditolak">Ditolak (0)</button>
            <button type="button" class="filter-chip" data-bfilter="semua">Semua (0)</button>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 10px;margin-bottom:10px;border:1px solid var(--border);border-radius:8px;background:#15151b;">
            <label style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--text);cursor:pointer;">
              <input type="checkbox" id="buyerSelectAll" style="width:16px;height:16px;accent-color:#fde047;cursor:pointer;" />
              <span>Pilih Semua</span>
              <span id="buyerSelectedCount" style="color:#fde047;font-weight:700;"></span>
            </label>
            <button type="button" class="btn-sm danger" id="buyerDeleteSelectedBtn" disabled>Hapus Terpilih</button>
          </div>
          <div id="buyerOrderList"><div class="empty-msg">Memuat order...</div></div>
        </div>
      </div>
    `;

    container.querySelector("#buyerSelectAll").addEventListener("change", (e) => {
      const checked = e.target.checked;
      const filtered = getFilteredOrders();
      filtered.forEach(o => {
        const oid = String(o.id);
        if (checked) selectedIds.add(oid);
        else selectedIds.delete(oid);
      });
      renderOrderList(container);
    });

    container.querySelector("#buyerDeleteSelectedBtn").addEventListener("click", () => {
      const ids = [...selectedIds];
      if (!ids.length) return;
      openConfirmModal({
        title: "HAPUS RIWAYAT ORDER",
        desc: `Hapus permanen ${ids.length} order buyer yang dipilih dari tabel permintaan_key? Tindakan ini tidak bisa dibatalkan.`,
        okLabel: `HAPUS (${ids.length})`,
        onConfirm: async () => {
          try {
            const inFilter = ids.map(id => encodeURIComponent(id)).join(",");
            const delRes = await authFetch(`${SUPABASE_URL}/rest/v1/permintaan_key?id=in.(${inFilter})`, {
              method: "DELETE",
              headers: { Prefer: "return=minimal" },
            });
            if (!delRes.ok) throw new Error(await delRes.text());
            await logAdminAction("HAPUS_BUYER_BULK", "sistem", `Hapus ${ids.length} order buyer terpilih`);
            selectedIds.clear();
            showToast(`${ids.length} order berhasil dihapus!`);
            await fetchOrders();
            renderOrderList(container);
          } catch (err) {
            showToast("Gagal hapus: " + err.message);
          }
        }
      });
    });

    container.querySelector("#buyerRefreshBtn").addEventListener("click", async () => {
      try {
        await fetchOrders();
        renderOrderList(container);
        showToast("Order buyer diperbarui!");
      } catch (err) {
        showToast("Gagal muat: " + err.message);
      }
    });

    container.querySelector("#buyerSearchInput").addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderOrderList(container);
    });

    container.querySelectorAll("[data-bfilter]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.bfilter;
        renderOrderList(container);
      });
    });

    try {
      await fetchOrders();
      renderOrderList(container);
    } catch (err) {
      const listEl = container.querySelector("#buyerOrderList");
      if (listEl) listEl.innerHTML = `<div class="check-box-err">Gagal memuat order: ${escapeHtml(err.message)}</div>`;
    }
  }

  return { render };
})();
