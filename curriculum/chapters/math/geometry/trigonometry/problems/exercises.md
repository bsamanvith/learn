# Exercises: Trigonometry

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### TR.1 🟢 Sun angle
A 2 m pole casts a 3.4 m shadow. What is the sun's angle of elevation?

### TR.2 🟢 Exact values
Find exactly: $\sin\frac{2\pi}3$, $\cos\frac{5\pi}4$, $\tan\frac{7\pi}6$, $\sin(-\frac\pi3)$.

### TR.3 🟢 From one ratio
If $\tan\theta = -\frac{12}5$ and $\frac\pi2 < \theta < \pi$, find $\sin\theta$ and $\cos\theta$.

### TR.4 🟢 An equation
Solve $2\cos^2\theta - \cos\theta - 1 = 0$ for $0 \le \theta < 2\pi$.

### TR.5 🟡 Exact $\sin15°$
Find $\sin15°$ and $\cos15°$ exactly in two ways: by the subtraction formula and by the half-angle formula. Check they agree.

### TR.6 🟡 Parallelogram diagonals
A parallelogram has sides $6$ and $10$ with an angle of $60°$. Find both diagonals and verify that the sum of their squares is twice the sum of the squares of the sides.

### TR.7 🟡 Two ships
Two ships leave port together. One sails 5 km on a bearing of $030°$, the other 8 km on a bearing of $150°$. How far apart are they?

### TR.8 🟡 Circumradius
Find the circumradius of the triangle with sides $7, 8, 9$ in two ways: from $2R = \frac a{\sin A}$ and from $R = \frac{abc}{4K}$.

### TR.9 🟡 SSA cases
For $b = 10$ and $A = 30°$, for which values of $a$ are there 0, 1 and 2 triangles?

### TR.10 🟡 One wave
Write $3\cos t + 4\sin t$ as $r\cos(t - \varphi)$. What are its maximum and where does it occur?

### TR.11 🟣 Tangent addition
Prove $\tan(\alpha + \beta) = \frac{\tan\alpha + \tan\beta}{1 - \tan\alpha\tan\beta}$ and use it to show $\arctan\frac12 + \arctan\frac13 = \frac\pi4$.

### TR.12 🟣 Product to sum
Prove $\cos A + \cos B = 2\cos\frac{A + B}2\cos\frac{A - B}2$. Explain how it predicts *beats* when two notes of nearby frequency play together.

### TR.13 🔴 Machin's formula
Show that $4\arctan\frac15 - \arctan\frac1{239} = \frac\pi4$ by computing $\tan$ of the left side with TR.11 repeatedly.

### TR.14 🔁 The dot product
Use the cosine rule to show that for vectors $u, v$ making angle $\theta$, $u\cdot v = |u||v|\cos\theta$. Find the angle between $(1, 2, 2)$ and $(2, -1, 2)$ (see <a href="/math/linalg/vectors-and-dot-product/">vectors</a>).

### TR.15 💻 Positional encodings
A transformer encodes position $p$ as the vector of $\sin(p\omega_k)$ and $\cos(p\omega_k)$ for frequencies $\omega_k$. Show with the addition formulas that the encoding of $p + \Delta$ is a fixed linear map (a block of rotations) applied to the encoding of $p$, independent of $p$. Check it numerically for 8 frequencies.

---

## Solutions

<details><summary>TR.1</summary>

$\arctan\frac2{3.4} = 30.47°$.
</details>

<details><summary>TR.2</summary>

$\frac{\sqrt3}2$; $-\frac{\sqrt2}2$; $\frac1{\sqrt3}$ (tangent has period $\pi$: $\tan\frac{7\pi}6 = \tan\frac\pi6$); $-\frac{\sqrt3}2$.
</details>

<details><summary>TR.3</summary>

A $5, 12, 13$ triangle, in quadrant II where sine is positive and cosine negative: $\sin\theta = \frac{12}{13}$, $\cos\theta = -\frac5{13}$.
</details>

<details><summary>TR.4</summary>

$(2\cos\theta + 1)(\cos\theta - 1) = 0$: $\cos\theta = 1$ gives $\theta = 0$; $\cos\theta = -\frac12$ gives $\frac{2\pi}3, \frac{4\pi}3$.
</details>

<details><summary>TR.5</summary>

$\sin(45° - 30°) = \frac{\sqrt2}2\cdot\frac{\sqrt3}2 - \frac{\sqrt2}2\cdot\frac12 = \frac{\sqrt6 - \sqrt2}4 = 0.2588$. Half-angle: $\sin15° = \sqrt{\frac{1 - \cos30°}2} = \frac{\sqrt{2 - \sqrt3}}2$. They agree because $\left(\frac{\sqrt6 - \sqrt2}4\right)^2 = \frac{8 - 2\sqrt{12}}{16} = \frac{2 - \sqrt3}4$. Similarly $\cos15° = \frac{\sqrt6 + \sqrt2}4$.
</details>

<details><summary>TR.6</summary>

The diagonals face the $60°$ and $120°$ angles: $\sqrt{36 + 100 - 120\cos60°} = \sqrt{76} = 8.72$ and $\sqrt{36 + 100 + 60} = 14$. Then $76 + 196 = 272 = 2(36 + 100)$: the parallelogram law, since the $\cos$ terms cancel.
</details>

<details><summary>TR.7</summary>

The bearings differ by $120°$: $d^2 = 25 + 64 - 80\cos120° = 129$, $d = 11.36$ km.
</details>

<details><summary>TR.8</summary>

$\cos A = \frac23$ (from the worked example), $\sin A = \frac{\sqrt5}3$, so $2R = \frac{7\cdot3}{\sqrt5}$, $R = \frac{21}{2\sqrt5} = 4.696$. With $K = 12\sqrt5$: $R = \frac{504}{48\sqrt5}$, the same.
</details>

<details><summary>TR.9</summary>

$h = 10\sin30° = 5$. No triangle for $a < 5$; one (right-angled) for $a = 5$; two for $5 < a < 10$; one for $a \ge 10$.
</details>

<details><summary>TR.10</summary>

$r = 5$, $\varphi = \operatorname{atan2}(4, 3) = 53.13°$: $3\cos t + 4\sin t = 5\cos(t - 53.13°)$, maximum $5$ at $t = 53.13°$ (plus multiples of $360°$). This is Cauchy–Schwarz in disguise: $(3, 4)\cdot(\cos t, \sin t) \le 5$.
</details>

<details><summary>TR.11</summary>

Divide $\sin(\alpha + \beta) = \sin\alpha\cos\beta + \cos\alpha\sin\beta$ by $\cos(\alpha + \beta) = \cos\alpha\cos\beta - \sin\alpha\sin\beta$, then numerator and denominator by $\cos\alpha\cos\beta$. With $\tan\alpha = \frac12$, $\tan\beta = \frac13$: $\frac{5/6}{1 - 1/6} = 1$. Both angles are in $(0, \frac\pi4)$, so the sum is in $(0, \frac\pi2)$ and must be $\frac\pi4$.
</details>

<details><summary>TR.12</summary>

Add $\cos(x + y) = \cos x\cos y - \sin x\sin y$ and $\cos(x - y) = \cos x\cos y + \sin x\sin y$ to get $2\cos x\cos y$, then set $x = \frac{A + B}2$, $y = \frac{A - B}2$. Two tones at $f_1 \approx f_2$ sum to a tone at the average frequency whose amplitude $2\cos(\pi(f_1 - f_2)t)$ swells and fades $|f_1 - f_2|$ times a second.
</details>

<details><summary>TR.13</summary>

$\tan(2\arctan\frac15) = \frac{2/5}{1 - 1/25} = \frac5{12}$; $\tan(4\arctan\frac15) = \frac{10/12}{1 - 25/144} = \frac{120}{119}$. Then $\tan\left(4\arctan\frac15 - \arctan\frac1{239}\right) = \frac{120/119 - 1/239}{1 + 120/(119\cdot239)} = \frac{120\cdot239 - 119}{119\cdot239 + 120} = \frac{28561}{28561} = 1$. The angle is in $(0, \frac\pi2)$, so it is $\frac\pi4$. Machin used it with the series for $\arctan$ to compute 100 digits of $\pi$ in 1706.
</details>

<details><summary>TR.14</summary>

In the triangle with sides $u$, $v$, $u - v$, the cosine rule gives $|u - v|^2 = |u|^2 + |v|^2 - 2|u||v|\cos\theta$, while expanding gives $|u|^2 + |v|^2 - 2u\cdot v$. For $(1, 2, 2)$ and $(2, -1, 2)$: $u\cdot v = 4$, $|u| = |v| = 3$, $\cos\theta = \frac49$, $\theta = 63.61°$.
</details>

<details><summary>TR.15</summary>

$\begin{pmatrix}\sin((p + \Delta)\omega)\\ \cos((p + \Delta)\omega)\end{pmatrix} = \begin{pmatrix}\cos\Delta\omega & \sin\Delta\omega\\ -\sin\Delta\omega & \cos\Delta\omega\end{pmatrix}\begin{pmatrix}\sin p\omega\\ \cos p\omega\end{pmatrix}$ by the addition formulas; the matrix depends only on $\Delta$. So relative position is a linear function of the encoding, which attention can learn. [`sims/trig.py`](../sims/trig.py) checks it.
</details>
