// ChronoGuard 2050 // Pre-Execution Ransomware Behavioral & Timing-Jitter Signatures
window.BEHAVIORAL_RULES_DB = [
  { id: "BHV-01", category: "SHADOW_COPY_WIPE", pattern: /vssadmin(\.exe)?\s+delete\s+shadows/i, weight: 98 },
  { id: "BHV-02", category: "RECOVERY_DISABLE", pattern: /bcdedit.*recoveryenabled\s+no/i, weight: 95 },
  { id: "BHV-03", category: "CRYPTO_API_BURST", pattern: /(CryptEncrypt|CryptGenKey|BCryptEncrypt|AES\.new|Fernet)/i, weight: 88 },
  { id: "BHV-04", category: "RANSOM_NOTE_DROP", pattern: /(DECRYPT_INSTRUCTIONS|YOUR_FILES_ARE_ENCRYPTED|bitcoin|monero|tor\s+browser)/i, weight: 94 },
  { id: "BHV-05", category: "TIMING_JITTER_EVASION", pattern: /(Sleep\s*\(\s*\d{4,}|Start-Sleep|anti-sandbox|rdtsc|QueryPerformanceCounter)/i, weight: 86 },
  { id: "BHV-06", category: "MASS_RENAME_LOOP", pattern: /(\.locked|\.encrypted|\.crypted|\.wnry|os\.walk.*rename)/i, weight: 92 },
  { id: "BHV-07", category: "POWERSHELL_ENCODED", pattern: /powershell.*(-enc|-encodedcommand|bypass|hidden)/i, weight: 90 },
  { id: "BHV-08", category: "WBADMIN_CATALOG_DEL", pattern: /wbadmin\s+delete\s+catalog/i, weight: 96 }
];
