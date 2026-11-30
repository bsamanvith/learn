// State traces for the finite automaton, parser, tape machine and clique verifier.
(() => {
  const L = window.Learn;
  if (!L) return;

  // One frame shows the input cells and the visible state after the last step.
  function trace(root, cases, build) {
    const canvas = root.querySelector("canvas");
    const readout = root.querySelector("[data-role=readout]");
    let choice = 0, index = 0, frames = build(cases[choice]);
    function move(delta) {
      index = Math.max(0, Math.min(frames.length - 1, index + delta));
    }
    L.wire(root, {}, {
      step: () => move(1),
      back: () => move(-1),
      reset: () => { index = 0; },
      example: () => {
        choice = (choice + 1) % cases.length;
        frames = build(cases[choice]);
        index = 0;
      },
    });
    return { el: root, tick() {
      const { cells, cursor, state, note } = frames[index];
      const narrow = canvas.clientWidth < 600;
      const { k, W, H } = L.fit(canvas, narrow ? 0.5 : 0.26);
      const cell = Math.min(50, (W - 16) / cells.length);
      const left = (W - cell * cells.length) / 2;
      L.label(k, state, W / 2, H * 0.26, {align: "center", size: narrow ? 14 : 18});
      cells.forEach((symbol, i) => {
        const x = left + i * cell, y = H * 0.42;
        k.fillStyle = L.alpha(i === cursor ? L.C.accent : L.C.data, i === cursor ? 0.4 : 0.13);
        k.fillRect(x + 1, y, cell - 2, cell);
        L.label(k, String(symbol), x + cell / 2, y + cell / 2, {align: "center", base: "middle", size: Math.min(cell / 2, 18)});
      });
      readout.textContent = `Step ${index} of ${frames.length - 1} · ${note}`;
    }};
  }

  L.register("cs-nfa-trace", root => trace(root, ["101", "110", "001", "111"], word => {
    // State 0 scans the prefix. A 0 can also start a guess of the final 01.
    let states = new Set([0]);
    const frame = (cursor, note) => ({ cells: [...word], cursor, state: "Active states {" + [...states].sort().join(", ") + "}", note });
    const frames = [frame(-1, "Start in state 0. Predict the active set after the first symbol.")];
    [...word].forEach((bit, i) => {
      const next = new Set([0]);
      if (bit === "0") next.add(1);
      if (states.has(1) && bit === "1") next.add(2);
      states = next;
      frames.push(frame(i, i + 1 === word.length ? (states.has(2) ? "Accept: state 2 is active at the end." : "Reject: state 2 is absent at the end.") : "State 1 guessed the latest 0. State 2 completes a guess on 1."));
    });
    return frames;
  }));

  L.register("cs-stack-trace", root => trace(root, ["(())", "())(", "()()", "(()"], word => {
    let depth = 0;
    const frame = (cursor, note) => ({ cells: [...word], cursor, state: "Stack: ⊥ " + "(".repeat(depth), note });
    const frames = [frame(-1, "The stack starts empty above its bottom marker.")];
    for (const [i, ch] of [...word].entries()) {
      if (ch === ")" && depth === 0) {
        frames.push(frame(i, "Reject: this close has no matching open."));
        break;
      }
      depth += ch === "(" ? 1 : -1;
      const done = i === word.length - 1;
      frames.push(frame(i, done ? (depth ? "Reject: an open is unmatched." : "Accept: every bracket has a partner.") : (ch === "(" ? "Push one opening bracket." : "Pop the matching opening bracket.")));
    }
    return frames;
  }));

  L.register("cs-tape-trace", root => trace(root, ["11", "1", "111", ""], word => {
    const tape = [...word, "□", "□"];
    const frames = [];
    for (let head = 0; head <= word.length; head++) {
      frames.push({ cells: tape.slice(), cursor: head, state: "State: seek blank", note: head < word.length ? "Read 1. Keep it and move right." : "Read blank. Write 1 and halt." });
    }
    tape[word.length] = "1";
    frames.push({ cells: tape, cursor: word.length, state: "State: halt", note: "The unary result contains one more mark." });
    return frames;
  }));

  L.register("cs-clique-trace", root => trace(root, [["x","¬y","z"],["x","¬x","z"],["¬z","y","¬y"]], choice => {
    const variable = literal => literal.replace("¬", "");
    const frames = [{ cells: choice, cursor: -1, state: "One literal per clause", note: "Inspect the three selected vertices for a pair of complements." }];
    for (let i = 0; i < choice.length; i++) {
      for (let j = 0; j < i; j++) {
        const conflict = variable(choice[i]) === variable(choice[j]) && choice[i] !== choice[j];
        frames.push({ cells: choice, cursor: i, state: choice[j] + " and " + choice[i], note: conflict ? "Missing edge: complementary literals cannot both be true. Reject this certificate." : "Edge present: these literals are compatible." });
        if (conflict) return frames;
      }
    }
    frames.push({ cells: choice, cursor: -1, state: "Clique verified", note: "Set all chosen literals to true. Every clause now has a true literal." });
    return frames;
  }));
})();
