const AppConfig = {
  appName: "CHRONOGUARD INTERCEPTOR",
  version: "5.0.0",
  unifiedStorageKey: "chronoguard_2050_unified_v1",
  maxArchiveItems: 40,
  pdfWorkerUrl: "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"
};

if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = AppConfig.pdfWorkerUrl;
}
