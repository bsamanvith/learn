# Exercises: Kinematics and Newton's laws

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### KN.1 🟢 Ten km/h
Two cars brake at 7 m/s² after a 1.5 s reaction time, one from 50 km/h and one from 60 km/h. Find both stopping distances. When the first car has stopped, how fast is the second still going?

### KN.2 🟢 A kick
A ball is kicked at 20 m/s, 30° above level ground. Find its time of flight, range and greatest height (no drag).

### KN.3 🟢 A hanging picture
A 20 N picture hangs from two strings, each at 30° above the horizontal. Find the tension. What happens to it as the strings approach horizontal?

### KN.4 🟢 Pushing two blocks
Blocks of mass $m_1$ and $m_2$ sit side by side on a frictionless floor. You push $m_1$ with force $F$. Find the acceleration and the contact force between the blocks. Does it matter which block you push?

### KN.5 🟡 Banked curve
At what angle must a frictionless road be banked so a car can take a 100 m radius curve at 20 m/s? Draw the free-body diagram and say which force provides the centripetal acceleration.

### KN.6 🟡 The monkey and the hunter
A hunter aims a dart gun straight at a monkey hanging from a branch. At the instant the gun fires, the monkey lets go. Show that the dart hits the monkey whatever the dart's speed, provided it reaches the monkey's line of fall before hitting the ground. (Ignore drag.)

### KN.7 🟡 Linear drag in two dimensions
With drag $-b\vec v$, the components decouple. Solve for $x(t)$ and $y(t)$ for a launch at $(v_{0x}, v_{0y})$, with $\tau = m/b$. Show the horizontal distance can never exceed $v_{0x}\tau$.

### KN.8 🟡 The rocket equation
A rocket of mass $m$ ejects gas backwards at speed $u$ relative to itself. Apply momentum conservation over a time $dt$ (no gravity) to show $m\,dv = -u\,dm$, and hence $\Delta v = u\ln(m_0/m_1)$. Evaluate for $u = 4.5$ km/s and a mass ratio of 3.

### KN.9 🔁 Components as dot products
(From [vectors and the dot product](/math/linalg/vectors-and-dot-product/).) On an incline at angle $\theta$, let $\hat u$ point down the slope and $\hat n$ out of it. Write $\hat u$, $\hat n$ and $\vec W = (0, -mg)$ in ground coordinates and compute $\vec W\cdot\hat u$ and $\vec W\cdot\hat n$. Check that $(\vec W\cdot\hat u)^2 + (\vec W\cdot\hat n)^2 = (mg)^2$, and say why it must be.

### KN.10 🔴 Throwing up into air
A ball is thrown straight up at $v_0$ with quadratic drag $kv^2$ (terminal speed $v_t$). Using $a = v\,dv/dy$, show the greatest height is
$$h = \frac{v_t^2}{2g}\ln\Big(1 + \frac{v_0^2}{v_t^2}\Big).$$
Evaluate for a baseball ($v_t = 39.7$ m/s) at $v_0 = 30$ m/s, and compare with the vacuum value.

### KN.11 🔴 Foucault's pendulum
At latitude $\lambda$ the vertical component of Earth's rotation is $\Omega\sin\lambda$. Using the Coriolis term for horizontal motion only, show that a pendulum's swing plane turns at rate $\Omega\sin\lambda$ relative to the ground. How long does a full turn take in Paris ($\lambda = 48.85°$)? And at the equator?

### KN.12 🟣 Norton's dome
Consider $\ddot x = \sqrt{x}$ for $x \ge 0$ (a ball on a dome of height $\propto -x^{3/2}$, in suitable units), with $x(0) = 0$, $\dot x(0) = 0$.
(a) Show that $x(t) = 0$ is a solution, and so is, for any $T \ge 0$, $x(t) = 0$ for $t \le T$ and $x(t) = (t - T)^4/144$ for $t > T$.
(b) Which hypothesis of the existence-and-uniqueness theorem fails?

### KN.13 🟣 Rotating frames in two dimensions
Let $\vec x_{\rm in} = R(\omega t)\,\vec x_{\rm rot}$ with $R(\phi)$ the rotation by $\phi$ and $J = R(\pi/2)$. Using $\frac{d}{dt}R(\omega t) = \omega R(\omega t)J$ and $J^2 = -I$, prove
$$\ddot{\vec x}_{\rm in} = R(\omega t)\big(\ddot{\vec x}_{\rm rot} + 2\omega J\dot{\vec x}_{\rm rot} - \omega^2\vec x_{\rm rot}\big),$$
and identify the Coriolis and centrifugal terms.

### KN.14 💻 Find the best angle
Integrate a baseball's flight with quadratic drag ($k/m = 0.00623$ m⁻¹) using Euler's method and RK4, at 30 m/s. For step sizes $10^{-2}$ and $10^{-3}$ s, compare the range at 45° between the two methods. Then scan launch angles to find the best, and compare with the 42° quoted in the text.

---

## Solutions

<details><summary>KN.1</summary>

$50$ km/h $= 13.89$ m/s: $13.89 \times 1.5 + 13.89^2/14 = 20.8 + 13.8 = 34.6$ m. $60$ km/h $= 16.67$ m/s: $25.0 + 19.8 = 44.8$ m.
At 34.6 m the second car has spent 25.0 m reacting and 9.6 m braking: $v^2 = 16.67^2 - 2(7)(9.6)$, so $v = 12.0$ m/s, about **43 km/h**. A small difference in speed leaves a large speed at the point where the slower car stopped, because braking distance grows like $v^2$.

</details>

<details><summary>KN.2</summary>

$v_y = 10$ m/s, $v_x = 17.32$ m/s. Flight time $2v_y/g = 2.04$ s; range $v_x \times 2.04 = 35.3$ m ($= v^2\sin 2\theta/g$); height $v_y^2/2g = 5.10$ m.

</details>

<details><summary>KN.3</summary>

Horizontal components cancel by symmetry; vertical: $2T\sin 30° = 20$ N, so $T = 20$ N. In general $T = W/(2\sin\alpha)$, which grows without bound as $\alpha \to 0$: you can't pull a string perfectly straight under a load.

</details>

<details><summary>KN.4</summary>

Both move together: $a = F/(m_1 + m_2)$. The contact force is all that accelerates $m_2$: $N = m_2a = Fm_2/(m_1 + m_2)$. Pushing $m_2$ instead gives $Fm_1/(m_1 + m_2)$, so it does matter: the contact force is larger when the block in front is heavier.

</details>

<details><summary>KN.5</summary>

Forces: weight $mg$ down, normal $N$ perpendicular to the road. Vertical: $N\cos\theta = mg$. Horizontal, toward the centre: $N\sin\theta = mv^2/r$. Divide: $\tan\theta = v^2/rg = 400/981$, $\theta = 22.2°$. The horizontal component of the normal force provides the centripetal acceleration.

</details>

<details><summary>KN.6</summary>

Relative to free fall, both dart and monkey are unaccelerated: in the frame falling with acceleration $g$ (uniformly accelerating, where gravity disappears), the dart flies in a straight line along the original aim, and the monkey hangs still. So they meet. In the ground frame, both have fallen the same $\frac12gt^2$ below their gravity-free positions at the moment of meeting.

</details>

<details><summary>KN.7</summary>

$\dot v_x = -v_x/\tau$ gives $v_x = v_{0x}e^{-t/\tau}$ and $x = v_{0x}\tau(1 - e^{-t/\tau}) < v_{0x}\tau$. Vertically, $\dot v_y = -g - v_y/\tau$: $v_y = (v_{0y} + g\tau)e^{-t/\tau} - g\tau$ and $y = (v_{0y} + g\tau)\tau(1 - e^{-t/\tau}) - g\tau t$. The path ends in a vertical fall at terminal speed $g\tau$.

</details>

<details><summary>KN.8</summary>

At time $t$ the momentum is $mv$. After $dt$ the rocket has mass $m + dm$ ($dm < 0$) and speed $v + dv$, and gas of mass $-dm$ moves at $v - u$. Conservation: $mv = (m + dm)(v + dv) + (-dm)(v - u)$. To first order, $m\,dv = -u\,dm$. Integrating, $\Delta v = u\ln(m_0/m_1)$. For $u = 4.5$ km/s and ratio 3: $\Delta v = 4.94$ km/s. To reach orbit (about 9.4 km/s including losses) you need a mass ratio of about 8, which is why rockets have stages.

</details>

<details><summary>KN.9</summary>

$\hat u = (\cos\theta, -\sin\theta)$ for a slope descending to the right, $\hat n = (\sin\theta, \cos\theta)$. Then $\vec W\cdot\hat u = mg\sin\theta$ and $\vec W\cdot\hat n = -mg\cos\theta$. The squares sum to $(mg)^2$ because $\{\hat u, \hat n\}$ is an orthonormal basis, and the components of a vector in such a basis preserve its length (Pythagoras).

</details>

<details><summary>KN.10</summary>

Going up, drag and gravity both point down: $v\frac{dv}{dy} = -g - \frac kmv^2 = -g\big(1 + v^2/v_t^2\big)$. Separate: $\int_{v_0}^0\frac{v\,dv}{1 + v^2/v_t^2} = -gh$, so $\frac{v_t^2}{2}\ln(1 + v_0^2/v_t^2) = gh$. For $v_0 = 30$, $v_t = 39.7$: $h = 80.3\ln 1.571 = 36.3$ m, against $v_0^2/2g = 45.9$ m in vacuum. For $v_0 \ll v_t$, $\ln(1 + z) \approx z$ recovers $v_0^2/2g$.

</details>

<details><summary>KN.11</summary>

For horizontal velocity $\vec v$, the horizontal part of $-2\vec\Omega\times\vec v$ comes from the vertical component $\Omega\sin\lambda\,\hat z$: it is $-2\Omega\sin\lambda\,\hat z\times\vec v$. That is exactly the Coriolis force of a frame rotating at $\Omega\sin\lambda$ about the vertical. So in a frame turning at $-\Omega\sin\lambda$ relative to the ground (that is, at $\Omega\sin\lambda$ less than the ground's rotation), it vanishes and the pendulum swings in a fixed plane. Relative to the ground the plane turns at $\Omega\sin\lambda$ (clockwise seen from above, in the north). Period: $23.93\text{ h}/\sin\lambda = 31.8$ h in Paris; at the equator $\sin\lambda = 0$ and it doesn't turn at all.

</details>

<details><summary>KN.12</summary>

(a) $x \equiv 0$: $\ddot x = 0 = \sqrt0$. For the other, when $t > T$, $\ddot x = 12(t - T)^2/144 = (t - T)^2/12$ and $\sqrt x = (t - T)^2/12$. At $t = T$, $x$, $\dot x$ and $\ddot x$ are all $0$ from both sides, so the glued function is $C^2$ and solves the equation everywhere. The ball can sit at the top and then leave at any time $T$, without cause.
(b) $\sqrt x$ is not Lipschitz at $x = 0$: $\sqrt x/x \to \infty$. Continuity alone gives existence (Peano), not uniqueness.

</details>

<details><summary>KN.13</summary>

Write $R = R(\omega t)$ and $y = \vec x_{\rm rot}$. Then $\dot{\vec x}_{\rm in} = \omega RJy + R\dot y$, and
$\ddot{\vec x}_{\rm in} = \omega^2RJ^2y + \omega RJ\dot y + \omega RJ\dot y + R\ddot y = R\big(\ddot y + 2\omega J\dot y - \omega^2y\big)$. Setting $m\ddot{\vec x}_{\rm in} = \vec F = R\vec F_{\rm rot}$ gives $m\ddot y = \vec F_{\rm rot} - 2m\omega J\dot y + m\omega^2y$. Here $-2m\omega J\dot y$ is the Coriolis force ($J\dot y$ is $\hat z\times\dot y$), and $m\omega^2y$ is the centrifugal force, pointing outward.

</details>

<details><summary>KN.14</summary>

```python
import numpy as np
g, km = 9.81, 0.000903 / 0.145
def f(s):
    x, y, vx, vy = s; sp = np.hypot(vx, vy)
    return np.array([vx, vy, -km * sp * vx, -g - km * sp * vy])
def rng(v, deg, h, method):
    th = np.radians(deg); s = np.array([0, 0, v * np.cos(th), v * np.sin(th)])
    while True:
        if method == "euler": n = s + h * f(s)
        else:
            k1 = f(s); k2 = f(s + h / 2 * k1); k3 = f(s + h / 2 * k2); k4 = f(s + h * k3)
            n = s + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
        if n[1] < 0: return s[0] + s[1] / (s[1] - n[1]) * (n[0] - s[0])
        s = n
for h in (1e-2, 1e-3): print(h, rng(30, 45, h, "euler"), rng(30, 45, h, "rk4"))
print(max((rng(30, d, 1e-3, "rk4"), d) for d in range(30, 50)))
```
RK4 gives 64.8 m at both step sizes. Euler gives 64.95 m at $h = 10^{-2}$ s (0.11 m too far) and 64.84 m at $10^{-3}$ s (0.011 m): the error shrinks tenfold with the step: first-order convergence. The best angle comes out at 42°, with 65.1 m.

</details>
