window.AdminViews = window.AdminViews || {};
window.AdminViews.reseller = {
  async render(container) {
    const state = window.AdminState;
    let currentPkgFilter = "semua";
    let currentPermFilter = "pending";

    container.innerHTML = `
      <section class="stats-grid">
        <div class="stat-box"><div class="stat-val" id="resStatCount">0</div><div class="stat-lbl">RESELLER</div></div>
        <div class="stat-box"><div class="stat-val" id="resStatSaldo" style="font-size:12px;">Rp0</div><div class="stat-lbl">TOTAL SALDO</div></div>
        <div class="stat-box"><div class="stat-val" id="resStatSold">0</div><div class="stat-lbl">KEY TERJUAL</div></div>
      </section>

      <section class="chamfer-card">
        <div class="card-inner">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">
            <span class="label-muted" style="margin-bottom:0;">ANTREAN ACC DEPOSIT &amp; WITHDRAW</span>
            <button type="button" class="btn-sm" id="btnReloadPermintaan" style="padding:5px 8px;font-size:8px;">REFRESH</button>
          </div>
          <div class="filter-row" id="permintaanFilters">
            <button type="button" class="filter-chip active" data-pfilter="pending">Pending</button>
            <button type="button" class="filter-chip" data-pfilter="deposit">Deposit</button>
            <button type="button" class="filter-chip" data-pfilter="withdraw">Withdraw</button>
            <button type="button" class="filter-chip" data-pfilter="selesai">Selesai</button>
          </div>
          <div class="log-scroll" id="permintaanSaldoList"><div class="empty-msg">Memuat permintaan saldo...</div></div>
        </div>
      </section>

      <section class="chamfer-card">
        <div class="card-inner">
          <span class="label-muted">+ BUAT AKUN RESELLER</span>
          <span class="field-label">NAMA RESELLER</span>
          <input type="text" class="input-field" id="resCreateNama" placeholder="Contoh: Budi Store" />
          <span class="field-label">EMAIL</span>
          <input type="email" class="input-field" id="resCreateEmail" placeholder="budi@email.com" />
          <span class="field-label">PASSWORD (MIN. 6 KARAKTER)</span>
          <input type="password" class="input-field" id="resCreatePass" placeholder="Password akun..." />
          <span class="field-label">SALDO AWAL (RP)</span>
          <input type="number" class="input-field" id="resCreateSaldo" placeholder="0" min="0" />
          <div class="btn-row"><button type="button" class="btn-primary" id="btnCreateReseller">BUAT AKUN RESELLER</button></div>
          <p class="helper-note">* Pembuatan akun memakai Supabase Auth signUp tanpa memutus sesi admin.</p>
        </div>
      </section>

      <section class="chamfer-card">
        <div class="card-inner">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">
            <span class="label-muted" style="margin-bottom:0;">DAFTAR RESELLER</span>
            <button type="button" class="btn-sm" id="btnReloadResellers" style="padding:5px 8px;font-size:8px;">REFRESH</button>
          </div>
          <input type="text" class="input-field" id="searchResellerInput" placeholder="Cari nama atau email reseller..." style="margin-bottom:8px;" />
          <div id="resellerListContainer"><div class="empty-msg">Memuat data reseller...</div></div>
        </div>
      </section>

      <section class="chamfer-card">
        <div class="card-inner">
          <span class="label-muted">TRANSFER SALDO (RPC)</span>
          <span class="field-label">EMAIL TUJUAN</span>
          <div class="gen-row" style="margin-bottom:4px;">
            <input type="email" class="input-field" id="tfEmailInput" placeholder="budi@email.com" />
            <button type="button" class="btn-gen" id="btnCekPenerima">CEK</button>
          </div>
          <div id="tfCheckResult" class="hidden"></div>
          <span class="field-label">NOMINAL (RP)</span>
          <input type="number" class="input-field" id="tfNominalInput" placeholder="Contoh: 10000" min="1" />
          <span class="field-label">CATATAN (OPSIONAL)</span>
          <input type="text" class="input-field" id="tfCatatanInput" placeholder="Contoh: Bonus penjualan" />
          <div class="btn-row"><button type="button" class="btn-primary" id="btnSubmitTransfer">KIRIM SALDO</button></div>
        </div>
      </section>

      <section class="chamfer-card">
        <div class="card-inner">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">
            <span class="label-muted" style="margin-bottom:0;">RIWAYAT PEMBELIAN RESELLER</span>
            <button type="button" class="btn-sm" id="btnReloadResPurchases" style="padding:5px 8px;font-size:8px;">REFRESH</button>
          </div>
          <div class="filter-row" id="resPurchaseFilters">
            <button type="button" class="filter-chip active" data-pkg="semua">Semua</button>
            <button type="button" class="filter-chip" data-pkg="6 JAM">6 JAM</button>
            <button type="button" class="filter-chip" data-pkg="3 HARI">3 HARI</button>
            <button type="button" class="filter-chip" data-pkg="7 HARI">7 HARI</button>
          </div>
          <input type="text" class="input-field" id="searchResPurchaseInput" placeholder="Cari kode key, nama, atau email..." style="margin-bottom:8px;" />
          <div class="log-scroll" id="resPurchaseList"><div class="empty-msg">Memuat riwayat pembelian...</div></div>
        </div>
      </section>

      <section class="chamfer-card">
        <div class="card-inner">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">
            <span class="label-muted" style="margin-bottom:0;">RIWAYAT TRANSFER SALDO</span>
            <button type="button" class="btn-sm" id="btnReloadTransfers" style="padding:5px 8px;font-size:8px;">REFRESH</button>
          </div>
          <div class="log-scroll" id="resTransferList"><div class="empty-msg">Memuat riwayat transfer...</div></div>
        </div>
      </section>
    `;

    const updateStats = () => {
      const resellers = state.profiles.filter(p => p.role !== "admin");
      const totalSaldo = resellers.reduce((acc, p) => acc + Number(p.saldo || 0), 0);
      const ids = new Set(resellers.map(r => r.id));
      const cEl = document.getElementById("resStatCount");
      const sEl = document.getElementById("resStatSaldo");
      const kEl = document.getElementById("resStatSold");
      if (cEl) cEl.textContent = String(resellers.length);
      if (sEl) sEl.textContent = formatRp(totalSaldo);
      if (kEl) kEl.textContent = String(state.keys.filter(k => k.created_by && ids.has(k.created_by)).length);
    };

    const renderPermintaan = () => {
      pendingCount = state.permintaan.filter(r => r.status === "pending").length;
      syncPendingBadgeUI();
      const el = document.getElementById("permintaanSaldoList");
      if (!el) return;
      const pMap = new Map(state.profiles.map(p => [p.id, p]));
      let list = [...state.permintaan];
      if (currentPermFilter === "pending") list = list.filter(r => r.status === "pending");
      else if (currentPermFilter === "deposit") list = list.filter(r => r.tipe === "deposit");
      else if (currentPermFilter === "withdraw") list = list.filter(r => r.tipe === "withdraw");
      else if (currentPermFilter === "selesai") list = list.filter(r => r.status !== "pending");
      if (!list.length) { el.innerHTML = `<div class="empty-msg">Tidak ada permintaan pada filter ini.</div>`; return; }
      el.innerHTML = list.map(r => {
        const p = pMap.get(r.user_id) || {};
        const nama = p.nama || (p.email ? p.email.split("@")[0] : r.user_id || "User");
        const tipe = String(r.tipe || "deposit").toUpperCase();
        const status = String(r.status || "pending");
        const badgeCls = status === "approved" ? "active" : (status === "rejected" ? "off" : "info");
        const nom = Number(r.nominal_transfer || r.nominal || 0);
        const acts = status === "pending"
          ? `<div class="perm-actions"><button type="button" class="btn-sm ok" data-perm-id="${escapeHtml(r.id)}" data-dec="approved">ACC</button><button type="button" class="btn-sm danger" data-perm-id="${escapeHtml(r.id)}" data-dec="rejected">TOLAK</button></div>`
          : `<div class="log-device">Diproses: ${formatDate(r.processed_at)}${r.catatan_admin ? ` • Catatan: ${escapeHtml(r.catatan_admin)}` : ""}</div>`;
        return `<div class="perm-item"><div class="reseller-head"><div><span class="reseller-name">${escapeHtml(tipe)} • ${escapeHtml(nama)}</span><span class="badge ${badgeCls}" style="margin-left:6px;">${escapeHtml(status.toUpperCase())}</span></div><span class="reseller-saldo">${formatRp(nom)}</span></div><div class="reseller-meta">Email: ${escapeHtml(p.email || "-")}<br>Metode: ${escapeHtml(r.metode || "-")} • Tujuan: ${escapeHtml(r.tujuan_rekening || r.tujuan || "-")}<br>Diajukan: ${formatDate(r.created_at)}</div>${acts}</div>`;
      }).join("");

      el.querySelectorAll("[data-perm-id]").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.permId;
          const keputusan = btn.dataset.dec;
          const row = state.permintaan.find(r => String(r.id) === String(id));
          const label = keputusan === "approved" ? "ACC" : "TOLAK";
          const tipe = row ? String(row.tipe || "").toUpperCase() : "SALDO";
          const nom = row ? formatRp(row.nominal_transfer || row.nominal || 0) : "";
          openConfirmModal({
            title: `${label} ${tipe}`, desc: `Yakin ingin ${label} permintaan ${tipe} sebesar ${nom}?`, withNote: true, okLabel: `YA, ${label}`,
            onConfirm: async (catatan) => {
              try {
                const res = await rpcCall("proses_permintaan_saldo", { p_id: id, p_keputusan: keputusan, p_catatan: catatan });
                if (res && res.ok === false) throw new Error(res.error || "Gagal memproses");
                await logAdminAction(keputusan === "approved" ? "ACC_SALDO" : "TOLAK_SALDO", "sistem", `${label} ${tipe} ${nom} (ID: ${id})`);
                showToast(`Permintaan ${label.toLowerCase()} berhasil!`);
                await Promise.all([loadPermintaan(), loadResellers()]);
              } catch (err) { showToast("Gagal proses: " + err.message); }
            },
          });
        });
      });
    };

    const renderResellers = () => {
      const el = document.getElementById("resellerListContainer");
      if (!el) return;
      const q = (document.getElementById("searchResellerInput")?.value || "").trim().toLowerCase();
      const filtered = state.profiles.filter(p => String(p.nama || "").toLowerCase().includes(q) || String(p.email || "").toLowerCase().includes(q));
      updateStats();
      if (!filtered.length) { el.innerHTML = `<div class="empty-msg">Belum ada akun reseller ditemukan.</div>`; return; }
      el.innerHTML = filtered.map(p => {
        const displayName = p.nama || (p.email ? p.email.split("@")[0] : "Reseller");
        const isAdmin = p.role === "admin";
        return `<div class="reseller-item"><div class="reseller-head"><div><span class="reseller-name">${escapeHtml(displayName)}</span><span class="badge ${isAdmin ? "info" : "active"}" style="margin-left:6px;">${isAdmin ? "ADMIN" : "RESELLER"}</span></div><span class="reseller-saldo">${formatRp(p.saldo)}</span></div><div class="reseller-meta">${escapeHtml(p.email || "-")}</div><div class="reseller-actions"><button type="button" class="btn-sm ok" data-adj="1" data-uid="${escapeHtml(p.id)}" data-name="${escapeHtml(displayName)}">+ SALDO</button><button type="button" class="btn-sm danger" data-adj="-1" data-uid="${escapeHtml(p.id)}" data-name="${escapeHtml(displayName)}">- SALDO</button><button type="button" class="btn-sm" data-edit-name="${escapeHtml(p.id)}" data-name="${escapeHtml(displayName)}">NAMA</button></div></div>`;
      }).join("");

      el.querySelectorAll("[data-adj]").forEach(btn => {
        btn.addEventListener("click", async () => {
          const sign = Number(btn.dataset.adj);
          const userId = btn.dataset.uid;
          const name = btn.dataset.name;
          const label = sign > 0 ? "Tambah" : "Kurangi";
          const raw = prompt(`${label} saldo untuk ${name} (Rp):`);
          if (raw === null) return;
          const amount = parseInt(raw.replace(/[^0-9]/g, ""), 10);
          if (!amount || amount <= 0) { showToast("Nominal tidak valid!"); return; }
          const user = state.profiles.find(p => p.id === userId);
          if (!user) return;
          const nextSaldo = Number(user.saldo || 0) + (sign * amount);
          if (nextSaldo < 0) { showToast("Saldo tidak boleh minus!"); return; }
          try {
            const res = await authFetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}`, { method: "PATCH", body: JSON.stringify({ saldo: nextSaldo }) });
            if (!res.ok) throw new Error(await res.text());
            await logAdminAction(sign > 0 ? "TOPUP_SALDO" : "KURANG_SALDO", "sistem", `${label} ${formatRp(amount)} -> ${name}`);
            showToast(`Saldo ${name}: ${formatRp(nextSaldo)}`);
            await loadResellers();
          } catch (err) { showToast("Gagal ubah saldo: " + err.message); }
        });
      });

      el.querySelectorAll("[data-edit-name]").forEach(btn => {
        btn.addEventListener("click", async () => {
          const userId = btn.dataset.editName;
          const oldName = btn.dataset.name;
          const nextName = prompt("Ubah nama reseller:", oldName);
          if (nextName === null || !nextName.trim()) return;
          try {
            const res = await authFetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}`, { method: "PATCH", body: JSON.stringify({ nama: nextName.trim() }) });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            showToast("Nama reseller diperbarui!");
            await loadResellers();
          } catch (err) { showToast("Gagal ubah nama: " + err.message); }
        });
      });
    };

    const renderPurchases = () => {
      const el = document.getElementById("resPurchaseList");
      if (!el) return;
      const q = (document.getElementById("searchResPurchaseInput")?.value || "").trim().toLowerCase();
      const pMap = new Map(state.profiles.map(p => [p.id, p]));
      const ids = new Set(state.profiles.filter(p => p.role !== "admin").map(p => p.id));
      let list = state.keys.filter(k => k.created_by && ids.has(k.created_by));
      if (currentPkgFilter !== "semua") list = list.filter(k => String(k.type_kunci || "").toUpperCase() === currentPkgFilter);
      if (q) list = list.filter(k => {
        const p = pMap.get(k.created_by) || {};
        return String(k.Kode_kunci || "").toLowerCase().includes(q) || String(p.nama || "").toLowerCase().includes(q) || String(p.email || "").toLowerCase().includes(q);
      });
      if (!list.length) { el.innerHTML = `<div class="empty-msg">Belum ada riwayat pembelian.</div>`; return; }
      el.innerHTML = list.map(k => {
        const p = pMap.get(k.created_by) || {};
        const tipe = String(k.type_kunci || "-"), harga = PACKAGE_PRICES[tipe.toUpperCase()] || 0;
        return `<div class="log-item"><div class="log-head"><span class="log-aksi key">${escapeHtml(k.Kode_kunci)} • ${escapeHtml(tipe)}</span><span class="log-time">${formatDate(k.created_at)}</span></div><div class="log-body">Reseller: <b>${escapeHtml(p.nama || p.email || "-")}</b>${harga ? ` • <span style="color:#4ade80;">-${formatRp(harga)}</span>` : ""}</div><div class="log-device">Expired: ${formatDate(k.expired_at)}</div></div>`;
      }).join("");
    };

    const renderTransfers = () => {
      const el = document.getElementById("resTransferList");
      if (!el) return;
      if (!state.transfers.length) { el.innerHTML = `<div class="empty-msg">Belum ada riwayat transfer saldo.</div>`; return; }
      el.innerHTML = state.transfers.map(t => `<div class="log-item"><div class="log-head"><span class="log-aksi login">${formatRp(t.nominal)}</span><span class="log-time">${formatDate(t.created_at)}</span></div><div class="log-body">Dari: ${escapeHtml(t.pengirim_email || "-")}\nKe: ${escapeHtml(t.penerima_email || "-")}${t.catatan ? `\nCatatan: ${escapeHtml(t.catatan)}` : ""}</div></div>`).join("");
    };

    const loadPermintaan = async () => {
      const res = await authFetch(`${SUPABASE_URL}/rest/v1/permintaan_saldo?select=*&order=created_at.desc&limit=50`);
      if (res.ok) state.permintaan = await res.json();
      renderPermintaan();
    };
    const loadResellers = async () => {
      const res = await authFetch(`${SUPABASE_URL}/rest/v1/profiles?select=*&order=created_at.desc`);
      if (res.ok) state.profiles = await res.json();
      renderResellers(); renderPurchases(); renderPermintaan();
    };
    const loadKeys = async () => {
      const res = await authFetch(`${SUPABASE_URL}/rest/v1/kunci_akses?select=*&order=created_at.desc`);
      if (res.ok) state.keys = await res.json();
      updateStats(); renderPurchases();
    };
    const loadTransfers = async () => {
      const res = await authFetch(`${SUPABASE_URL}/rest/v1/riwayat_transfer?select=*&order=created_at.desc&limit=50`);
      if (res.ok) state.transfers = await res.json();
      renderTransfers();
    };

    document.querySelectorAll("#permintaanFilters .filter-chip").forEach(btn => btn.addEventListener("click", () => {
      document.querySelectorAll("#permintaanFilters .filter-chip").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentPermFilter = btn.dataset.pfilter;
      renderPermintaan();
    }));
    document.querySelectorAll("#resPurchaseFilters .filter-chip").forEach(btn => btn.addEventListener("click", () => {
      document.querySelectorAll("#resPurchaseFilters .filter-chip").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentPkgFilter = btn.dataset.pkg;
      renderPurchases();
    }));
    document.getElementById("searchResellerInput").addEventListener("input", renderResellers);
    document.getElementById("searchResPurchaseInput").addEventListener("input", renderPurchases);
    document.getElementById("btnReloadPermintaan").addEventListener("click", async () => { await loadPermintaan(); showToast("Antrean diperbarui!"); });
    document.getElementById("btnReloadResellers").addEventListener("click", async () => { await loadResellers(); showToast("Reseller diperbarui!"); });
    document.getElementById("btnReloadResPurchases").addEventListener("click", async () => { await loadKeys(); showToast("Riwayat diperbarui!"); });
    document.getElementById("btnReloadTransfers").addEventListener("click", async () => { await loadTransfers(); showToast("Transfer diperbarui!"); });

    document.getElementById("btnCreateReseller").addEventListener("click", async () => {
      const nama = document.getElementById("resCreateNama").value.trim();
      const email = document.getElementById("resCreateEmail").value.trim().toLowerCase();
      const password = document.getElementById("resCreatePass").value;
      const saldoAwal = Math.max(0, parseInt(document.getElementById("resCreateSaldo").value || "0", 10) || 0);
      if (!nama || !email || password.length < 6) { showToast("Isi nama, email, & password (min. 6 karakter)!"); return; }
      const btn = document.getElementById("btnCreateReseller");
      btn.disabled = true;
      try {
        const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, { method: "POST", headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.msg || data.error_description || `HTTP ${res.status}`);
        const newId = (data.user && data.user.id) || data.id;
        if (newId) {
          await new Promise(r => setTimeout(r, 400));
          await authFetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(newId)}`, { method: "PATCH", body: JSON.stringify({ nama, saldo: saldoAwal, role: "reseller" }) });
        }
        showToast(`Akun reseller ${nama} dibuat!`);
        await loadResellers();
      } catch (err) {
        showToast("Gagal buat akun: " + err.message);
      } finally {
        btn.disabled = false;
      }
    });

    document.getElementById("btnCekPenerima").addEventListener("click", async () => {
      const email = document.getElementById("tfEmailInput").value.trim();
      const box = document.getElementById("tfCheckResult");
      if (!email) { showToast("Masukkan email tujuan dulu!"); return; }
      try {
        const res = await rpcCall("cek_penerima", { p_email: email });
        box.className = res && res.ok ? "check-box-ok" : "check-box-err";
        box.textContent = res && res.ok ? `Penerima ditemukan: ${res.nama} (${res.email})` : ((res && res.error) || "Akun tidak ditemukan.");
        box.classList.remove("hidden");
      } catch (err) { box.className = "check-box-err"; box.textContent = err.message; box.classList.remove("hidden"); }
    });

    document.getElementById("btnSubmitTransfer").addEventListener("click", async () => {
      const email = document.getElementById("tfEmailInput").value.trim();
      const nominal = parseInt(document.getElementById("tfNominalInput").value || "0", 10);
      const catatan = document.getElementById("tfCatatanInput").value.trim();
      if (!email || !nominal || nominal <= 0) { showToast("Isi email tujuan & nominal > 0!"); return; }
      const btn = document.getElementById("btnSubmitTransfer");
      btn.disabled = true;
      try {
        const res = await rpcCall("transfer_saldo", { p_email_tujuan: email, p_nominal: nominal, p_catatan: catatan });
        if (res && res.ok) {
          showToast(`Berhasil kirim ${formatRp(nominal)} ke ${res.penerima}!`);
          await Promise.all([loadResellers(), loadTransfers()]);
        } else showToast((res && res.error) || "Transfer gagal!");
      } catch (err) {
        showToast("Gagal transfer: " + err.message);
      } finally {
        btn.disabled = false;
      }
    });

    await Promise.all([loadResellers(), loadKeys(), loadPermintaan(), loadTransfers()]);
  },
};
