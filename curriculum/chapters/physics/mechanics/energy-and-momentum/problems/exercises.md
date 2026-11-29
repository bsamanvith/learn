# Exercises: Energy, work and momentum

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### EM.1 🟢 Spring launcher
A spring ($k = 200$ N/m) compressed by 10 cm launches a 50 g ball straight up. Find its launch speed and how high it rises.

### EM.2 🟢 Lifting power
A lift of mass 500 kg rises at a steady 2 m/s. What power must the motor deliver (ignoring losses)?

### EM.3 🟢 The loop-the-loop
A frictionless roller coaster car starts from rest at height $h$ and enters a vertical loop of radius $R$. What is the smallest $h$ for which it stays on the track at the top?

### EM.4 🟡 Find the potential
Which of these are conservative on $\mathbb R^2$? For each one that is, find $U$.
(a) $\vec F = (2xy,\ x^2)$; (b) $\vec F = (y,\ -x)$; (c) $\vec F = (-kx,\ -ky)$.

### EM.5 🟡 Tension at the bottom
A pendulum is released from horizontal. Show that the string tension at the lowest point is $3mg$, whatever the length.

### EM.6 🟡 Billiards
An elastic collision between equal masses, one initially at rest, in two dimensions. Show that unless it is head-on, the two balls leave at right angles.

### EM.7 🟡 A bouncing ball
A ball dropped from height $h$ bounces with restitution $e$. Show that it comes to rest after a total time $\sqrt{2h/g}\,\frac{1 + e}{1 - e}$ and total distance $h\,\frac{1 + e^2}{1 - e^2}$. Evaluate for $h = 1$ m, $e = 0.8$.

### EM.8 🔁 Curl-free but not conservative
(From [gradients](/math/calculus/gradients/).) Let $\vec F = \frac{(-y,\ x)}{x^2 + y^2}$ on the plane minus the origin. Show $\partial_xF_y = \partial_yF_x$, compute $\oint\vec F\cdot d\vec r$ around the unit circle, and explain why there is no global potential. Find a potential on the plane with the negative $x$-axis removed.

### EM.9 🔁 The Atwood machine by energy
(From [Newton's laws](/physics/mechanics/kinematics-and-newton/).) For masses 3 kg and 2 kg over a light pulley, starting from rest, use energy conservation to find the speed after the heavier mass has fallen 1 m. Check it against $a = \frac{m_1 - m_2}{m_1 + m_2}g$.

### EM.10 🔴 When the period depends on the energy
For $m\ddot x = -U'(x)$ with $U = A|x|^n$, use Theorem 4 to show $T(E) \propto E^{1/n - 1/2}$. Compute the constant for $n = 1$, and check that $n = 2$ gives an energy-independent period.

### EM.11 🔴 Gravitational slingshot
A spacecraft approaches a planet head-on at speed $u$ (in the Sun's frame), while the planet moves toward it at speed $V$. The spacecraft swings around the planet and leaves in the direction it came from. Treating the encounter as an elastic collision with an infinitely heavy body, find its departure speed. Where does the energy come from?

### EM.12 🟣 The Poincaré lemma on a star-shaped set
Let $\vec F$ be $C^1$ on a region star-shaped about the origin, with $\partial_iF_j = \partial_jF_i$. Define $U(\vec x) = -\int_0^1\vec F(t\vec x)\cdot\vec x\,dt$. Prove that $-\nabla U = \vec F$.

### EM.13 🟣 The virial theorem
For a particle in bounded motion in a potential $U$, let $G = \vec p\cdot\vec r$. Show $\dot G = 2K - \vec r\cdot\nabla U$, and that the time average of $\dot G$ is zero. Deduce $2\langle K\rangle = \langle\vec r\cdot\nabla U\rangle$, and for $U \propto r^n$, $2\langle K\rangle = n\langle U\rangle$. What does this give for a circular orbit under gravity?

### EM.14 💻 The pendulum's period, numerically
Integrate $\ddot\theta = -\frac gL\sin\theta$ with $L = 1$ m from $\theta_0 = 170°$ at rest, using velocity Verlet with step $10^{-4}$ s, and measure the period from successive turning points. Compare with $4\sqrt{L/g}K(\sin^2\frac{\theta_0}2)$, computing $K$ by the arithmetic–geometric mean: $K(m) = \pi/(2\,\mathrm{AGM}(1, \sqrt{1 - m}))$.

---

## Solutions

<details><summary>EM.1</summary>

$\frac12kx^2 = \frac12(200)(0.01) = 1$ J $= \frac12(0.05)v^2$, so $v = 6.32$ m/s. It rises $1\text{ J}/(mg) = 2.04$ m (above the launch point, ignoring the spring's own travel).

</details>

<details><summary>EM.2</summary>

At steady speed all the motor's work goes into potential energy: $P = mgv = 500 \times 9.81 \times 2 = 9.81$ kW.

</details>

<details><summary>EM.3</summary>

At the top, gravity plus the track's push supply the centripetal force: $mg + N = mv^2/R$. Staying on means $N \ge 0$, so $v^2 \ge gR$. Energy from the start: $mgh = mg(2R) + \frac12mv^2 \ge 2mgR + \frac12mgR$, so $h \ge \frac52R$.

</details>

<details><summary>EM.4</summary>

(a) $\partial_xF_y = 2x = \partial_yF_x$: conservative, $U = -x^2y$. (b) $\partial_xF_y = -1 \ne 1 = \partial_yF_x$: not conservative (a uniform rotation, curl $-2$). (c) $U = \frac12k(x^2 + y^2)$, an isotropic spring.

</details>

<details><summary>EM.5</summary>

Energy: $\frac12mv^2 = mgL$, so $v^2 = 2gL$. At the bottom, $T - mg = mv^2/L = 2mg$, so $T = 3mg$, independent of $L$.

</details>

<details><summary>EM.6</summary>

Momentum: $\vec u = \vec v_1 + \vec v_2$ (masses cancel). Energy: $u^2 = v_1^2 + v_2^2$. Squaring the first, $u^2 = v_1^2 + v_2^2 + 2\vec v_1\cdot\vec v_2$, so $\vec v_1\cdot\vec v_2 = 0$: either one velocity is zero (head-on) or they are perpendicular.

</details>

<details><summary>EM.7</summary>

First fall: time $t_0 = \sqrt{2h/g}$, landing speed $v_0$. After the $n$-th bounce the speed is $e^nv_0$, the flight up and down takes $2e^nt_0$, and the height reached is $e^{2n}h$. Time: $t_0 + 2t_0\sum_{n\ge1}e^n = t_0\frac{1 + e}{1 - e}$. Distance: $h + 2h\sum_{n\ge1}e^{2n} = h\frac{1 + e^2}{1 - e^2}$. For $h = 1$ m, $e = 0.8$: $0.4515 \times 9 = 4.06$ s and $1.64/0.36 = 4.56$ m. Infinitely many bounces happen in finite time.

</details>

<details><summary>EM.8</summary>

$\partial_xF_y = \partial_x\frac{x}{x^2 + y^2} = \frac{y^2 - x^2}{(x^2 + y^2)^2}$ and $\partial_yF_x = \partial_y\frac{-y}{x^2 + y^2} = \frac{y^2 - x^2}{(x^2 + y^2)^2}$: equal. On the unit circle $\vec r = (\cos t, \sin t)$, $\vec F\cdot\dot{\vec r} = \sin^2t + \cos^2t = 1$, so $\oint = 2\pi \ne 0$. By Theorem 2 no potential exists on the punctured plane, which isn't simply connected. On the slit plane, $U = -\phi$, minus the polar angle $\phi \in (-\pi, \pi)$, works: $-\nabla(-\phi) = \nabla\phi = \frac{(-y, x)}{x^2 + y^2}$. The angle jumps by $2\pi$ across the slit, which is exactly the loop integral.

</details>

<details><summary>EM.9</summary>

The system loses potential energy $(m_1 - m_2)gd = 9.81$ J, and both masses move at the same speed: $\frac12(m_1 + m_2)v^2 = 9.81$, so $v = 1.981$ m/s. Check: $a = \frac15g = 1.962$ m/s², $v^2 = 2ad = 3.924$, $v = 1.981$ m/s ✓.

</details>

<details><summary>EM.10</summary>

By symmetry, $T = 4\int_0^{x_t}\frac{dx}{\sqrt{2(E - Ax^n)/m}}$ with $x_t = (E/A)^{1/n}$. Substitute $x = x_ts$: $T = 4x_t\sqrt{m/2E}\int_0^1\frac{ds}{\sqrt{1 - s^n}} \propto E^{1/n}E^{-1/2}$. For $n = 1$: $\int_0^1(1 - s)^{-1/2}ds = 2$, so $T = 8\frac EA\sqrt{\frac m{2E}} = \frac{4\sqrt{2mE}}A$, growing with energy. For $n = 2$, $A = \frac12k$: the exponent is $0$ and $\int_0^1(1 - s^2)^{-1/2}ds = \frac\pi2$, giving $T = 2\pi\sqrt{m/k}$. Only the quadratic well is isochronous.

</details>

<details><summary>EM.11</summary>

In the planet's frame the spacecraft approaches at $u + V$ and, the collision being elastic with an infinitely heavy body, leaves at $u + V$ in the opposite direction. Back in the Sun's frame, add the planet's velocity: departure speed $u + 2V$. The energy comes from the planet's orbital motion. The planet slows by an immeasurably small amount, since its momentum change equals the spacecraft's, $m\cdot2(u + V)$.

</details>

<details><summary>EM.12</summary>

$\partial_iU = -\int_0^1\big(\sum_jt\,\partial_iF_j(t\vec x)x_j + F_i(t\vec x)\big)dt$. Use the symmetry $\partial_iF_j = \partial_jF_i$: $\sum_jx_j\partial_jF_i(t\vec x) = \frac{d}{dt}F_i(t\vec x)$. So the integrand is $t\frac{d}{dt}F_i(t\vec x) + F_i(t\vec x) = \frac{d}{dt}\big(tF_i(t\vec x)\big)$, which integrates to $F_i(\vec x)$. Hence $\partial_iU = -F_i$. Star-shapedness is what lets the segment $t\vec x$ stay in the region.

</details>

<details><summary>EM.13</summary>

$\dot G = \dot{\vec p}\cdot\vec r + \vec p\cdot\dot{\vec r} = -\vec r\cdot\nabla U + m|\vec v|^2$. If the motion is bounded, $G$ is bounded, so $\frac1T\int_0^T\dot G = \frac{G(T) - G(0)}{T} \to 0$. Hence $2\langle K\rangle = \langle\vec r\cdot\nabla U\rangle$. For $U = cr^n$, Euler's theorem on homogeneous functions gives $\vec r\cdot\nabla U = nU$. Gravity has $n = -1$: $2\langle K\rangle = -\langle U\rangle$, so $E = -\langle K\rangle$. For a circular orbit, $\frac12mv^2 = GMm/2r$, which is the familiar $v = \sqrt{GM/r}$. Bound orbits have negative total energy.

</details>

<details><summary>EM.14</summary>

```python
import numpy as np
g, L, th0 = 9.81, 1.0, np.radians(170)
th, w, h, t, turns = th0, 0.0, 1e-4, 0.0, []
while len(turns) < 3:
    w_half = w - 0.5 * h * g / L * np.sin(th)
    th += h * w_half
    w_new = w_half - 0.5 * h * g / L * np.sin(th)
    t += h
    if w < 0 <= w_new or w > 0 >= w_new: turns.append(t)   # velocity changes sign at a turning point
    w = w_new
print("period from simulation:", 2 * (turns[2] - turns[1]))
a, b = 1.0, np.sqrt(1 - np.sin(th0 / 2) ** 2)
for _ in range(30): a, b = (a + b) / 2, np.sqrt(a * b)
print("elliptic formula:", 4 * np.sqrt(L / g) * np.pi / (2 * a))
```
Both give about 4.894 s, 2.44 times the small-angle period of 2.006 s. Successive turning points are half a period apart.

</details>
