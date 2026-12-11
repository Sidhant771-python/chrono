const Utils = {
  nowUTC() {
    return new Date().toISOString().replace("T", " ").slice(0, 19);
  },
  fnv1aHash(seed) {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const hex = (h >>> 0).toString(16).toUpperCase().padStart(8, "0");
    return `0x${hex.slice(0, 4)}...${hex.slice(4)}`;
  },
  triggerDownload(blobOrText, filename, mime = "application/octet-stream") {
    const blob = blobOrText instanceof Blob ? blobOrText : new Blob([blobOrText], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },
  createForensicPDFBlob(title, reportText) {
    const safeLines = (reportText || "ChronoGuard Forensic Report")
      .replace(/[^\x20-\x7E\n]/g, " ")
      .split(/\r?\n/)
      .slice(0, 30)
      .map((line) => line.slice(0, 78).replace(/([()\\])/g, "\\$1"));

    let streamOps = "BT\n/F1 11 Tf\n45 750 Td\n14 TL\n";
    streamOps += `(ChronoGuard 2050 - Pre-Execution Audit: ${title.replace(/([()\\])/g, "\\$1")}) Tj\nT*\n(------------------------------------------------------------) Tj\nT*\n`;
    for (const ln of safeLines) {
      streamOps += `(${ln}) Tj\nT*\n`;
    }
    streamOps += "ET\n";

    const objects = [
      "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
      "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
      "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
      `4 0 obj\n<< /Length ${streamOps.length} >>\nstream\n${streamOps}endstream\nendobj\n`,
      "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n"
    ];

    let pdf = "%PDF-1.4\n";
    const offsets = [0];
    for (const obj of objects) {
      offsets.push(pdf.length);
      pdf += obj;
    }
    const xrefStart = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objects.length; i++) {
      pdf += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
    return new Blob([pdf], { type: "application/pdf" });
  }
};
