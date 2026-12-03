# Quantum machine learning

## 1. From classical input to a state

Take an angular input $x$ in radians and prepare $|\phi(x)\rangle=R_y(x)|0\rangle=\cos(x/2)|0\rangle+\sin(x/2)|1\rangle$. The preparation cost is one rotation if $x$ is already available as a control parameter. High-dimensional data need a separate access and state-preparation model. Encoding a classical vector as small amplitudes over many indices can require substantial work.

## 2. A trainable predictor

Append a rotation $R_y(\theta)$ and measure $Z$. Rotations about the same axis compose, giving $f_\theta(x)=\cos(x+\theta)$. One could minimize an empirical squared loss against target labels. Its derivative is an average of $2(f_\theta-y)\partial_\theta f_\theta$. A richer circuit might interleave entanglers and rotations about different axes. Adding parameters alone does not guarantee a better hypothesis class or generalization.

## 3. Differentiate by shifting the gate

For this predictor $\partial_\theta f=[f_{\theta+\pi/2}-f_{\theta-\pi/2}]/2$ follows from the cosine addition formulas. More generally a gate $e^{-i\theta P/2}$ with $P^2=I$ equals $I\cos(\theta/2)-iP\sin(\theta/2)$. If that parameter appears once, expanding an expectation leaves a constant and sinusoidal terms at frequency one, proving the same shift rule. Repeated use of a shared parameter requires summing contributions from its appearances or using a suitable generalized rule.

## 4. Finite shots and trainability

A Pauli measurement returns $\pm1$, so its single-shot variance is $1-f^2$. For independent shifted estimates using $S$ shots each, the shift-rule variance is the sum of the two variances divided by $4S$. Independent shots reduce noise but cannot change an exponentially small gradient into an order-one signal at fixed precision cost. Barren-plateau results concern distributions of circuits, initialization and observables for which gradient variance concentrates toward zero. The one-qubit sinusoid supplies a counterexample to any universal claim of vanishing gradients.

## 5. A fidelity kernel

Define $K(x,z)=|\langle\phi(x)|\phi(z)\rangle|^2$. Writing $\rho_x=|\phi(x)\rangle\langle\phi(x)|$ gives $K(x,z)=\operatorname{tr}(\rho_x\rho_z)$. For any coefficients $c_i$, the Gram quadratic form is the nonnegative Hilbert–Schmidt norm squared of $\sum_i c_i\rho_i$. This proves positive semidefiniteness. The diagonal entries equal one for these pure states. Inverse preparation followed by an all-zero return test estimates the overlap squared.

## 6. A classical construction of the same matrix

For y rotations $K(x,z)=\cos^2[(x-z)/2]=(1+\cos x\cos z+\sin x\sin z)/2$. The real vector $(1,\cos x,\sin x)/\sqrt2$ reproduces it by a dot product. Therefore every Gram matrix of this kernel has rank at most three regardless of training-set size. A finite-shot empirical estimate can acquire small negative eigenvalues through independent entrywise fluctuations, even though the exact mathematical kernel is positive semidefinite.

## 7. Learning with the kernel

Kernel ridge regression solves $(K+\lambda I)\alpha=y$ under one common regularization convention, then predicts $\sum_i\alpha_iK(x_i,x)$. For the explicit three-dimensional map the same ridge solution has a small primal formulation. A kernel that is expensive to approximate can nevertheless give poor target alignment, and high classification accuracy alone does not establish lower computational cost. Hold out test labels and account for hyperparameter selection.

## 8. What a separation compares

A computational learning advantage needs a task family, a scaling variable, a criterion for accuracy and an explicit classical comparison. Some separations assume a particular hard classical problem or oracle model. Others exploit quantum input data as a resource, which changes the classical access model. Strong classical sampling access or low-rank structure can permit classical analogues of algorithms with apparent large speedups. Reassess preparation, output and precision costs for the specific input representation.

## 9. Read a research claim

Liu, Arunachalam and Temme construct a quantum kernel classifier with a conditional classical hardness result for a structured task. That is a claim about a specified distribution and assumption. McClean and colleagues study gradient concentration for random circuits, and Schuld and colleagues derive exact gradient estimators for suitable gates. The companion script independently constructs state-vector and classical design matrices, checks their spectra and validates the shift derivative by finite differences.

## 12. Connections

<Ref to="physics/quantum/quantum-computing">Quantum circuits</Ref> supply preparation, rotation and readout. <Ref to="ml/classical/knn-and-kernels">Classical kernels</Ref> explains Gram matrices and prediction by kernel expansion.

## Further reading

Schuld and Killoran describe feature Hilbert spaces, and Liu, Arunachalam and Temme specify a conditional classification separation. [Feature maps](https://arxiv.org/abs/1803.07128) · [Learning separation](https://arxiv.org/abs/2010.02174) · [Gradient estimation](https://arxiv.org/abs/1811.11184) · [Gradient concentration](https://arxiv.org/abs/1803.11173)
