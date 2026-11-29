# Exercises: Solid geometry

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### SG.1 🟢 A can
Find the volume and total surface area of a closed cylinder of radius $2$ and height $5$.

### SG.2 🟢 A cone
Find the slant height, volume, curved area and total area of a cone with radius $5$ and height $12$.

### SG.3 🟢 A ball
Find the volume and surface area of a ball of radius $6$.

### SG.4 🟢 Euler, counted
Count $V$, $E$, $F$ for a square pyramid and a triangular prism, and check Euler's formula.

### SG.5 🟡 Doubling the cube
By what factor must a cube's edge grow to double its volume? What happens to its surface area?

### SG.6 🟡 The best can
A closed cylindrical can must hold $330$ cm³. Which radius and height use the least metal? (Use calculus, or the hint that the answer has $h = 2r$.)

### SG.7 🟡 A frustum
A bucket is a frustum with bottom radius $2$, top radius $4$ and height $3$. Find its volume using the formula from the faded example, and check it as a difference of two cones.

### SG.8 🟡 Angles in a cube
Find the angle between a cube's space diagonal and one of its edges, and the angle between two space diagonals.

### SG.9 🟡 A regular tetrahedron in a cube
The points $(1, 0, 0)$, $(0, 1, 0)$, $(0, 0, 1)$, $(1, 1, 1)$ are alternate corners of the unit cube. Show they form a regular tetrahedron and find its volume in two ways.

### SG.10 🟡 Point to plane
How far is $(2, -1, 4)$ from the plane $2x - y + 2z = 3$? Find the nearest point of the plane.

### SG.11 🟣 Only five
Prove that there are at most five regular polyhedra, and use $pF = 2E = qV$ with Euler's formula to find $V$, $E$, $F$ for each.

### SG.12 🟣 Descartes' total defect
The *defect* at a vertex of a convex polyhedron is $360°$ minus the sum of the face angles there. Use Euler's formula to prove that the defects of all vertices add up to $720°$.

### SG.13 🔴 Archimedes' hat-box theorem
Show that the area of the band of a sphere of radius $R$ between two parallel planes a distance $d$ apart (both cutting the sphere) is $2\pi Rd$, the same as the band of the circumscribed cylinder. Deduce the area of the sphere, and of the ice cream's hemisphere in the tour.

### SG.14 🔁 The sphere by integration
Write the ball's volume as $\int_{-R}^RA(z)\,dz$ and evaluate it. Then do the same for the cone and the paraboloid $z = x^2 + y^2$, $0 \le z \le h$. (See <a href="/math/calculus/integrals/">integrals</a>.)

### SG.15 💻 Balls in high dimensions
Estimate by Monte Carlo the fraction of the cube $[-1, 1]^n$ occupied by the unit ball, for $n = 2, 3, 5, 10$, and compare with $\frac{\pi^{n/2}}{\Gamma(n/2 + 1)}\big/2^n$. What happens as $n$ grows?

---

## Solutions

<details><summary>SG.1</summary>

$V = \pi\cdot4\cdot5 = 20\pi \approx 62.8$; area $2\pi\cdot2\cdot5 + 2\pi\cdot4 = 28\pi \approx 88.0$.
</details>

<details><summary>SG.2</summary>

$\ell = 13$; $V = \frac13\pi\cdot25\cdot12 = 100\pi$; curved area $\pi\cdot5\cdot13 = 65\pi$; total $65\pi + 25\pi = 90\pi$.
</details>

<details><summary>SG.3</summary>

$V = \frac43\pi\cdot216 = 288\pi \approx 904.8$; $A = 4\pi\cdot36 = 144\pi \approx 452.4$.
</details>

<details><summary>SG.4</summary>

Square pyramid: $V = 5$, $E = 8$, $F = 5$, $5 - 8 + 5 = 2$. Triangular prism: $6 - 9 + 5 = 2$.
</details>

<details><summary>SG.5</summary>

$\sqrt[3]2 \approx 1.26$; the area grows by $2^{2/3} \approx 1.59$. (Doubling the cube with straightedge and compass is impossible, because $\sqrt[3]2$ isn't constructible.)
</details>

<details><summary>SG.6</summary>

$h = \frac{330}{\pi r^2}$, so $S(r) = 2\pi r^2 + \frac{660}r$, and $S'(r) = 4\pi r - \frac{660}{r^2} = 0$ at $r^3 = \frac{330}{2\pi}$: $r \approx 3.74$ cm, $h = \frac{330}{\pi r^2} = 2r \approx 7.49$ cm. Real cans are taller, because the ends are thicker metal than the walls.
</details>

<details><summary>SG.7</summary>

$\frac{\pi\cdot3}3(16 + 8 + 4) = 28\pi \approx 88.0$. As cones: the full cone has $H = \frac{3\cdot4}{4 - 2} = 6$, so $\frac13\pi\cdot16\cdot6 - \frac13\pi\cdot4\cdot3 = 32\pi - 4\pi = 28\pi$.
</details>

<details><summary>SG.8</summary>

Diagonal $(1, 1, 1)$ and edge $(1, 0, 0)$: $\cos\theta = \frac1{\sqrt3}$, $\theta \approx 54.74°$. Two diagonals $(1, 1, 1)$ and $(-1, 1, 1)$: $\cos\theta = \frac13$, $\theta \approx 70.53°$ (or the supplement, $109.47°$, the tetrahedral bond angle of methane).
</details>

<details><summary>SG.9</summary>

Each pair differs in exactly two coordinates, so all six edges are $\sqrt2$. Determinant: from $(1, 0, 0)$ the edge vectors are $(-1, 1, 0)$, $(-1, 0, 1)$, $(0, 1, 1)$ with determinant $2$, so $V = \frac26 = \frac13$. Or: the cube minus four corner tetrahedra, each with three perpendicular unit edges and volume $\frac16$: $1 - \frac46 = \frac13$.
</details>

<details><summary>SG.10</summary>

$\frac{|4 + 1 + 8 - 3|}{\sqrt{4 + 1 + 4}} = \frac{10}3$. The nearest point is $X - \frac{n\cdot X - d}{|n|^2}n = (2, -1, 4) - \frac{10}9(2, -1, 2) = \left(-\frac29, \frac19, \frac{16}9\right)$; check: $-\frac49 - \frac19 + \frac{32}9 = 3$.
</details>

<details><summary>SG.11</summary>

As in Theorem 2: $(p - 2)(q - 2) < 4$. Then $E = \frac{2pq}{2p + 2q - pq}$, $V = \frac{2E}q$, $F = \frac{2E}p$: tetrahedron $(4, 6, 4)$, cube $(8, 12, 6)$, octahedron $(6, 12, 8)$, dodecahedron $(20, 30, 12)$, icosahedron $(12, 30, 20)$, listed as $(V, E, F)$. The cube and octahedron swap $V$ and $F$ (they're dual), as do the dodecahedron and icosahedron.
</details>

<details><summary>SG.12</summary>

A face with $n$ sides has angle sum $(n - 2)180°$. Summing over faces, the total of all face angles is $180°\sum(n_f - 2) = 180°(2E - 2F)$, since $\sum n_f = 2E$. The total defect is $360°V - 360°(E - F) = 360°(V - E + F) = 720°$.
</details>

<details><summary>SG.13</summary>

A thin band at height $z$ of vertical thickness $dz$ has circumference $2\pi\sqrt{R^2 - z^2}$ and slant width $dz\cdot\frac R{\sqrt{R^2 - z^2}}$ (the sphere's surface there is tilted, with the radius making angle $\alpha$ with the horizontal where $\cos\alpha = \frac{\sqrt{R^2 - z^2}}R$). The product is $2\pi R\,dz$, independent of $z$; integrating over a height $d$ gives $2\pi Rd$. The whole sphere ($d = 2R$) has area $4\pi R^2$ and the hemisphere $2\pi R^2$: for the ice cream, $18\pi$ cm².
</details>

<details><summary>SG.14</summary>

Ball: $A(z) = \pi(R^2 - z^2)$, $\int_{-R}^R\pi(R^2 - z^2)\,dz = \pi(2R^3 - \frac23R^3) = \frac43\pi R^3$. Cone (apex at the bottom, radius $r$ at height $h$): $A(z) = \pi\left(\frac{rz}h\right)^2$, $\int_0^h = \frac13\pi r^2h$. Paraboloid: $A(z) = \pi z$, $\int_0^h\pi z\,dz = \frac12\pi h^2$, half the cylinder of radius $\sqrt h$ and height $h$ around it (Archimedes knew this too).
</details>

<details><summary>SG.15</summary>

Exact fractions: $n = 2$: $\frac\pi4 = 0.785$; $n = 3$: $\frac\pi6 = 0.524$; $n = 5$: $0.164$; $n = 10$: $0.0025$. With $10^6$ samples the estimates agree to about $\pm0.001$. The ball takes a vanishing share: nearly all of a high-dimensional cube is in its corners. See [`sims/solids.py`](../sims/solids.py).
</details>
