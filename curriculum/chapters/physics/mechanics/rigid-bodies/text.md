# Rigid bodies and rotation

## 1. A mark on a spinning book

Colour one end of a book’s short in-plane axis. In free flight its centre of mass follows the external force. Its orientation poses a separate question. Even when external torque about the centre vanishes, that marked end can pass from nearly parallel to nearly antiparallel to a fixed angular momentum vector. A body-fixed camera would report a changing direction for angular momentum. A distant camera would see the book turn around a vector that stays fixed.

Treat the book as perfectly rigid, with distinct principal moments. Work about its centre of mass unless a different pivot is specified.

## 2. Rotational balance

A material point at $\mathbf r$ relative to the centre has relative velocity $\boldsymbol\omega\times\mathbf r$. The total angular momentum is $\mathbf L=\int \mathbf r\times(\boldsymbol\omega\times\mathbf r)\,dm$. Differentiate the particle expression for angular momentum in inertial axes. Each velocity crossed with itself gives zero. Pairwise central internal forces cancel in the torque sum. Terms from the acceleration of the centre sum to zero since $\int\mathbf r\,dm=0$. Thus

$$
\frac{d\mathbf L}{dt}=\boldsymbol\tau_{\rm ext}.
$$

An externally applied force whose line of action passes through the centre changes translational momentum while exerting zero torque about that centre. When using a fixed bearing instead, compute angular momentum and torque about the same bearing.

## 3. Constructing the inertia tensor

Expand the vector triple product to get $\mathbf L=I\boldsymbol\omega$ with components

$$
I_{ij}=\int (r^2\delta_{ij}-r_i r_j)\,dm.
$$

The matrix is real symmetric. For a unit direction $\mathbf n$, $\mathbf n^T I\mathbf n=\int|\mathbf n\times\mathbf r|^2dm$, the moment of inertia about that axis. It is nonnegative and vanishes only if the mass lies on the axis. Rotational energy follows from summing squared speeds,

$$
T=\tfrac12\int|\boldsymbol\omega\times\mathbf r|^2dm
 =\tfrac12\boldsymbol\omega^T I\boldsymbol\omega.
$$

Choose an orthonormal eigenbasis of $I$. In this principal frame $L_i=I_i\omega_i$. For a uniform rectangular book the symmetry planes make the off-diagonal moments vanish. The axis perpendicular to its large face has the largest moment. The longest edge direction has the smallest.

## 4. Euler’s equations

Write a vector as $\mathbf A=\sum_i A_i\mathbf e_i$ in axes painted on the body. Since $\dot{\mathbf e}_i=\boldsymbol\omega\times\mathbf e_i$, differentiating yields the transport identity

$$
(d\mathbf A/dt)_{\rm space}=(d\mathbf A/dt)_{\rm body}+
\boldsymbol\omega\times\mathbf A .
$$

Substitute $\mathbf A=\mathbf L$. In the body frame the moments stay constant. Taking the first component gives $I_1\dot\omega_1=\tau_1+(I_2-I_3)\omega_2\omega_3$. Cycle the index labels for the remaining equations. The coupling comes from using a rotating basis. With no torque, pure spin along any principal axis solves all three equations exactly.

## 5. The intermediate-axis theorem

**Theorem.** For $0<I_1<I_2<I_3$, steady torque-free rotation about the intermediate axis is unstable to transverse disturbances. Rotations about either extreme axis are stable in body angular momentum.

**Proof of instability.** Start from $\omega_2=\Omega\ne0$, with small $x=\omega_1$ and $z=\omega_3$. The change in $\omega_2$ is quadratic in those perturbations. To first order,

$$
I_1\dot x=(I_2-I_3)\Omega z,\qquad
I_3\dot z=(I_1-I_2)\Omega x .
$$

Combining gives $\ddot x=\lambda^2 x$, with $\lambda^2=\Omega^2(I_3-I_2)(I_2-I_1)/(I_1I_3)>0$. There is a growing eigenmode, proving instability. This calculation quantifies the departure while perturbations are small. The full Euler equations govern the subsequent flip.

**Proof of stability at an extreme.** Both $2T=\sum_i L_i^2/I_i$ and $L^2=\sum_iL_i^2$ are conserved. At fixed $L^2$, rotation along axis 3 gives the minimum energy. The energy excess satisfies

$$
2T-L^2/I_3=(1/I_1-1/I_3)L_1^2+(1/I_2-1/I_3)L_2^2 .
$$

Both coefficients are positive, so a small initial excess bounds both transverse components for all time. An analogous positive difference $L^2/I_1-2T$ proves stability about axis 1. Applied to initial conditions near either extreme rotation, conservation of $L^2$ also bounds the change in the axial component. Degenerate moments require separate treatment.

## 6. What the experiment actually measures

In the live figure the marked axis is $\mathbf e_j$. Its true angle $\alpha$ to inertially fixed $\mathbf L$ satisfies $\cos\alpha=L_j/|\mathbf L|$. The left pane draws that inclination in a plane containing $\mathbf L$. It deliberately leaves out azimuth, which would require integrating body orientation as well. Crossing the horizontal midline on the right means the marked end has crossed the plane perpendicular to angular momentum.

The simulation uses principal moments $(1,2,3)$, unit initial spin along the selected axis and transverse components of $0.03$. For the middle axis $\cos\alpha$ ranges from $-0.9993$ to $0.9993$ during the run. For the smallest moment it stays between $0.9929$ and $0.9946$. The linear growth rate near the middle axis is $0.5774$ in these time units. Reducing the initial perturbation increases the wait before a flip.

## 7. A supported gyroscope

Support an axially symmetric rotor at a fixed point a distance $\ell$ from its centre of mass along its symmetry axis. Uniform gravity gives torque magnitude $Mg\ell\sin\theta$ about the pivot, where $\theta$ is the tilt from the upward vertical. In steady precession at angular speed $\Omega_p$, an angular momentum vector of constant magnitude sweeping a cone changes at rate $\Omega_p L\sin\theta$.

For rapid spin and slow precession, $\mathbf L$ is approximately along the spin axis with magnitude $I_3|\omega_3|$. Equating the two rates at a nonzero tilt gives $|\Omega_p|\simeq Mg\ell/(I_3|\omega_3|)$. Direction follows from $\boldsymbol\tau=d\mathbf L/dt$. Starting conditions that do not match steady precession generally produce nutation, an oscillation of the tilt.

## 8. Where the model changes

For a body whose mass distribution changes, $I$ can vary even in body axes. A skater drawing in their arms can increase angular speed with almost fixed angular momentum by doing internal work. The conserved rotor energy used in the stability proof then no longer applies to the rotational degree of freedom alone.

A body with two equal principal moments has no distinct intermediate axis. The zero eigenvalue obtained by inserting equal moments into the growth formula signals the breakdown of the distinct-axis classification. An ideal spherical body has $I$ proportional to the identity, so torque-free angular velocity is constant in space.

## 9. Reproduce the flip

The Playground tab links the NumPy simulation. It integrates the three coupled Euler equations with fourth-order Runge–Kutta. It reports the range of $\cos\alpha$, changes in $T$ and $|\mathbf L|$, and the difference in body angular velocities when the timestep is halved. For the middle axis, the largest component difference across those two runs is $1.36\times10^{-9}$. Small invariant drift is a useful diagnostic, but a phase error can leave both invariants close to their starting values. Comparing trajectories at the same physical time checks that too.

## 12. Connections

<Ref to="physics/mechanics/kinematics-and-newton">Newton’s laws</Ref> give the torque balance by summing over material particles. The <Ref to="math/linalg/spectral-theorem">spectral theorem</Ref> gives the orthogonal principal axes that diagonalise the inertia tensor. The stability proof is an example of bounding a perturbation by conserved quantities.

## Further reading

Kleppner and Kolenkow, *An Introduction to Mechanics*, develops angular momentum and rigid rotation. Ashbaugh, Chicone and Cushman, “The Twisting Tennis Racket,” analyses the motion of a marked body frame during the flip.
