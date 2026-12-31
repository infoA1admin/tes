window.AdminViews = window.AdminViews || {};

window.AdminViews.buyer = (function () {
  let activeFilter = "pending";
  let searchQuery = "";
  let orders = [];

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

  async function fetchOrders() {
    const res = await authFetch(`${SUPABASE_URL}/rest/v1/permintaan_key?select=*&order=created_at.desc`);
    if (!res.ok) throw new Error((await res.text()) || `HTTP ${res.status}`);
    const data = await res.json();
    orders = Array.isArray(data) ? data : [];
    updateDrawerBadge();
    return orders;
  }

  function renderOrderList(container) {
    const listEl = container.querySelector("#buyerOrderList");
    if (!listEl) return;

    const q = searchQuery.trim().toLowerCase();
    const filtered = orders.filter(o => {
      const st = (o.status || "pending").toLowerCase();
      if (activeFilter !== "semua" && st !== activeFilter) return false;
      if (!q) return true;
      return (
        String(o.kode_order || "").toLowerCase().includes(q) ||
        String(o.nama_pembeli || "").toLowerCase().includes(q) ||
        String(o.kontak_wa || "").toLowerCase().includes(q)
      );
    });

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

    if (!filtered.length) {
      listEl.innerHTML = `<div class="empty-msg">Belum ada order pada filter ini.</div>`;
      return;
    }

    listEl.innerHTML = filtered.map(o => {
      const st = (o.status || "pending").toLowerCase();
      const badgeCls = st === "selesai" ? "active" : st === "ditolak" ? "off" : "info";
      const waRaw = String(o.kontak_wa || "").replace(/\D/g, "");
      const waLink = waRaw
        ? `https://wa.me/${waRaw.startsWith("0") ? "62" + waRaw.slice(1) : waRaw}?text=${encodeURIComponent(
            `Halo ${o.nama_pembeli || ""}, pesanan ${o.kode_order} (${o.durasi_label}) sudah aktif. Key: ${o.kode_key_dihasilkan || "-"}`
          )}`
        : "";

      return `
        <div class="perm-item" data-oid="${escapeHtml(o.id)}">
          <div class="key-top">
            <span class="key-code">${escapeHtml(o.kode_order)}</span>
            <span class="badge ${badgeCls}">${escapeHtml(st.toUpperCase())}</span>
          </div>
          <div class="key-meta">
            <div>Pembeli: <strong style="color:var(--text);">${escapeHtml(o.nama_pembeli || "-")}</strong> &bull; WA: ${escapeHtml(o.kontak_wa || "-")}</div>
            <div>Paket: <strong style="color:var(--accent-light);">${escapeHtml(o.durasi_label || "-")}</strong> &bull; Total: <strong style="color:#4ade80;">${formatRp(o.total_bayar || o.nominal)}</strong> (unik: <span style="color:#fde047;font-weight:700;">${Number(o.kode_unik || 0)}</span>)</div>
            <div>Masuk: ${formatDate(o.created_at)}</div>
            ${o.qris_url ? `<div>QRIS: <a href="${escapeHtml(o.qris_url)}" target="_blank" rel="noopener" style="color:var(--info);">Lihat QRIS</a></div>` : ""}
            ${o.catatan_admin ? `<div style="color:#f87171;">Catatan: ${escapeHtml(o.catatan_admin)}</div>` : ""}
            ${st === "selesai" && o.kode_key_dihasilkan ? `<div style="margin-top:4px;">Key: <strong style="color:#4ade80;">${escapeHtml(o.kode_key_dihasilkan)}</strong></div>` : ""}
          </div>
          <div class="perm-actions">
            ${st === "pending" ? `
              <button type="button" class="btn-sm ok" data-baction="acc" data-id="${escapeHtml(o.id)}">ACC &amp; Buat Key</button>
              <button type="button" class="btn-sm danger" data-baction="tolak" data-id="${escapeHtml(o.id)}">Tolak</button>
            ` : ""}
            ${st === "selesai" && o.kode_key_dihasilkan ? `
              <button type="button" class="btn-sm" data-baction="copy" data-key="${escapeHtml(o.kode_key_dihasilkan)}">Salin Key</button>
              ${waLink ? `<a class="btn-sm ok" style="text-decoration:none;" href="${waLink}" target="_blank" rel="noopener">Kirim WA</a>` : ""}
            ` : ""}
          </div>
        </div>
      `;
    }).join("");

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

  function updateQrisPreview(container, url) {
    const imgEl = container.querySelector("#buyerQrisPreviewImg");
    const statusEl = container.querySelector("#buyerQrisStatus");
    if (!imgEl || !statusEl) return;
    if (url && /^https?:\/\//i.test(url)) {
      imgEl.src = url;
      imgEl.classList.remove("hidden");
      statusEl.textContent = "Preview aktif";
      statusEl.style.color = "#4ade80";
    } else {
      imgEl.classList.add("hidden");
      statusEl.textContent = "Belum ada URL QRIS valid";
      statusEl.style.color = "var(--muted)";
    }
  }

  async function render(container) {
    const currentQris = (orders[0] && orders[0].qris_url) || settingsState.qris_url || "";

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
          <span class="label-muted" style="margin-bottom:8px;">QRIS PEMBAYARAN (permintaan_key)</span>
          <div class="search-row" style="margin-bottom:8px;">
            <input type="text" class="input-field" id="buyerQrisInput" placeholder="https://.../qris.png" value="${escapeHtml(currentQris)}" />
            <button type="button" class="btn-sm ok" id="buyerSaveQrisBtn" style="white-space:nowrap;">Simpan QRIS</button>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <img id="buyerQrisPreviewImg" src="${escapeHtml(currentQris)}" alt="Preview QRIS" class="${currentQris ? "" : "hidden"}" style="width:52px;height:52px;object-fit:cover;border-radius:6px;border:1px solid var(--border);background:#15151b;" onerror="this.classList.add('hidden')" />
            <div class="helper-note" id="buyerQrisNote" style="margin:0;line-height:1.45;">
              Status: <span id="buyerQrisStatus">${currentQris ? "Preview aktif" : "Belum ada URL QRIS valid"}</span><br/>
              Disimpan ke kolom <code>qris_url</code> di <code>permintaan_key</code> (pending) &amp; <code>pengaturan_sistem</code>.
            </div>
          </div>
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
          <div id="buyerOrderList"><div class="empty-msg">Memuat order...</div></div>
        </div>
      </div>
    `;

    container.querySelector("#buyerQrisInput").addEventListener("input", (e) => {
      updateQrisPreview(container, e.target.value.trim());
    });

    container.querySelector("#buyerSaveQrisBtn").addEventListener("click", async () => {
      const val = container.querySelector("#buyerQrisInput").value.trim();
      if (!val) {
        showToast("Masukkan URL QRIS dulu!");
        return;
      }
      const btn = container.querySelector("#buyerSaveQrisBtn");
      btn.disabled = true;
      btn.textContent = "Menyimpan...";
      try {
        const updRes = await authFetch(`${SUPABASE_URL}/rest/v1/permintaan_key?status=eq.pending`, {
          method: "PATCH",
          headers: { Prefer: "return=minimal" },
          body: JSON.stringify({ qris_url: val }),
        });
        if (!updRes.ok) throw new Error(await updRes.text());
        await patchSettings({ qris_url: val }, "QRIS berhasil disimpan ke permintaan_key!", "UPDATE_QRIS_BUYER", val);
        await fetchOrders();
        updateQrisPreview(container, val);
        renderOrderList(container);
      } catch (err) {
        showToast("Gagal simpan QRIS: " + err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = "Simpan QRIS";
      }
    });

    container.querySelector("#buyerRefreshBtn").addEventListener("click", async () => {
      try {
        await fetchOrders();
        const latestQris = (orders[0] && orders[0].qris_url) || settingsState.qris_url || "";
        const qInput = container.querySelector("#buyerQrisInput");
        if (qInput && latestQris) {
          qInput.value = latestQris;
          updateQrisPreview(container, latestQris);
        }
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
      const latestQris = (orders[0] && orders[0].qris_url) || settingsState.qris_url || "";
      const qInput = container.querySelector("#buyerQrisInput");
      if (qInput && latestQris) {
        qInput.value = latestQris;
        updateQrisPreview(container, latestQris);
      }
      renderOrderList(container);
    } catch (err) {
      const listEl = container.querySelector("#buyerOrderList");
      if (listEl) listEl.innerHTML = `<div class="check-box-err">Gagal memuat order: ${escapeHtml(err.message)}</div>`;
    }
  }

  return { render };
})();
