# Analysis of Boolean functions

Encode the two choices as signs. Independent uniform inputs give all sign vectors equal weight. A dictator copies one coordinate, parity multiplies all coordinates, and majority takes the sign of their sum for an odd number of voters. We can distinguish these rules without inspecting every noisy pair separately.

## 1. Coordinates for a truth table

Each input sign squares to one. Multiplying two characters gives $\chi_S\chi_T=\chi_{S\triangle T}$. The expectation is one if $S=T$ and zero otherwise, because a remaining independent fair sign has mean zero. Thus the characters are orthonormal. There are as many characters as truth-table entries, so expanding in this basis recovers every function exactly. This is <Ref to="math/fourier/harmonic-analysis-on-groups">Fourier analysis on a finite group</Ref> with the uniform inner product. Parseval's identity, $\sum_S\hat f(S)^2=\mathbb E f^2$, makes squared coefficients a unit budget when outputs are signs.

## 2. Flips, correlations and degree

Write $X^{(i)}$ for $X$ with coordinate $i$ flipped. The half-difference $(f(X)-f(X^{(i)}))/2$ is zero or a sign, so its mean square is the probability of an output flip. In Fourier coordinates only subsets containing $i$ survive, yielding $\mathrm{Inf}_i(f)=\sum_{S\ni i}\hat f(S)^2$. Summing over $i$ weights each coefficient by its degree.

Independently keep each sign with probability $(1+\rho)/2$ and flip it otherwise. For pairs of characters the mixed expectation vanishes unless their subsets coincide. For a common subset each matched coordinate contributes $\mathbb E[X_iY_i]=\rho$. The stability formula follows by expansion and independence of the pairs; its conversion to disagreement uses the sign output convention.

## 3. Finding an influential coordinate

The variance from <Ref to="math/probability/random-variables">random variables</Ref> equals the nonconstant Fourier mass. The total influence is at least that mass because every nonempty subset has degree at least one. Averaging only gives an individual influence at least $\mathrm{Var}(f)/n$. KKL improves this by a logarithmic factor. Its proof uses hypercontractivity to show that if every discrete derivative has very small support, their combined weighted mass cannot account for a balanced function. The variance factor is essential for rules almost always returning the same value. Tribes (an OR of disjoint AND blocks with tuned block size) shows that the logarithmic scale is essentially attainable for nearly balanced rules.

## 4. Learning a short expansion

Given independent uniform labelled examples, $\hat f(S)$ is the mean of bounded samples $f(X)\chi_S(X)$. The empirical average has variance at most $1/m$ for $m$ observations. To learn a degree-$d$ truncation estimate all $M=\sum_{j=0}^d\binom nj$ relevant coefficients. By orthogonality their squared errors add to the high-degree tail. Estimating each within $\eta$ contributes at most $M\eta^2$. For Boolean prediction, a sign error of the polynomial costs at least one unit of squared error before thresholding, so the mean-square bound controls misclassification. Computational cost grows with $M$.

A different access model permits testing linearity by querying $f(x),f(y),f(xy)$ with coordinatewise multiplication. Every parity character obeys $f(xy)=f(x)f(y)$. A violated query gives a direct counterexample to exact linearity.

## Worked experiment

Run **sims/walsh.py**. It sums over eight inputs for every subset of three coordinates. Majority has squared coefficient mass 0.75 at degree one and 0.25 at degree three. Parity puts unit mass at degree three and the dictator at degree one. The total influences are 1.5, 3 and 1. At input correlation 0.5, their output disagreements are 0.296875, 0.437500 and 0.250000.

## Faded example

For majority, insert the two nonzero weights into $S(\rho)=0.75\rho+0.25\rho^3$. At $\rho=0.5$, work out $S$ before converting it to a disagreement probability. The cubic term contributes 0.03125, giving $S=0.40625$ and disagreement $(1-S)/2$.

## Quick check

Why does a coefficient with a negative sign still contribute positively to stability for positive correlation? Using the same output rule on both copies multiplies that coefficient by itself.

## Pitfalls and connections

The distribution is part of the theorem. Uniform characters need a different orthonormal basis under biased inputs. Influence bounds and noise tests also play a role in hardness-of-approximation arguments in <Ref to="computing/theory/complexity-classes">complexity theory</Ref>, where acceptance probabilities of local predicates become algebraic quantities.
