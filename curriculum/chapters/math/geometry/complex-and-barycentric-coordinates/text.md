# Complex and barycentric coordinates in geometry

Take a triangle cut from card. A pin balances it at the average of its three corners. Now draw the circle through those corners. Where, in the same picture, is the intersection of the three altitudes? If the centre of the circle is the origin, **the sum of the corners** gives that intersection. The factor of three between the average and the sum is the Euler line in disguise.

We use the <Ref to="math/geometry/triangle-centres">triangle centres</Ref> to identify the points we construct and <Ref to="math/geometry/ceva-and-menelaus">Ceva's theorem</Ref> to recognize triples of concurrent lines. Each of the two coordinate systems below makes a different feature of a triangle simple.

## Chords on the unit circle

Identify $(s,t)$ with $z=s+it$. The squared distance between $p$ and $q$ is $(p-q)\overline{(p-q)}$. A translation and a uniform rescaling send any circumcircle to $|z|=1$ while preserving angles. On that circle $u\bar u=1$. Take care to use $\bar u=1/u$ only for points **on** it.

Let $u,v$ be distinct unit points. A point $z$ lies on their line exactly when $(z-u)/(v-u)$ is real. Equate this quotient with its conjugate and substitute the unit-circle identities:
$$
(z-u)(1/v-1/u)=(\bar z-1/u)(v-u).
$$
Cancel the nonzero factor $v-u$ and rearrange to get
$$z+uv\bar z=u+v.$$
For $u=1$ and $v=i$ this reads $(1+i)(s+t)=1+i$, the line $s+t=1$. It includes points beyond the chord. To get the segment itself the real quotient must also lie between zero and one.

As $v$ approaches $u$, the limiting line is $z+u^2\bar z=2u$. Divide by $u$ and take the real part to read it as $\operatorname{Re}(z\bar u)=1$. This really is the tangent: its points have displacement from $u$ perpendicular to the radius. For $u=i$ it gives the horizontal line $t=1$.

## Constructing the orthocentre

Write $u,v,w$ for the vertices on the unit circumcircle. We seek a point $h$ on the altitude from $u$. Its displacement must have zero dot product with the side direction $v-w$. Complex coordinates give the dot product as $\operatorname{Re}(p\bar q)$. Try $h=u+v+w$. Then
$$
\operatorname{Re}((h-u)\overline{(v-w)})
=|v|^2-|w|^2+\operatorname{Re}(w\bar v-v\bar w)=0.
$$
The last two products are conjugates. The same calculation after cycling the letters puts $h$ on every altitude. It works even for a right triangle, where $h$ coincides with a vertex. As the centroid is $g=(u+v+w)/3$, we obtain $h=3g$ with the circumcentre at zero. When the three centres are distinct, this proves both collinearity and the $1:2$ division of the Euler line.

**Try a triangle with a diameter.** Take $u=1,v=i,w=-1$. The sum is $i$, the vertex opposite the diameter. If you translate all three points by $2$, the true orthocentre moves by $2$. Summing the translated vertices would move it by $6$. For a general circumcentre $o$, recenter first to obtain $h=u+v+w-2o$.

## Barycentric coordinates from signed areas

A triangle already contains a coordinate frame. For a noncollinear reference triangle $ABC$, seek real numbers $x,y,z$ with
$$P=xA+yB+zC,\qquad x+y+z=1.$$
This gives $P-A=y(B-A)+z(C-A)$. The two vectors on the right are independent, so there is a unique solution. The sum condition also makes the construction commute with translation. Homogeneous notation $(X:Y:Z)$ gives the same point for every common nonzero rescaling. Divide each weight by $X+Y+Z$ before forming the vector average. A zero sum has no finite representative.

Write $[UVW]=\det(V-U,W-U)/2$ for signed area. With the last two vertices fixed, $[PBC]$ is affine in $P$. Its values at $A,B,C$ are $[ABC],0,0$. Evaluating it at $P=xA+yB+zC$ gives $[PBC]=x[ABC]$. Cycling the letters gives the inverse formula
$$
(x,y,z)=\frac{1}{[ABC]}\bigl([PBC],[PCA],[PAB]\bigr).
$$
The weights sum to one even outside the triangle. On $BC$ the first weight vanishes. Across $BC$ from $A$, it is negative. These signs are useful information when a construction produces an external division.

**Worked example.** For $A=(0,0), B=(4,0), C=(0,2)$, the point $(2:1:1)$ has Cartesian position $(1,1/2)$. The first weight is $1/2$, so the signed area of $PBC$ is $2$ out of the total $4$. At $P=(3,1)$ the weights are $(-1/4,3/4,1/2)$ and the first signed area is $-1$.

For the incentre $I$, the three little triangles have the same altitude $r$. Writing $a=BC,b=CA,c=AB$, their areas are $ar/2,br/2,cr/2$, giving $I=(a:b:c)$. For the centroid the corresponding three areas are equal, so $G=(1:1:1)$.

## Concurrency from side ratios

Let $P=(X:Y:Z)$ and assume $Y+Z\ne0$. The point $D=(0:Y:Z)$ lies on $BC$. It also lies on $AP$ because both have the same relative weights of $B,C$. Assuming $P\ne A$ and $Y\ne0$, directed segments give
$$
D=B+\frac{Z}{Y+Z}(C-B),\qquad \frac{BD}{DC}=\frac{Z}{Y}.
$$
Thus the three side ratios for ordinary interior cevians through $P$ are $Z/Y,X/Z,Y/X$. Their product is one, as required by Ceva. Conversely, suppose $BD:DC=3:2$ and $CE:EA=4:3$. We need $Z:Y=3:2$ and $X:Z=4:3$, so $P=(4:2:3)$. The third line cuts $AB$ at $AF:FB=2:4$. This method finds the point as well as testing concurrence.

**Choosing coordinates.** If a side ratio is squared, the weights encode it immediately. For example the three cevians cutting $BC,CA,AB$ in the ratios $c^2/b^2,a^2/c^2,b^2/a^2$ concur at $(a^2:b^2:c^2)$, the symmedian point. If the givens concern right angles or tangents, a unit circumcircle often shortens the calculation. Signed area ratios survive every invertible affine change of frame, while a perpendicularity calculation uses the metric.

## A faded example

A line from $A$ cuts $BC$ in the ratio $2:1$. A line from $B$ cuts $CA$ in the ratio $3:2$. Start with $Y=1$, infer $Z$, then use $X/Z=3/2$. Predict the weight of $A$ after normalization and the ratio on $AB$.

<details><summary>Complete the calculation</summary>

The first relation gives $Z=2$ and the second gives $X=3$. The normalized weight of $A$ is $3/6=1/2$. The ratio on $AB$ is $Y/X=1/3$.

</details>

## Quick checks

<details><summary>What does a zero weight of C tell you?</summary>

The point lies on the full line through $A$ and $B$. Use the other weights to distinguish a point on the segment from one on its extension.

</details>

<details><summary>Can you test perpendicularity by checking whether a nonzero complex direction quotient is real?</summary>

A real quotient tests parallel directions. A purely imaginary quotient tests perpendicular directions.

</details>

## Simulation

Run the chapter's **coordinates.py** simulation in the Playground. It finds altitude intersections from two independent linear equations and compares them with the vertex sum. It also reconstructs points from signed areas, including two points outside the triangle. When the triangle approaches a line the denominator tends to zero, which explains why numerical answers can then become unstable.

## Independent reading

Evan Chen, *Euclidean Geometry in Mathematical Olympiads*, develops both coordinate methods in chapters 6 and 7. For more practice deriving line equations and working with signed coordinates, see the handout by Max Schindler and Evan Chen. [Barycentric Coordinates in Olympiad Geometry](https://web.evanchen.cc/handouts/bary/bary-full.pdf)
