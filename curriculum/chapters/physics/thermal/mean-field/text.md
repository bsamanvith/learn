# Mean-field theory

## 1. A soluble approximation

Consider a regular graph of ferromagnetic Ising spins with coordination $z$, coupling $J>0$ and uniform field $h$. The exact local field fluctuates when neighbour spins change. An approximation replaces that sum by $zJm$, with $m$ the average spin. The neglected fluctuations include correlations, particularly important near criticality and in low dimension.

## 2. Single-spin response

With effective field $H$, probabilities are proportional to $e^{\beta Hs}$ for $s=\pm1$. Their difference gives $m=\tanh(\beta H)$. Setting $H=zJm+h$ gives the self-consistency equation. In zero field write $K=\beta zJ$. The symmetric solution $m=0$ always exists. For $K\le1$ strict concavity of $\tanh(Km)$ on $m>0$ and slope $K$ at zero rule out a positive root. For $K>1$ the update starts above the diagonal and lies below it at $m=1$. Concavity gives one positive root and by symmetry one negative root.

## 3. The variational identity

For a trial distribution $q$ over configurations define $\mathcal F[q]=\langle E\rangle_q+k_BT\sum_s q(s)\log q(s)$. The true law is $p(s)=e^{-\beta E(s)}/Z$. Substitution gives $\mathcal F[q]-F=k_BT\,D_{\rm KL}(q\Vert p)\ge0$, where $F=-k_BT\log Z$. Equality holds at the true law. Therefore minimising over a restricted family gives an upper bound on physical free energy. Multiplication by $-\beta$ reverses the inequality to give a lower bound on $\log Z$.

## 4. The product free energy

Take identical independent spins with $P(s_i=+1)=(1+m)/2$. Each distinct bond then has expected product $m^2$. There are $Nz/2$ bonds. Writing $\mathcal H(p)=-p\log p-(1-p)\log(1-p)$ gives trial free energy per spin $f(m)=-zJm^2/2-hm-k_BT\mathcal H((1+m)/2)$. Its derivative is $-zJm-h+k_BT\,\mathrm{artanh}(m)$. Setting it to zero recovers the single-spin rule derived from the average field. Comparing values at stationary points distinguishes stable equilibrium in the approximation from other fixed points.

## 5. Critical behaviour

At zero field $f''(0)=k_BT-zJ$ changes sign at $T_c^{\rm MF}=zJ/k_B$. Expanding the entropy around zero yields $f=f(0)+(k_BT-zJ)m^2/2+k_BTm^4/12+O(m^6)$. Below the critical point the small nonzero minimum thus satisfies $m^2\simeq3(zJ-k_BT)/(k_BT)$. The predicted order parameter vanishes with square-root scaling. At exactly the threshold the quadratic term vanishes, while the positive quartic term still selects the origin.

## 6. Response to a field

Above the critical temperature expand $\tanh$ to first order for small $h$. Solving $m\simeq\beta(zJm+h)$ yields susceptibility $\partial m/\partial h=1/(k_BT-zJ)$ in this approximation. Below the transition multiple stationary points can coexist for small fields. Iteration from a chosen start can settle in a local basin. Equilibrium selects a global minimum and the sign favoured by $h$.

## 7. An exact counterexample

A finite-temperature one-dimensional nearest-neighbour Ising chain has no bulk ordering transition. The product approximation still predicts one when its two neighbours are replaced by their average. Domain walls and correlations between successive spins are missing from the trial law. The NumPy example uses a finite periodic chain to evaluate the exact partition function by transfer matrix and compares it with the product bound. A mathematically valid bound need not reproduce a phase diagram.

## 8. Connections to learning

For a latent-variable model substitute its posterior into the variational identity. Rearrangement gives $\log p(x)=\mathrm{ELBO}(q)+D_{\rm KL}(q(z)\Vert p(z|x))$. Restricting $q(z)$ to products gives tractable expectations at the cost of latent correlations. A VAE may use a conditionally diagonal Gaussian encoder while learning the generative parameters too. In wide-network mean-field limits an empirical distribution of parameters may instead approach a deterministic evolution under a specified scaling. Factorised posterior inference and such a dynamical limit solve different equations.

## 9. Reproduce the bound

In reduced units $zJ=k_B=1$, the simulation at $T=0.7,h=0$ finds a positive minimum near $m=0.8286$ with $f=-0.548021$ per spin. For a twelve-site periodic chain with $J=0.5$ the exact per-spin free energy is $-0.650546$. The product approximation lies above it by $0.102525$. Varying the mesh checks optimisation error, while changing the variational family tests approximation error. A finer mesh cannot recover correlations excluded from the family.

## 12. Connections

<Ref to="physics/thermal/ising-model">The Ising model</Ref> supplies the spin energy and a chain benchmark. <Ref to="physics/thermal/partition-functions">Partition functions</Ref> defines the free energy being bounded. <Ref to="ml/generative/vaes">Variational autoencoders</Ref> optimise a related bound for a latent-variable model.

## Further reading

Mézard and Montanari, *Information, Physics, and Computation*, chapter 2, and Wainwright and Jordan, *Graphical Models, Exponential Families, and Variational Inference*, chapter 5, develop product approximations and their variational interpretation.
