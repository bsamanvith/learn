# Exercises on complex and barycentric coordinates

Use $u,v,w$ for vertex coordinates in the complex plane and $a,b,c$ for the lengths opposite $A,B,C$. Use signed areas when a point can be outside the triangle.

## Problems

1. 🟢 Find the chord line through $1$ and $-i$ in Cartesian coordinates. Does $(2,1)$ lie on its line? Does it lie on the segment?
2. 🟢 Find the tangent at $(3+4i)/5$ to the unit circle.
3. 🟢 With $A=(0,0), B=(6,0), C=(0,3)$, convert $(2:1:3)$ to Cartesian coordinates.
4. 🟡 For the same triangle recover the normalized weights of $P=(6,-1)$. Which side separates it from the triangle?
5. 🟡 A unit circumcircle has vertices $1, i, (-3-4i)/5$. Find the orthocentre and the centroid. Explain how to check the altitude from $1$ directly.
6. 🟡 Translate the triangle in problem 5 by $2+i$. Find its orthocentre without recomputing any intersections.
7. 🟡 Cevians $AD,BE$ satisfy $BD/DC=2$ and $CE/EA=3$. Where does $CP$ cut $AB$, where $P=AD\cap BE$?
8. 🟣 Prove that the normalized barycentric weights of a point are unchanged under every invertible affine map, including reflections.
9. 🟡 In a triangle with $(a,b,c)=(5,4,3)$, the incircle has radius $1$. Determine the three signed areas around its centre and the normalized coordinates.
10. 🔴 For two distinct non-antipodal unit points $u,v$, derive the complex coordinate of the intersection of their tangents. What happens in the antipodal case?
11. 🟣 🔁 The first two symmedians divide $BC$ and $CA$ in the ratios $c^2/b^2$ and $a^2/c^2$. Use homogeneous weights to locate their intersection and prove it lies on the third symmedian.
12. 💻 Independently compute the orthocentre of several nondegenerate triangles by intersecting two altitudes. Compare it with the unit-circle formula, including a right triangle. Explain the tolerance.

## Worked solutions

1. The line through $(1,0)$ and $(0,-1)$ is $s-t=1$. The point $(2,1)$ satisfies the equation, but the segment has horizontal coordinates from 0 to 1.
2. The unit normal is $(3/5,4/5)$. The tangent equation is $3s+4t=5$.
3. Normalize to $(1/3,1/6,1/2)$. Substitution gives $(1,3/2)$.
4. From $P=(6y,3z)$ we get $y=1$, $z=-1/3$, hence $x=1/3$. The negative weight is opposite $AB$, and indeed the point lies below that side.
5. Summing gives $h=(2+i)/5$ and $g=(2+i)/15$. The displacement $h-1=(-3+i)/5$ has Cartesian dot product zero with $i-(-3-4i)/5=(3+9i)/5$.
6. Translation moves every altitude by the same vector as its side. The new orthocentre is $(2+i)/5+2+i=(12+6i)/5$.
7. $Z/Y=2$ and $X/Z=3$ give $(X:Y:Z)=(6:1:2)$. The foot of the third cevian on $AB$ is $(6:1:0)$, so $AF/FB=1/6$.
8. If $P=xA+yB+zC$ and $x+y+z=1$, then for $T(V)=MV+b$, expansion gives $T(P)=xT(A)+yT(B)+zT(C)$. Invertibility preserves noncollinearity, hence uniqueness. A reflection changes the sign of every oriented area, leaving its ratio to the total fixed.
9. The areas are $(5/2,2,3/2)$ from the common height. The total is 6, giving weights $(5/12,1/3,1/4)$.
10. Subtract $t+v^2\bar t=2v$ from $t+u^2\bar t=2u$. Cancellation gives $\bar t=2/(u+v)$. Conjugate and use $\bar u=1/u$, $\bar v=1/v$ to get $t=2uv/(u+v)$. When $v=-u$ the radii are parallel and the tangents are distinct parallel lines.
11. The first relation gives $Z:Y=c^2:b^2$. The second gives $X:Z=a^2:c^2$. Choose the common scale to obtain $(a^2:b^2:c^2)$. The third ratio is $Y/X=b^2/a^2$, as required. All weights are positive, so each foot lies on its side segment.
12. For the altitude from $A$ impose $(H-A)\cdot(B-C)=0$, and for the altitude from $B$ impose $(H-B)\cdot(C-A)=0$. Solve the two linear equations. Compare in length units with $A+B+C$ when the circumcentre is zero. Rounding errors increase for nearly collinear samples because the linear system becomes ill-conditioned. The chapter simulation uses three well-separated unit-circle triangles and a tolerance of $10^{-12}$.
