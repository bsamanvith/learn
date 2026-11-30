# Potentials and gauge invariance

## 1. Introduce a vector potential

In a contractible region a sufficiently smooth divergence-free magnetic field has a vector potential $\mathbf A$ with $\mathbf B=\nabla\times\mathbf A$. Conversely any smooth curl has zero divergence. A uniform field $B_0\hat{\mathbf z}$ can be represented by $\mathbf A=B_0x\hat{\mathbf y}$. Differentiating $A_y$ with respect to $x$ recovers $B_z=B_0$. Global existence or a single-valued potential can require additional conditions in domains with holes.

## 2. The scalar potential

Faraday’s law gives $\nabla\times(\mathbf E+\partial_t\mathbf A)=0$. In a simply connected region a curl-free vector field is a gradient. Choosing the conventional sign gives $\mathbf E=-\nabla\phi-\partial_t\mathbf A$. The first term alone gives the electrostatic expression in a time-independent gauge for static fields. A moving charge experiences $q(\mathbf E+\mathbf v\times\mathbf B)$, involving both reconstructed fields.

## 3. Prove the invariance

For a smooth scalar $\chi$, take $\mathbf A'=\mathbf A+\nabla\chi$ and $\phi'=\phi-\partial_t\chi$. Then $\mathbf B'=\mathbf B$ because a gradient's curl vanishes. In $\mathbf E'$ the extra terms are $+\nabla\partial_t\chi-\partial_t\nabla\chi$, which cancel by equality of mixed derivatives. Charge trajectories, flux integrals and classical electromagnetic energy density computed from these fields agree.

## 4. A worked change of description

Use scaled coordinates with $\phi=-x$, $A_y=0.6x$, $A_x=0$. Let $\chi=a\sin x\cos t$. Then $A_x'=a\cos x\cos t$ and $\phi'=-x+a\sin x\sin t$. The two contributions to $E_x$ become $1-a\cos x\sin t$ and $+a\cos x\sin t$. At $a=1.5$, $x=0$, $t=\pi/2$, their values are $-0.5$ and $1.5$. Their sum remains one. The magnetic field stays $B_z=0.6$.

## 5. Gauge conditions

The Coulomb gauge imposes $\nabla\cdot\mathbf A=0$. The Lorenz gauge imposes $\nabla\cdot\mathbf A+c^{-2}\partial_t\phi=0$. Neither condition adds an observable force. Given potentials, the Lorenz combination after transformation is its old value plus $(\nabla^2-c^{-2}\partial_t^2)\chi$. Choosing $\chi$ to solve the resulting wave equation can impose the condition with appropriate data. Transformations solving the homogeneous wave equation preserve it.

## 6. Sourced wave equations

Put the electric expression into Gauss’s law. This gives $-\nabla^2\phi-\partial_t\nabla\cdot\mathbf A=\rho/\epsilon_0$, so the Lorenz condition yields $(\nabla^2-c^{-2}\partial_t^2)\phi=-\rho/\epsilon_0$. Using $\nabla\times\nabla\times\mathbf A=\nabla(\nabla\cdot\mathbf A)-\nabla^2\mathbf A$ in the Ampère–Maxwell law gives $(\nabla^2-c^{-2}\partial_t^2)\mathbf A=-\mu_0\mathbf J$. The continuity equation for the sources is consistent with the Lorenz relation between these potentials.

## 7. Retarded time

For compact sources and appropriate outgoing free-space conditions, let $R=|\mathbf r-\mathbf r'|$ and $t_r=t-R/c$. The solutions are $\phi=(4\pi\epsilon_0)^{-1}\int \rho(\mathbf r',t_r)d^3r'/R$ and $\mathbf A=(\mu_0/4\pi)\int \mathbf J(\mathbf r',t_r)d^3r'/R$. The free-space retarded kernel is proportional to $\delta(t-t'-R/c)/R$. Integrating it over source time selects $t_r$. A freely propagating incident wave is a separate homogeneous contribution if the experiment includes one.

## 8. Boundaries and topology

For a single-valued smooth gauge function, a closed line integral of $\nabla\chi$ vanishes by the fundamental theorem of gradients. Hence $\oint\mathbf A\cdot d\mathbf l$ is invariant under such transformations and equals magnetic flux when Stokes’s theorem applies to a spanning surface. A region excluding a flux-carrying tube may lack a spanning surface wholly contained in the field-free region. Global conclusions then need more than a local curl measurement.

## 9. Check derivatives independently

The companion script differences the transformed scalar and vector potentials in space and time, then compares the reconstructed fields across positions and gauge strengths. Its largest errors in these sample tests are below $10^{-8}$ in the scaled units. The browser curves instead use analytic derivatives. Their cancellation is a check of the representation even when the individual terms vary visibly with position and time.

## 12. Connections

<Ref to="physics/em/maxwell">Maxwell’s equations</Ref> supplies the homogeneous laws encoded by potentials and the inhomogeneous laws that determine their sources.

## Further reading

Griffiths treats gauge choice and retarded potentials. Feynman develops the sourced wave equations and their delayed solutions. [Solutions with currents and charges](https://www.feynmanlectures.caltech.edu/II_21.html)
