# Exercises FP: Fields and field extensions

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### FP.1 🟢 Degrees
Find $[\mathbb Q(\sqrt5):\mathbb Q]$, $[\mathbb Q(i, \sqrt2):\mathbb Q]$, $[\mathbb Q(\sqrt[5]3):\mathbb Q]$ and $[\mathbb C:\mathbb Q(i)]$.

### FP.2 🟢 Inverses
Write $\dfrac{1}{2 + \sqrt3}$ and $\dfrac1{1 + \sqrt[3]2 + \sqrt[3]4}$ in the bases $1, \sqrt3$ and $1, \sqrt[3]2, \sqrt[3]4$.

### FP.3 🟢 Irreducible or not?
Over $\mathbb Q$: (a) $x^3 + x + 1$; (b) $x^4 + 4$; (c) $x^4 + 1$; (d) $2x^5 - 10x + 15$.

### FP.4 🟡 A minimal polynomial
Find the minimal polynomial of $\sqrt{2 + \sqrt2}$ over $\mathbb Q$ and over $\mathbb Q(\sqrt2)$.

### FP.5 🟡 Compositum
Let $\alpha = \sqrt[3]5$ and $\beta = \sqrt{7}$. Show $[\mathbb Q(\alpha, \beta):\mathbb Q] = 6$ and that $\mathbb Q(\alpha, \beta) = \mathbb Q(\alpha\beta)$.

### FP.6 🟡 Splitting fields
Find the degree of the splitting field over $\mathbb Q$ of (a) $x^2 - 3$; (b) $x^3 - 1$; (c) $x^4 - 5$; (d) $(x^2 - 2)(x^2 - 8)$.

### FP.7 🟡 Constructible polygons
Which regular $n$-gons with $n \le 40$ are constructible? Explain why the 9-gon is not, though the triangle is.

### FP.8 🟡 Arithmetic in $\mathbb F_9$
Build $\mathbb F_9 = \mathbb F_3[x]/(x^2 + 1)$. Show that $x$ has order 4 and $x + 1$ has order 8. Write the table of powers of $x + 1$.

### FP.9 🟡 Counting
How many monic irreducible polynomials of degree 4 are there over $\mathbb F_2$? List them. How many elements of $\mathbb F_{16}$ have degree exactly 4 over $\mathbb F_2$?

### FP.10 🟣 Algebraic numbers are a field
Prove that if $\alpha, \beta$ are algebraic over $K$, then so are $\alpha + \beta$ and $\alpha\beta$, without computing a polynomial.

### FP.11 🟣 Frobenius
Prove that $\phi(a) = a^p$ is a field automorphism of $\mathbb F_{p^n}$, that its fixed field is $\mathbb F_p$, and that $\phi^n = \mathrm{id}$.

### FP.12 🟣 Cyclic multiplicative group
Prove that every finite subgroup of the multiplicative group of any field is cyclic. Deduce that the $n$-th roots of unity in $\mathbb C$ are $1, \zeta, \ldots, \zeta^{n-1}$ for one $\zeta$.

### FP.13 🔴 A degree-4 number that is not constructible
Let $\alpha$ be a real root of $x^4 - 4x + 2$. Show the polynomial is irreducible. Its resolvent cubic is $x^3 - 8x - 16$; assuming the fact that a root of an irreducible quartic is constructible iff its resolvent cubic has a rational root, show $\alpha$ is not constructible.

### FP.14 🔁 Back to rings
Show that $\mathbb Q[x]/(x^2 - 2)$ and $\mathbb Q[x]/(x^2 - 8)$ are isomorphic fields, but $\mathbb Q[x]/(x^2 - 1)$ is not a field. Which ideals of $\mathbb Q[x]/(x^2-1)$ are maximal?

### FP.15 💻 Primitive polynomials
Write a program that lists the primitive polynomials of degree $n$ over $\mathbb F_2$ for $n \le 8$ (irreducible, with $x$ of order $2^n - 1$). Check that there are $\varphi(2^n - 1)/n$ of them, and use one of degree 4 to drive a linear-feedback shift register of period 15.

---

## Solutions

<details><summary>FP.1</summary>

2 ($x^2 - 5$); 4 (tower $\mathbb Q \subset \mathbb Q(\sqrt2) \subset \mathbb Q(\sqrt2, i)$, and $i \notin \mathbb R$); 5 (Eisenstein at 3); infinite, since $[\mathbb C:\mathbb Q]$ is infinite and $[\mathbb Q(i):\mathbb Q] = 2$.
</details>

<details><summary>FP.2</summary>

$1/(2 + \sqrt3) = 2 - \sqrt3$ (norm $4 - 3 = 1$). With $\theta = \sqrt[3]2$: $(\theta - 1)(1 + \theta + \theta^2) = \theta^3 - 1 = 1$, so the inverse is $\theta - 1 = -1 + \sqrt[3]2$.
</details>

<details><summary>FP.3</summary>

(a) Irreducible: a cubic with no rational root ($\pm1$ give 3 and $-1$). (b) Reducible: $x^4 + 4 = (x^2 + 2x + 2)(x^2 - 2x + 2)$ (Sophie Germain). (c) Irreducible: substitute $x + 1$ to get $x^4 + 4x^3 + 6x^2 + 4x + 2$, Eisenstein at 2. (It is $\Phi_8$.) (d) Irreducible: Eisenstein at 5.
</details>

<details><summary>FP.4</summary>

$\gamma^2 = 2 + \sqrt2$, so $(\gamma^2 - 2)^2 = 2$: $x^4 - 4x^2 + 2$, Eisenstein at 2, so it is the minimal polynomial over $\mathbb Q$ and $\deg\gamma = 4$. Over $\mathbb Q(\sqrt2)$: $x^2 - (2 + \sqrt2)$, which must be irreducible because $[\mathbb Q(\gamma):\mathbb Q(\sqrt2)] = 4/2 = 2$.
</details>

<details><summary>FP.5</summary>

The degree is divisible by $3$ and $2$, hence by 6, and at most $3\cdot2$. For the second: $\gamma = \alpha\beta$ has $\gamma^2 = 7\alpha^2$ and $\gamma^3 = 35\beta$, so $\beta = \gamma^3/35 \in \mathbb Q(\gamma)$ and $\alpha^2 = \gamma^2/7$, $\alpha = 5/\alpha^2 \in \mathbb Q(\gamma)$. So $\mathbb Q(\gamma) = \mathbb Q(\alpha, \beta)$.
</details>

<details><summary>FP.6</summary>

(a) 2. (b) $x^3 - 1 = (x-1)(x^2+x+1)$: $\mathbb Q(\omega)$, degree 2. (c) $\mathbb Q(\sqrt[4]5, i)$, degree 8, as in the faded example. (d) $\sqrt8 = 2\sqrt2$, so just $\mathbb Q(\sqrt2)$: degree 2.
</details>

<details><summary>FP.7</summary>

$n$ with $\varphi(n)$ a power of 2: 3, 4, 5, 6, 8, 10, 12, 15, 16, 17, 20, 24, 30, 32, 34, 40. The 9-gon needs $\cos 40°$, and $2\cos40°$ is a root of $x^3 - 3x + 1$ (triple-angle formula with $\cos 120° = -1/2$), irreducible: degree 3. Gauss's condition fails since $9 = 3^2$ repeats the Fermat prime: $\varphi(9) = 6$.
</details>

<details><summary>FP.8</summary>

$x^2 = -1$, so $x^4 = 1$: order 4. With $\beta = x + 1$: $\beta^2 = x^2 + 2x + 1 = 2x$, $\beta^4 = 4x^2 = -4 = 2$, so $\beta^8 = 4 = 1$ and $\beta^4 \ne 1$: order 8. Powers $\beta^0, \ldots, \beta^7$: $1,\ x+1,\ 2x,\ 2x+1,\ 2,\ 2x+2,\ x,\ x+2$.
</details>

<details><summary>FP.9</summary>

$N_4 = (2^4 - 2^2)/4 = 3$: $x^4 + x + 1$, $x^4 + x^3 + 1$, $x^4 + x^3 + x^2 + x + 1$. Elements of degree exactly 4 are the roots of these: $3 \cdot 4 = 12 = 16 - 4$ (the other 4 lie in $\mathbb F_4$).
</details>

<details><summary>FP.10</summary>

$[K(\alpha):K] < \infty$, and $\beta$ is algebraic over $K(\alpha)$ of degree $\le \deg\beta$, so $[K(\alpha,\beta):K] < \infty$ by the tower law. Every element of a finite extension is algebraic (its powers are linearly dependent), in particular $\alpha + \beta$ and $\alpha\beta$.
</details>

<details><summary>FP.11</summary>

$\phi(ab) = \phi(a)\phi(b)$ is clear; $(a + b)^p = \sum\binom pk a^kb^{p-k}$ and $p \mid \binom pk$ for $0 < k < p$, so $\phi(a+b) = \phi(a) + \phi(b)$. A field homomorphism is injective, and an injection of a finite set is onto. Fixed points are roots of $x^p - x$: at most $p$ of them, and all of $\mathbb F_p$ works (Fermat). $\phi^n(a) = a^{p^n} = a$ by Theorem 8(iii).
</details>

<details><summary>FP.12</summary>

Let $G$ be finite of order $N$ and exponent $m$. In a finite abelian group some element has order $m$. All of $G$ are roots of $x^m - 1$, which has at most $m$ roots in a field, so $N \le m \le N$ and that element generates. The $n$-th roots of unity in $\mathbb C$ form such a group of order $n$.
</details>

<details><summary>FP.13</summary>

$x^4 - 4x + 2$ is Eisenstein at 2. The cubic $x^3 - 8x - 16$ has possible rational roots $\pm1, \pm2, \pm4, \pm8, \pm16$; checking: $f(4) = 64 - 32 - 16 = 16$, $f(-2) = -8 + 16 - 16 = -8$, and none vanish. So it is irreducible, the splitting field of the quartic has degree divisible by 3 (in fact the group is $S_4$, order 24), and $\alpha$ is not constructible even though its degree is $4 = 2^2$.
</details>

<details><summary>FP.14</summary>

$\sqrt8 = 2\sqrt2$, so send $x \mapsto 2x$ from $\mathbb Q[x]$ to $\mathbb Q[x]/(x^2 - 2)$; $x^2 - 8 \mapsto 4x^2 - 8 = 4(x^2 - 2) = 0$, so it factors through $\mathbb Q[x]/(x^2 - 8)$, and it is an isomorphism (injective field map between 2-dimensional spaces). $x^2 - 1 = (x-1)(x+1)$ is reducible, so the quotient has zero divisors; by CRT it is $\mathbb Q \times \mathbb Q$, with maximal ideals $(x - 1)$ and $(x + 1)$.
</details>

<details><summary>FP.15</summary>

Counts for $n = 1, \ldots, 8$: $1, 1, 2, 2, 6, 6, 18, 16$, equal to $\varphi(2^n - 1)/n$ (for $n=1$, $x+1$, where $x = 1$ has order 1). Primitive means its roots generate $\mathbb F_{2^n}^\times$; there are $\varphi(2^n-1)$ generators and each primitive polynomial has $n$ of them as roots. With $x^4 + x + 1$ the recurrence $s_{k+4} = s_{k+1} + s_k$ from a nonzero seed repeats with period exactly 15. A sketch:

```python
def primitive(n):  # n >= 2
    out = []
    for low in range(1 << n):
        f = low | (1 << n)
        if not (f & 1): continue
        # order of x mod f: multiply by x until we return to 1
        v, e = 2, 1
        while v != 1 and e <= (1 << n):
            v <<= 1
            if v >> n & 1: v ^= f
            e += 1
        if e == (1 << n) - 1: out.append(bin(f))
    return out
```
(If $x$ has order $2^n - 1$ then $f$ is automatically irreducible: the quotient has $2^n - 1$ units, so it is a field.)
</details>
