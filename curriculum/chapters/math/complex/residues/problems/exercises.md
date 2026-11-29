# Exercises RS: Residues and contour integration

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### RS.1 🟢 Laurent series
Find the Laurent series of $\frac{1}{z^2(1 - z)}$ on $0 < |z| < 1$ and on $|z| > 1$, and of $z^3e^{1/z}$ on $|z| > 0$.

### RS.2 🟢 Classify
Classify the singularities (including at the zeros of denominators) of $\frac{z}{e^z - 1}$, $\frac{1}{z\sin z}$, $\sin\frac1z$ and $\frac{z^2 - 1}{(z-1)^3}$.

### RS.3 🟢 Residues
Find $\operatorname{Res}_0\frac{e^{2z}}{z^3}$, $\operatorname{Res}_{i\pi}\frac1{e^z + 1}$, $\operatorname{Res}_1\frac{z}{(z - 1)^2(z + 2)}$ and $\operatorname{Res}_0\cot z$.

### RS.4 🟡 A rational integral
Show $\int_{-\infty}^\infty\frac{dx}{(x^2 + 1)(x^2 + 4)} = \frac\pi6$.

### RS.5 🟡 A trigonometric integral
Show $\int_0^{2\pi}\frac{\cos 2\theta}{5 - 4\cos\theta}d\theta = \frac\pi6$.

### RS.6 🟡 A Fourier integral
For $a > 0$ and $\xi \in \mathbb R$, show $\int_{-\infty}^\infty\frac{e^{-i\xi x}}{x^2 + a^2}dx = \frac\pi ae^{-a|\xi|}$. Why do you close in the lower half plane when $\xi > 0$?

### RS.7 🟡 Counting zeros
How many zeros does $z^7 - 5z^3 + 1$ have in $|z| < 1$? In $1 < |z| < 2$?

### RS.8 🟡 Sums
Use $\pi\cot\pi z$ to show $\sum_{n\ge1}\frac1{n^4} = \frac{\pi^4}{90}$. (You need $\pi\cot\pi z = \frac1z - \frac{\pi^2}3z - \frac{\pi^4}{45}z^3 - \cdots$.)

### RS.9 🟡 Alternating sums
Use $\frac{\pi}{\sin\pi z}$ (residue $(-1)^n$ at $n$) to show $\sum_{n\ge1}\frac{(-1)^{n+1}}{n^2} = \frac{\pi^2}{12}$.

### RS.10 🟣 Laurent uniqueness and Cauchy estimates
Prove that if $f$ is holomorphic on $0 < |z| < 1$ and $|f(z)| \le C|z|^{-3/2}$, then $z = 0$ is at worst a simple pole.

### RS.11 🟣 Meromorphic on the sphere
Prove that a function meromorphic on $\mathbb C$ with at most a pole at $\infty$ (i.e. $f(1/w)$ has at most a pole at $w = 0$) is rational. Deduce that the sum of the residues of a rational function, including at $\infty$, is 0.

### RS.12 🟣 Open mapping
Use the argument principle to prove that a nonconstant holomorphic function maps open sets to open sets.

### RS.13 🔴 Keyhole
Compute $\int_0^\infty\frac{\ln x}{(1 + x)^2}dx$ and $\int_0^\infty\frac{\sqrt x}{1 + x^2}dx$ with keyhole contours.

### RS.14 🔁 Fourier and decay
Explain, using residues, why the Fourier transform of a rational function with no real poles decays exponentially, and how the rate relates to the distance of the nearest pole from the real axis. Compare with the Fourier transform of $e^{-x^2}$ from the Cauchy chapter.

### RS.15 💻 Residues numerically
Write a function `residue(f, c)` that computes the residue as $\frac1{2\pi i}\oint$ round a small circle by the trapezoid rule. Use it with the argument principle to count the zeros of $\sin z - z/2$ in the square $|\operatorname{Re}z|, |\operatorname{Im}z| < 10$, and check against a root finder.

---

## Solutions

<details><summary>RS.1</summary>

$0 < |z| < 1$: $\frac1{z^2}(1 + z + z^2 + \cdots) = \frac1{z^2} + \frac1z + 1 + z + \cdots$. $|z| > 1$: $\frac1{z^2}\cdot\frac{-1}{z(1 - 1/z)} = -\frac1{z^3} - \frac1{z^4} - \cdots$. $z^3e^{1/z} = z^3 + z^2 + \frac z2 + \frac16 + \frac1{24z} + \frac1{120z^2} + \cdots$ (residue $\frac1{24}$).
</details>

<details><summary>RS.2</summary>

$\frac z{e^z - 1}$: removable at 0, simple poles at $2\pi ik$, $k \ne 0$. $\frac1{z\sin z}$: pole of order 2 at 0, simple poles at $k\pi$, $k \ne 0$. $\sin\frac1z$: essential at 0. $\frac{z^2-1}{(z-1)^3} = \frac{z + 1}{(z - 1)^2}$: pole of order 2 at 1.
</details>

<details><summary>RS.3</summary>

$\frac{e^{2z}}{z^3}$: coefficient of $z^2$ in $e^{2z}$, which is 2. $\frac1{e^z+1}$ at $i\pi$: $1/e^{i\pi} = -1$. $\frac{z}{(z-1)^2(z+2)}$: $\frac{d}{dz}\frac z{z+2}\big|_1 = \frac2{(z+2)^2}\big|_1 = \frac29$. $\cot z = \cos z/\sin z$: $\frac{\cos0}{\cos0} = 1$.
</details>

<details><summary>RS.4</summary>

Upper poles $i, 2i$. $\operatorname{Res}_i = \frac1{2i\cdot3} = \frac1{6i}$, $\operatorname{Res}_{2i} = \frac1{(-3)\cdot4i} = -\frac1{12i}$. Sum $\frac1{12i}$; times $2\pi i$: $\frac\pi6$.
</details>

<details><summary>RS.5</summary>

$\cos2\theta = \operatorname{Re}z^2$. $\int_0^{2\pi}\frac{e^{2i\theta}}{5 - 4\cos\theta}d\theta = \oint\frac{z^2}{5 - 2(z + z^{-1})}\frac{dz}{iz} = \oint\frac{z^2}{i(5z - 2z^2 - 2)}dz = \oint\frac{iz^2}{2z^2 - 5z + 2}dz$. Roots $2, \frac12$; inside: $\frac12$, residue $\frac{i/4}{4\cdot\frac12 - 5} = -\frac i{12}$. Integral $2\pi i\cdot(-\frac i{12}) = \frac\pi6$, real, so that is the answer.
</details>

<details><summary>RS.6</summary>

For $\xi > 0$, $|e^{-i\xi z}| = e^{\xi y}$ is small for $y < 0$: close below (clockwise), enclosing $-ia$: $-2\pi i\cdot\frac{e^{-\xi a}}{-2ia} = \frac\pi ae^{-a\xi}$. For $\xi < 0$ close above, enclosing $ia$. The vanishing of the arc is Jordan's lemma.
</details>

<details><summary>RS.7</summary>

On $|z| = 1$: $|-5z^3| = 5 > |z^7 + 1|$, so 3 zeros in $|z| < 1$. On $|z| = 2$: $|z^7| = 128 > |{-5z^3} + 1| \le 41$, so all 7 in $|z| < 2$; hence 4 in the annulus (none on $|z| = 1$, since there $|z^7 - 5z^3 + 1| \ge 5 - 2 > 0$).
</details>

<details><summary>RS.8</summary>

The residue of $\frac{\pi\cot\pi z}{z^4}$ at 0 is the coefficient of $z^3$ in $\pi\cot\pi z$, i.e. $-\frac{\pi^4}{45}$. Square contours kill the integral, so $2\sum_{n\ge1}\frac1{n^4} = \frac{\pi^4}{45}$.
</details>

<details><summary>RS.9</summary>

$\frac\pi{\sin\pi z} = \frac1z + \frac{\pi^2}6z + \cdots$, so $\operatorname{Res}_0\frac{\pi}{z^2\sin\pi z} = \frac{\pi^2}6$. Residues at $n \ne 0$: $\frac{(-1)^n}{n^2}$. Sum zero: $2\sum_{n\ge1}\frac{(-1)^n}{n^2} + \frac{\pi^2}6 = 0$, so $\sum\frac{(-1)^{n+1}}{n^2} = \frac{\pi^2}{12}$.
</details>

<details><summary>RS.10</summary>

$|a_{-n}| \le \frac1{2\pi}\cdot2\pi\rho\cdot C\rho^{-3/2}\rho^{n-1} = C\rho^{n - 3/2} \to 0$ as $\rho \to 0$ for $n \ge 2$. So the principal part is at most $a_{-1}/z$.
</details>

<details><summary>RS.11</summary>

$f$ has finitely many poles (they can't accumulate in $\mathbb C$, and none are near $\infty$ except possibly $\infty$ itself). Subtract their principal parts (polynomials in $\frac1{z - z_k}$) and the principal part at $\infty$ (a polynomial in $z$). The difference is entire and bounded, so constant (Liouville). For the residue sum: integrate a rational $f$ over a huge circle; it equals $2\pi i\sum_{\text{finite}}\operatorname{Res}$, and by definition $\operatorname{Res}_\infty f = -\frac1{2\pi i}\oint_{|z|=R}f$.
</details>

<details><summary>RS.12</summary>

Let $f(z_0) = w_0$, a zero of order $k \ge 1$ of $f - w_0$, isolated, so on a small circle $\gamma$ round $z_0$, $|f - w_0| \ge \delta > 0$. For $|w - w_0| < \delta$, Rouché ($f - w = (f - w_0) + (w_0 - w)$) gives $k \ge 1$ zeros of $f - w$ inside. So $D(w_0, \delta) \subseteq f(\text{inside of }\gamma)$.
</details>

<details><summary>RS.13</summary>

First: integrate $\frac{(\log z)^2}{(1+z)^2}$ round the keyhole with $0 < \arg z < 2\pi$. The two edges give $\int\frac{(\ln x)^2 - (\ln x + 2\pi i)^2}{(1+x)^2}dx = \int\frac{-4\pi i\ln x + 4\pi^2}{(1+x)^2}dx$. The residue at $-1 = e^{i\pi}$ (double pole) is $\frac{d}{dz}(\log z)^2|_{-1} = \frac{2\log(-1)}{-1} = -2\pi i$, so the total is $2\pi i(-2\pi i) = 4\pi^2$. Comparing, with $\int_0^\infty\frac{dx}{(1+x)^2} = 1$: $-4\pi i\int\frac{\ln x}{(1+x)^2} + 4\pi^2 = 4\pi^2$, so $\int_0^\infty\frac{\ln x}{(1+x)^2}dx = 0$ (as the substitution $x \to 1/x$ also shows). Second: $x = u^2$ turns it into $\int_0^\infty\frac{2u^2}{1 + u^4}du = \int_{-\infty}^\infty\frac{u^2}{1+u^4}du = \frac\pi{\sqrt2}$ (poles $e^{i\pi/4}, e^{3i\pi/4}$, residues $\frac{\omega^2}{4\omega^3} = \frac1{4\omega}$).
</details>

<details><summary>RS.14</summary>

For $\xi > 0$ close in the lower half plane: the transform is $-2\pi i\sum\operatorname{Res}\,R(z)e^{-i\xi z}$ over poles with $\operatorname{Im}z_k < 0$, each term carrying $|e^{-i\xi z_k}| = e^{\xi\operatorname{Im}z_k}$. So it decays like $e^{-b|\xi|}$ where $b$ is the smallest $|\operatorname{Im}z_k|$ (times a polynomial in $\xi$ for higher-order poles). Smoothness in a strip of width $b$ ↔ exponential decay at rate $b$ (Paley–Wiener). $e^{-x^2}$ is entire, so its transform $\sqrt\pi e^{-\xi^2/4}$ decays faster than any exponential.
</details>

<details><summary>RS.15</summary>

$\frac1{2\pi i}\oint_{\partial Q}\frac{\cos z - 1/2}{\sin z - z/2}dz$ over the square, computed edge by edge, comes out as 7.000: the zeros are $0$, $\pm1.8955$ and the four complex ones $\pm7.5818 \pm 2.0467i$ (near the points where $\sin z$, growing like $\tfrac12e^{|y|}$, can match $z/2$). Newton's method from a grid of starting points finds the same seven roots inside the square. The residue routine is the same trapezoid rule as in [`sims/residues.py`](../sims/residues.py).
</details>
