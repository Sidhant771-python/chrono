const DocxParser = {
  async parse(file) {
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const entropy = EntropyAnalyzer.computeShannonEntropy(bytes);
    const res = await mammoth.extractRawText({ arrayBuffer: buf });
    return { extractedText: res.value, bytes, entropy };
  }
};
