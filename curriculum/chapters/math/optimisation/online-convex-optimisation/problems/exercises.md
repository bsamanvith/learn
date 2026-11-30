# Practice

### 1. Evaluate the best fixed loss for gradients $1,1,-1$.

### 2. Can one fixed action have zero loss over a balanced alternating sequence?

### 3. Give a sequence where a changing comparator beats any fixed one.

### 4. Proof. Derive the one-round bound.

### 5. Code. Replace the alternating sign of every even round by plus one.

### 6. At horizon 256, compute the regret per round for the tuned experiment.

### 7. Prove that an expert suffering identical losses to another keeps its relative weight.

### 8. Is a very large learning rate always desirable?

### 9. How does randomising among experts relate to a deterministic mixture?

### 10. Explain why the comparator can be the population minimiser.

### 11. Could a uniformly chosen iterate replace the average when measuring expected risk?

### 12. What fails if $x_t$ already inspected $Z_t$?

## Solutions

**1.** Their sum is one, so $u=-1$ minimises the cumulative linear loss at minus one.

**2.** Every fixed action does because the gradients sum to zero.

**3.** Alternating signs allow a comparator moving to $-\operatorname{sign}(g_t)$ to earn minus one each round, while every fixed action totals zero over pairs.

**4.** Expand the projected-distance upper bound and divide by $2\eta$. This gives regret against $u$ at most $(\|x_t-u\|^2-\|x_{t+1}-u\|^2)/(2\eta)+\eta\|g_t\|^2/2$.

**5.** All slopes now point the same way. The learner eventually reaches $-1$, after which its per-round excess vanishes. The earlier oscillation disappears.

**6.** The total is eight, so average regret is $8/256=1/32$.

**7.** Their updates multiply by the same factor each round, so their weight ratio stays constant.

**8.** No. It overreacts to past loss and enlarges the movement term in the regret guarantee.

**9.** Conditional on the weights, the chosen loss has mean equal to the mixture's linear loss.

**10.** Regret against the best empirical fixed action upper-bounds regret against any fixed action, including that minimiser.

**11.** Yes. Its risk averaged over the random index equals the mean of the risks. No Jensen step is needed.

**12.** Conditioning on $x_t$ can bias the current example, so its observed loss need not estimate the population risk of that iterate.
