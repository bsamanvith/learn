// Interactive comparisons for this chapter.
(() => {
  const { register, scenarioBars: bars } = window.Learn;

  register("observational-methods-first", root => bars(root, 5, 0, "Change in percentage points", x => {
    return { values: [["Before–after", 12], ["Difference-in-differences", 12-x]],
      summary: `The estimated differential change is ${12-x} points.` };
  }));

  register("observational-methods-second", root => bars(root, 0.3, 2, "Change in percentage points", x => {
    return { values: [["Encouragement effect", 20*x], ["Complier effect", 20]],
      summary: `A ${(100*x).toFixed(0)}-point first stage converts the reduced form to a 20-point complier effect.` };
  }));
})();
