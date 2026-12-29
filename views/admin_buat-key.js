window.AdminViews = window.AdminViews || {};
window.AdminViews["buat-key"] = {
  render(container) {
    let selectedHours = 24;
    let selectedLabel = "1 HARI";

    container.innerHTML = `
      <section class="chamfer-card">
        <div class="card-inner">
          <span class="label-muted">+ BUAT KEY BARU</span>
          <div class="gen-row">
            <input type="text" class="input-field" id="newKeyInput" placeholder="Contoh: A1-889201" />
            <button type="button" class="btn-gen" id="btnRandomKey">ACAK</button>
          </div>
          <div class="chip-grid" id="durationChips">
            <button type="button" class="chip" data-hours="6" data-label="6 JAM">6 JAM</button>
            <button type="button" class="chip" data-hours="12" data-label="12 JAM">12 JAM</button>
            <button type="button" class="chip active" data-hours="24" data-label="1 HARI">1 HARI</button>
            <button type="button" class="chip" data-hours="72" data-label="3 HARI">3 HARI</button>
            <button type="button" class="chip" data-hours="168" data-label="7 HARI">7 HARI</button>
          </div>
          <button type="button" class="btn-primary" id="btnCreateKey">SIMPAN KEY KE SUPABASE</button>
        </div>
      </section>
    `;

    document.querySelectorAll("#durationChips .chip").forEach(chip => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("#durationChips .chip").forEach(c => c.classList.remove("active"));
        chip.classList.add("active");
        selectedHours = parseInt(chip.dataset.hours, 10);
        selectedLabel = chip.dataset.label;
      });
    });

    document.getElementById("btnRandomKey").addEventListener("click", () => {
      document.getElementById("newKeyInput").value = String(Math.floor(10000000 + Math.random() * 90000000));
    });

    document.getElementById("btnCreateKey").addEventListener("click", async () => {
      const code = document.getElementById("newKeyInput").value.trim();
      if (!code) { showToast("Isi atau acak kode key dulu!"); return; }
      const btn = document.getElementById("btnCreateKey");
      btn.disabled = true;
      try {
        const expireIso = new Date(Date.now() + selectedHours * 60 * 60 * 1000).toISOString();
        const res = await authFetch(`${SUPABASE_URL}/rest/v1/kunci_akses`, {
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify({ Kode_kunci: code, type_kunci: selectedLabel, expired_at: expireIso, aktif: true, device_id: null }),
        });
        if (!res.ok) throw new Error((await res.text()) || res.status);
        document.getElementById("newKeyInput").value = "";
        await logAdminAction("BUAT_KEY", "key", `Buat key ${code} (${selectedLabel})`);
        showToast(`Key ${code} dibuat (${selectedLabel})!`);
      } catch (err) {
        showToast("Gagal buat key: " + err.message);
      } finally {
        btn.disabled = false;
      }
    });
  },
};
