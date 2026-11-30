# Practice

### 1. Proof. Show rotations preserve uniform probability on the circle.

### 2. Give an invariant set of measure one half for the quarter rotation.

### 3. Is the identity map ergodic on the Lebesgue unit interval?

### 4. Code. Reproduce the two frequencies for 256 steps.

### 5. Proof. Show the ensemble expectation of each finite average equals the space mean.

### 6. If an observable is constant on each orbit, what is its time average?

### 7. Test mixing on the quarter rotation using a nontrivial invariant set.

### 8. Why doesn't oscillation of a phase alone show that its correlation decays?

### 9. For independent fair-coin coordinates, compare events involving positions zero and ten.

### 10. Calculate the entropy in bits of six independent fair symbols.

### 11. Bound record entropy for a four-cycle under any fixed partition.

### 12. Does positive one-step symbol entropy imply positive entropy rate?

## Solutions

**1.** A rotation translates intervals, splitting at wraparound if necessary, and preserves their total length. The measure identity extends to Borel sets.

**2.** Take the union of the four translates by quarter turns of $[0,1/8)$. The map permutes these intervals and their total length is one half.

**3.** No. Every measurable subset is invariant, including intervals of intermediate measure.

**4.** Advance the same start with both rotations and count hits before updating. The quarter orbit gives 0.25 and the golden-angle fraction is $51/256$.

**5.** Integrate term by term. Measure preservation makes every integral $\int f\circ T^j\,d\mu$ equal to $\int f\,d\mu$.

**6.** Its initial value, illustrating a potentially nonconstant invariant limit.

**7.** For $A=B$ of measure one half the intersection stays one half rather than tending to one quarter.

**8.** Decay requires magnitude tending to zero. A rotating unit complex number keeps magnitude one.

**9.** The two coordinates are independent and joint single-symbol probability is one quarter.

**10.** There are 64 equally likely strings, so entropy is six bits and the rate is one bit per symbol.

**11.** There are at most four possible records from four starting phases. Entropy is at most two bits regardless of record length, so its rate is zero.

**12.** No. A periodic orbit can have several equally likely first symbols but no sustained production of new information.
