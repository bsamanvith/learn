// Interactive comparisons for this chapter.
(() => {
  const { register, scenarioBars: bars } = window.Learn;

  register("statistics-and-ml-first", root => bars(root, 1, 1, "Predicted response", x => {
    const second = 3 - x;
    return { values: [["Both sensors at 2", 6], ["Sensors at 2 and 1", 2*x + second]],
      summary: `Slopes ${x.toFixed(1)} and ${second.toFixed(1)} give the same fitted sum.` };
  }));

  register("statistics-and-ml-second", root => bars(root, 2, 2, "Estimated population mean", x => {
    return { values: [["Prediction alone", 10-x], ["Plus labelled residual", 10]],
      summary: `Adding the labelled residual mean of ${x.toFixed(2)} restores the mean in this constant-error example.` };
  }));
})();
