# Exercises: Circles

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### CI.1 🟢 Conversions
Convert $36°$, $210°$ to radians and $\frac{7\pi}{6}$, $2.5$ rad to degrees.

### CI.2 🟢 Chord and distance
A chord of length 16 lies in a circle of radius 10. How far is it from the centre, and what angle does it subtend there?

### CI.3 🟢 Clock hands
What is the angle between the hands of a clock at 3:40? How long is the arc swept by the tip of a 12 cm minute hand in 25 minutes?

### CI.4 🟢 Running track
On a running track the lanes are 1.22 m wide and each bend is a semicircle. How much further does a runner in the next lane out travel on one full lap (two bends)?

### CI.5 🟡 The washer
A chord of the outer of two concentric circles has length 10 and is tangent to the inner circle. Find the area between the circles. (Surprise: you don't need either radius.)

### CI.6 🟡 Angle chase
$ABCD$ is cyclic with $\angle BAC = 35°$ and $\angle CAD = 40°$. Find $\angle BDC$, $\angle BCD$ and $\angle BOC$, where $O$ is the centre.

### CI.7 🟡 Tangents from a point
From a point 10 units from the centre of a circle of radius 6, two tangents are drawn. Find their length, the angle between them, and the length of the chord joining the points of contact.

### CI.8 🟡 Intersecting secants
From $P$ outside a circle, one secant meets it at $A$, $B$ with $PA = 5$, $AB = 7$; another at $C$, $D$ with $PC = 6$. Find $CD$.

### CI.9 🟡 Horizon
How far is the horizon from the top of a 330 m tower (Earth's radius 6371 km)? Why does the formula $d \approx \sqrt{2Rh}$ work so well?

### CI.10 🟡 Inscribed in a triangle
Prove that a triangle with sides $a, b, c$, area $K$ and semiperimeter $s$ has an inscribed circle of radius $r = \frac Ks$. Find it for the $13, 14, 15$ triangle.

### CI.11 🟣 Two tangents
Prove that the two tangent segments from an outside point are equal, using only congruent triangles.

### CI.12 🟣 Converse of Thales
Prove that if $\angle APB = 90°$ then $P$ lies on the circle with diameter $AB$.

### CI.13 🔴 Ptolemy
Prove Ptolemy's theorem: in a cyclic quadrilateral $ABCD$, $AC\cdot BD = AB\cdot CD + AD\cdot BC$. (Hint: choose $E$ on $AC$ with $\angle ABE = \angle DBC$ and find two pairs of similar triangles.)

### CI.14 🔁 Limits behind the area
Show that $\frac{\sin x}x \to 1$ as $x \to 0$ follows from $\sin x < x < \tan x$ for $0 < x < \frac\pi2$, and explain how this gives the area $\pi r^2$ from inscribed polygons.

### CI.15 💻 Archimedes' recursion
Starting from $p_6 = 3$ and $P_6 = 2\sqrt3$, iterate $P_{2n} = \frac{2p_nP_n}{p_n + P_n}$, $p_{2n} = \sqrt{p_nP_{2n}}$ up to $n = 6\cdot2^{20}$. How many correct digits of $\pi$ do you get, and why does the accuracy eventually stop improving in floating point?

---

## Solutions

<details><summary>CI.1</summary>

$36° = \frac\pi5$, $210° = \frac{7\pi}6$; $\frac{7\pi}6 = 210°$, $2.5$ rad $= 143.24°$.
</details>

<details><summary>CI.2</summary>

The perpendicular from the centre bisects the chord: $d = \sqrt{100 - 64} = 6$. The half-angle has $\sin = \frac8{10}$, so the chord subtends $2\arcsin0.8 = 106.26°$.
</details>

<details><summary>CI.3</summary>

At 3:40 the hour hand is at $90° + 40\cdot0.5° = 110°$ and the minute hand at $240°$: $130°$ apart. In 25 minutes the minute hand turns $150° = \frac{5\pi}6$, so its tip travels $12\cdot\frac{5\pi}6 = 10\pi \approx 31.4$ cm.
</details>

<details><summary>CI.4</summary>

The two bends make a full circle, whose circumference grows by $2\pi\cdot1.22 = 7.67$ m; the straights are the same. That's the stagger between adjacent lanes in a 400 m race.
</details>

<details><summary>CI.5</summary>

The radius to the tangent point is $\perp$ to the chord and bisects it: $R^2 = r^2 + 25$. The area is $\pi(R^2 - r^2) = 25\pi \approx 78.5$.
</details>

<details><summary>CI.6</summary>

$\angle BDC = \angle BAC = 35°$ (same arc $BC$). $\angle BAD = 75°$, so $\angle BCD = 180° - 75° = 105°$ (cyclic). $\angle BOC = 2\angle BAC = 70°$.
</details>

<details><summary>CI.7</summary>

Tangent length $\sqrt{100 - 36} = 8$. The half-angle at $P$ has $\sin = \frac6{10}$, so the angle is $2\arcsin0.6 = 73.74°$. The chord joining the contact points is $2\cdot\frac{6\cdot8}{10} = 9.6$ (twice the altitude of the $6, 8, 10$ right triangle).
</details>

<details><summary>CI.8</summary>

$PA\cdot PB = 5\cdot12 = 60 = PC\cdot PD = 6\cdot PD$, so $PD = 10$ and $CD = 4$.
</details>

<details><summary>CI.9</summary>

$\sqrt{2\cdot6371000\cdot330 + 330^2} \approx 64.8$ km. Since $h \ll R$, the $h^2$ term is negligible: $d^2 = 2Rh + h^2 \approx 2Rh$.
</details>

<details><summary>CI.10</summary>

The incentre $I$ (where the angle bisectors meet) is at distance $r$ from all three sides. Triangles $IBC$, $ICA$, $IAB$ have areas $\frac12ar$, $\frac12br$, $\frac12cr$, which add to $K = rs$. For $13, 14, 15$: $r = \frac{84}{21} = 4$.
</details>

<details><summary>CI.11</summary>

Tangents $PS$, $PT$ with $OS \perp PS$, $OT \perp PT$ (Theorem 4). Right triangles $OSP$, $OTP$ share the hypotenuse $OP$ and have $OS = OT$. Hypotenuse–leg congruence (which follows from Pythagoras and SSS) gives $PS = PT$.
</details>

<details><summary>CI.12</summary>

Let $M$ be the midpoint of $AB$. Complete the right triangle to the rectangle $APBQ$ (reflect $P$ in $M$). Its diagonals are equal and bisect each other, so $MP = MA = MB$: $P$ is on the circle centred at $M$ with radius $\frac{AB}2$.
</details>

<details><summary>CI.13</summary>

Choose $E$ on $AC$ with $\angle ABE = \angle DBC$. Then $\triangle ABE \sim \triangle DBC$ ($\angle BAE = \angle BAC = \angle BDC$, same arc), so $AE\cdot BD = AB\cdot CD$. Also $\angle EBC = \angle ABD$ (add $\angle EBD$ to both equal angles) and $\angle BCE = \angle BCA = \angle BDA$, so $\triangle EBC \sim \triangle ABD$, giving $EC\cdot BD = BC\cdot AD$. Add: $AC\cdot BD = AB\cdot CD + AD\cdot BC$.
</details>

<details><summary>CI.14</summary>

Divide $\sin x < x < \tan x$ by $\sin x > 0$: $1 < \frac x{\sin x} < \frac1{\cos x}$. As $x \to 0$, $\cos x \to 1$, so $\frac{\sin x}x \to 1$ by squeezing. An inscribed regular $n$-gon has area $\frac12r^2n\sin\frac{2\pi}n = \pi r^2\cdot\frac{\sin(2\pi/n)}{2\pi/n} \to \pi r^2$.
</details>

<details><summary>CI.15</summary>

The gap shrinks by about 4 per doubling, so 20 doublings give about 13 correct digits, after which rounding error in the square root dominates and the bounds stop improving (they can even cross). See [`sims/circles.py`](../sims/circles.py).
</details>
