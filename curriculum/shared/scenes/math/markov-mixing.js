// Scene for the Markov chains tour (math/probability/markov-chains): a distribution evolving
// under P, and its total-variation distance to π on a log scale against λ*^t.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, boxIn, axes, path, curve } = L;

  function chain(name, stay) {
    let P, names, lams;
    if (name === "weather") {
      P = [[0.7, 0.2, 0.1], [0.3, 0.4, 0.3], [0.2, 0.3, 0.5]]; names = ["sun", "cloud", "rain"];
      lams = [0.3 + Math.sqrt(0.03), 0.3 - Math.sqrt(0.03)];
    } else if (name === "cycle") {
      const m = 8; P = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => ((j - i + m) % m === 1 || (i - j + m) % m === 1 ? 0.5 : 0)));
      names = P.map((_, i) => String(i)); lams = Array.from({ length: m - 1 }, (_, k) => Math.cos(2 * Math.PI * (k + 1) / m));
    } else {
      const e = 0.02; P = Array.from({ length: 8 }, (_, i) => Array.from({ length: 8 }, (_, j) => {
        if (i === j) return 0; const same = (i < 4) === (j < 4);
        return same ? (1 - e) / 3 : (Math.abs(i - j) === 4 ? e : 0);
      }));
      names = ["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4"]; lams = [1 - 2 * e, -(1 - e) / 3 + e, -(1 - e) / 3 - e];
    }
    const n = P.length;
    const Q = P.map((row, i) => row.map((v, j) => (1 - stay) * v + (i === j ? stay : 0)));
    const lamStar = Math.max(...lams.map(l => Math.abs(stay + (1 - stay) * l)));
    // π by power iteration on the lazy version (always aperiodic).
    let pi = new Array(n).fill(1 / n);
    for (let it = 0; it < 3000; it++) { const nx = new Array(n).fill(0); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) nx[j] += pi[i] * (0.5 * P[i][j] + (i === j ? 0.5 : 0)); pi = nx; }
    return { Q, names, lamStar, pi, n };
  }

  L.register("mcmix", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { chain: "weather", stay: 0, playing: true };
    knobs(root, S, 2);
    let K = chain(S.chain, S.stay), mu, hist, acc = 0;
    const reset = () => { K = chain(S.chain, S.stay); mu = new Array(K.n).fill(0); mu[K.n === 3 ? 2 : 0] = 1; hist = [tvd()]; }; // weather starts rainy, the others in state 0
    const tvd = () => 0.5 * mu.reduce((s, v, i) => s + Math.abs(v - K.pi[i]), 0);
    reset();
    wire(root, S, { play: () => { S.playing = !S.playing; }, reset }, reset);
    root.querySelector("input[data-k=stay]")?.addEventListener("input", reset);
    function step() {
      const nx = new Array(K.n).fill(0);
      for (let i = 0; i < K.n; i++) for (let j = 0; j < K.n; j++) nx[j] += mu[i] * K.Q[i][j];
      mu = nx; hist.push(tvd()); 
    }
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.5, wide: 0.46, narrow: 1.15 });
      const t = hist.length - 1;
      // Left: bars of μ_t with π outlined.
      const A = boxIn(a, -0.5, K.n - 0.5, 0, 1);
      axes(k, A, { xs: [], ys: [0, 0.5, 1], fy: v => fmt(v, 1) });
      const bw = (A.X(1) - A.X(0)) * 0.7;
      mu.forEach((v, i) => {
        k.fillStyle = alpha(C.data, 0.8); k.fillRect(A.X(i) - bw / 2, A.Y(v), bw, A.Y(0) - A.Y(v));
        k.strokeStyle = C.accent; k.lineWidth = 2; k.setLineDash([4, 3]); k.strokeRect(A.X(i) - bw / 2, A.Y(K.pi[i]), bw, A.Y(0) - A.Y(K.pi[i])); k.setLineDash([]);
        label(k, K.names[i], A.X(i), A.Y(0) + 14, { align: "center", size: 11, color: C.muted });
      });
      label(k, `t = ${t} · bars: distribution · dashed: π`, A.left + A.width - 4, A.top + 2, { base: "top", align: "right", size: 11, color: C.muted });
      // Right: TV distance on a log axis, with λ*ᵗ for comparison.
      const B = boxIn(b, 0, 60, -6, 0);
      axes(k, B, { xs: [0, 20, 40, 60], ys: [0, -2, -4, -6], fx: v => fmt(v, 0), fy: v => (v ? "1e" + v : "1"), xl: "steps", yl: "TV to π", grid: true });
      const lg = v => Math.max(-6.2, Math.log10(Math.max(v, 1e-7)));
      if (K.lamStar < 1) curve(k, B, s => lg(hist[0] * K.lamStar ** s), 0, 60, C.muted, 1.2, { dash: [4, 4] });
      path(k, B, hist.map((v, i) => [i, lg(v)]), C.accent, 2.4);
      const gap = 1 - K.lamStar;
      out.innerHTML = `${{ weather: "Weather (3 states)", cycle: "Walk on a cycle of 8", rooms: "Two rooms joined by a narrow door (ε = 0.02)" }[S.chain]}, stay probability ${fmt(S.stay, 2)} · `
        + `λ* = max |λ| over λ ≠ 1 = <b>${fmt(K.lamStar, 4)}</b>, spectral gap ${fmt(gap, 4)} · TV now ${hist[hist.length - 1].toExponential(2)}. `
        + (gap < 1e-9 ? "λ* = 1: the chain is periodic and never converges. Raise the stay probability." : `The distance falls by about λ* per step (dashed), so getting within 0.01 takes about ln(100)/gap ≈ ${Math.ceil(Math.log(100) / gap)} steps.`);
    }
    return { el: root, tick(dt) { if (S.playing) { acc += (dt || 16) / 1000 * 3; while (acc >= 1) { if (hist.length <= 60) step(); acc--; } } draw(); } };
  });
})();
