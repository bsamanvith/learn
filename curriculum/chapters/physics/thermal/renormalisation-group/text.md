# The renormalisation group

## 1. An exact marginal

Use dimensionless energy $\mathcal H=-K\sum_i s_i s_{i+1}$ on a periodic even-length chain at zero field, with $K=J/(k_BT)>0$. Fix every other spin and sum $e^{-\mathcal H}$ over the rest. This defines a positive effective weight on the retained spins. Its normalisation is the original partition sum, and any observable depending only on retained variables has the same expectation under the marginal. Coarse-graining is generally many-to-one because the discarded microstate cannot be recovered.

## 2. The decimation rule

Two retained ends $s,t$ separated by one eliminated spin $\sigma$ contribute $\sum_\sigma e^{K\sigma(s+t)}=2\cosh[K(s+t)]$. Write this as $A e^{K' st}$. Equal ends give $Ae^{K'}=2\cosh(2K)$ while opposite ends give $Ae^{-K'}=2$. Dividing yields $K'=\tfrac12\log\cosh(2K)$ and hence $A=2e^{K'}$. Different eliminated spins are independent conditional on their retained neighbours, so these local factors multiply exactly.

## 3. Normalisation carries thermodynamics

With $N$ even the identity becomes $Z_N(K)=A^{N/2}Z_{N/2}(K')$. Ratios of retained configuration probabilities cancel the overall factor. Free-energy calculations require its logarithm at every iteration. In more dimensions the effective Hamiltonian generally acquires longer-range and multispin interactions. Keeping one fitted nearest-neighbour coupling there can be an approximation even when the marginalisation itself is exact.

## 4. Correlation length in two units

In the infinite zero-field chain the conditional mean of the next spin is $s_i\tanh K$, obtained by normalising its two weights. Iteration gives $\langle s_i s_{i+r}\rangle=(\tanh K)^r=e^{-r/\xi}$ with $\xi=-1/\log\tanh K$ in lattice units. At every second site the same expression requires $\tanh K'=(\tanh K)^2$, which follows also from the local weight ratio. Thus $\xi'=\xi/2$ in new lattice units. Multiplying by the doubled spacing restores the physical length.

## 5. Fixed points of the chain

Use $u=\tanh K$ to compactify the coupling axis. The map $u'=u^2$ fixes 0 and 1. Every $0<u<1$ flows to 0, the disordered fixed point. The endpoint 1 is the zero-temperature fixed point. A small defect $v=1-u$ there transforms as $v'=2v-v^2$ and grows. Only the endpoint has infinite correlation length. Scale invariance can describe a trivial phase as well as a phase boundary.

## 6. Linearisation and exponents

For scale factor $b>1$, linearise a general coupling map near a fixed point and diagonalise its derivative. A scaling field $t$ transforms to leading order as $t'=b^y t$. Its perturbation grows when $y>0$, decays when $y<0$, and needs higher-order analysis when $y=0$. Suppose a relevant field controls a diverging $\xi(t)\sim |t|^{-\nu}$. The relation $\xi(t')=\xi(t)/b$ gives $\nu=1/y$. This refers to the chosen scaling field and does not guarantee a power law in every bare parameter.

## 7. Universality and what flows

Microscopic systems can differ in many short-range couplings while approaching the same fixed point on their critical surfaces. Irrelevant coordinates shrink on successive changes of scale, leaving the relevant eigenvalues to control leading exponents. Nonuniversal amplitudes, critical temperatures and corrections can still differ. In the chain, $1-\tanh K$ is proportional to the dilute domain-wall activity at low temperature. A power law in that activity becomes an exponential dependence on inverse temperature.

## 8. A precise comparison with learning

A stochastic encoder $T(h|v)$ with normalised conditional probabilities defines an exact coarse marginal $p(h)=\sum_v T(h|v)p(v)$. This identity alone says little about which correlations it preserves or whether its distribution has a local Hamiltonian. Variational RG and certain restricted Boltzmann machine architectures admit specific joint-weight constructions. To test the analogy, compare multiscale observables and induced interactions under successive layers. Local pooling, a smaller representation, or high classification accuracy alone supplies none of those guarantees.

## 9. Reproduce the finite-ring check

For a ring the transfer-matrix eigenvalues $2\cosh K$ and $2\sinh K$ give $Z_N=(2\cosh K)^N+(2\sinh K)^N$. The NumPy experiment compares both sides of the normalisation identity at each step from $N=64,K=1$. After one step it finds $K'=0.6625014$, with infinite-chain $\xi$ falling from $3.671861$ to $1.835930$ in site units. The graph uses the infinite-chain correlation, while the independent partition-function check retains the finite-ring correction.

## 12. Connections

<Ref to="physics/thermal/phase-transitions">Phase transitions</Ref> introduces correlation lengths and critical exponents. <Ref to="physics/thermal/ising-model">The Ising model</Ref> provides the transfer-matrix and spin-correlation benchmark.

## Further reading

David Tong, *Statistical Field Theory*, chapter 3, develops scaling fields and fixed points. Mehta and Schwab give a restricted-Boltzmann-machine construction for variational RG. [Tong](https://davidtong.org/teaching/statistical-field-theory/) · [Mehta and Schwab](https://arxiv.org/abs/1410.3831)
