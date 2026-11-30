# Practice

### 1. Verify that $x^2-y^2$ is harmonic in two dimensions.

### 2. Proof. Verify the mean on a circle for an affine function.

### 3. Is $x^2+y^2$ harmonic in two dimensions?

### 4. Proof. Derive comparison for two harmonic functions ordered on the boundary.

### 5. Code. Reverse the roles of top and bottom in the grid simulation.

### 6. Why does adding a local source invalidate the harmonic maximum argument as stated?

### 7. For uniform forcing one on $(0,1)$ and zero endpoints, solve $-u''=1$.

### 8. Check the sign of its curvature.

### 9. How can you solve for a changed boundary with unchanged source?

### 10. Derive a single grid node's minimising value for four fixed neighbours.

### 11. Explain why the discrete equilibrium centre is exactly a quarter.

### 12. What ambiguity arises under pure Neumann data?

## Solutions

**1.** Its second partial derivatives are 2 and minus 2, giving zero sum.

**2.** Opposite displacements from the centre have opposite linear contributions. Their average is the centre value.

**3.** No. Its Laplacian is four, and its circle average exceeds its centre value.

**4.** Subtract them. A positive maximum of the difference cannot occur inside unless the difference is constant, and its boundary values prevent a positive constant.

**5.** Move the fixed warm nodes to the opposite edge. Reflection maps each update to the old one and leaves the centre sequence unchanged.

**6.** The local value need no longer equal the neighbour average; the source changes the sign-sensitive inequality.

**7.** Integrate twice and enforce the endpoints to get $u=x(1-x)/2$.

**8.** The solution is concave with $u''=-1$, consistent with the convention $-u''=1$.

**9.** Add a harmonic correction whose boundary values equal the difference of the two boundary data.

**10.** Differentiate the sum of its four squared neighbour differences and solve for their arithmetic mean.

**11.** Sum the four rotated warm-edge solutions. The boundary is one at all noncorner boundary nodes, hence the unique interior equilibrium is one. Each rotated centre value agrees.

**12.** The gradient energy ignores additive constants. Compatibility of the total source and boundary flux and a normalisation are required.
