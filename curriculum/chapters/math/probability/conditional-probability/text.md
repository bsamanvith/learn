# Conditional probability and Bayes' rule

Probabilities describe what you know. When you learn something new, they should change, and
conditional probability says exactly how. Almost everything else in probability and statistics, from
Markov chains to Bayesian inference to the loss functions of classifiers, is built on this one
definition and the two rules that follow from it.

This chapter covers:
- the definition, and why conditioning on $B$ gives a new probability measure;
- the multiplication rule and the law of total probability;
- Bayes' rule, in its plain form, for many hypotheses, and in odds form;
- base rates, and the fallacies that ignore them;
- independence, conditional independence, and how each can hold without the other;
- Simpson's paradox.

## 1. Hook: a 99% accurate test

A disease affects 1 person in 1,000. A test detects 99% of cases (its **sensitivity**) and correctly
clears 99% of healthy people (its **specificity**). You test positive. How worried should you be?

Count. In 100,000 people, 100 are sick and the test flags 99 of them. Of the 99,900 healthy people
the test wrongly flags 1%, which is 999. So 1,098 people test positive, and 99 of them are sick:

$$P(\text{sick} \mid \text{positive}) = \frac{99}{1{,}098} = 0.090 .$$

Nine percent. Studies that put this question to doctors (Casscells, Schoenberger and Graboys, 1978;
Gigerenzer and colleagues since) find that most answer close to the test's accuracy. The mistake is
to confuse $P(\text{positive} \mid \text{sick}) = 0.99$ with $P(\text{sick} \mid \text{positive})$.
This chapter is about telling the two apart and converting one into the other.

## 2. Intuition: throw away what can't have happened

Think of probability as mass spread over the outcomes in a sample space $\Omega$, with total mass 1.
Learning that event $B$ happened rules out every outcome outside $B$. The mass that was outside is
gone. What's left is the mass inside $B$, which totals $P(B)$. Rescale it by $1/P(B)$ so that it
totals 1 again, and you have the new probabilities.

The probability of $A$ in the new world is the share of $B$'s mass that also lies in $A$. That is
the whole definition.

Counting with natural frequencies, as in the hook, does the same thing with whole numbers. "99 of
the 1,098 positives" is the mass of $A \cap B$ divided by the mass of $B$. Gigerenzer and Hoffrage
(1995) found that people solve Bayesian problems far more often when they are posed this way, and
the simulator in the tour draws them like that.

## 3. Definition

Let $(\Omega, \mathcal F, P)$ be a probability space, as in <Ref to="math/probability/axioms">the axioms</Ref>.

**Conditional probability.** For events $A, B$ with $P(B) > 0$,

$$P(A \mid B) = \frac{P(A \cap B)}{P(B)} .$$

**Multiplication rule.** $P(A \cap B) = P(B)\,P(A \mid B) = P(A)\,P(B \mid A)$, and more generally

$$P(A_1 \cap \dots \cap A_n) = P(A_1)\,P(A_2 \mid A_1)\cdots P(A_n \mid A_1 \cap \dots \cap A_{n-1}) .$$

**Law of total probability.** If $B_1, B_2, \dots$ partition $\Omega$ (disjoint, union $\Omega$), each
with $P(B_i) > 0$, then

$$P(A) = \sum_i P(A \mid B_i)\,P(B_i) .$$

**Bayes' rule.** Under the same conditions, with $P(A) > 0$,

$$P(B_i \mid A) = \frac{P(A \mid B_i)\,P(B_i)}{\sum_j P(A \mid B_j)\,P(B_j)} .$$

The names: $P(B_i)$ is the **prior**, $P(A \mid B_i)$ the **likelihood** of the evidence $A$ under
hypothesis $B_i$, and $P(B_i \mid A)$ the **posterior**.

**Odds form.** For two hypotheses $H$ and $H^c$,

$$\underbrace{\frac{P(H \mid A)}{P(H^c \mid A)}}_{\text{posterior odds}} = \underbrace{\frac{P(A \mid H)}{P(A \mid H^c)}}_{\text{likelihood ratio}} \times \underbrace{\frac{P(H)}{P(H^c)}}_{\text{prior odds}} .$$

**Independence.** $A$ and $B$ are independent if $P(A \cap B) = P(A)\,P(B)$. When $P(B) > 0$ this
is the same as $P(A \mid B) = P(A)$. Events $A_1, \dots, A_n$ are **mutually independent** if
$P(\bigcap_{i \in S}A_i) = \prod_{i \in S}P(A_i)$ for every subset $S$, not only for pairs.

**Conditional independence.** $A$ and $B$ are independent given $C$ (with $P(C) > 0$) if
$P(A \cap B \mid C) = P(A \mid C)\,P(B \mid C)$.

## 4. Worked examples

### (a) Two dice

Roll two fair dice and let $E$ be "the first die is even". $E$ contains 18 of the 36 equally likely
outcomes, all still equally likely given $E$. Of those, $(2, 6), (4, 4), (6, 2)$ sum to 8, so
$P(\text{sum } 8 \mid E) = 3/18 = 1/6$. Unconditionally, $P(\text{sum } 8) = 5/36$. So the events are
dependent: an even first die makes 8 a little more likely, since among odd first dice only $(3, 5)$
and $(5, 3)$ reach 8. Repeat with "sum is 7": $(2, 5), (4, 3), (6, 1)$ give $3/18 = 1/6$,
equal to $P(\text{sum } 7) = 6/36$. These two events are independent, which you can't tell without
computing.

### (b) Total probability and Bayes: three machines

Machines 1, 2, 3 make 50%, 30%, 20% of a factory's parts, with defect rates 1%, 2%, 3%. By total
probability,

$$P(\text{defect}) = 0.5(0.01) + 0.3(0.02) + 0.2(0.03) = 0.017 .$$

A part is defective. By Bayes' rule, the machines' posterior probabilities are
$0.005/0.017 = 0.294$, $0.006/0.017 = 0.353$ and $0.006/0.017 = 0.353$. Machine 1 made half the
parts but only 29% of the defects. The denominator of Bayes' rule is always the total-probability
sum: it just makes the posteriors add up to 1.

### (c) The test, in odds form

Prior odds of disease are $1 : 999$. The likelihood ratio of a positive result is
$P(+ \mid D)/P(+ \mid D^c) = 0.99/0.01 = 99$. Posterior odds are $99 : 999 = 0.0991$, a probability of
$0.0991/1.0991 = 0.090$.

If a second test's errors are independent of the first's **given** disease status, the second
positive multiplies the odds by 99 again: $9.81$, a probability of $0.908$. A negative result has
likelihood ratio $0.01/0.99 = 0.0101$, so it takes the probability from $0.001$ to $1.0 \times 10^{-5}$.
In odds form, evidence from independent sources simply multiplies, and in log-odds it adds. That is
the arithmetic behind naive Bayes classifiers and behind logistic regression's log-odds scale.

### (d) Monty Hall

You pick door 1. The host knows where the car is, never opens your door, and always opens a door with
a goat, choosing at random if he has two choices. He opens door 3. Let $C_i$ be "the car is behind
door $i$" and $O_3$ "the host opens door 3". Then $P(O_3 \mid C_1) = \frac12$, $P(O_3 \mid C_2) = 1$
and $P(O_3 \mid C_3) = 0$, so

$$P(C_2 \mid O_3) = \frac{1 \cdot \frac13}{\frac12 \cdot \frac13 + 1 \cdot \frac13 + 0} = \frac23 .$$

Switching wins 2/3 of the time. The likelihoods carry the host's rule. If the host doesn't know where
the car is, opens door 2 or 3 at random and happens to reveal a goat, then $P(O_3, \text{goat} \mid C_1) = P(O_3, \text{goat} \mid C_2) = \frac12$, and switching wins only $\frac12$. The
same observation means different things under different ways of observing it.

## 5. Faded example

A spam filter knows that 40% of email is spam. The word "free" appears in 30% of spam and 2% of
legitimate mail. An email contains "free". How likely is it to be spam?

1. Prior odds of spam: $0.4/0.6 = 2/3$.
2. Likelihood ratio of "free": $0.30/0.02 = 15$.
3. Posterior odds: $\frac23 \times 15 = \_\_\_$, so $P(\text{spam} \mid \text{free}) = \_\_\_$.
4. Your turn: the email also contains "winner", which appears in 10% of spam and 0.5% of legitimate
   mail. Assuming the two words occur independently given the class, what is the probability now?

<details><summary>Answers</summary>

3: odds $10$, probability $10/11 = 0.909$.
4: the likelihood ratio is $0.10/0.005 = 20$, so the odds become $200$ and the probability is
$200/201 = 0.995$. The assumption that words are independent given the class is what makes this
"naive" Bayes. It is usually false, which tends to make the probabilities overconfident even when
the classifications are good.

</details>

## 6. Quick checks

1. Is $P(\cdot \mid B)$ a probability measure? On what space?
2. If $P(A \mid B) = P(A)$, does it follow that $P(B \mid A) = P(B)$?
3. Can two disjoint events, each with positive probability, be independent?
4. A test has sensitivity 90% and specificity 95%, and the prevalence is 1%. What is $P(D \mid +)$?
5. If $A$ and $B$ are independent, are $A$ and $B^c$?
6. A family has two children, at least one of them a boy. What is the probability both are boys?

<details><summary>Answers</summary>

1. Yes, on the same $(\Omega, \mathcal F)$, and it gives all its mass to $B$. See the theory section.
2. Yes, if $P(A) > 0$: both say $P(A \cap B) = P(A)P(B)$. Independence is symmetric.
3. No: $P(A \cap B) = 0 < P(A)P(B)$.
4. $0.009/(0.009 + 0.0495) = 0.154$.
5. Yes: $P(A \cap B^c) = P(A) - P(A)P(B) = P(A)P(B^c)$.
6. $1/3$, if each child is independently a boy or a girl with probability $\frac12$. Of the equally
   likely families BB, BG, GB, three have a boy and one has two.

</details>

## 7. Theory

### Conditioning gives a probability measure

Fix $B$ with $P(B) > 0$ and define $Q(A) = P(A \mid B)$. Then $Q(A) \ge 0$, $Q(\Omega) = P(B)/P(B) = 1$,
and for disjoint $A_1, A_2, \dots$ the sets $A_i \cap B$ are disjoint, so

$$Q\Big(\bigcup_i A_i\Big) = \frac{P\big(\bigcup_i(A_i \cap B)\big)}{P(B)} = \sum_i\frac{P(A_i \cap B)}{P(B)} = \sum_iQ(A_i) .$$

So every theorem about probability holds for $Q$ too. In particular, conditioning twice is
conditioning once on the intersection: $Q(A \mid C) = P(A \mid B \cap C)$. Updating on $B$ and then on
$C$ gives the same answer as updating on $C$ and then on $B$, which is why Bayesian updating can be
done one observation at a time, in any order.

### Proofs of the rules

The multiplication rule is the definition multiplied out. The chain version follows by induction:
apply it to $A_n$ and $A_1 \cap \dots \cap A_{n-1}$.

For total probability, the sets $A \cap B_i$ are disjoint with union $A$, so by countable additivity
$P(A) = \sum_iP(A \cap B_i) = \sum_iP(A \mid B_i)P(B_i)$.

Bayes' rule is $P(B_i \mid A) = P(A \cap B_i)/P(A)$ with the multiplication rule in the numerator and
total probability in the denominator. The odds form is the ratio of Bayes' rule for $H$ and for
$H^c$, in which $P(A)$ cancels. Because the denominator is the same for every hypothesis, the
posterior is often written $P(B_i \mid A) \propto P(A \mid B_i)\,P(B_i)$: likelihood times prior,
normalised at the end.

### Independence of several events

Independence of $A$ and $B$ implies independence of $A$ and $B^c$ (quick check 5), and hence of any
events generated by the two. For three or more events, pairwise independence is not enough. Toss
two fair coins, and let $A$ = "first is heads", $B$ = "second is heads", $C$ = "the two agree". Each
has probability $\frac12$ and each pair has intersection probability $\frac14$, so they are pairwise
independent. But $P(A \cap B \cap C) = \frac14 \neq \frac18$. Any two of them determine the third.

### Conditional independence goes both ways

Neither independence nor conditional independence implies the other.

- **Common cause.** A coin is fair or biased towards heads with $P(H) = 0.9$, each with probability
  $\frac12$. Given the coin, flips are independent. Unconditionally,
  $P(H_1) = 0.7$ and $P(H_1 \cap H_2) = \frac12(0.25) + \frac12(0.81) = 0.53 \neq 0.49$, so
  $P(H_2 \mid H_1) = 0.757$. The first head is evidence for the biased coin, $P(\text{biased} \mid H_1) = 9/14$,
  and that raises the chance of the second. Exchangeable sequences, and every Bayesian model with
  i.i.d. data given a parameter, have this structure.
- **Common effect.** Two fair coins $A, B$ are independent. Let $C$ = "at least one is heads". Then
  $P(A \mid C) = \frac23$, $P(A \mid C, B) = \frac12$ and $P(A \mid C, B^c) = 1$: given the effect,
  the causes compete to explain it. This is **Berkson's paradox**. If a hospital admits patients
  who have disease $A$ or disease $B$, the two can look negatively associated among patients even
  if they are independent in the population. Selecting a sample on an outcome creates dependence
  between its causes. The same structure, a collider, is central in
  [causal inference](/math/statistics/causal-inference/).

### Simpson's paradox

In a study of kidney-stone treatments (Charig et al., 1986), treatment A succeeded in 273 of 350
patients (78%) and treatment B in 289 of 350 (83%). B looks better. But split by stone size:

| | small stones | large stones | all |
|---|---|---|---|
| A | 81/87 = 93% | 192/263 = 73% | 273/350 = 78% |
| B | 234/270 = 87% | 55/80 = 69% | 289/350 = 83% |

A is better for both small and large stones. The reversal comes from total probability:
$P(\text{success} \mid A) = \sum_sP(\text{success} \mid A, s)P(s \mid A)$, and the weights differ.
Doctors gave A, the more invasive treatment, mostly to the harder large-stone cases. Which table
answers "which treatment is better?" is not a probability question. It depends on the causal
structure: here stone size affects both the treatment chosen and the outcome, so you should compare
within sizes.

### Bayes' rule for densities

When the evidence is a continuous measurement, $P(A \mid B_i)$ becomes a density $p(x \mid \theta)$:

$$p(\theta \mid x) = \frac{p(x \mid \theta)\,p(\theta)}{\int p(x \mid \theta')\,p(\theta')\,d\theta'} .$$

Defining "conditioning on an event of probability zero" properly needs more care than the
ratio $P(A \cap B)/P(B)$ allows. The rigorous version is the conditional expectation given a
$\sigma$-algebra, covered in measure-theoretic probability. Conditioning on $\{X = x\}$ can depend
on which limit of shrinking events you take: that is the Borel–Kolmogorov paradox. In practice,
densities with respect to a fixed reference measure resolve it. This formula is the starting point of
<Ref to="math/statistics/bayes-and-map">Bayes and MAP</Ref>.

### Going deeper

- **Natural frequencies.** Gigerenzer and Hoffrage (1995) showed that stating Bayesian problems as
  counts ("10 of every 1,000 women…") rather than probabilities raises correct answers from about
  16% to about 46%. Risk communication in medicine now uses this.
- **Sequential updating.** Since $P(\cdot \mid B)$ is a probability, Bayes' rule can be applied
  repeatedly: yesterday's posterior is today's prior. In log-odds, independent evidence adds, and
  $\log$ likelihood ratios are measured in "bans" or "decibans", Turing's units when breaking
  Enigma at Bletchley Park (Good, 1979).
- **Conditional independence as structure.** Graphical models encode a joint distribution by
  listing which variables are conditionally independent given which others. The common-cause and
  common-effect examples above are the two building blocks of d-separation.
- **Cox's theorem.** Cox (1946) showed that any system of plausible reasoning satisfying a few
  consistency requirements must be isomorphic to probability with Bayes' rule. Jaynes's
  *Probability Theory: The Logic of Science* builds the subject from it.

## 8. Pitfalls

- **Transposing the conditional.** $P(A \mid B) \neq P(B \mid A)$ in general. The "prosecutor's
  fallacy" reports $P(\text{evidence} \mid \text{innocent})$ as if it were
  $P(\text{innocent} \mid \text{evidence})$. In the 1999 trial of Sally Clark, a figure of
  "1 in 73 million" for two cot deaths in one family was presented as if it were the chance of
  innocence. The relevant comparison is with the probability of two infant murders, also tiny, and
  the 73 million itself wrongly assumed the deaths were independent. Her conviction was overturned
  in 2003.
- **Ignoring the base rate.** The posterior depends on the prior. A good test for a rare condition
  still produces mostly false positives.
- **Conditioning on the wrong event.** In Monty Hall and the two-children problems, what you condition
  on must include how the information reached you.
- **Assuming independence of repeated tests.** Two positives multiply the odds only if the errors are
  independent given disease status. Repeating the same test on the same sample often fails this.
- **Treating pairwise independence as mutual independence.** The two-coin example has every pair
  independent and the triple dependent.
- **Reading an aggregate table causally.** Simpson's paradox shows the aggregate and the stratified
  comparison can disagree. Which is right depends on the causal structure.

## 9. Simulation

[`sims/conditional_probability.py`](sims/conditional_probability.py) recomputes every number above:
- the base-rate example in counts and in odds, and for other prevalences;
- Monty Hall by simulation, with a knowing and an ignorant host;
- the two-children problems by enumeration;
- the three machines;
- conditional independence and explaining away;
- pairwise independence without mutual independence;
- Simpson's paradox;
- the answers to the exercises, including a simulation that conditions by filtering a million
  simulated patients.

## 12. Connections

- ← The definitions rest on <Ref to="math/probability/axioms">the axioms</Ref>, and the first examples
  are <Ref to="math/probability/counting">counting</Ref> problems.
- → Random variables bring conditional distributions, conditional expectation and the tower rule in
  [joint and conditional distributions](/math/probability/joint-and-conditional/).
- → Bayes' rule for a parameter instead of an event is <Ref to="math/statistics/bayes-and-map">Bayes and MAP</Ref>.
- → [Generative classifiers](/ml/classical/generative-classifiers/) classify by Bayes' rule, and naive
  Bayes is the faded example above.
- → Colliders, confounders and Simpson's paradox are the subject of
  [causal inference](/math/statistics/causal-inference/).

## Further reading

- Blitzstein and Hwang, *Introduction to Probability*, ch. 2: conditioning, with many examples and
  the famous Stat 110 strategy "condition on what you wish you knew".
- Bertsekas and Tsitsiklis, *Introduction to Probability*, sections 1.3–1.5: total probability,
  Bayes and independence, concisely.
- Gigerenzer and Hoffrage, "How to improve Bayesian reasoning without instruction: frequency
  formats", *Psychological Review* 102 (1995).
- Jaynes, *Probability Theory: The Logic of Science* (2003), ch. 1–4: probability as extended logic.
