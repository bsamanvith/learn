# Exercises: Euclidean geometry

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### EG.1 🟢 Angle chase
In $\triangle ABC$, $\angle A = 2\angle B$ and $\angle C = 3\angle B$. Find all three angles. What kind of triangle is it?

### EG.2 🟢 Which polygon?
Each interior angle of a regular polygon is $156°$. How many sides does it have?

### EG.3 🟢 Lamp-post
A person 1.6 m tall stands 4 m from a lamp-post and casts a shadow 2 m long. How high is the lamp?

### EG.4 🟢 Diagonals
Find the diagonal of a $20 \times 21$ rectangle, and the long diagonal of a $3 \times 4 \times 12$ box.

### EG.5 🟡 Heron
Find the area of the triangle with sides $7, 8, 9$, and its shortest altitude.

### EG.6 🟡 Parallelograms
Prove that the opposite angles of a parallelogram are equal, and that a quadrilateral whose diagonals bisect each other is a parallelogram.

### EG.7 🟡 Midpoint theorem
In $\triangle ABC$ let $M$, $N$ be the midpoints of $AB$, $AC$. Prove that $MN \parallel BC$ and $MN = \frac12BC$.

### EG.8 🟡 Equilateral triangles
Find the height and area of an equilateral triangle of side $s$. Use it to find the area of a regular hexagon of side $s$.

### EG.9 🟡 Garfield's proof
A trapezium has parallel sides $a$ and $b$ and height $a + b$. It is made of three right triangles: two with legs $a, b$ and one isosceles right triangle with legs $c$. Compute its area two ways and deduce Pythagoras.

### EG.10 🟡 Which are right?
Which of these are right triangles: $(6, 8, 10)$, $(7, 8, 11)$, $(20, 21, 29)$, $(1, \sqrt3, 2)$? For the ones that aren't, is the largest angle acute or obtuse?

### EG.11 🟣 Angle bisector theorem
The bisector of $\angle A$ in $\triangle ABC$ meets $BC$ at $D$. Prove $\frac{BD}{DC} = \frac{AB}{AC}$.

### EG.12 🟣 Circumcentre
Prove that the perpendicular bisectors of the three sides of a triangle meet at one point, which is equidistant from the three vertices.

### EG.13 🔴 Every triangle is isosceles?
Here is a "proof". In $\triangle ABC$, let the bisector of $\angle A$ meet the perpendicular bisector of $BC$ at $P$. Drop perpendiculars $PE$ to $AB$ and $PF$ to $AC$. Then $\triangle AEP \cong \triangle AFP$ (AAS), so $AE = AF$ and $PE = PF$; and $PB = PC$ ($P$ is on the perpendicular bisector), so $\triangle PEB \cong \triangle PFC$ (RHS), giving $EB = FC$. Adding, $AB = AE + EB = AF + FC = AC$. Find the error.

### EG.14 🔁 The geometric mean
In a right triangle with the altitude $CH$ to the hypotenuse, prove $CH^2 = AH\cdot HB$. Use it, with a semicircle on a segment of length $x + y$, to prove $\sqrt{xy} \le \frac{x + y}2$ (see <a href="/math/precalculus/algebra-and-equations/">AM–GM</a>).

### EG.15 💻 Triples and areas
(a) Count the Pythagorean triples $a < b < c \le 100$, and the primitive ones (with $\gcd(a, b) = 1$). (b) For 1000 random triangles, check Heron's formula against the shoelace formula $\frac12|x_1(y_2 - y_3) + x_2(y_3 - y_1) + x_3(y_1 - y_2)|$.

---

## Solutions

<details><summary>EG.1</summary>

$2B + B + 3B = 180°$, so $B = 30°$, $A = 60°$, $C = 90°$: a right triangle, half an equilateral triangle, with sides in the ratio $1 : \sqrt3 : 2$.
</details>

<details><summary>EG.2</summary>

Each exterior angle is $24°$, and the exterior angles add to $360°$, so $n = 15$.
</details>

<details><summary>EG.3</summary>

The lamp, the tip of the shadow and the person's head make similar right triangles: $\frac h{4 + 2} = \frac{1.6}2$, $h = 4.8$ m.
</details>

<details><summary>EG.4</summary>

$\sqrt{400 + 441} = 29$. For the box, the floor diagonal is $5$, then $\sqrt{25 + 144} = 13$.
</details>

<details><summary>EG.5</summary>

$s = 12$, area $\sqrt{12\cdot5\cdot4\cdot3} = \sqrt{720} = 12\sqrt5 \approx 26.83$. The shortest altitude is onto the longest side: $\frac{2\cdot12\sqrt5}9 = \frac{8\sqrt5}3 \approx 5.96$.
</details>

<details><summary>EG.6</summary>

In $ABCD$, the diagonal $AC$ gives $\triangle ABC \cong \triangle CDA$ by ASA (alternate angles from $AB \parallel DC$ and from $AD \parallel BC$, shared side $AC$), so $\angle B = \angle D$; the other diagonal gives $\angle A = \angle C$. Conversely, if diagonals meet at $O$ with $OA = OC$, $OB = OD$, then $\triangle OAB \cong \triangle OCD$ (SAS, vertical angles at $O$), so $\angle OAB = \angle OCD$: alternate angles equal, hence $AB \parallel CD$ (Theorem 2). Similarly $AD \parallel BC$.
</details>

<details><summary>EG.7</summary>

$\frac{AM}{AB} = \frac{AN}{AC} = \frac12$ with the shared angle $A$, so $\triangle AMN \sim \triangle ABC$ (SAS similarity, ratio $\frac12$). Hence $\angle AMN = \angle ABC$, corresponding angles, so $MN \parallel BC$, and $MN = \frac12BC$.
</details>

<details><summary>EG.8</summary>

The altitude bisects the base: $h = \sqrt{s^2 - s^2/4} = \frac{\sqrt3}2s$, area $\frac{\sqrt3}4s^2$. A regular hexagon is six equilateral triangles: $\frac{3\sqrt3}2s^2$.
</details>

<details><summary>EG.9</summary>

Trapezium: $\frac12(a + b)(a + b)$. Three triangles: $2\cdot\frac12ab + \frac12c^2$. (The middle angle is right because the two acute angles of the $a, b$ triangle add to $90°$.) So $\frac12(a^2 + 2ab + b^2) = ab + \frac12c^2$, i.e. $a^2 + b^2 = c^2$.
</details>

<details><summary>EG.10</summary>

$(6, 8, 10)$: $36 + 64 = 100$, right. $(7, 8, 11)$: $49 + 64 = 113 < 121$, obtuse. $(20, 21, 29)$: $400 + 441 = 841$, right. $(1, \sqrt3, 2)$: $1 + 3 = 4$, right. (In general $a^2 + b^2 < c^2$ means the angle at $C$ is obtuse, $>$ means acute: the cosine rule.)
</details>

<details><summary>EG.11</summary>

Triangles $ABD$ and $ACD$ have the same height from $A$, so $\frac{[ABD]}{[ACD]} = \frac{BD}{DC}$. Also, $D$ is on the bisector, so it is equidistant from lines $AB$ and $AC$ (congruent right triangles, AAS); with those distances as heights, $\frac{[ABD]}{[ACD]} = \frac{AB}{AC}$.
</details>

<details><summary>EG.12</summary>

A point is on the perpendicular bisector of $AB$ iff it is equidistant from $A$ and $B$ (SAS one way, SSS the other). The perpendicular bisectors of $AB$ and $BC$ aren't parallel (else $AB \parallel BC$), so they meet at $O$ with $OA = OB$ and $OB = OC$. Then $OA = OC$, so $O$ is on the third perpendicular bisector. $O$ is the centre of the circle through $A$, $B$, $C$.
</details>

<details><summary>EG.13</summary>

The figure lies. Draw it accurately: $P$ is on the circumcircle, *outside* the triangle (it's the midpoint of the arc $BC$), and exactly one of $E$, $F$ falls inside its side while the other falls on the extension. Then one equation is $AB = AE + EB$ and the other $AC = AF - FC$, and nothing follows. Every step was valid except reading betweenness from the picture.
</details>

<details><summary>EG.14</summary>

$\triangle ACH \sim \triangle CBH$ (each similar to $\triangle ABC$), so $\frac{AH}{CH} = \frac{CH}{HB}$. On a diameter split into $x$ and $y$, the perpendicular to the diameter at the split point meets the semicircle at $C$; $\angle ACB = 90°$ (angle in a semicircle, see <a href="/math/geometry/circles/">circles</a>), so that half-chord is $\sqrt{xy}$. It is at most the radius $\frac{x + y}2$, with equality iff $x = y$.
</details>

<details><summary>EG.15</summary>

(a) $52$ triples, $16$ primitive. (b) They agree to rounding error; see [`sims/euclid.py`](../sims/euclid.py).
</details>
