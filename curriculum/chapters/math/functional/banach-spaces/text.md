# Banach spaces and the big theorems

A norm sets both distances and admissible errors. When approximations become arbitrarily close to one another, completeness says their limit is still a legitimate object. That small requirement has strong consequences for whole families of measurements.

## 1. Where does a limit live?

The norm induces distance $d(x,y)=\|x-y\|$. Completeness has the meaning from <Ref to="math/calculus/metric-spaces">metric spaces</Ref>. For example, truncate the sequence $2^{-j}$ after coordinate $m$ for $j\ge1$. In the sum norm the omitted tail is $2^{-m}$. The truncations are Cauchy among finitely supported sequences, but their only possible coordinatewise limit has infinite support. Passing to $\ell^1$ supplies the limit. Similarly $L^p$ uses almost-everywhere equivalence classes and $C[a,b]$ is complete under the supremum norm because uniform limits preserve continuity.

## 2. A bound on every direction

If $\|Tx\|\le M\|x\|$, differences contract up to $M$, giving continuity everywhere. Conversely continuity at zero gives $\delta>0$ with $\|Tx\|\le1$ whenever $\|x\|<\delta$. Apply this to $\delta x/(2\|x\|)$ to get $\|Tx\|\le2\|x\|/\delta$. The sharp constant is the <Ref to="math/linalg/conditioning-and-norms">operator norm</Ref>. The continuous dual $X^*$ consists of bounded scalar-valued linear maps with this norm.

## 3. Extending a measurement

For a one-dimensional subspace spanned by $x\ne0$, define $f(tx)=t\|x\|$. This has norm one. Its Hahn–Banach extension witnesses $\|x\|$ in the dual, so $\|x\|=\sup_{\|F\|\le1}|F(x)|$. The inequality from right to left follows from boundedness alone; attainability uses extension. The theorem specifies existence, while geometric details decide uniqueness.

## 4. Two consequences of completeness

For a family $T_i$ define $E_m=\{x:\sup_i\|T_i x\|\le m\}$. Continuity makes each set closed. Pointwise boundedness gives their union as the whole domain. Baire yields a ball $B(x_0,r)$ inside one $E_m$. For small $h$ subtract the images of $x_0$ and $x_0+h$ to get $\sup_i\|T_i h\|\le2m$. Scaling then bounds all operator norms uniformly.

Open mapping says a bounded surjection $T:X\to Y$ between Banach spaces sends open sets to open sets. In particular its image of the open unit ball contains a ball around zero. For a bijection this controls the inverse norm, hence a bounded linear bijection has a bounded inverse.

## Worked experiment

Run **sims/dual_norm.py**. A grid of 3,600 directions approximates the maximum of $x+2y$ on a unit ball. For $p=1,2,4,8$ the sampled maxima round to 2.00000, 2.23607, 2.56976 and 2.77317. Hölder gives the exact answer $\|(1,2)\|_q$ with conjugate $q$. In two dimensions increasing $p$ enlarges the ball.

## Faded example

On the horizontal axis with the $\ell^1$ norm define $f(x,0)=x$. An extension has the form $F(x,y)=x+by$. The lab suggests checking the two coordinate directions first. They give the dual norm $\max(1,|b|)$, so every $b$ between minus one and one preserves the norm.

## Quick check

Does a bounded linear operator have bounded range on its whole domain? Scaling any input with nonzero image gives arbitrarily large outputs. The unit ball is what must have bounded image.

## Pitfalls and connections

Hahn–Banach works on normed spaces without completeness. Uniform boundedness and open mapping use the Baire category theorem, where completeness supplies the crucial hypothesis. The inner product of a Hilbert space adds a representation of measurements by vectors.
