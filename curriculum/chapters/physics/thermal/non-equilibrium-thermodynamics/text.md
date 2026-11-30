# Non-equilibrium thermodynamics

## 1. Preparations and signs

Let $H_\lambda(x)$ be the energy at control setting $\lambda$, and $p_\lambda=e^{-\beta H_\lambda}/Z_\lambda$. In the forward experiment prepare $p_A$ and run a prescribed protocol from $A$ to $B$. Prepare the reverse experiment independently from $p_B$ and reverse the protocol, including the signs of any time-odd controls. Write $W$ for work done on the system and $Q$ for heat absorbed, so $\Delta H=W+Q$. Both ensembles use one bath at the same inverse temperature $\beta$.

## 2. A theorem for a sudden switch

If the switch is instantaneous, $x$ is unchanged and $W(x)=H_B(x)-H_A(x)$. Direct integration gives $\langle e^{-\beta W}\rangle_A=\int dx\,e^{-\beta H_B(x)}/Z_A=Z_B/Z_A=e^{-\beta\Delta F}$. This argument assumes common accessible support. It works for arbitrarily different endpoint energies, including a quench that leaves the system far from the new equilibrium.

## 3. The path probability ratio

For a discrete path, alternate parameter changes at fixed state with thermal transitions at fixed parameter. Local detailed balance makes the ratio of a transition probability to its reversed partner $e^{-\beta q}$, with $q$ the heat absorbed during that transition. The ratio of endpoint preparation weights is $p_A(x_0)/p_B(x_f)=e^{\beta(\Delta H-\Delta F)}$ for energy-even reversal. Multiply the endpoint factor by all transition ratios to obtain $P_F[\Gamma]/P_R[\tilde\Gamma]=e^{\beta(W[\Gamma]-\Delta F)}$. The derivation extends to continuous paths under microscopic reversibility.

## 4. What the entropy refers to

The dimensionless path log ratio has mean $D_{\rm KL}(P_F\Vert P_R^\dagger)=\beta(\langle W\rangle-\Delta F)$, with $P_R^\dagger$ the reflected reverse-path law. If the forward protocol ends out of equilibrium, the endpoint density used here is the reverse equilibrium preparation. Using the actual final forward density instead defines the system-plus-bath entropy production during the driven interval. Their mean difference is $D_{\rm KL}(p_f\Vert p_B)$, the remaining relaxation contribution.

## 5. Crooks and Jarzynski

Sum the path identity over trajectories with forward work $w$. Work reverses sign for the paired protocol, leaving $P_F(w)=e^{\beta(w-\Delta F)}P_R(-w)$. Wherever both densities are positive, equality occurs at $w=\Delta F$. Multiplication by $e^{-\beta w}$ and integration give Jarzynski's relation because the reverse density normalises. Jensen's inequality then yields $\langle W\rangle\ge\Delta F$, with equality for nonfluctuating work in this identity.

## 6. An exactly soluble trap

Use units $k_BT=k=1$. Let $H_A=x^2/2$ and $H_B=(x-a)^2/2+c$. Translating the integration variable in $Z_B$ yields $\Delta F=c$. With $x\sim N(0,1)$ in the forward experiment, $W_F=c+a^2/2-ax$ is Gaussian with variance $a^2$. The reflected reverse work has mean $c-a^2/2$ and the same variance. Subtracting the log densities leaves $w-c$, exactly the Crooks prediction.

## 7. Overlap and sampling

The forward distribution peaks above the crossing. Multiplying it by $e^{-w}$ moves its dominant region to the reflected reverse peak. As $a$ grows those runs become rare in forward sampling. An unbiased sample average of exponential weights need not give an unbiased free-energy estimate after taking its logarithm. More typical-work measurements can leave an apparently stable but inaccurate estimate if the relevant tail is missing.

## 8. Annealed importance sampling

Use an energy schedule and apply Markov transitions preserving each intermediate equilibrium law. Multiply incremental unnormalised-density ratios evaluated at each pre-transition state. A cancellation like the sudden-switch proof makes the expected product the partition-function ratio when the initial state is exact and adjacent distributions have appropriate support. A physical interpretation as heat and work additionally needs a model of the dynamics. Slow interpolation can improve overlap without changing the target ratio.

## 9. Reproduce the crossing

The NumPy experiment sets $a=2,c=0.5$. It obtains forward and reflected-reverse means $2.5$ and $-1.5$ from the exact model. The log density ratio vanishes at work $0.5$ and the exact exponential average is $e^{-0.5}$. The program also draws independent endpoint preparations. Increase the displacement while holding sample count fixed and compare the empirical exponential average with the exact one.

## 12. Connections

<Ref to="physics/stochastic/langevin">Langevin dynamics</Ref> gives a bath model for a trapped bead. <Ref to="physics/thermal/partition-functions">Partition functions</Ref> supply the two equilibrium endpoint free energies.

## Further reading

Jarzynski derives the work identity for master-equation dynamics. Crooks derives the forward/reverse relation for microscopically reversible stochastic evolution. [Jarzynski](https://arxiv.org/abs/cond-mat/9707325) · [Crooks](https://arxiv.org/abs/cond-mat/9901352)
