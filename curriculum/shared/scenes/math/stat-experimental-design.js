// Interactive comparisons for this chapter.
(() => {
  const { register, scenarioBars: bars } = window.Learn;

  register("experimental-design-first", root => bars(root, 0.75, 2, "Estimated score difference", x => {
    return { values: [["Crude difference", 2+20*(2*x-1)], ["Within-room contrast", 2]],
      summary: `With complementary room shares, the baseline imbalance contributes ${(20*(2*x-1)).toFixed(1)} points.` };
  }));

  register("experimental-design-second", root => bars(root, 3, 0, "Effect of sheet in points", x => {
    return { values: [["Without feedback", 4], ["With feedback", 4+x]],
      summary: `The difference of simple effects is ${x} points.` };
  }));
})();
