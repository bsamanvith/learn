# Practice

### 1. Proof. Show that every graph has an even number of odd-degree vertices.

### 2. Can two disjoint triangles form one Euler circuit using all six edges?

### 3. Find a minimum separator between opposite vertices of a four-cycle.

### 4. Decode the Prüfer sequence $(2,2)$ on vertices $1,2,3,4$.

### 5. Proof. A connected graph with $n-1$ edges is a tree.

### 6. Code. Verify Cayley's count on four vertices with the edge audit.

### 7. Find the chromatic numbers of a five-cycle and a six-cycle.

### 8. Can large maximum degree alone force many colours?

### 9. Why does four-colourability give no proof of planarity?

### 10. Derive $E\le3V-6$ from Euler and face lengths.

### 11. Does $K_5$ violate the planar edge bound?

### 12. Extend Euler's relation to a plane graph with $c$ components.

## Solutions

**1.** Summing degrees counts each edge twice. An even total requires an even number of odd summands.

**2.** No. All degrees are even but a trail cannot leave its component.

**3.** The other two vertices form a separator. The two length-two paths use different internal vertices, certifying minimality.

**4.** Attach 1 to 2, then 3 to 2. Join the remaining 2 and 4, obtaining a star centred at 2.

**5.** Delete edges on cycles while preserving connectivity. The resulting spanning tree already needs $n-1$ edges, so none could have been deleted.

**6.** For each of the 64 edge subsets, keep it if three edges were selected and a search reaches all four vertices. The count is 16, equal to $4^2$.

**7.** The even cycle alternates two colours. The odd cycle cannot alternate all the way round, but a third colour on the last vertex suffices.

**8.** A star has arbitrarily large central degree and needs only two colours. Colour the centre separately from the leaves.

**9.** The complete bipartite graph $K_{3,3}$ is two-colourable and nonplanar.

**10.** Since $3F\le2E$, substitute $F=2-V+E$ to get $6-3V+3E\le2E$.

**11.** Yes. It has ten edges but $3(5)-6=9$.

**12.** Join components by $c-1$ noncrossing bridges through faces. Each adds one edge and no face. Applying the connected formula gives $V-E+F=1+c$.
