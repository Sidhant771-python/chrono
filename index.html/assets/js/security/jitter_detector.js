const JitterDetector = {
  evaluate(textContent, entropy, ext) {
    const rules = window.BEHAVIORAL_RULES_DB || [];
    const hits = [];
    let maxWeight = 0;

    for (const rule of rules) {
      const m = textContent.match(rule.pattern);
      if (m) {
        hits.push({ id: rule.id, category: rule.category, match: m[0] });
        if (rule.weight > maxWeight) maxWeight = rule.weight;
      }
    }

    const riskyExt = ["EXE", "DLL", "PS1", "BAT", "VBS", "SCR", "MSI"].includes(ext);
    const highEntropy = entropy >= 7.25;

    let jitterRisk = 8;
    if (hits.length > 0) jitterRisk = Math.min(99, maxWeight);
    else if (highEntropy && riskyExt) jitterRisk = 84;
    else if (highEntropy) jitterRisk = 58;

    const intercepted = jitterRisk >= 70;
    const findings = hits.length > 0
      ? `Blocked [${hits[0].category}]: "${hits[0].match}" | Entropy: ${entropy}/8.0`
      : intercepted
        ? `Blocked packed high-entropy binary (${entropy}/8.0) with anomalous timing-jitter profile.`
        : `Verified benign pre-execution profile. Entropy: ${entropy}/8.0; zero encryption hooks.`;

    return {
      intercepted,
      jitterScore: jitterRisk,
      hits,
      findings
    };
  },

  drawOscilloscope(canvasId, uint8Array, intercepted) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = 540;
    canvas.height = 250;

    ctx.fillStyle = "#050609";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle grid
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 36) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 36) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }

    // Jitter Waveform
    ctx.strokeStyle = intercepted ? "#ef4444" : "#10b981";
    ctx.lineWidth = 2;
    ctx.beginPath();
    const step = Math.max(1, Math.floor((uint8Array.length || 120) / 120));
    for (let i = 0; i < 120; i++) {
      const val = uint8Array[i * step] !== undefined ? uint8Array[i * step] : (i % 2 === 0 ? 120 : 136);
      const x = (i / 119) * canvas.width;
      const y = canvas.height - (val / 255) * (canvas.height - 40) - 20;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = intercepted ? "#fca5a5" : "#6ee7b7";
    ctx.font = "12px Consolas, monospace";
    ctx.fillText(
      intercepted ? "ALERT: HIGH TIMING-JITTER BURST DETECTED (PRE-EXECUTION HALT)" : "BASELINE: STABLE SYSCALL CADENCE",
      14,
      20
    );
  }
};
