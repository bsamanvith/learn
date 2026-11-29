// Scene for the martingales tour (math/probability/martingales): Pólya's urn converging to a random
// limit, gambler's ruin by optional stopping, and the doubling strategy that a bounded horizon defeats.
(() => {
  const L = window.Learn; if (!L) return;
  const { fmt, C, alpha, panes, label, knobs, wire, rng, boxIn, axes, path, curve } = L;
  const URNS = 2000, SHOW = 24, NMAX = 1000;
  const CK = []; for (let i = 0; i <= 40; i++) { const v = Math.round(10 ** (3 * i / 40)); if (!CK.includes(v)) CK.push(v); }

  L.register("mgplay", root => {
    const cv = root.querySelector("canvas"), out = root.querySelector("[data-role=readout]"), ou = root.querySelector('[data-out="u"]');
    const S = { mode: "urn", u: 0.6 };
    let seed = 11, urnAt, urnPaths, walks, walkKey = "";
    function sims() {
      const g = rng(seed++ * 104729 + 7);
      // Pólya urn: 1 red, 1 blue; draw, return with one more of the same colour.
      urnAt = CK.map(() => new Float32Array(URNS)); urnPaths = [];
      for (let u = 0; u < URNS; u++) {
        let r = 1, t = 2, c = 0; const keep = u < SHOW ? [[0, 0.5]] : null;
        for (let n = 1; n <= NMAX; n++) {
          if (g() < r / t) r++; t++;
          if (keep) keep.push([n, r / t]);
          while (c < CK.length && CK[c] === n) { urnAt[c][u] = r / t; c++; }
        }
        if (keep) urnPaths.push(keep);
      }
      walkKey = "";
    }
    sims();
    knobs(root, S, 2);
    wire(root, S, { fresh: sims });
    function ruinWalks(a, b) {
      const key = `${a},${b},${seed}`; if (key === walkKey) return walks;
      const g = rng(seed * 31 + a), paths = [], R = 3000; let hit = 0, tsum = 0;
      for (let r = 0; r < R; r++) {
        let s = 0, t = 0; const keep = r < 40 ? [[0, 0]] : null;
        while (s > -a && s < b) { s += g() < 0.5 ? 1 : -1; t++; if (keep) keep.push([t, s]); }
        if (s === b) hit++; tsum += t; if (keep) paths.push(keep);
      }
      walkKey = key; return (walks = { paths, p: hit / R, et: tsum / R, R });
    }
    function draw() {
      const { k, a, b } = panes(cv, { frac: 0.58, wide: 0.42, narrow: 1.6 });
      if (S.mode === "urn") {
        const ci = Math.round(S.u * (CK.length - 1)), n = CK[ci]; if (ou) ou.textContent = `n = ${n}`;
        const A = boxIn(a, 0, Math.log10(NMAX) + 0.02, 0, 1, 36, 18, 12, 38);
        axes(k, A, { xs: [0, 1, 2, 3], ys: [0, 0.5, 1], fx: v => String(10 ** v), fy: v => fmt(v, 1), xl: "draws (log scale)", grid: true });
        urnPaths.forEach((p, i) => path(k, A, p.filter(([m]) => m <= n).map(([m, f]) => [Math.log10(m + 1), f]), alpha(i % 2 ? C.accent : C.data, 0.7), 1.3));
        k.strokeStyle = alpha(C.ink, 0.5); k.setLineDash([4, 4]); k.beginPath(); k.moveTo(A.X(Math.log10(n + 1)), A.top); k.lineTo(A.X(Math.log10(n + 1)), A.top + A.height); k.stroke(); k.setLineDash([]);
        label(k, `fraction red in ${SHOW} urns`, A.left + 6, A.top - 4, { size: 11, color: C.muted });
        const B = boxIn(b, 0, 1, 0, 2.2, 30, 18, 12, 38), nb = 20, h = new Array(nb).fill(0);
        for (const v of urnAt[ci]) h[Math.min(nb - 1, Math.floor(v * nb))]++;
        k.fillStyle = alpha(C.accent, 0.5);
        h.forEach((c, i) => { const d = c / URNS * nb; k.fillRect(B.X(i / nb) + 0.5, B.Y(d), B.X(1 / nb) - B.X(0) - 1, B.Y(0) - B.Y(d)); });
        axes(k, B, { xs: [0, 0.5, 1], ys: [0, 1, 2], fx: v => fmt(v, 1), fy: v => fmt(v, 0), xl: "fraction red" });
        curve(k, B, () => 1, 0, 1, C.ink, 1.6, { dash: [5, 4] });
        label(k, `${URNS} urns after ${n} draws`, B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `Pólya's urn: start with one red and one blue ball, draw one, and put it back with another of the same colour. The fraction red is a martingale with values in [0, 1], so each urn's fraction <b>converges</b>: the paths flatten out. `
          + `But the limit is random: across urns it is uniform on [0, 1] (dashed). The early draws decide where each urn settles.`;
      } else if (S.mode === "ruin") {
        const bb = Math.max(1, Math.round(1 + 18 * S.u)), aa = 20 - bb, W = ruinWalks(aa, bb); if (ou) ou.textContent = `b = ${bb}`;
        const tmax = Math.max(60, Math.min(600, 3 * aa * bb));
        const A = boxIn(a, 0, tmax, -aa - 1, bb + 1, 36, 18, 12, 38);
        axes(k, A, { xs: [0, Math.round(tmax / 2), tmax], ys: [-aa, 0, bb], fx: v => fmt(v, 0), fy: v => (v > 0 ? "+" : "") + fmt(v, 0), xl: "steps", grid: true });
        W.paths.forEach(p => { const end = p[p.length - 1][1]; path(k, A, p, alpha(end > 0 ? C.accent : C.data, 0.55), 1.1); });
        label(k, `40 fair walks from 0, stopped at −${aa} or +${bb}`, A.left + 6, A.top - 4, { size: 11, color: C.muted });
        const B = boxIn(b, -0.5, 1.5, 0, 1, 30, 18, 12, 38), w = 0.5 * (B.X(1) - B.X(0));
        axes(k, B, { xs: [], ys: [0, 0.5, 1], fy: v => fmt(v, 1) });
        k.fillStyle = alpha(C.accent, 0.6); k.fillRect(B.X(0) - w / 2, B.Y(W.p), w, B.Y(0) - B.Y(W.p));
        k.fillStyle = alpha(C.data, 0.6); k.fillRect(B.X(1) - w / 2, B.Y(1 - W.p), w, B.Y(0) - B.Y(1 - W.p));
        const th = aa / (aa + bb);
        k.strokeStyle = C.ink; k.lineWidth = 2;
        for (const [x, v] of [[0, th], [1, 1 - th]]) { k.beginPath(); k.moveTo(B.X(x) - w / 2 - 4, B.Y(v)); k.lineTo(B.X(x) + w / 2 + 4, B.Y(v)); k.stroke(); }
        label(k, `hit +${bb}`, B.X(0), B.Y(0) + 15, { align: "center", size: 11, color: C.accent });
        label(k, `hit −${aa}`, B.X(1), B.Y(0) + 15, { align: "center", size: 11, color: C.data });
        label(k, `bars: ${W.R} walks · lines: optional stopping`, B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `Stop a fair ±1 walk when it reaches −${aa} or +${bb}. The walk is a martingale and the stopped walk is bounded, so E[S<sub>τ</sub>] = 0, which forces P(hit +${bb}) = ${aa}/${aa + bb} = <b>${fmt(th, 3)}</b> (simulated ${fmt(W.p, 3)}). `
          + `Applying the same theorem to S² − n gives E τ = ${aa} × ${bb} = <b>${aa * bb}</b> steps (simulated ${fmt(W.et, 1)}). A fair game cannot be beaten by choosing when to stop.`;
      } else {
        const K = Math.round(1 + 11 * S.u), win = 1 - 2 ** -K, loss = 2 ** K - 1; if (ou) ou.textContent = `${K} rounds`;
        // 40 gamblers: bet 1, double after each loss, stop at the first win or after K losses.
        const g = rng(seed * 7 + K), paths = [];
        for (let r = 0; r < 40; r++) {
          let w = 0, bet = 1; const p = [[0, 0]];
          for (let i = 1; i <= K; i++) { if (g() < 0.5) { w += bet; p.push([i, w]); break; } w -= bet; bet *= 2; p.push([i, w]); }
          paths.push(p);
        }
        const yl = -Math.max(8, loss * 1.05);
        const A = boxIn(a, 0, K + 0.3, yl, Math.max(2, -yl * 0.12), 46, 18, 12, 38);
        const yt = [yl, yl / 2, 0].map(v => Math.round(v));
        axes(k, A, { xs: [...Array(K + 1).keys()].filter(i => K <= 6 || i % 2 === 0), ys: yt, fx: v => fmt(v, 0), fy: v => fmt(v, 0), xl: "round", grid: true });
        paths.forEach(p => path(k, A, p, alpha(p[p.length - 1][1] > 0 ? C.accent : C.data, 0.7), 1.4));
        label(k, "40 gamblers' winnings, doubling after each loss", A.left + 6, A.top - 4, { size: 11, color: C.muted });
        const B = boxIn(b, -0.5, 1.5, 0, 1, 30, 18, 12, 38), w = 0.5 * (B.X(1) - B.X(0));
        axes(k, B, { xs: [], ys: [0, 0.5, 1], fy: v => fmt(v, 1) });
        k.fillStyle = alpha(C.accent, 0.6); k.fillRect(B.X(0) - w / 2, B.Y(win), w, B.Y(0) - B.Y(win));
        const lh = Math.max(1 - win, 0.004);
        k.fillStyle = alpha(C.data, 0.8); k.fillRect(B.X(1) - w / 2, B.Y(lh), w, B.Y(0) - B.Y(lh));
        label(k, "win +1", B.X(0), B.Y(0) + 15, { align: "center", size: 11, color: C.accent });
        label(k, `lose ${loss}`, B.X(1), B.Y(0) + 15, { align: "center", size: 11, color: C.data });
        label(k, `P(lose) = 2^−${K} = ${fmt(1 - win, K > 9 ? 4 : 3)}`, B.X(1), B.Y(lh) - 8, { align: "center", size: 11, color: C.data });
        label(k, "probability of each outcome", B.left + 4, B.top - 4, { size: 11, color: C.muted });
        out.innerHTML = `Bet 1 on a fair coin and double the stake after every loss, for at most <b>${K}</b> rounds. You win +1 with probability ${fmt(win, 4)}, but the rare run of ${K} losses costs <b>${loss.toLocaleString()}</b>, and the mean is exactly ${fmt(win, 4)} × 1 − ${fmt(1 - win, 4)} × ${loss.toLocaleString()} = <b>0</b>. `
          + `Optional stopping holds for this bounded stopping time. Remove the cap and you "surely" win 1, but only because the theorem's conditions fail: the bankroll you need has infinite expectation.`;
      }
    }
    return { el: root, tick() { draw(); } };
  });
})();
