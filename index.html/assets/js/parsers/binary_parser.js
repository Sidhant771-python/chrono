const BinaryParser = {
  async parse(file) {
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const entropy = EntropyAnalyzer.computeShannonEntropy(bytes);
    const decoder = new TextDecoder("latin1");
    const rawStrings = decoder.decode(bytes.slice(0, 65536)).replace(/[^\x20-\x7E\n]/g, " ");
    return { extractedText: rawStrings, bytes, entropy };
  }
};
