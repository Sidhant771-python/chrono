const AppKernel = {
  currentSnapshotDataUrl: null,
  currentSnapshotName: "jitter_snapshot.png",
  currentAuditPdfBlob: null,
  currentAuditPdfName: "audit_report.pdf",

  init() {
    StorageManager.init();
    UIController.refreshAll();
    this.bindEvents();
  },

  bindEvents() {
    const dropZone = document.getElementById("dropZone");
    dropZone.addEventListener("dragover", (e) => { e.preventDefault(); dropZone.classList.add("dragover"); });
    dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
    dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropZone.classList.remove("dragover");
      if (e.dataTransfer.files.length) this.inspectPayload(e.dataTransfer.files[0]);
    });

    document.getElementById("payloadInput").addEventListener("change", (e) => {
      if (e.target.files.length) this.inspectPayload(e.target.files[0]);
    });

    document.getElementById("liveReportInput").addEventListener("change", (e) => {
      if (e.target.files.length) this.processLiveTelemetryReport(e.target.files[0]);
    });
  },

  setProgress(pct, text) {
    document.getElementById("progressBar").style.width = `${pct}%`;
    document.getElementById("stageLabel").textContent = text;
    document.getElementById("stagePct").textContent = `${pct}%`;
  },

  async inspectPayload(file) {
    document.getElementById("scanConsole").classList.add("active");
    const txnId = `CG-TXN-${String(StorageManager.store.transactions.length + 1).padStart(3, "0")}`;
    const ext = (file.name.split(".").pop() || "BIN").toUpperCase();
    const sizeKB = Math.max(1, Math.round(file.size / 1024));

    document.getElementById("activeTxnId").textContent = txnId;
    document.getElementById("activeFileName").textContent = file.name;
    document.getElementById("verdictBadge").innerHTML = "";
    document.getElementById("downloadSnapshotBtn").style.display = "none";
    document.getElementById("downloadAuditPdfBtn").style.display = "none";
    document.getElementById("exportStoreBtn").style.display = "none";

    try {
      this.setProgress(30, "COMPUTING SHANNON ENTROPY & EXTRACTING SYSCALL STRINGS");
      let parsed;
      if (ext === "PDF") parsed = await PDFParser.parse(file);
      else if (ext === "DOCX") parsed = await DocxParser.parse(file);
      else if (["TXT", "PS1", "BAT", "SH", "PY", "JS", "JSON", "LOG", "CSV"].includes(ext)) {
        parsed = await TextParser.parse(file);
      } else {
        parsed = await BinaryParser.parse(file);
      }

      this.setProgress(75, "EVALUATING TIMING-JITTER & RANSOMWARE HEURISTICS");
      const verdict = JitterDetector.evaluate(parsed.extractedText, parsed.entropy, ext);
      JitterDetector.drawOscilloscope("jitterCanvas", parsed.bytes, verdict.intercepted);

      const canvas = document.getElementById("jitterCanvas");
      const snapPngUrl = canvas.toDataURL("image/png");
      const baseClean = file.name.replace(/\.[^.]+$/, "");
      const snapName = `jitter_${baseClean}.png`;
      const pdfName = `forensic_${baseClean}.pdf`;

      const statusLabel = verdict.intercepted ? "INTERCEPTED" : "VERIFIED";
      const reportSummary =
        `TXN ID: ${txnId} | PAYLOAD: ${file.name} (${ext}, ${sizeKB} KB)\n` +
        `VERDICT: ${statusLabel} | JITTER RISK: ${verdict.jitterScore}% | ENTROPY: ${parsed.entropy}/8.0\n` +
        `DIAGNOSTICS: ${verdict.findings}\n\n` +
        `EXTRACTED PAYLOAD SAMPLE:\n${parsed.extractedText.slice(0, 900)}`;

      const pdfBlob = Utils.createForensicPDFBlob(pdfName, reportSummary);

      StorageManager.addTransaction({
        id: txnId,
        hash: Utils.fnv1aHash(file.name + Date.now()),
        timestamp: Utils.nowUTC(),
        payloadName: file.name,
        format: ext,
        sizeKB,
        jitterScore: verdict.jitterScore,
        entropyScore: parsed.entropy,
        status: statusLabel,
        findings: verdict.findings
      });

      // Save both PNG Jitter Snapshot and Forensic PDF into unified store
      const qCount = StorageManager.store.quarantineArchive.length;
      StorageManager.addQuarantineItem({
        vaultId: `CG-QRT-${String(qCount + 1).padStart(3, "0")}`,
        linkedTxn: txnId,
        savedAt: Utils.nowUTC(),
        originalName: file.name,
        archivedName: snapName,
        suggestedVSCodePath: `saved_records/quarantine_snapshots/${snapName}`,
        assetType: "SNAPSHOT_PNG",
        mimeType: "image/png",
        sizeKB: 18,
        summaryContent: snapPngUrl
      });

      StorageManager.addQuarantineItem({
        vaultId: `CG-QRT-${String(qCount + 2).padStart(3, "0")}`,
        linkedTxn: txnId,
        savedAt: Utils.nowUTC(),
        originalName: file.name,
        archivedName: pdfName,
        suggestedVSCodePath: `saved_records/audit_pdfs/${pdfName}`,
        assetType: "REPORT_PDF",
        mimeType: "application/pdf",
        sizeKB: 5,
        summaryContent: reportSummary
      });

      this.currentSnapshotDataUrl = snapPngUrl;
      this.currentSnapshotName = snapName;
      this.currentAuditPdfBlob = pdfBlob;
      this.currentAuditPdfName = pdfName;

      UIController.refreshAll();
      this.setProgress(100, "PRE-EXECUTION AUDIT COMMITTED TO chronoguard_unified_store.js");

      document.getElementById("verdictBadge").innerHTML =
        `<span class="status-pill ${statusLabel}">${statusLabel} // JITTER ${verdict.jitterScore}%</span>`;
      document.getElementById("auditOutput").textContent =
        `[TXN LOGGED]: ${txnId} -> saved_records/chronoguard_unified_store.js\n` +
        `[VS CODE SNAPSHOT]: saved_records/quarantine_snapshots/${snapName}\n` +
        `[VS CODE AUDIT PDF]: saved_records/audit_pdfs/${pdfName}\n` +
        `[HEURISTIC ENGINE]: ${verdict.findings}\n` +
        `------------------------------------------------------------\n` +
        (parsed.extractedText.trim().slice(0, 1200) || "[Binary payload inspected]");

      document.getElementById("downloadSnapshotBtn").style.display = "inline-block";
      document.getElementById("downloadAuditPdfBtn").style.display = "inline-block";
      document.getElementById("exportStoreBtn").style.display = "inline-block";
    } catch (err) {
      this.setProgress(100, "INSPECTION FAULT");
      document.getElementById("auditOutput").textContent = `Fault: ${err.message}`;
    }
  },

  async processLiveTelemetryReport(file) {
    const bar = document.getElementById("liveReportBar");
    const statusEl = document.getElementById("liveReportStatus");
    const outEl = document.getElementById("liveReportOutput");
    document.getElementById("liveReportName").textContent = file.name;

    bar.style.width = "35%";
    statusEl.textContent = "INGESTING LIVE ENDPOINT TELEMETRY...";

    const ext = (file.name.split(".").pop() || "LOG").toUpperCase();
    const sizeKB = Math.max(1, Math.round(file.size / 1024));

    try {
      let parsed;
      if (ext === "PDF") parsed = await PDFParser.parse(file);
      else if (ext === "DOCX") parsed = await DocxParser.parse(file);
      else parsed = await TextParser.parse(file);

      bar.style.width = "75%";
      const lines = parsed.extractedText.split(/\r?\n/).filter((l) => l.trim()).length;
      const verdict = JitterDetector.evaluate(parsed.extractedText, parsed.entropy, ext);
      const statusLabel = verdict.intercepted ? "INTERCEPTED" : "VERIFIED";

      const reportEntry = {
        reportId: `CG-RPT-${101 + StorageManager.store.liveTelemetryReports.length}`,
        streamHash: Utils.fnv1aHash(file.name + Date.now()),
        uploadedAt: Utils.nowUTC(),
        reportTitle: file.name,
        format: ext,
        sizeKB,
        verdict: statusLabel,
        threatScore: verdict.jitterScore,
        metricsSummary: `${lines} events | Entropy: ${parsed.entropy}/8.0 | ${sizeKB} KB`,
        processedLog: verdict.findings
      };

      StorageManager.addLiveReport(reportEntry);
      UIController.refreshAll();

      bar.style.width = "100%";
      statusEl.textContent = `COMMITTED -> ${reportEntry.reportId}`;
      outEl.textContent =
        `[LIVE REPORT]: ${reportEntry.reportId} (${reportEntry.streamHash})\n` +
        `[TELEMETRY]: ${reportEntry.metricsSummary}\n` +
        `[BEHAVIORAL SCAN]: ${reportEntry.processedLog}\n` +
        `[SAVED]: Committed into saved_records/chronoguard_unified_store.js.`;
    } catch (err) {
      bar.style.width = "100%";
      statusEl.textContent = "STREAM ERROR";
      outEl.textContent = `Error: ${err.message}`;
    }
  },

  downloadCurrentSnapshot() {
    if (!this.currentSnapshotDataUrl) return;
    const a = document.createElement("a");
    a.href = this.currentSnapshotDataUrl;
    a.download = this.currentSnapshotName;
    a.click();
  },

  downloadCurrentAuditPDF() {
    if (this.currentAuditPdfBlob) {
      Utils.triggerDownload(this.currentAuditPdfBlob, this.currentAuditPdfName, "application/pdf");
    }
  },

  downloadArchiveItem(index) {
    const item = StorageManager.store.quarantineArchive[index];
    if (!item) return;
    if (item.assetType === "SNAPSHOT_PNG") {
      const a = document.createElement("a");
      a.href = item.summaryContent;
      a.download = item.archivedName;
      a.click();
    } else {
      const pdfBlob = Utils.createForensicPDFBlob(item.archivedName, item.summaryContent);
      Utils.triggerDownload(pdfBlob, item.archivedName, "application/pdf");
    }
  }
};

document.addEventListener("DOMContentLoaded", () => AppKernel.init());
