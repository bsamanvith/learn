# Exercises · Rigid bodies and rotation

### RB.1 Door handle

A horizontal handle is at distance $d$ from a vertical hinge. Resolve a horizontal force $F$ at angle $\phi$ to the radius into the part that turns the door.

<details>
<summary>Solution</summary>

The tangential component is $F\sin\phi$. The axial torque has magnitude $dF|\sin\phi|$.

</details>

### RB.2 Point mass tensor

A bead of mass $m$ sits at $(a,0,0)$. Write its inertia tensor about the origin.

<details>
<summary>Solution</summary>

$I=m\,{\rm diag}(0,a^2,a^2)$. Spinning about the first axis gives no velocity.

</details>

### RB.3 Parallel-axis shift

Translate an axis through the centre of mass by perpendicular distance $d$. Prove the change in its moment.

<details>
<summary>Solution</summary>

Expand $\int|\mathbf r_\perp-\mathbf d|^2\,dm$. The cross term vanishes since $\int\mathbf r\,dm=0$, leaving $I_{\rm CM}+Md^2$.

</details>

### RB.4 A thin rectangular plate

A uniform plate with sides $a>b$ lies in the $xy$ plane with the long side along $x$. Order its principal moments about its centre.

<details>
<summary>Solution</summary>

$I_x=Mb^2/12$, $I_y=Ma^2/12$, and $I_z=I_x+I_y$. The in-plane axis along the short side has the intermediate moment.

</details>

### RB.5 Misalignment

For $I={\rm diag}(1,2,3)$ and $\omega=(1,1,0)$ compute angular momentum and energy.

<details>
<summary>Solution</summary>

$\mathbf L=(1,2,0)$ and $T=\omega\cdot\mathbf L/2=3/2$. The component ratios show the two vectors are not parallel.

</details>

### RB.6 Transport theorem

Show why a body-fixed vector has derivative $\boldsymbol\omega\times\mathbf A$ in an inertial frame.

<details>
<summary>Solution</summary>

In a small time $dt$ each basis vector rotates by $\delta\boldsymbol\phi=\boldsymbol\omega\,dt$. Its increment is $\delta\boldsymbol\phi\times\mathbf e_i$. Sum these increments with the fixed components of $\mathbf A$ and divide by $dt$.

</details>

### RB.7 Two invariants

Differentiate $L^2$ and $T$ in body axes for zero torque.

<details>
<summary>Solution</summary>

$\dot{\mathbf L}_{b}=-\omega\times\mathbf L$. Its scalar product with $\mathbf L$ vanishes, giving constant $L^2$. Its scalar product with $\omega$ is $\dot T$ because $I$ is fixed symmetric, so $T$ is also constant.

</details>

### RB.8 Middle-axis eigenvalues

Linearise the torque-free equations for $I=(1,2,3)$ and $\omega=(0,\Omega,0)$.

<details>
<summary>Solution</summary>

For transverse components $x,z$, $\dot x=-\Omega z$ and $\dot z=-\Omega x/3$. Thus $\ddot x=\Omega^2 x/3$ and the eigenvalues are $\pm|\Omega|/\sqrt3$.

</details>

### RB.9 Delay of a flip

If a growing perturbation is reduced by a factor of ten, estimate the extra time to reach a fixed small threshold.

<details>
<summary>Solution</summary>

From $\delta e^{\lambda t}=c$ the delay is $\log(10)/\lambda$. Beyond the linear regime this estimates the delay to depart, not the full nonlinear period.

</details>

### RB.10 Extreme axis

Repeat the linearisation for a spin about the largest moment of $I=(1,2,3)$.

<details>
<summary>Solution</summary>

With $\omega_3=\Omega$, the small components satisfy $\dot x=-\Omega y$ and $\dot y=\Omega x$. Their bounded oscillation has frequency $|\Omega|$.

</details>

### RB.11 Degenerate moments

For $I_1=I_2$ and zero torque, which component of angular velocity is exactly constant?

<details>
<summary>Solution</summary>

The third Euler equation has zero right-hand side, so $\omega_3$ is fixed. The other two components rotate in their plane at a rate set by $\omega_3$ and the inertia difference.

</details>

### RB.12 Energy bounds

Prove that at fixed $L$ the kinetic energy lies between $L^2/(2I_3)$ and $L^2/(2I_1)$ for ordered distinct moments.

<details>
<summary>Solution</summary>

Write $2T/L^2$ as the weighted sum of $1/I_i$ with weights $L_i^2/L^2$. Those weights are nonnegative and sum to one.

</details>

### RB.13 Weighing a gyroscope

Double the spin angular speed of a rapidly spinning supported symmetric top at fixed inclination. What happens to its slow precession?

<details>
<summary>Solution</summary>

The gravity torque stays the same and the spin angular momentum doubles, so the precession rate halves in the spin-dominated approximation.

</details>

### RB.14 Numerical control

Use a finer step to check a simulated middle-axis flip. What would conservation of energy alone miss?

<details>
<summary>Solution</summary>

Compare both the first equator crossing time and the full body-component histories at common times. A run can stay near the correct energy surface while accumulating phase error and reaching the crossing at the wrong time.

</details>
