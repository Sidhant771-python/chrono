const PDFParser = {
  async parse(file) {
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const entropy = EntropyAnalyzer.computeShannonEntropy(bytes);
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    let combined = "";
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const tc = await page.getTextContent();
      combined += tc.items.map((it) => it.str).join(" ") + "\n";
    }
    return { extractedText: combined, bytes, entropy };
  }
};
