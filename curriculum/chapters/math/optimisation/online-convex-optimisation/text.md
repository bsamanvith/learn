# Online convex optimisation

At round $t$ choose $x_t$ from a fixed convex set, then observe a convex loss or its subgradient. Order matters: knowledge of future losses would define a different problem. Full-information feedback permits the updates here; <Ref to="rl/foundations/bandits">bandits</Ref> instead observe only the chosen outcome.

## 1. A benchmark after the fact

For scalar linear losses $g_tx$ on $[-1,1]$, the comparator minimises $u\sum_tg_t$ and earns $-|\sum_tg_t|$. An even alternating sequence has comparator loss zero. With more general losses the comparator is still evaluated on exactly the losses the learner faced. Negative regret is possible when the learner's varying actions outperform every fixed action.

## 2. A distance that telescopes

Set $x_{t+1}=\Pi_K(x_t-\eta g_t)$. Nonexpansiveness towards $u\in K$ bounds the new squared distance by the unprojected one. Rearrange to bound $\langle g_t,x_t-u\rangle$ and apply the subgradient inequality. Sum from 1 to $T$. Taking $\eta=D/(G\sqrt T)$ yields $DG\sqrt T$ for $D,G>0$. Unlike the smooth <Ref to="math/optimisation/gd-rates">batch gradient bound</Ref>, each loss may be different and may have a corner.

## 3. Competing with an expert

Start uniform, predict using $p_{t,i}\propto\exp(-\eta\sum_{s<t}\ell_{s,i})$, then observe all expert losses. This is entropy <Ref to="math/optimisation/mirror-descent">mirror descent</Ref>. The log of the total unnormalised weight is bounded below by the best expert's log weight. Hoeffding's lemma bounds its one-step increase above by $-\eta\langle p_t,\ell_t\rangle+\eta^2/8$. Comparing the sum with the lower bound gives $\log d/\eta+\eta T/8$. Sampling an expert produces the same loss in conditional expectation.

## 4. From a sequence to a predictor

Let $F(x)=\mathbb E f(x,Z)$. Since $x_t$ depends only on the past and private randomness independent of $Z_t$, its conditional expected current loss is $F(x_t)$. Compare with a fixed minimiser of $F$. Taking expectations of the regret bound controls the sum of population-risk differences. Jensen bounds $F(T^{-1}\sum_t x_t)$ by the average risk. An adversarial sequence provides no independence for this conversion.

## Worked experiment

Run **sims/experiment.py**. At horizons 16, 64 and 256, the unit-step regrets are 8, 32 and 128. With $\eta=1/\sqrt T$ they are 2, 4 and 8. On this sequence each complete pair returns the iterate to zero. Its loss is precisely the excursion size, explaining the results without fitting a curve.

## Faded example

For an arbitrary comparator $u$, expand $\|x_t-\eta g_t-u\|^2$. Move the inner-product term to the other side. Summing cancels all intermediate squared distances; keep the initial distance and discard the nonpositive final term.

## Quick check

Is sublinear regret enough to predict the best action *each* round? Static regret uses one comparator across the whole sequence. A moving comparator can do much better.

## Pitfalls and connections

Repeated interaction in <Ref to="math/games/game-theory">game theory</Ref> uses regret guarantees for players choosing before observing the opponent's current move. Generalisation to a fresh example needs additional sampling assumptions.
