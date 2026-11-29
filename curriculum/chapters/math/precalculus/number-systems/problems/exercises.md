# Exercises: Number systems

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### NS.1 🟢 Fraction arithmetic
Compute $\frac25 + \frac3{8}$, $\frac{7}{12} - \frac{5}{18}$ and $\left(\frac23\right)^{-2}\cdot\frac{4}{27}$.

### NS.2 🟢 Percentages
A salary rises 5% a year for 4 years. By what percentage has it risen in total? A stock falls 40%; what percentage rise brings it back?

### NS.3 🟢 Repeating decimals
Write $0.\overline{36}$, $1.2\overline{3}$ and $0.\overline{001}$ as fractions in lowest terms.

### NS.4 🟢 Which are rational?
Decide which are rational: $\sqrt{49}$, $\sqrt{50}$, $0.1010010001\ldots$ (one more 0 each time), $\frac{\sqrt8}{\sqrt2}$, $\sqrt2 + 1$.

### NS.5 🟡 Ratios
Two numbers are in the ratio $3 : 5$ and their sum is $64$. Find them. If both are increased by $8$, what is the new ratio?

### NS.6 🟡 Periods
Without dividing all the way, explain why the decimal of $\frac1{13}$ repeats with period at most 12. Find its period.

### NS.7 🟡 Suprema
Find the supremum and infimum of $A = \{\frac{n}{n + 1} : n \ge 1\}$ and of $B = \{x \in \mathbb Q : x^2 < 3\}$ (as a subset of $\mathbb R$). Which are attained?

### NS.8 🟡 Absolute values
Solve $|2x - 3| < 5$ and $|x + 1| = |x - 4|$. Prove $|xy| = |x||y|$.

### NS.9 🟣 √3 and the cube root
Prove that $\sqrt3$ is irrational, and that $\sqrt[3]{2}$ is irrational.

### NS.10 🟣 log₂3
Prove that $\log_23$ is irrational. (Suppose $\log_23 = p/q$ and raise $2$ to both sides.)

### NS.11 🟣 Rational plus irrational
Prove that if $r \ne 0$ is rational and $x$ is irrational then $r + x$ and $rx$ are irrational. Give irrationals $a, b$ with $a^b$ rational. (Hint: try $a = b = \sqrt2$ and think about both cases.)

### NS.12 🔴 Between two reals
Prove that between any two distinct reals there is an irrational number, using Theorem 7.

### NS.13 🔴 Pell
Show that if $p^2 - 2q^2 = \pm1$ then $(p + 2q)^2 - 2(p + q)^2 = \mp1$. Starting from $(1, 1)$, list the first six solutions and say what they have to do with $\sqrt2$.

### NS.14 🔁 Geometric series
Use the formula $\sum_{j\ge1}r^j = \frac r{1 - r}$ for $|r| < 1$ (from [sequences and sums](/math/precalculus/sequences-and-sums/)) to show $0.\overline{9} = 1$ and $0.\overline{142857} = \frac17$.

### NS.15 💻 Continued fractions
Write a function that returns the first $k$ continued-fraction terms of a float and the convergents $p_n/q_n$. Run it on $\pi$, $e$, $\sqrt3$ and $\frac{415}{93}$. For $\pi$, print $q_n^2|\pi - p_n/q_n|$ and check it's always below $1$. Why does the process stop for $\frac{415}{93}$, and what does it compute?

---

## Solutions

<details><summary>NS.1</summary>

$\frac{16 + 15}{40} = \frac{31}{40}$. $\frac{21 - 10}{36} = \frac{11}{36}$. $\left(\frac23\right)^{-2} = \frac94$, and $\frac94\cdot\frac4{27} = \frac13$.
</details>

<details><summary>NS.2</summary>

$1.05^4 = 1.21550625$, so $+21.55\%$ (not 20%). After a 40% fall the factor is $0.6$; to return you need $\frac1{0.6} = 1.\overline6$, a rise of $66.\overline6\%$.
</details>

<details><summary>NS.3</summary>

$0.\overline{36} = \frac{36}{99} = \frac4{11}$. $1.2\overline3 = \frac{12}{10} + \frac{3}{90} = \frac{111}{90} = \frac{37}{30}$. $0.\overline{001} = \frac1{999}$.
</details>

<details><summary>NS.4</summary>

$\sqrt{49} = 7$: rational. $\sqrt{50} = 5\sqrt2$: irrational. $0.1010010001\ldots$ never repeats (the blocks of 0s grow), so irrational by Theorem 5. $\frac{\sqrt8}{\sqrt2} = \sqrt4 = 2$: rational. $\sqrt2 + 1$: irrational (NS.11).
</details>

<details><summary>NS.5</summary>

$3k + 5k = 64$ gives $k = 8$: the numbers are $24$ and $40$. Then $32 : 48 = 2 : 3$. Adding the same amount to both changes a ratio.
</details>

<details><summary>NS.6</summary>

Long division by 13 has remainders in $\{1, \dots, 12\}$ (never $0$, since $13$ doesn't divide a power of 10), and each remainder fixes the rest, so the remainders cycle within 12 steps. $\frac1{13} = 0.\overline{076923}$, period $6$.
</details>

<details><summary>NS.7</summary>

$\sup A = 1$, not attained ($\frac n{n + 1} < 1$, and $1 - \frac1{n + 1}$ gets within any $\varepsilon$); $\inf A = \min A = \frac12$. $\sup B = \sqrt3$ and $\inf B = -\sqrt3$, neither attained, since $\pm\sqrt3$ is irrational (NS.9). Within $\mathbb Q$, $B$ has no supremum at all.
</details>

<details><summary>NS.8</summary>

$-5 < 2x - 3 < 5$ gives $-1 < x < 4$. $|x + 1| = |x - 4|$ says $x$ is equidistant from $-1$ and $4$, so $x = \frac32$. For $|xy| = |x||y|$, check the four sign cases: e.g. $x < 0 \le y$ gives $xy \le 0$ and $|xy| = -xy = (-x)y = |x||y|$.
</details>

<details><summary>NS.9</summary>

$\sqrt3$: suppose $p^2 = 3q^2$ with $q > 0$ minimal. If $3 \nmid p$ then $p \equiv \pm1 \pmod 3$ and $p^2 \equiv 1$, contradiction, so $p = 3r$, $9r^2 = 3q^2$, $q^2 = 3r^2$ with $r < q$: contradiction. (Or apply Theorem 4.)

$\sqrt[3]2$: suppose $p^3 = 2q^3$ with $q > 0$ minimal. Then $p^3$ is even, so $p$ is even ($p$ odd gives $p^3$ odd), $p = 2r$, $8r^3 = 2q^3$, $q^3 = 4r^3$, so $q$ is even, $q = 2s$, and $8s^3 = 4r^3$ gives $r^3 = 2s^3$ with $s < q$. Contradiction.
</details>

<details><summary>NS.10</summary>

$\log_23 > 0$. If $\log_23 = p/q$ with $p, q > 0$ then $2^{p/q} = 3$, so $2^p = 3^q$. The left side is even and the right side is odd. Contradiction.
</details>

<details><summary>NS.11</summary>

If $r + x = s$ were rational, $x = s - r$ would be rational. If $rx = s$ were rational, $x = s/r$ would be rational ($r \ne 0$).

Consider $c = \sqrt2^{\sqrt2}$. If $c$ is rational, take $a = b = \sqrt2$. If $c$ is irrational, take $a = c$, $b = \sqrt2$: $a^b = \sqrt2^{\sqrt2\cdot\sqrt2} = \sqrt2^2 = 2$. Either way such $a, b$ exist. (In fact $c$ is irrational, by the Gelfond–Schneider theorem, but the proof doesn't need to know which case holds.)
</details>

<details><summary>NS.12</summary>

Let $a < b$. Then $a - \sqrt2 < b - \sqrt2$, so by Theorem 7 there's a rational $r$ with $a - \sqrt2 < r < b - \sqrt2$. Then $a < r + \sqrt2 < b$, and $r + \sqrt2$ is irrational by NS.11.
</details>

<details><summary>NS.13</summary>

$(p + 2q)^2 - 2(p + q)^2 = p^2 + 4pq + 4q^2 - 2p^2 - 4pq - 2q^2 = -(p^2 - 2q^2)$. From $(1, 1)$: $(3, 2), (7, 5), (17, 12), (41, 29), (99, 70), (239, 169)$. They are the convergents of $\sqrt2 = [1; 2, 2, \dots]$, and since $|p^2 - 2q^2| = 1$, $|\sqrt2 - p/q| = \frac1{q^2(\sqrt2 + p/q)} \approx \frac1{2\sqrt2q^2}$.
</details>

<details><summary>NS.14</summary>

$0.\overline9 = 9\sum_{j\ge1}10^{-j} = 9\cdot\frac{1/10}{1 - 1/10} = 9\cdot\frac19 = 1$. $0.\overline{142857} = 142857\sum_{j\ge1}10^{-6j} = 142857\cdot\frac{10^{-6}}{1 - 10^{-6}} = \frac{142857}{999999} = \frac17$.
</details>

<details><summary>NS.15</summary>

```python
import math

def cf(x, k):
    a = []
    for _ in range(k):
        f = math.floor(x)
        a.append(f)
        if x - f < 1e-9:
            break
        x = 1 / (x - f)
    return a

def convergents(a):
    p0, q0, p1, q1 = 1, 0, a[0], 1
    out = [(p1, q1)]
    for t in a[1:]:
        p0, q0, p1, q1 = p1, q1, t * p1 + p0, t * q1 + q0
        out.append((p1, q1))
    return out

for x in (math.pi, math.e, 3**0.5, 415 / 93):
    a = cf(x, 8)
    print(a, [f"{p}/{q}" for p, q in convergents(a)])
```

$\pi$: $[3; 7, 15, 1, 292, 1, 1, 1]$, and $q^2|\pi - p/q|$ is $0.142, 0.062, 0.935, 0.003, 0.633, \dots$, all below $1$. $e = [2; 1, 2, 1, 1, 4, 1, 1, 6, \dots]$ (the pattern $1, 2k, 1$ continues). $\sqrt3 = [1; 1, 2, 1, 2, \dots]$. $\frac{415}{93} = [4; 2, 6, 7]$ and stops: each step is one step of Euclid's algorithm on $(415, 93)$, which ends when the remainder is $0$. (With floats you need a tolerance, since rounding can leave a tiny nonzero remainder.)
</details>
