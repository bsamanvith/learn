// Interactive comparisons for this chapter.
(() => {
  const { register, scenarioBars: bars } = window.Learn;

  register("causal-graphs-first", root => bars(root, 0.2, 2, "Pass probability", x => {
    return { values: [["Guide users", 0.5+0.4*x], ["Nonusers (80% well-prepared)", 0.62], ["Guide at target mix of 50%", 0.7]],
      summary: `At ${Math.round(100*x)}% well-prepared users, the crude difference is ${(0.5+0.4*x-0.62).toFixed(2)}.` };
  }));

  register("causal-graphs-second", root => bars(root, 0.5, 2, "Probability of B", x => {
    return { values: [["Among all invitees", 0.5/(0.5+0.5*x)], ["Invitees with A", 0.5], ["Invitees without A", 1]],
      summary: `The chance of an invitation is ${(0.5+0.5*x).toFixed(3)} under independent qualifications.` };
  }));
})();
