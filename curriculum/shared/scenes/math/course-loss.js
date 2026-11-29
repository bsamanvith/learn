// Scenes for the deck "Why squared error? Choosing a loss" (lessons/C06-choosing-a-loss.html).
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, shape, panes, boxIn, box, axes, curve, dot, label, knobs, wire, stepTween, tweenTo, rng, gauss } = L;

  // ---------- 1. One number for a pile of numbers: which c minimises the total loss? ----------
  L.register("centre", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const base = [1.1, 1.9, 2.3, 2.8, 3.4, 4.1, 4.6];
    const S = { ys: [...base], c: 5.6, loss: "sq", outlier: false };
    const LOSS = {
      sq: { name: "squared  Σ(yᵢ − c)²", f: r => r * r, agg: "sum" },
      abs: { name: "absolute  Σ|yᵢ − c|", f: r => Math.abs(r), agg: "sum" },
      max: { name: "worst case  max|yᵢ − c|", f: r => Math.abs(r), agg: "max" },
    };
    const total = c => { const l = LOSS[S.loss]; const v = S.ys.map(y => l.f(y - c)); return l.agg === "max" ? Math.max(...v) : v.reduce((a, b) => a + b, 0); };
    const argmin = () => { let best = 0, bv = Infinity; for (let i = 0; i <= 2000; i++) { const c = X0 + (X1 - X0) * i / 2000, v = total(c); if (v < bv - 1e-12) { bv = v; best = c; } } return best; };
    const X0 = -0.5, X1 = 14.5;
    let geo = null;
    wire(root, S, {
      outlier: () => { S.outlier = !S.outlier; S.ys = S.outlier ? [...base.slice(0, 6), 13.2] : [...base]; paintBtn(); },
      snap: () => tweenTo(S, { c: argmin() }, 600),
    });
    const ob = root.querySelector('[data-act="outlier"]');
    const paintBtn = () => { if (ob) ob.setAttribute("aria-pressed", String(S.outlier)); };
    L.drag(cv, {
      hit: (x, y) => {
        if (!geo) return null;
        const { A } = geo;
        const i = S.ys.findIndex(v => Math.hypot(x - A.X(v), y - geo.rowY) < 12);
        if (i >= 0) return i;
        return y < A.top + A.height + 14 ? "c" : null; // anywhere else on the number line moves c
      },
      move: (t, x) => {
        const v = Math.max(X0, Math.min(X1, geo.A.X0inv(x)));
        if (t === "c") S.c = v; else S.ys[t] = v;
        S.tween = null;
      },
    });
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.95);
      const topH = H * 0.36;
      const A = box(X0, X1, 0, 1, 40, 14, W - 56, topH - 30);
      A.X0inv = px => X0 + (px - A.left) / A.width * (X1 - X0);
      const rowY = A.top + A.height * 0.55;
      geo = { A, rowY };
      // number line
      k.strokeStyle = C.line; k.lineWidth = 1; k.beginPath(); k.moveTo(A.left, rowY); k.lineTo(A.left + A.width, rowY); k.stroke();
      for (let t = 0; t <= 14; t += 2) label(k, String(t), A.X(t), rowY + 20, { align: "center", size: 11 });
      // residual bars from c to each point
      S.ys.forEach((y, i) => {
        const yy = rowY - 10 - (i % 3) * 7;
        k.strokeStyle = alpha(C.accent, 0.55); k.lineWidth = 2;
        k.beginPath(); k.moveTo(A.X(S.c), yy); k.lineTo(A.X(y), yy); k.stroke();
      });
      S.ys.forEach(y => dot(k, A.X(y), rowY, 6.5, C.data, C.panel, 1.5));
      // the candidate c
      k.strokeStyle = C.accent; k.lineWidth = 2.5; k.beginPath(); k.moveTo(A.X(S.c), A.top - 4); k.lineTo(A.X(S.c), rowY + 8); k.stroke();
      dot(k, A.X(S.c), A.top - 4, 6, C.accent);
      label(k, "c", A.X(S.c) + 9, A.top + 2, { color: C.accent, size: 14, font: C.display, base: "middle" });
      // total loss as a function of c
      // Scale to the loss at the edges of the data, so the bottom of the curve is visible.
      const hi = Math.max(total(Math.min(...S.ys) - 0.5), total(Math.max(...S.ys) + 0.5)) * 1.1;
      const B = box(X0, X1, 0, hi, 40, topH + 10, W - 56, H - topH - 46);
      axes(k, B, { xs: [0, 2, 4, 6, 8, 10, 12, 14], ys: [0, hi / 2, hi].map(v => +v.toPrecision(2)), fy: v => fmt(v, v < 10 ? 1 : 0), xl: "c →", yl: "total loss" });
      curve(k, B, total, X0, X1, C.accent, 2.5, { n: 500 });
      const m = argmin(), mean = L.mean(S.ys), med = L.median(S.ys), mid = (Math.min(...S.ys) + Math.max(...S.ys)) / 2;
      k.setLineDash([4, 4]); k.strokeStyle = alpha(C.ink, 0.5); k.lineWidth = 1;
      k.beginPath(); k.moveTo(B.X(m), B.top); k.lineTo(B.X(m), B.top + B.height); k.stroke(); k.setLineDash([]);
      dot(k, B.X(m), B.Y(total(m)), 5, C.ink);
      if (total(S.c) <= hi) dot(k, B.X(S.c), B.Y(total(S.c)), 6.5, C.panel, C.accent, 3);
      if (W > 520) label(k, LOSS[S.loss].name, B.left + B.width - 4, B.top + 4, { align: "right", color: C.ink, size: 12, base: "top" });
      out.innerHTML = `c = <b>${fmt(S.c, 2)}</b> · total loss <b>${fmt(total(S.c), 2)}</b> · lowest at c ≈ <b>${fmt(m, 2)}</b>` +
        ` <br>mean <b>${fmt(mean, 2)}</b> · median <b>${fmt(med, 2)}</b> · midrange <b>${fmt(mid, 2)}</b>`;
    }
    paintBtn();
    return { el: root, tick(dt) { stepTween(S, dt, () => {}); draw(); } };
  });

  // ---------- 2. Each loss is a noise model in disguise ----------
  const huber = (r, d) => Math.abs(r) <= d ? r * r / 2 : d * (Math.abs(r) - d / 2);
  L.register("shapes", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { pick: "sq", d: 1, tween: null };
    const show = knobs(root, S, 2);
    wire(root, S);
    const rho = { sq: r => r * r / 2, abs: r => Math.abs(r), hub: r => huber(r, S.d) };
    const col = () => ({ sq: C.accent, abs: C.data, hub: C.class1 });
    const NAMES = { sq: "squared  r²/2", abs: "absolute  |r|", hub: "Huber" };
    // density ∝ exp(−ρ(r)), normalised numerically on [−8, 8]
    const dens = key => { const f = rho[key]; let Z = 0; const h = 0.01; for (let r = -8; r <= 8; r += h) Z += Math.exp(-f(r)) * h; return r => Math.exp(-f(r)) / Z; };
    function draw() {
      const P = panes(cv, { frac: 0.5, wide: 0.42, narrow: 1.15 });
      const { k } = P, c = col();
      const A = boxIn(P.a, -4, 4, 0, 6);
      axes(k, A, { xs: [-4, -2, 0, 2, 4], ys: [0, 2, 4, 6], xl: "residual r →", yl: "loss ρ(r)" });
      const B = boxIn(P.b, -4, 4, 0, 0.6);
      axes(k, B, { xs: [-4, -2, 0, 2, 4], ys: [0, 0.2, 0.4, 0.6], fy: v => v.toFixed(1), xl: "noise r →", yl: "density ∝ e^(−ρ(r))" });
      for (const key of ["sq", "abs", "hub"]) {
        const on = key === S.pick, w = on ? 3.2 : 1.6, colr = on ? c[key] : alpha(c[key], 0.4);
        curve(k, A, rho[key], -4, 4, colr, w, { n: 300 });
        curve(k, B, dens(key), -4, 4, colr, w, { n: 300 });
      }
      if (S.pick === "hub") for (const s of [-1, 1]) { k.setLineDash([3, 4]); k.strokeStyle = alpha(C.class1, 0.7); k.lineWidth = 1; k.beginPath(); k.moveTo(A.X(s * S.d), A.top); k.lineTo(A.X(s * S.d), A.top + A.height); k.stroke(); k.setLineDash([]); }
      label(k, NAMES[S.pick], A.left + A.width / 2, A.top + 4, { align: "center", color: c[S.pick], size: 13, base: "top" });
      const tail = dens(S.pick)(3) / dens(S.pick)(0);
      const named = { sq: "a Gaussian", abs: "a Laplace (double exponential)", hub: "Gaussian in the middle, exponential tails" };
      out.innerHTML = `ρ = <b>${NAMES[S.pick]}</b> ⇒ noise is <b>${named[S.pick]}</b> · a residual of 3 is <b>${fmt(tail, 4)}</b>× as likely as 0` + (S.pick === "hub" ? ` · δ = <b>${fmt(S.d, 2)}</b>` : "");
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- 3. One bad point: least squares, least absolute and Huber lines ----------
  function irls(xs, ys, weightFn, iters = 60) {
    let w = 0, b = 0;
    ({ w, b } = wls(xs, ys, xs.map(() => 1)));
    for (let t = 0; t < iters; t++) {
      const ws = xs.map((x, i) => weightFn(ys[i] - (w * x + b)));
      ({ w, b } = wls(xs, ys, ws));
    }
    return { w, b };
  }
  function wls(xs, ys, ws) {
    let sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
    xs.forEach((x, i) => { const v = ws[i]; sw += v; sx += v * x; sy += v * ys[i]; sxx += v * x * x; sxy += v * x * ys[i]; });
    const w = (sw * sxy - sx * sy) / (sw * sxx - sx * sx), b = (sy - w * sx) / sw;
    return { w, b };
  }
  L.register("robust", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const r = rng(7), xs = [], ys = [];
    for (let i = 0; i < 14; i++) { const x = 0.5 + 9 * i / 13; xs.push(x); ys.push(0.6 * x + 1 + 0.45 * gauss(r)); }
    xs.push(9.2); ys.push(-1.2); // the point you can drag
    const S = { show: { ols: true, lad: true, hub: true } };
    root.querySelectorAll("[data-line]").forEach(b => {
      b.setAttribute("aria-pressed", "true");
      b.addEventListener("click", () => { const k = b.dataset.line; S.show[k] = !S.show[k]; b.setAttribute("aria-pressed", String(S.show[k])); });
    });
    root.querySelector('[data-act="home"]')?.addEventListener("click", () => { xs[14] = 9.2; ys[14] = -1.2; });
    root.querySelector('[data-act="tame"]')?.addEventListener("click", () => { xs[14] = 8.6; ys[14] = 0.6 * 8.6 + 1; });
    let B = null;
    L.drag(cv, {
      hit: (x, y) => { if (!B) return null; let best = null, bd = 18; xs.forEach((v, i) => { const d = Math.hypot(x - B.X(v), y - B.Y(ys[i])); if (d < bd) { bd = d; best = i; } }); return best; },
      move: (i, x, y) => { xs[i] = Math.max(0, Math.min(10, (x - B.left) / B.width * 10)); ys[i] = Math.max(-2, Math.min(10, 10 - (y - B.top) / B.height * 12)); },
    });
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.85);
      B = box(0, 10, -2, 10, 36, 12, W - 50, H - 44);
      axes(k, B, { xs: [0, 2, 4, 6, 8, 10], ys: [0, 4, 8], xl: "x →", yl: "y" });
      const fits = {
        ols: wls(xs, ys, xs.map(() => 1)),
        lad: irls(xs, ys, e => 1 / Math.max(Math.abs(e), 1e-4)),
        hub: irls(xs, ys, e => Math.abs(e) <= 1 ? 1 : 1 / Math.abs(e)),
      };
      const colr = { ols: C.accent, lad: C.data, hub: C.class1 };
      for (const key of ["lad", "hub", "ols"]) if (S.show[key]) curve(k, B, x => fits[key].w * x + fits[key].b, 0, 10, colr[key], key === "ols" ? 3 : 2.5, { dash: key === "lad" ? [7, 5] : null });
      xs.forEach((x, i) => dot(k, B.X(x), B.Y(ys[i]), i === 14 ? 7.5 : 5, i === 14 ? C.bad : C.data, i === 14 ? C.panel : null, 2));
      label(k, "drag me (or any point)", B.X(xs[14]) + (xs[14] > 6 ? -12 : 12), B.Y(ys[14]) + 4, { align: xs[14] > 6 ? "right" : "left", color: C.bad, size: 11, base: "middle" });
      const f = v => `${fmt(v.w, 2)}·x ${v.b < 0 ? "−" : "+"} ${fmt(Math.abs(v.b), 2)}`;
      out.innerHTML = `<span class="kt">least squares</span> ŷ = <b>${f(fits.ols)}</b> · <span class="kt data">least absolute</span> ŷ = <b>${f(fits.lad)}</b> · <span class="kt good">Huber (δ = 1)</span> ŷ = <b>${f(fits.hub)}</b> · the 14 honest points follow y = 0.6x + 1 plus noise`;
    }
    return { el: root, tick() { draw(); } };
  });

  // ---------- 4. Which estimate wobbles least? Mean vs median vs Huber, under four kinds of noise ----------
  function huberLoc(x, k = 1.345) {
    let m = L.median(x);
    const s = L.median(x.map(v => Math.abs(v - m))) / 0.6745 || 1;
    for (let t = 0; t < 30; t++) { let sw = 0, sv = 0; for (const v of x) { const r = Math.abs(v - m) / s, w = r <= k ? 1 : k / r; sw += w; sv += w * v; } m = sv / sw; }
    return m;
  }
  L.register("race", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { noise: "gauss", data: null, playing: !L.reduced(), acc: 0 };
    const r = rng(2026), N = 25, BINS = 41, LIM = 1.2;
    const NOISE = {
      gauss: () => gauss(r),
      laplace: () => L.laplace(r),
      t3: () => { const z = gauss(r); let c = 0; for (let i = 0; i < 3; i++) { const g = gauss(r); c += g * g; } return z / Math.sqrt(c / 3); },
      wild: () => r() < 0.1 ? 10 * gauss(r) : gauss(r),
    };
    const reset = () => { S.data = { mean: [], median: [], huber: [] }; };
    reset();
    wire(root, S, { play: () => { S.playing = !S.playing; syncPlay(); }, clear: reset }, () => reset());
    const pb = root.querySelector('[data-act="play"]'); const syncPlay = () => { if (pb) pb.textContent = S.playing ? "Pause" : "Run"; }; syncPlay();
    const sd = a => { if (a.length < 2) return NaN; const m = L.mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
    function sample() {
      const x = Array.from({ length: N }, NOISE[S.noise]);
      S.data.mean.push(L.mean(x)); S.data.median.push(L.median(x)); S.data.huber.push(huberLoc(x));
    }
    function draw() {
      const { k, W, H } = shape(cv, 0.5, 0.95);
      const rows = [["mean", "mean (squared loss)", C.accent], ["median", "median (absolute loss)", C.data], ["huber", "Huber estimate", C.class1]];
      const rowH = (H - 30) / 3;
      const sds = rows.map(([key]) => sd(S.data[key]));
      const best = Math.min(...sds.filter(isFinite));
      rows.forEach(([key, name, colr], j) => {
        const B = box(-LIM, LIM, 0, 1, 16, 8 + j * rowH + 18, W - 32, rowH - 30);
        const counts = new Array(BINS).fill(0);
        for (const v of S.data[key]) { const i = Math.floor((v + LIM) / (2 * LIM) * BINS); if (i >= 0 && i < BINS) counts[i]++; }
        const mx = Math.max(1, ...counts), bw = B.width / BINS;
        k.fillStyle = alpha(colr, 0.75);
        counts.forEach((c, i) => { const h = c / mx * B.height; k.fillRect(B.left + i * bw + 1, B.top + B.height - h, bw - 2, h); });
        k.strokeStyle = C.line; k.lineWidth = 1; k.beginPath(); k.moveTo(B.left, B.top + B.height); k.lineTo(B.left + B.width, B.top + B.height); k.stroke();
        k.strokeStyle = alpha(C.ink, 0.5); k.setLineDash([3, 3]); k.beginPath(); k.moveTo(B.X(0), B.top - 6); k.lineTo(B.X(0), B.top + B.height); k.stroke(); k.setLineDash([]);
        const s = sds[j];
        label(k, name, B.left, B.top - 6, { color: colr, size: 12.5, base: "alphabetic" });
        label(k, isFinite(s) ? `spread (sd) ${fmt(s, 3)}${Math.abs(s - best) < 1e-12 ? "  ← tightest" : ""}` : "", B.left + B.width, B.top - 6, { align: "right", size: 12, color: Math.abs(s - best) < 1e-12 ? C.ink : C.muted });
      });
      label(k, "−1", 16 + (W - 32) * (0.2 / 2.4) * 1, H - 8, { align: "center", size: 11 });
      label(k, "0 = the true centre", W / 2, H - 8, { align: "center", size: 11 });
      label(k, "+1", W - 16 - (W - 32) * (0.2 / 2.4), H - 8, { align: "center", size: 11 });
      const n = S.data.mean.length;
      const v = sds[0] ** 2 / sds[1] ** 2;
      out.innerHTML = `<b>${n}</b> datasets of ${N} points each · var(mean) / var(median) = <b>${fmt(v, 2)}</b> ${n > 200 ? (v < 1 ? "(the mean wins)" : "(the median wins)") : ""}`;
    }
    return {
      el: root,
      tick(dt) {
        if (S.playing && S.data.mean.length < 20000) { S.acc += dt; const per = Math.min(60, 4 + Math.floor(S.data.mean.length / 40)); while (S.acc > 16) { S.acc -= 16; for (let i = 0; i < per; i++) sample(); } }
        draw();
      },
    };
  });

  // ---------- 5. Accept a little bias: ridge's error as λ grows ----------
  L.register("ridge", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const S = { sigma: 2, w: 1, lam: 0, tween: null };
    const show = knobs(root, S, 2);
    const s = 10; // Σ xᵢ² for the design
    const bias2 = l => (l * S.w / (s + l)) ** 2, vari = l => S.sigma ** 2 * s / (s + l) ** 2, mse = l => bias2(l) + vari(l);
    function draw() {
      const { k, W, H } = shape(cv, 0.44, 0.8);
      const lmax = 20, top = Math.max(mse(0), vari(0)) * 1.15;
      const B = box(0, lmax, 0, top, 46, 16, W - 62, H - 50);
      axes(k, B, { xs: [0, 5, 10, 15, 20], ys: [0, top / 2, top].map(v => +v.toPrecision(2)), fy: v => fmt(v, 2), xl: "penalty λ →", yl: "expected squared error of ŵ" });
      curve(k, B, bias2, 0, lmax, alpha(C.data, 0.9), 2, { dash: [6, 4] });
      curve(k, B, vari, 0, lmax, alpha(C.class1, 0.9), 2, { dash: [2, 4] });
      curve(k, B, mse, 0, lmax, C.accent, 3);
      const ls = S.sigma ** 2 / S.w ** 2;
      if (ls <= lmax) { dot(k, B.X(ls), B.Y(mse(ls)), 6, C.ink); label(k, `best λ = σ²/w² = ${fmt(ls, 2)}`, B.X(ls) + 8, B.Y(mse(ls)) + 16, { size: 11.5, color: C.ink }); }
      dot(k, B.X(0), B.Y(mse(0)), 6, C.panel, C.accent, 3);
      label(k, "λ = 0: plain least squares", B.X(0) + 10, B.Y(mse(0)) - 8, { size: 11.5, color: C.accent });
      dot(k, B.X(S.lam), B.Y(mse(S.lam)), 6.5, C.accent);
      label(k, "bias²", B.left + B.width - 4, B.Y(bias2(lmax)) - 8, { align: "right", size: 11.5, color: C.data });
      label(k, "variance", B.left + B.width - 4, B.Y(vari(lmax)) + 14, { align: "right", size: 11.5, color: C.class1 });
      out.innerHTML = `λ = <b>${fmt(S.lam, 1)}</b> · bias² <b>${fmt(bias2(S.lam), 3)}</b> + variance <b>${fmt(vari(S.lam), 3)}</b> = <b>${fmt(mse(S.lam), 3)}</b> · least squares (λ = 0): <b>${fmt(mse(0), 3)}</b> · best possible: <b>${fmt(mse(ls), 3)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });

  // ---------- 6. R² is squared error, rescaled ----------
  L.register("rsq", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]");
    const r = rng(31), xs = [], ys = [];
    for (let i = 0; i < 16; i++) { const x = 0.5 + 9 * i / 15 + 0.2 * gauss(r); xs.push(x); ys.push(0.55 * x + 1.4 + 0.8 * gauss(r)); }
    const n = xs.length, mx = L.mean(xs), my = L.mean(ys);
    const wS = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0), bS = my - wS * mx;
    const S = { w: -0.2, b: 5, tween: null };
    const show = knobs(root, S, 2);
    root.querySelector('[data-act="best"]')?.addEventListener("click", () => tweenTo(S, { w: wS, b: bS }));
    root.querySelector('[data-act="flat"]')?.addEventListener("click", () => tweenTo(S, { w: 0, b: my }));
    const SST = ys.reduce((s, y) => s + (y - my) ** 2, 0);
    function draw() {
      const P = panes(cv, { frac: 0.6, wide: 0.46, narrow: 1.2 });
      const { k } = P;
      const B = boxIn(P.a, 0, 10, -1, 9);
      axes(k, B, { xs: [0, 2, 4, 6, 8, 10], ys: [0, 4, 8], xl: "x →", yl: "y" });
      curve(k, B, () => my, 0, 10, alpha(C.muted, 0.8), 1.5, { dash: [5, 5] });
      label(k, "ȳ: predict the average", B.left + B.width - 4, B.Y(my) - 6, { align: "right", size: 11, color: C.muted });
      k.strokeStyle = alpha(C.accent, 0.55); k.lineWidth = 1.5;
      xs.forEach((x, i) => { k.beginPath(); k.moveTo(B.X(x), B.Y(ys[i])); k.lineTo(B.X(x), B.Y(S.w * x + S.b)); k.stroke(); });
      curve(k, B, x => S.w * x + S.b, 0, 10, C.accent, 3);
      xs.forEach((x, i) => dot(k, B.X(x), B.Y(ys[i]), 4.5, C.data));
      const SSE = xs.reduce((s, x, i) => s + (ys[i] - S.w * x - S.b) ** 2, 0), R2 = 1 - SSE / SST;
      // bars
      const Q = P.b, top = Math.max(SST, SSE) * 1.1, bw = Math.min(70, Q.w / 4);
      const Bb = box(0, 1, 0, top, Q.x + 10, Q.y + 26, Q.w - 20, Q.h - 70);
      const bar = (x, v, colr, name) => {
        const h = Math.min(v, top) / top * Bb.height;
        k.fillStyle = colr; k.fillRect(Bb.left + x - bw / 2, Bb.top + Bb.height - h, bw, h);
        label(k, name, Bb.left + x, Bb.top + Bb.height + 16, { align: "center", size: 12, color: C.ink });
        label(k, fmt(v, 1), Bb.left + x, Bb.top + Bb.height - h - 6, { align: "center", size: 12, color: C.ink });
      };
      bar(Bb.width * 0.28, SSE, alpha(C.accent, 0.85), "SSE (your line)");
      bar(Bb.width * 0.72, SST, alpha(C.muted, 0.6), "SST (the average)");
      label(k, `R² = 1 − SSE/SST = ${fmt(R2, 3)}`, Q.x + Q.w / 2, Q.y + 10, { align: "center", size: 15, color: R2 < 0 ? C.bad : C.ink, font: C.display, base: "middle" });
      out.innerHTML = `SSE <b>${fmt(SSE, 2)}</b> · SST <b>${fmt(SST, 2)}</b> (fixed: it never sees your line) · R² <b>${fmt(R2, 3)}</b>` + (R2 < 0 ? " · <b>negative</b>: worse than predicting the average" : "") + ` · best possible R² = <b>${fmt(1 - xs.reduce((s, x, i) => s + (ys[i] - wS * x - bS) ** 2, 0) / SST, 3)}</b>`;
    }
    return { el: root, tick(dt) { stepTween(S, dt, show); draw(); } };
  });
})();
