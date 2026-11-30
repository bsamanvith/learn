# Integer programming

Optimisation over discrete choices begins with a feasible set that does not contain mixtures of its decisions. A continuous relaxation gives a lower bound for minimisation. The central question is when this lower bound can certify an actual integer solution.

## 1. Variables that count

The zero-one restriction gives each feasible vector a direct interpretation as a vertex subset. A mixed-integer model can combine such switches with quantities measured on a continuum. For a nonnegative quantity $q$ bounded by $U$, an activation constraint $q\le Ux$ forces zero output when $x=0$. A valid tight upper bound matters because a loose $U$ weakens the continuous relaxation.

## 2. A continuous lower bound

Replacing each binary variable by $0\le x_v\le1$ admits the all-half vector on any graph. On a cycle its objective is $n/2$; summing edge inequalities gives exactly this lower bound. For an odd cycle the integer minimum is $\lceil n/2\rceil$, so the gap ratio is $(n+1)/n$. The distinction between an instance ratio and the worst-case ratio of an entire formulation matters when interpreting a guarantee.

## 3. Branching and cutting

For a fractional $x_j$, branch into $x_j\le\lfloor x_j^*\rfloor$ and $x_j\ge\lceil x_j^*\rceil$. Every integer solution lies in one branch. Maintain a feasible incumbent giving an upper bound for minimisation. Nodes with infeasible relaxations or bounds at least that incumbent can be discarded. On the odd cycle the valid cut $\sum x_v\ge\lceil n/2\rceil$ eliminates the all-half solution immediately. A cut valid for one restricted branch may require its assumptions when reused elsewhere.

## 4. When linear programming is exact

At a vertex, independent tight constraints form a nonsingular basis, including any active nonnegativity rows. Appending signed identity rows preserves total unimodularity. Cramer's rule divides integer determinants by a basis determinant of magnitude one, producing integer coordinates. Directed node–arc incidence matrices have this property and underpin integral flows. A fractional point can still be a mixture of integral vertices. Additional arbitrary constraints can destroy the property.

## Worked experiment

Run **sims/model.py**. On cycles of lengths 3, 5, 7 and 9 the best integral covers cost 2, 3, 4 and 5, while the relaxed values are 1.5, 2.5, 3.5 and 4.5. The script exhausts the binary assignments and separately certifies each LP optimum by adding its edge inequalities.

## Faded example

For a cycle of length $2k+1$, summing all edge inequalities counts every vertex variable twice. Divide by two and then use integrality. The bound becomes $k+1$. Construct a matching upper bound by selecting every other vertex, including the last if needed.

## Quick check

Does the existence of a fractional feasible point prove an integrality gap? No. The fractional point must improve on every integer solution to produce a positive additive gap.

## Pitfalls and connections

The relaxation uses <Ref to="math/optimisation/linear-programming">linear programming</Ref>. Binary models can encode <Ref to="computing/theory/np-completeness">NP-complete decision problems</Ref>; this explains why polynomial-time solution of generic LPs gives no corresponding exact guarantee for every integer model.
