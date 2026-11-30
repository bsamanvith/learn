# Practice

### 1. Warm-up. What can be forced among seven objects assigned to three boxes?

### 2. Colour the edges of $K_5$ by the pentagon construction. Which red degree does each vertex have? How many blue neighbours?

### 3. Proof. In any colouring of $K_5$ with no monochromatic triangle every red degree equals two.

### 4. Count the labelled five-cycle colourings without a computer.

### 5. Use the recurrence to give an upper bound on $R(3,4)$.

### 6. Proof. Show that $R(s,t)=R(t,s)$.

### 7. Compute the number of edges in $T_3(10)$.

### 8. Compare parts $5,2,1$ with $4,2,2$ on eight vertices.

### 9. Prove Mantel's real-valued upper bound by summing degrees over edges.

### 10. Code. Modify the exhaustive experiment to count colourings of $K_4$ with no monochromatic triangle.

### 11. List a progression-free subset of size four in the first eight integers and verify it.

### 12. Use the finite density statement with $b$ colours to force a monochromatic $k$-term progression.

### 13. Explain why exact maxima for $N=8,12,16$ cannot establish a positive limiting density.

## Solutions

**1.** Some box has at least three. Counts $3,2,2$ show that a larger universal lower bound fails.

**2.** Every vertex has two red ring neighbours and two blue diagonal neighbours.

**3.** A degree of at least three forces a triangle using the three neighbours, as in the sixth-vertex argument. The blue degree is at most two for the same reason. The degrees add to four.

**4.** Choose an order for five distinct vertices. Rotations and reversal give the same cycle, so $5!/(5\cdot2)=12$ choices determine the red edges uniquely.

**5.** Combine $R(2,4)=4$ and $R(3,3)=6$ to obtain at most ten. Sharpness does not follow from this calculation.

**6.** Swap the edge colours in every colouring. A red $K_s$ becomes a blue $K_s$ and a blue $K_t$ becomes a red $K_t$. The least forcing sizes in both directions coincide.

**7.** The part sizes are $4,3,3$, giving $4\cdot3+4\cdot3+3\cdot3=33$.

**8.** The first graph has $10+5+2=17$ edges, the second $8+8+4=20$. Moving one vertex gains $5-1-1=3$.

**9.** For each edge $uv$, the endpoint neighbourhoods are disjoint in a triangle-free graph, so $d_u+d_v\le n$. Summing gives $\sum d_v^2\le mn$. Cauchy–Schwarz gives $4m^2/n\le\sum d_v^2$. For $m>0$ divide to obtain $m\le n^2/4$, and $m=0$ is immediate.

**10.** Call the histogram on four vertices and read its zero bin. Enumerating gives 18: three red matchings, three red four-cycles, and twelve red paths on all four vertices.

**11.** Take $\{1,2,4,5\}$. No pair of distinct endpoints has an integer midpoint in the set, so no three-term progression occurs.

**12.** Choose $\delta=1/b$ and an interval at least $N_0(k,\delta)$ long. A largest colour class contains at least $\delta N$ elements and hence a progression.

**13.** A finite initial segment leaves arbitrarily large $N$ uncontrolled. Szemerédi's theorem supplies the eventual upper bound for each fixed positive density.
