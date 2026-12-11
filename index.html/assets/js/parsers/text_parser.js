const TextParser = {
  async parse(file) {
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const entropy = EntropyAnalyzer.computeShannonEntropy(bytes);
    const text = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    return { extractedText: text, bytes, entropy };
  }
};
