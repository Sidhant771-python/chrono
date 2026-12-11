const EntropyAnalyzer = {
  computeShannonEntropy(uint8Array) {
    if (!uint8Array || uint8Array.length === 0) return 0;
    const freq = new Array(256).fill(0);
    const sampleLen = Math.min(uint8Array.length, 65536);
    for (let i = 0; i < sampleLen; i++) {
      freq[uint8Array[i]]++;
    }
    let entropy = 0;
    for (let i = 0; i < 256; i++) {
      if (freq[i] > 0) {
        const p = freq[i] / sampleLen;
        entropy -= p * Math.log2(p);
      }
    }
    return Number(entropy.toFixed(2));
  }
};
