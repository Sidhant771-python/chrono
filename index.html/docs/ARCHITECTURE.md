# ChronoGuard 2050 — Pre-Execution Behavioral & Timing-Jitter Ransomware Interceptor

## Overview
ChronoGuard is a modular, zero-backend client-side cybersecurity application engineered to inspect binaries, scripts, documents, and endpoint telemetry logs before execution. It detects ransomware staging using Shannon byte-entropy analysis, timing-jitter waveform visualization, and behavioral syscall/command heuristics.

## Directory Structure (23 Files)
- `index.html` — 4-tab 2050 Chrono-Telemetry command console.
- `assets/css/` — Modular dark-amber/obsidian HUD stylesheets (`theme.css`, `layout.css`, `components.css`).
- `assets/js/core/` — Kernel (`app.js`), config (`config.js`), and helpers including valid PDF generator (`utils.js`).
- `assets/js/security/` — Shannon entropy engine (`entropy_analyzer.js`) and timing-jitter heuristic detector (`jitter_detector.js`).
- `assets/js/parsers/` — Decoders for binaries (`binary_parser.js`), PDFs (`pdf_parser.js`), DOCX (`docx_parser.js`), and scripts/logs (`text_parser.js`).
- `assets/js/storage/` — Unified store controller (`storage_manager.js`).
- `assets/js/ui/` — View controller (`ui_controller.js`).
- `saved_records/chronoguard_unified_store.js` — Single unified database storing transactions, live reports, jitter `.png` snapshots, and forensic `.pdf` records.
