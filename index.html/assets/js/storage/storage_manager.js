const StorageManager = {
  store: {
    storeName: "CHRONOGUARD_2050_UNIFIED_STORE",
    version: "5.0.0",
    lastUpdated: "",
    vscodeFolders: {
      snapshotsFolder: "saved_records/quarantine_snapshots/",
      pdfsFolder: "saved_records/audit_pdfs/"
    },
    transactions: [],
    liveTelemetryReports: [],
    quarantineArchive: []
  },

  init() {
    const cached = localStorage.getItem(AppConfig.unifiedStorageKey);
    if (cached) {
      this.store = JSON.parse(cached);
    } else if (window.CHRONOGUARD_UNIFIED_STORE) {
      this.store = JSON.parse(JSON.stringify(window.CHRONOGUARD_UNIFIED_STORE));
    }
    this.persistAll();
  },

  persistAll() {
    this.store.lastUpdated = Utils.nowUTC();
    localStorage.setItem(AppConfig.unifiedStorageKey, JSON.stringify(this.store));
  },

  addTransaction(txn) {
    this.store.transactions.unshift(txn);
    this.persistAll();
  },

  addLiveReport(report) {
    this.store.liveTelemetryReports.unshift(report);
    this.persistAll();
  },

  addQuarantineItem(item) {
    this.store.quarantineArchive.unshift(item);
    if (this.store.quarantineArchive.length > AppConfig.maxArchiveItems) {
      this.store.quarantineArchive.pop();
    }
    this.persistAll();
  },

  exportUnifiedStoreJS() {
    this.store.lastUpdated = Utils.nowUTC();
    const content =
      `// ChronoGuard 2050 // Unified Pre-Execution Ransomware Store (saved_records/chronoguard_unified_store.js)\n` +
      `window.CHRONOGUARD_UNIFIED_STORE = ${JSON.stringify(this.store, null, 2)};\n`;
    Utils.triggerDownload(content, "chronoguard_unified_store.js", "application/javascript");
  },

  exportFullJSON() {
    Utils.triggerDownload(JSON.stringify(this.store, null, 2), "ChronoGuard_Forensic_Backup.json", "application/json");
  },

  resetAll() {
    if (!confirm("Reset chronoguard_unified_store.js state to baseline?")) return;
    localStorage.removeItem(AppConfig.unifiedStorageKey);
    this.store = JSON.parse(JSON.stringify(window.CHRONOGUARD_UNIFIED_STORE));
    this.persistAll();
    UIController.refreshAll();
  }
};
