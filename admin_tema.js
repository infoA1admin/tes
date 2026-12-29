window.AdminViews = window.AdminViews || {};
window.AdminViews.tema = {
  render(container) {
    container.innerHTML = `
      <section class="chamfer-card">
        <div class="card-inner">
          <span class="label-muted">WARNA TEMA (SUPABASE)</span>
          <div class="color-row">
            <input type="color" class="color-picker" id="themeColorPicker" value="#a855f7" />
            <input type="text" class="input-field" id="themeColorHex" value="#a855f7" maxlength="7" />
          </div>
          <div class="swatch-row">
            <button type="button" class="swatch" data-color="#a855f7" style="background:#a855f7;"></button>
            <button type="button" class="swatch" data-color="#38bdf8" style="background:#38bdf8;"></button>
            <button type="button" class="swatch" data-color="#10b981" style="background:#10b981;"></button>
            <button type="button" class="swatch" data-color="#ef4444" style="background:#ef4444;"></button>
            <button type="button" class="swatch" data-color="#f59e0b" style="background:#f59e0b;"></button>
            <button type="button" class="swatch" data-color="#ec4899" style="background:#ec4899;"></button>
          </div>
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btnSaveThemeColor" style="flex:1;">SIMPAN WARNA</button>
            <button type="button" class="btn-secondary" id="btnResetThemeColor">RESET</button>
          </div>
        </div>
      </section>

      <section class="chamfer-card">
        <div class="card-inner">
          <span class="label-muted">BRAND / HEADER (INFO A1)</span>
          <div class="upload-row">
            <div class="thumb-preview" id="brandThumb">A1</div>
            <div class="upload-actions">
              <div class="upload-btns">
                <label class="btn-secondary" style="text-align:center;flex:1;">UPLOAD FOTO<input type="file" accept="image/*" id="brandFileInput" class="hidden" /></label>
                <button type="button" class="btn-secondary" id="btnResetBrandLogo">RESET</button>
              </div>
              <input type="text" class="input-field" id="brandLogoUrlInput" placeholder="Atau URL foto logo..." />
            </div>
          </div>
          <span class="field-label">TEKS LOGO (CADANGAN)</span>
          <input type="text" class="input-field" id="brandLogoTextInput" maxlength="3" placeholder="A1" />
          <span class="field-label">NAMA BRAND</span>
          <input type="text" class="input-field" id="brandNameInput" placeholder="INFO A1" />
          <div class="btn-row"><button type="button" class="btn-primary" id="btnSaveBrand">SIMPAN BRAND</button></div>
        </div>
      </section>

      <section class="chamfer-card">
        <div class="card-inner">
          <span class="label-muted">ANDROID (CEB)</span>
          <div class="upload-row">
            <div class="thumb-preview" id="androidThumb">CEB</div>
            <div class="upload-actions">
              <div class="upload-btns">
                <label class="btn-secondary" style="text-align:center;flex:1;">UPLOAD FOTO<input type="file" accept="image/*" id="androidFileInput" class="hidden" /></label>
                <button type="button" class="btn-secondary" id="btnResetAndroidIcon">RESET</button>
              </div>
              <input type="text" class="input-field" id="androidIconUrlInput" placeholder="Atau URL ikon Android..." />
            </div>
          </div>
          <span class="field-label">NAMA</span><input type="text" class="input-field" id="androidNameInput" />
          <span class="field-label">BIO</span><input type="text" class="input-field" id="androidBioInput" />
          <span class="field-label">LINK KLIK TOMBOL ANDROID</span><input type="text" class="input-field" id="androidUrlInput" placeholder="https://..." />
          <div class="btn-row"><button type="button" class="btn-primary" id="btnSaveAndroid">SIMPAN ANDROID</button></div>
        </div>
      </section>

      <section class="chamfer-card">
        <div class="card-inner">
          <span class="label-muted">iOS / iPHONE (SEB)</span>
          <div class="upload-row">
            <div class="thumb-preview" id="iosThumb">SEB</div>
            <div class="upload-actions">
              <div class="upload-btns">
                <label class="btn-secondary" style="text-align:center;flex:1;">UPLOAD FOTO<input type="file" accept="image/*" id="iosFileInput" class="hidden" /></label>
                <button type="button" class="btn-secondary" id="btnResetIosIcon">RESET</button>
              </div>
              <input type="text" class="input-field" id="iosIconUrlInput" placeholder="Atau URL ikon iOS..." />
            </div>
          </div>
          <span class="field-label">NAMA</span><input type="text" class="input-field" id="iosNameInput" />
          <span class="field-label">BIO</span><input type="text" class="input-field" id="iosBioInput" />
          <span class="field-label">LINK KLIK TOMBOL LOGIN</span><input type="text" class="input-field" id="iosUrlInput" placeholder="sebs://..." />
          <div class="btn-row"><button type="button" class="btn-primary" id="btnSaveIos">SIMPAN iOS</button></div>
        </div>
      </section>

      <section class="chamfer-card">
        <div class="card-inner">
          <span class="label-muted">WEB 2 — ANDROID ONLY (CEB)</span>
          <div class="upload-row">
            <div class="thumb-preview" id="web2Thumb">CEB</div>
            <div class="upload-actions">
              <div class="upload-btns">
                <label class="btn-secondary" style="text-align:center;flex:1;">UPLOAD FOTO<input type="file" accept="image/*" id="web2FileInput" class="hidden" /></label>
                <button type="button" class="btn-secondary" id="btnResetWeb2Icon">RESET</button>
              </div>
              <input type="text" class="input-field" id="web2IconUrlInput" placeholder="Atau URL ikon Web 2..." />
            </div>
          </div>
          <span class="field-label">NAMA</span><input type="text" class="input-field" id="web2NameInput" />
          <span class="field-label">BIO</span><input type="text" class="input-field" id="web2BioInput" />
          <span class="field-label">LINK KLIK TOMBOL ANDROID</span><input type="text" class="input-field" id="web2UrlInput" placeholder="https://..." />
          <div class="btn-row"><button type="button" class="btn-primary" id="btnSaveWeb2">SIMPAN WEB 2</button></div>
        </div>
      </section>

      <section class="chamfer-card">
        <div class="card-inner">
          <span class="label-muted">SALURAN WHATSAPP</span>
          <span class="field-label">LINK URL SALURAN WA</span>
          <input type="text" class="input-field" id="waUrlInput" placeholder="https://whatsapp.com/channel/..." />
          <div class="btn-row"><button type="button" class="btn-primary" id="btnSaveWaUrl">SIMPAN URL WA</button></div>
        </div>
      </section>

      <section class="chamfer-card">
        <div class="card-inner">
          <span class="label-muted">QRIS PEMBAYARAN</span>
          <div class="upload-row">
            <div class="thumb-preview" id="qrisThumb">QRIS</div>
            <div class="upload-actions">
              <div class="upload-btns">
                <label class="btn-secondary" style="text-align:center;flex:1;">UPLOAD FOTO<input type="file" accept="image/*" id="qrisFileInput" class="hidden" /></label>
                <button type="button" class="btn-secondary" id="btnResetQris">RESET</button>
              </div>
              <input type="text" class="input-field" id="qrisUrlInput" placeholder="Atau URL foto QRIS..." />
            </div>
          </div>
          <div class="btn-row"><button type="button" class="btn-primary" id="btnSaveQris">SIMPAN QRIS</button></div>
        </div>
      </section>
    `;

    const bText = settingsState.brand_logo_text || "A1";
    applyThemeColor(settingsState.theme_color || DEFAULT_THEME_COLOR);
    renderThumb(document.getElementById("brandThumb"), settingsState.brand_logo_url || "", bText);
    document.getElementById("brandLogoUrlInput").value = settingsState.brand_logo_url || "";
    document.getElementById("brandLogoTextInput").value = bText;
    document.getElementById("brandNameInput").value = settingsState.brand_name || "INFO A1";

    renderThumb(document.getElementById("androidThumb"), settingsState.android_icon_url || "", "CEB");
    document.getElementById("androidIconUrlInput").value = settingsState.android_icon_url || "";
    document.getElementById("androidNameInput").value = settingsState.android_name || "CEB - CBT Exam Browser";
    document.getElementById("androidBioInput").value = settingsState.android_bio || "Platform aktif: Android (CEB)";
    document.getElementById("androidUrlInput").value = settingsState.android_url || "";

    renderThumb(document.getElementById("iosThumb"), settingsState.ios_icon_url || "", "SEB");
    document.getElementById("iosIconUrlInput").value = settingsState.ios_icon_url || "";
    document.getElementById("iosNameInput").value = settingsState.ios_name || "SEB - Safe Exam Browser";
    document.getElementById("iosBioInput").value = settingsState.ios_bio || "Platform aktif: iOS / iPhone (.seb)";
    document.getElementById("iosUrlInput").value = settingsState.ios_url || "";

    renderThumb(document.getElementById("web2Thumb"), settingsState.web2_icon_url || "", "CEB");
    document.getElementById("web2IconUrlInput").value = settingsState.web2_icon_url || "";
    document.getElementById("web2NameInput").value = settingsState.web2_name || "CEB - CBT Exam Browser";
    document.getElementById("web2BioInput").value = settingsState.web2_bio || "Platform aktif: Android (CEB)";
    document.getElementById("web2UrlInput").value = settingsState.web2_url || "";

    document.getElementById("waUrlInput").value = settingsState.wa_url || "";
    renderThumb(document.getElementById("qrisThumb"), settingsState.qris_url || "", "QRIS");
    document.getElementById("qrisUrlInput").value = settingsState.qris_url || "";

    const bindFileUpload = (fileId, urlId, thumbId, fallback) => {
      document.getElementById(fileId).addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          document.getElementById(urlId).value = reader.result;
          renderThumb(document.getElementById(thumbId), reader.result, fallback);
          showToast("Foto dimuat! Klik Simpan.");
        };
        reader.readAsDataURL(file);
      });
      document.getElementById(urlId).addEventListener("input", (e) => renderThumb(document.getElementById(thumbId), e.target.value.trim(), fallback));
    };

    bindFileUpload("brandFileInput", "brandLogoUrlInput", "brandThumb", "A1");
    bindFileUpload("androidFileInput", "androidIconUrlInput", "androidThumb", "CEB");
    bindFileUpload("iosFileInput", "iosIconUrlInput", "iosThumb", "SEB");
    bindFileUpload("web2FileInput", "web2IconUrlInput", "web2Thumb", "CEB");
    bindFileUpload("qrisFileInput", "qrisUrlInput", "qrisThumb", "QRIS");

    document.getElementById("themeColorPicker").addEventListener("input", (e) => applyThemeColor(e.target.value));
    document.getElementById("themeColorHex").addEventListener("input", (e) => {
      const v = e.target.value.trim();
      if (/^#[0-9a-fA-F]{6}$/.test(v)) applyThemeColor(v);
    });
    document.querySelectorAll(".swatch").forEach(btn => btn.addEventListener("click", () => applyThemeColor(btn.dataset.color)));

    document.getElementById("btnSaveThemeColor").addEventListener("click", () => {
      const hex = document.getElementById("themeColorHex").value.trim();
      if (!/^#[0-9a-fA-F]{6}$/.test(hex)) { showToast("Kode HEX tidak valid!"); return; }
      patchSettings({ theme_color: hex }, "Warna tema disimpan!", "UBAH_TEMA", `Warna tema -> ${hex}`);
    });
    document.getElementById("btnResetThemeColor").addEventListener("click", () => {
      applyThemeColor(DEFAULT_THEME_COLOR);
      patchSettings({ theme_color: DEFAULT_THEME_COLOR }, "Warna tema direset!", "UBAH_TEMA", `Reset warna -> ${DEFAULT_THEME_COLOR}`);
    });

    document.getElementById("btnResetBrandLogo").addEventListener("click", () => { document.getElementById("brandLogoUrlInput").value = ""; renderThumb(document.getElementById("brandThumb"), "", "A1"); });
    document.getElementById("btnResetAndroidIcon").addEventListener("click", () => { document.getElementById("androidIconUrlInput").value = ""; renderThumb(document.getElementById("androidThumb"), "", "CEB"); });
    document.getElementById("btnResetIosIcon").addEventListener("click", () => { document.getElementById("iosIconUrlInput").value = ""; renderThumb(document.getElementById("iosThumb"), "", "SEB"); });
    document.getElementById("btnResetWeb2Icon").addEventListener("click", () => { document.getElementById("web2IconUrlInput").value = ""; renderThumb(document.getElementById("web2Thumb"), "", "CEB"); });
    document.getElementById("btnResetQris").addEventListener("click", () => { document.getElementById("qrisUrlInput").value = ""; renderThumb(document.getElementById("qrisThumb"), "", "QRIS"); });

    document.getElementById("btnSaveBrand").addEventListener("click", () => patchSettings({
      brand_logo_url: document.getElementById("brandLogoUrlInput").value.trim() || null,
      brand_logo_text: document.getElementById("brandLogoTextInput").value.trim() || "A1",
      brand_name: document.getElementById("brandNameInput").value.trim() || "INFO A1",
    }, "Brand disimpan!", "UBAH_BRAND"));
    document.getElementById("btnSaveAndroid").addEventListener("click", () => patchSettings({
      android_icon_url: document.getElementById("androidIconUrlInput").value.trim() || null,
      android_name: document.getElementById("androidNameInput").value.trim(),
      android_bio: document.getElementById("androidBioInput").value.trim(),
      android_url: document.getElementById("androidUrlInput").value.trim() || null,
    }, "Pengaturan Android disimpan!", "UBAH_ANDROID"));
    document.getElementById("btnSaveIos").addEventListener("click", () => patchSettings({
      ios_icon_url: document.getElementById("iosIconUrlInput").value.trim() || null,
      ios_name: document.getElementById("iosNameInput").value.trim(),
      ios_bio: document.getElementById("iosBioInput").value.trim(),
      ios_url: document.getElementById("iosUrlInput").value.trim() || null,
    }, "Pengaturan iOS disimpan!", "UBAH_IOS"));
    document.getElementById("btnSaveWeb2").addEventListener("click", () => patchSettings({
      web2_icon_url: document.getElementById("web2IconUrlInput").value.trim() || null,
      web2_name: document.getElementById("web2NameInput").value.trim(),
      web2_bio: document.getElementById("web2BioInput").value.trim(),
      web2_url: document.getElementById("web2UrlInput").value.trim() || null,
    }, "Pengaturan Web 2 disimpan!", "UBAH_WEB2"));
    document.getElementById("btnSaveWaUrl").addEventListener("click", () => patchSettings({ wa_url: document.getElementById("waUrlInput").value.trim() || null }, "URL Saluran WA disimpan!", "UBAH_WA"));
    document.getElementById("btnSaveQris").addEventListener("click", () => patchSettings({ qris_url: document.getElementById("qrisUrlInput").value.trim() || null }, "Foto QRIS disimpan!", "UBAH_QRIS"));
  },
};
