# Exercises · Time-independent perturbation theory

### PT.1 Straight projection

Show $E_n^{(1)}=V_{nn}$.

<details>
<summary>Solution</summary>

Multiply the linear-order equation by $\langle n|$. Its left side vanishes, leaving the stated result.

</details>

### PT.2 State correction

Why is there no component along $|n\rangle$ in $|n^{(1)}\rangle$?

<details>
<summary>Solution</summary>

Intermediate normalization fixes the zeroth-order overlap to one at every perturbation strength.

</details>

### PT.3 Units

Check the units of a second-order sum term.

<details>
<summary>Solution</summary>

A squared energy matrix element divided by an energy is an energy for dimensionless expansion parameter.

</details>

### PT.4 Two eigenvalues

Solve the pair spectrum.

<details>
<summary>Solution</summary>

The trace is zero and the determinant is $-\Delta^2/4-g^2$. The roots are $\pm\sqrt{\Delta^2/4+g^2}$.

</details>

### PT.5 Next term

Expand the positive root through fourth order.

<details>
<summary>Solution</summary>

Apply the square-root binomial series to $(\Delta/2)\sqrt{1+4g^2/\Delta^2}$ to get $\Delta/2+g^2/\Delta-g^4/\Delta^3$.

</details>

### PT.6 Numerical error

At unit gap and $g=0.2$, estimate the quadratic approximation’s error.

<details>
<summary>Solution</summary>

$0.540000-0.538516$ is about $0.001484$.

</details>

### PT.7 Coupling sign

Relate the Hamiltonians at opposite coupling.

<details>
<summary>Solution</summary>

Change the phase of one basis state by a minus sign. The matrices are unitarily equivalent.

</details>

### PT.8 Symmetric pair

Find eigenvectors at zero gap.

<details>
<summary>Solution</summary>

The normalized sum and difference of bare states give energies $g$ and $-g$ respectively.

</details>

### PT.9 Forbidden mixing

If the coupling vanishes by symmetry, what happens as bare energies coincide?

<details>
<summary>Solution</summary>

The independent sectors can cross exactly since the mixing matrix element is zero.

</details>

### PT.10 Common shift

Add a constant to both diagonal entries. How does the gap change?

<details>
<summary>Solution</summary>

Each eigenvalue shifts by that constant and their difference is preserved.

</details>

### PT.11 Ground-state sign

Prove that second-order coupling cannot raise an isolated ground energy.

<details>
<summary>Solution</summary>

Every denominator is negative and every numerator nonnegative.

</details>

### PT.12 Dipole selection

Show the diagonal electric dipole element vanishes in a parity eigenstate.

<details>
<summary>Solution</summary>

Insert parity on both sides. The state phases cancel while the operator changes sign, so the matrix element equals its negative.

</details>

### PT.13 Field regimes

Why can an ideal degenerate Stark calculation fail at very small field in a real atom?

<details>
<summary>Solution</summary>

A pre-existing splitting may exceed the field coupling, requiring it to be included in the bare spectrum.

</details>

### PT.14 Choose a block

A nearby pair mixes strongly but distant states couple weakly. How would you proceed?

<details>
<summary>Solution</summary>

Diagonalise the pair together and treat couplings beyond it using the large external energy denominators.

</details>
