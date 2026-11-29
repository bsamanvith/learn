# Density estimation

Given a sample, what does the distribution it came from look like? A parametric model answers by fitting, say, a normal,
which can't show two peaks or a long tail it didn't assume. Nonparametric density estimation lets the data decide the shape.
Every method does the same thing: it spreads each observation's probability mass over a small neighbourhood and adds up the
pieces. The size of the neighbourhood, the bin width or bandwidth, is the one choice that matters. Make it too small and the
estimate is all noise; too large and real features are smoothed away. This is the bias–variance trade-off of
<Ref to="math/statistics/point-estimation">point estimation</Ref>, now for a whole function, and it has a precise solution.

## 1. Hook: how many peaks?

Draw 200 points from a population that is 60% $N(0, 1)$ and 40% $N(3, 0.5^2)$: two groups, one broad and one narrow. Summarise the
sample with a kernel density estimate, a smooth curve built from a bump of width $h$ at each point.

- With $h = 1.2$, the estimate has **one** peak. The narrow group has been smeared into the broad one.
- With $h = 0.05$, it has **27** peaks, one for almost every cluster of a few points.
- With $h = 0.36$, chosen by cross-validation from the data alone, it has two, in the right places.

Histograms show the same thing: bins of width 0.1 give 22 local maxima. The data didn't change; only the smoothing did. So the
question is not "what does the density look like?" but "how much should we smooth?", and that has an answer.

## 2. Intuition: bumps, bias and variance

A histogram counts the points in each bin and divides by $n$ times the bin width, so the bars have total area 1. Two defects:
the estimate jumps at bin edges that have nothing to do with the data, and moving all the edges sideways (the **origin**) can
change the picture.

A **kernel density estimate** fixes both. Put a small symmetric bump, the kernel, centred at each observation, give each bump
area $1/n$, and add them. Where points crowd together the bumps pile up; where they are sparse the curve is low. The bump's width
$h$ is the bandwidth.

At a point $x$, the estimate averages the data within roughly $h$ of $x$:

- **Variance**: only about $nhf(x)$ points fall in that window, so the estimate is noisy unless $nh$ is large.
- **Bias**: averaging over a window blurs the density. Where $f$ curves down (a peak) the average is too low; where it curves up (a
  valley) too high. The blur is of size $h^2f''(x)$.

Shrinking $h$ trades bias for variance. The best $h$ shrinks as $n$ grows, but slowly.

## 3. Definitions

Let $X_1, \dots, X_n$ be iid with density $f$ on $\mathbb R$.

**Histogram.** With bins $B_j = [x_0 + jb, x_0 + (j + 1)b)$ and $\nu_j$ the number of points in $B_j$,

$$\hat f(x) = \frac{\nu_j}{nb} \qquad (x \in B_j).$$

**Kernel density estimate.** With a kernel $K$ (a density, symmetric about 0) and bandwidth $h > 0$,

$$\hat f_h(x) = \frac{1}{nh}\sum_{i = 1}^nK\Big(\frac{x - X_i}{h}\Big).$$

Common kernels: Gaussian $K(u) = \varphi(u)$, Epanechnikov $K(u) = \frac34(1 - u^2)_+$.

**Kernel constants.** $\sigma_K^2 = \int u^2K(u)\,du$ and $R(K) = \int K(u)^2\,du$. For the Gaussian, $\sigma_K^2 = 1$ and $R(K) = 1/(2\sqrt\pi) = 0.282$. For any $g$, $R(g) = \int g^2$.

**Error criteria.** Integrated squared error $\mathrm{ISE}(h) = \int(\hat f_h - f)^2$ for one sample; mean integrated squared error $\mathrm{MISE}(h) = \mathbb E\,\mathrm{ISE}(h)$.

**AMISE.** The leading terms of MISE as $h \to 0$ and $nh \to \infty$:

$$\mathrm{AMISE}(h) = \frac{R(K)}{nh} + \frac{h^4\sigma_K^4}{4}R(f'').$$

## 4. Worked examples

### (a) Bias and variance at a point

Substitute $x - X = hu$:

$$\mathbb E\hat f_h(x) = \int K(u)f(x - hu)\,du = f(x) + \frac{h^2}{2}\sigma_K^2f''(x) + O(h^4),$$

using a Taylor expansion and the symmetry of $K$ (the first-order term integrates to 0). And since $\hat f_h(x)$ is an average of $n$ iid terms,

$$\operatorname{Var}\hat f_h(x) = \frac1n\operatorname{Var}\Big[\frac1hK\Big(\frac{x - X}{h}\Big)\Big] = \frac{f(x)R(K)}{nh} + O\Big(\frac1n\Big).$$

Integrating squared bias plus variance over $x$ gives the AMISE.

### (b) The optimal bandwidth

Differentiate the AMISE: $-R(K)/(nh^2) + h^3\sigma_K^4R(f'') = 0$, so

$$h^* = \Big(\frac{R(K)}{\sigma_K^4R(f'')\,n}\Big)^{1/5}, \qquad \mathrm{AMISE}(h^*) = \frac54\big(\sigma_KR(K)\big)^{4/5}R(f'')^{1/5}n^{-4/5}.$$

For the two-group mixture, $R(f'') = 1.19$; with a Gaussian kernel $h^* = 0.30$ at $n = 100$ and $0.19$ at $n = 1000$. Simulating 200
samples at each $n$, the best achievable MISE is 0.0088 at $n = 100$, 0.0032 at 400, 0.0011 at 1,600 and 0.00038 at 6,400, falling like
$n^{-0.76}$, close to the theoretical $n^{-4/5}$.

### (c) The histogram is slower

The same calculation for a histogram gives variance $\approx 1/(nb)$ and squared bias $\approx b^2R(f')/12$, so

$$\mathrm{AMISE}(b) = \frac{1}{nb} + \frac{b^2}{12}R(f'), \qquad b^* = \Big(\frac{6}{R(f')\,n}\Big)^{1/3}, \qquad \mathrm{AMISE}(b^*) \propto n^{-2/3}.$$

The bias is first order in $b$, because a flat bar can't follow a sloping density; the kernel's symmetric bump cancels the slope
term. In the simulation the best histogram's MISE is 2.2 to 3.6 times the best kernel estimate's, and the gap grows with $n$
(fitted rate $n^{-0.65}$, theory $n^{-2/3}$).

### (d) Choosing $h$ from one sample

For one sample of 200:

| rule | $h$ | ISE |
|---|---|---|
| normal reference, $1.06\,s\,n^{-1/5}$ | 0.62 | 0.0161 |
| Silverman, $0.9\min(s, \mathrm{IQR}/1.34)\,n^{-1/5}$ | 0.52 | 0.0122 |
| least-squares cross-validation | 0.36 | 0.0068 |
| oracle (knows $f$) | 0.22 | 0.0050 |

The normal-reference rule is exactly optimal if $f$ is normal. A bimodal $f$ has much more curvature, so the rule oversmooths;
Silverman's version, using the IQR, helps a little. Cross-validation adapts to the data.

## 5. Faded example

Data are approximately normal with standard deviation 2, and $n = 500$. Use a Gaussian kernel.

1. For a normal $f$ with sd $\sigma$, $R(f'') = 3/(8\sqrt\pi\sigma^5)$. Substituting into $h^*$ gives $h^* = (4/3)^{1/5}\sigma n^{-1/5} = $ ___ $\times\sigma n^{-1/5}$. *(1.06)*
2. So $h^* = 1.06 \times 2 \times 500^{-1/5} = $ ___ . *(0.61)*
3. With $n = 16{,}000$ (32 times more data), $h^*$ shrinks by a factor of $32^{1/5} = $ ___ . *(2)*
4. And the AMISE shrinks by a factor of $32^{4/5} = $ ___ . *(16)*
5. For a histogram, 32 times more data shrinks the AMISE by only $32^{2/3} = $ ___ . *(10.1)*

## 6. Quick checks

1. Two defects of a histogram that a kernel estimate avoids? *(Dependence on the bin origin, and discontinuities.)*
2. Which matters more, the kernel or the bandwidth? *(The bandwidth, by far.)*
3. What is the order of the bias of a kernel estimate? *($h^2f''(x)\sigma_K^2/2$.)*
4. At what rate does the optimal MISE fall in one dimension? *($n^{-4/5}$.)*
5. Why does the normal-reference rule oversmooth multimodal data? *(It assumes the small curvature of a normal; real $R(f'')$ is larger,
   so the true optimal $h$ is smaller.)*

## 7. Theory

### Least-squares cross-validation

Expand $\mathrm{ISE}(h) = \int\hat f_h^2 - 2\int\hat f_hf + \int f^2$. The last term doesn't depend on $h$. The middle term is $2\,\mathbb E_X\hat f_h(X)$ for a new $X \sim f$,
which leave-one-out estimates without bias:

$$\mathrm{LSCV}(h) = \int\hat f_h^2 - \frac2n\sum_i\hat f_{h, -i}(X_i), \qquad \hat f_{h, -i}(x) = \frac{1}{(n - 1)h}\sum_{j \ne i}K\Big(\frac{x - X_j}{h}\Big).$$

For a Gaussian kernel, $\int\hat f_h^2 = n^{-2}\sum_{i, j}\varphi_{\sqrt2h}(X_i - X_j)$, so LSCV is cheap. Its minimiser is consistent, $\hat h/h^* \to 1$, but converges at the slow relative rate
$n^{-1/10}$, and in practice it varies a lot and sometimes undersmooths badly. **Plug-in** selectors (Sheather and Jones) estimate $R(f'')$ itself
with a pilot kernel estimate and substitute into the formula for $h^*$; they are more stable.

### Optimal kernels and the minimax rate

Minimising $\sigma_KR(K)$ over densities $K$ gives the Epanechnikov kernel. Every other common kernel is at least 93% as efficient (the Gaussian is 95%),
which is why the kernel is a minor choice.

The rate $n^{-4/5}$ is not an accident of kernels. Over the class of densities with $\int(f'')^2 \le L$, no estimator can do better than order $n^{-4/5}$ in the
minimax sense; for densities with $s$ square-integrable derivatives the rate is $n^{-2s/(2s + 1)}$. Higher-order kernels, which take negative
values, can exploit extra smoothness, at the price of estimates that are not themselves densities.

### The curse of dimensionality

In $\mathbb R^d$ with a product or radial kernel, bias is still $O(h^2)$ but the window holds about $nh^df(x)$ points, so variance is $O(1/(nh^d))$. Balancing
gives

$$h^* \propto n^{-1/(d + 4)}, \qquad \mathrm{MISE}^* \propto n^{-4/(d + 4)}.$$

At $d = 1$ the rate is $n^{-0.8}$; at $d = 10$ it is $n^{-0.29}$. To estimate a standard normal density at its centre with relative mean squared
error below 0.1, the best Gaussian-kernel estimate needs about 18 points in two dimensions, 223 in four, 2,800 in six and 843,000 in ten.
Beyond a few dimensions, nonparametric density estimation needs structure: additive or graphical models, mixtures, or
learned representations such as normalising flows and diffusion models.

### Variable bandwidths and boundaries

A single $h$ is too large in the peaks and too small in the tails of a skewed density. **Adaptive** estimates use a bandwidth that grows
where a pilot estimate is small. Near a boundary (densities on $[0, \infty)$), a symmetric kernel leaks mass past the edge and the bias
becomes $O(h)$; reflection, boundary kernels or a transformation such as $\log X$ fix it.

### Going deeper

- **$k$-nearest-neighbour estimates** use $\hat f(x) = k/(nV_k(x))$ with $V_k(x)$ the volume of the ball reaching the $k$-th nearest point: an automatically
  variable bandwidth, related to the classifiers in [nearest neighbours and kernels](/ml/classical/knn-and-kernels/).
- **Mode hunting**: Silverman's test for the number of modes uses the critical bandwidth at which the estimate changes from $k$ to $k + 1$
  modes, with a smoothed bootstrap.
- **Score matching** estimates $\nabla\log f$ instead of $f$, avoiding the normalising constant; denoising score matching is kernel smoothing
  in disguise.

## 8. Pitfalls

- **Default bandwidths on multimodal data**: software defaults are normal-reference rules and oversmooth.
- **Reading features off one bandwidth.** Look at a range of $h$ before believing a bump.
- **Boundary bias**: kernel estimates of positive quantities put mass below 0.
- **Histograms with few bins and an arbitrary origin**, which can create or hide modes.
- **Trusting high-dimensional kernel estimates**: in ten dimensions, a few thousand points carry almost no density information.

## 9. Simulation

`sims/density_estimation.py` computes the AMISE-optimal bandwidths and bin widths for the two-group mixture, simulates MISE for
kernel estimates and histograms over $n$ from 100 to 6,400 and fits the rates, compares bandwidth rules on one sample, counts
modes at different smoothings, and computes the sample sizes needed in 1 to 10 dimensions. The tour's figures let you set the
bin width, origin and bandwidth on a sample, and plot the integrated squared error against $h$ with each selector marked.

## 12. Connections

- Pointwise bias and variance come from <Ref to="math/statistics/point-estimation">point estimation</Ref>, and the same trade-off governs
  [nonparametric regression](/math/statistics/nonparametric-regression/).
- Kernel smoothing is the density version of <Ref to="ml/classical/knn-and-kernels">nearest neighbours and kernel methods</Ref>.
- Density estimates flag rare points in [anomaly detection](/ml/classical/anomaly-detection/), and give the marginal density in Tweedie's formula
  ([empirical Bayes](/math/statistics/empirical-bayes/)).

## Further reading

- Silverman, *Density Estimation for Statistics and Data Analysis*, ch. 2–4.
- Wasserman, *All of Nonparametric Statistics*, ch. 6.
- Wand and Jones, *Kernel Smoothing*, ch. 2–3.
- Tsybakov, *Introduction to Nonparametric Estimation*, ch. 1, for minimax rates.
