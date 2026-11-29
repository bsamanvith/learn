# Exercises — Conditional probability and Bayes' rule

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### CP.1 🟢 Two aces
Two cards are dealt from a shuffled deck. Find the probability that both are aces given (a) at least
one is an ace, and (b) one of them is the ace of spades.

### CP.2 🟢 Dice and independence
Roll two fair dice and let $E$ be "the first die is even". Is $E$ independent of "the sum is 8"? Of
"the sum is 7"?

### CP.3 🟢 Two children
A family has two children, each independently a boy or a girl with probability $\frac12$. Find
$P(\text{two boys})$ given (a) at least one is a boy, (b) the older child is a boy.

### CP.4 🟡 A spam filter
40% of email is spam. "free" appears in 30% of spam and 2% of other mail, and "winner" in 10% of
spam and 0.5% of other mail. Find $P(\text{spam} \mid \text{free})$, and then
$P(\text{spam} \mid \text{free}, \text{winner})$ assuming the words occur independently given the
class. Which assumption is doing the work?

### CP.5 🟡 The prosecutor's fallacy
An expert says that the chance of an innocent person matching a DNA profile is one in a million. The
defendant matches. A juror concludes that the chance of innocence is one in a million. Write the
quantity the juror wants as a Bayes' rule calculation, and explain what extra information is needed.
In a city of 5 million people with no other evidence, roughly how likely is the defendant to be the
source?

### CP.6 🟡 Monty Hall variants
(a) With 100 doors, you pick one, and the knowing host opens 98 others, all with goats. What does
switching win? (b) A host who doesn't know where the car is opens one of the other two doors at
random, and it shows a goat. Show that switching wins with probability $\frac12$.

### CP.7 🟡 Pólya's urn
An urn holds one red and one blue ball. Draw a ball, then put it back together with another of the
same colour, and draw again. Find $P(R_2 \mid R_1)$ and $P(R_2)$. Are the draws independent? Are they
exchangeable?

### CP.8 🟡 Three coins
A box holds a two-headed coin, a fair coin and a two-tailed coin. You draw one at random, flip it,
and see heads. What is the probability it is the two-headed coin? What is the probability the next
flip of the same coin is heads?

### CP.9 🟡 Repeated tests
Prevalence is 5%, and a test has sensitivity and specificity 0.9. Find $P(D \mid +)$ after one
positive result and after two positive results whose errors are independent given disease status.
Why might two runs of the same test on the same sample not be independent given $D$?

### CP.10 🟢 Conditioning on a roll
Roll a die four times. Given that at least one roll is even, what is the probability of at least one
six? Compare with the unconditional probability.

### CP.11 🟣 Conditioning is a measure
Prove that $Q(A) = P(A \mid B)$ is a probability measure, and that $Q(A \mid C) = P(A \mid B \cap C)$
whenever $P(B \cap C) > 0$. Conclude that updating on $B$ then $C$ is the same as updating on $C$
then $B$.

### CP.12 🔴 Tuesday's child
A family has two children, and you learn that at least one of them is a boy born on a Tuesday. Assume
sexes and weekdays are independent and uniform. Show that the probability of two boys is $13/27$, and
explain why the weekday, which seems irrelevant, changes the answer.

### CP.13 🟣 Independence facts
(a) Prove that if $A$ and $B$ are independent, so are $A$ and $B^c$, and $A^c$ and $B^c$.
(b) Show that an event independent of itself has probability 0 or 1.
(c) Give three events that are pairwise independent but not mutually independent.

### CP.14 🔁 Flushes given colour
Using <a href="/math/probability/counting/">counting</a>, find the probability that a five-card poker
hand is a flush (all one suit, straight flushes included) given that all five cards are red. Compare
with the unconditional probability.

### CP.15 💻 Conditioning by filtering
Simulate a million people with prevalence 1%, each tested by a test with sensitivity 0.9 and
specificity 0.95. Estimate $P(D \mid +)$ by keeping only the positives, and compare with Bayes' rule.
Then simulate Monty Hall with both hosts of CP.6.

---

## Solutions

<details><summary>CP.1</summary>

(a) $P(\text{at least one ace}) \propto \binom{52}{2} - \binom{48}{2} = 198$ pairs, and $\binom42 = 6$ of
them are two aces: $6/198 = 1/33 = 0.030$. (b) Given the ace of spades, the other card is uniform on
51 cards, 3 of them aces: $3/51 = 1/17 = 0.059$. Knowing which ace doubles the probability, because
"at least one ace" is mostly satisfied by hands with exactly one.

</details>

<details><summary>CP.2</summary>

$P(\text{sum } 8 \mid E) = 3/18 = 1/6 \ne 5/36$: dependent. $P(\text{sum } 7 \mid E) = 3/18 = 1/6 = P(\text{sum } 7)$:
independent. For any first die there is exactly one second die making 7, so the first die tells you
nothing about whether the sum is 7.

</details>

<details><summary>CP.3</summary>

(a) $1/3$: of BB, BG, GB, one is BB. (b) $1/2$: the families are BB and BG.

</details>

<details><summary>CP.4</summary>

Odds $\frac{0.4}{0.6} \times \frac{0.30}{0.02} = 10$, so $10/11 = 0.909$. With "winner", the odds are
$10 \times 20 = 200$, so $200/201 = 0.995$. Conditional independence of the words given the class lets
the likelihood ratios multiply. If spammers who write "free" also tend to write "winner", the second
word adds less evidence than this.

</details>

<details><summary>CP.5</summary>

$$\frac{P(\text{source} \mid \text{match})}{P(\text{not source} \mid \text{match})} = \frac{P(\text{match} \mid \text{source})}{P(\text{match} \mid \text{not})}\cdot\frac{P(\text{source})}{P(\text{not})} .$$

The juror needs the prior, which comes from the other evidence and the pool of possible sources.
With a pool of 5 million and no other evidence, the prior odds are about $1 : 5 \times 10^6$, the
likelihood ratio is $10^6$, and the posterior odds about $1 : 5$. The defendant is the source with
probability about $1/6$: we expect about five other matching people in the city.

</details>

<details><summary>CP.6</summary>

(a) $99/100$: your door is right $1/100$ of the time, and otherwise the host's rule forces the car
behind the one remaining door. (b) With the car behind door 1 or door 2 (you hold door 1), the
ignorant host opens door 3 and shows a goat with probability $\frac12$ in each case, and with the car
behind door 3 he can't show a goat there. So the likelihoods for $C_1$ and $C_2$ are equal and the
posterior is $\frac12$ each.

</details>

<details><summary>CP.7</summary>

After drawing red the urn has 2 red and 1 blue, so $P(R_2 \mid R_1) = 2/3$. By total probability,
$P(R_2) = \frac12\cdot\frac23 + \frac12\cdot\frac13 = \frac12$. The draws are dependent, since
$P(R_2 \mid R_1) \ne P(R_2)$. They are exchangeable: $P(R_1B_2) = \frac12\cdot\frac13 = P(B_1R_2)$, and
in general every sequence's probability depends only on its counts. De Finetti's theorem says such a
sequence is i.i.d. given a hidden parameter; here the limiting fraction of red is uniform on $[0, 1]$.

</details>

<details><summary>CP.8</summary>

Likelihoods of heads are $1, \frac12, 0$, with equal priors, so the posterior is $(\frac23, \frac13, 0)$.
The next flip is heads with probability $\frac23\cdot1 + \frac13\cdot\frac12 = \frac56$. The flips are
conditionally independent given the coin, but not independent.

</details>

<details><summary>CP.9</summary>

Prior odds $5/95$, likelihood ratio $0.9/0.1 = 9$. One positive: odds $0.474$, probability $0.321$.
Two: odds $4.26$, probability $0.81$. Repeating the test on the same sample repeats whatever caused a
false positive (a cross-reacting antibody, a contaminated sample), so the second result is far more
likely to be positive given the first, even without disease. Then the second likelihood ratio is much
smaller than 9.

</details>

<details><summary>CP.10</summary>

$P(\text{some even}) = 1 - (1/2)^4 = 15/16$, and "some six" implies "some even", so
$P(\text{some six} \mid \text{some even}) = (1 - (5/6)^4)/(15/16) = 671/1215 = 0.552$, against $0.518$
unconditionally.

</details>

<details><summary>CP.11</summary>

The measure axioms are checked in section 7. For the second claim,
$Q(A \mid C) = Q(A \cap C)/Q(C) = \frac{P(A \cap B \cap C)/P(B)}{P(B \cap C)/P(B)} = P(A \mid B \cap C)$. Since $B \cap C = C \cap B$,
the order of updating doesn't matter.

</details>

<details><summary>CP.12</summary>

There are $14^2 = 196$ equally likely (sex, day) pairs for the two children. Those with at least one
Tuesday boy: $196 - 13^2 = 27$. Of these, the two-boy families with a Tuesday boy number
$7^2 - 6^2 = 13$. So $13/27$. The more specific the information, the closer the answer gets to the
"older child is a boy" answer of $1/2$: a family with two boys has nearly twice the chance of
containing a Tuesday boy, which partly undoes the 2-to-1 bias of "at least one boy".

</details>

<details><summary>CP.13</summary>

(a) $P(A \cap B^c) = P(A) - P(A \cap B) = P(A)(1 - P(B))$; apply it again with the roles swapped for
$A^c, B^c$. (b) $P(A) = P(A)^2$ forces $P(A) \in \{0, 1\}$. (c) Two fair coins with $A$ = first heads,
$B$ = second heads, $C$ = coins agree.

</details>

<details><summary>CP.14</summary>

Given all red, the hand is uniform over $\binom{26}{5}$ red hands, of which $2\binom{13}{5}$ are flushes:
$2 \cdot 1287/65780 = 9/230 = 0.039$. Unconditionally, $4\binom{13}{5}/\binom{52}{5} = 0.00198$, about 20
times smaller.

</details>

<details><summary>CP.15</summary>

The simulation gives about 0.155 from roughly 58,000 positives, against Bayes' $0.009/0.0585 = 0.154$.
Monty Hall gives about $0.667$ for switching with the knowing host and $0.50$ with the ignorant host
(counting only the games in which he happens to reveal a goat). See
[`sims/conditional_probability.py`](../sims/conditional_probability.py).

</details>
