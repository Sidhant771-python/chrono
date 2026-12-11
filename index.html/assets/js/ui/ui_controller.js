const UIController = {
  switchTab(tabName) {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });
    document.querySelectorAll(".tab-view").forEach((view) => {
      view.classList.toggle("active", view.id === `tab-${tabName}`);
    });
  },

  refreshAll() {
    this.updateKPIs();
    this.renderQuarantineVault();
    this.renderTransactions();
    this.renderReports();
  },

  updateKPIs() {
    const txns = StorageManager.store.transactions || [];
    const reps = StorageManager.store.liveTelemetryReports || [];
    const verified = txns.filter((t) => t.status === "VERIFIED").length;
    const intercepted = txns.filter((t) => t.status === "INTERCEPTED").length;

    document.getElementById("kpiTotal").textContent = String(txns.length).padStart(2, "0");
    document.getElementById("kpiVerified").textContent = String(verified).padStart(2, "0");
    document.getElementById("kpiIntercepted").textContent = String(intercepted).padStart(2, "0");
    document.getElementById("kpiReports").textContent = String(reps.length).padStart(2, "0");
  },

  renderQuarantineVault() {
    const q = (document.getElementById("vaultSearch")?.value || "").toLowerCase();
    const items = (StorageManager.store.quarantineArchive || []).filter(
      (v) => v.originalName.toLowerCase().includes(q) || v.archivedName.toLowerCase().includes(q) || v.vaultId.toLowerCase().includes(q)
    );

    const grid = document.getElementById("vaultGalleryGrid");
    grid.innerHTML = items.length
      ? items.map((v, idx) => `
        <div class="vault-card">
          <div class="vault-card-head">
            <span class="mono-id">${v.vaultId}</span>
            <span class="status-pill ${v.assetType === "SNAPSHOT_PNG" ? "INTERCEPTED" : "VERIFIED"}">
              ${v.assetType === "SNAPSHOT_PNG" ? "JITTER .PNG" : "AUDIT .PDF"}
            </span>
          </div>
          <div class="vault-preview">
            ${v.assetType === "SNAPSHOT_PNG"
              ? `<img src="${v.summaryContent}" alt="${v.archivedName}" />`
              : `<pre>${v.summaryContent.slice(0, 320)}</pre>`}
          </div>
          <div>
            <strong style="font-size:0.88rem;">${v.archivedName}</strong>
            <div class="vault-meta">VS Code Folder: ${v.suggestedVSCodePath || ""}</div>
            <div class="vault-meta">Payload: ${v.originalName} | ${v.savedAt}</div>
          </div>
          <button class="cyber-btn safe-btn" onclick="AppKernel.downloadArchiveItem(${idx})">
            DOWNLOAD ${v.assetType === "SNAPSHOT_PNG" ? ".PNG" : ".PDF"} FOR VS CODE
          </button>
        </div>`).join("")
      : `<p style="color:var(--text-dim);">No quarantine snapshots or audit PDFs saved yet.</p>`;
  },

  renderTransactions() {
    const q = (document.getElementById("txnSearch")?.value || "").toLowerCase();
    const sf = document.getElementById("txnStatusFilter")?.value || "ALL";
    const rows = (StorageManager.store.transactions || []).filter((r) => {
      const mQ = r.id.toLowerCase().includes(q) || r.payloadName.toLowerCase().includes(q) || r.format.toLowerCase().includes(q);
      const mS = sf === "ALL" || r.status === sf;
      return mQ && mS;
    });

    document.getElementById("txnTableBody").innerHTML = rows.map((r) => `
      <tr>
        <td style="font-family:var(--font-mono); color:var(--amber);">${r.id}<br><span style="font-size:0.7rem; color:var(--text-dim);">${r.hash || ""}</span></td>
        <td style="font-family:var(--font-mono); font-size:0.78rem;">${r.timestamp}</td>
        <td><strong>${r.payloadName}</strong></td>
        <td style="font-family:var(--font-mono);">${r.format}</td>
        <td style="font-family:var(--font-mono);">${r.entropyScore}/8.0</td>
        <td style="font-family:var(--font-mono);">${r.jitterScore}%</td>
        <td><span class="status-pill ${r.status}">${r.status}</span></td>
        <td style="color:var(--text-dim); max-width:300px;">${r.findings}</td>
      </tr>`).join("");
  },

  renderReports() {
    const txns = StorageManager.store.transactions || [];
    const reps = StorageManager.store.liveTelemetryReports || [];
    const cleanCount = txns.filter((r) => r.status === "VERIFIED").length;
    const cleanPct = txns.length ? Math.round((cleanCount / txns.length) * 100) : 0;
    document.getElementById("cleanRateText").textContent = `${cleanPct}%`;

    const latest = reps[0];
    document.getElementById("lastScanReport").innerHTML = latest
      ? `<strong>Last Live Report:</strong> ${latest.reportId} (${latest.reportTitle})`
      : `<strong>Last Live Report:</strong> None uploaded yet`;

    const counts = {};
    [...txns, ...reps].forEach((x) => {
      const f = x.format || "BIN";
      counts[f] = (counts[f] || 0) + 1;
    });
    const denom = Math.max(1, txns.length + reps.length);
    document.getElementById("formatBars").innerHTML = Object.keys(counts).map((fmt) => {
      const pct = Math.round((counts[fmt] / denom) * 100);
      return `<div class="bar-row"><div class="bar-label"><span>${fmt}</span><span>${counts[fmt]} (${pct}%)</span></div><div class="bar-bg"><div class="bar-fill" style="width:${pct}%"></div></div></div>`;
    }).join("");

    document.getElementById("liveReportsBody").innerHTML = reps.map((rp) => `
      <tr>
        <td style="font-family:var(--font-mono); color:var(--emerald);">${rp.reportId}<br><span style="font-size:0.7rem; color:var(--text-dim);">${rp.streamHash}</span></td>
        <td style="font-family:var(--font-mono); font-size:0.78rem;">${rp.uploadedAt}</td>
        <td><strong>${rp.reportTitle}</strong></td>
        <td style="font-family:var(--font-mono);">${rp.format}</td>
        <td style="font-family:var(--font-mono); font-size:0.78rem;">${rp.metricsSummary}</td>
        <td style="font-family:var(--font-mono);">${rp.threatScore}%</td>
        <td><span class="status-pill ${rp.verdict}">${rp.verdict}</span></td>
      </tr>`).join("");
  }
};
