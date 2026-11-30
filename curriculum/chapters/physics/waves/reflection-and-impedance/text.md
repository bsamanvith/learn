# Reflection, transmission and impedance

## 1. A transverse wave's impedance

For tension $T$ and mass per unit length $\mu$, speed is $c=\sqrt{T/\mu}$. The magnitude of transverse force divided by transverse particle velocity in one travelling wave is $Z=T/c=\sqrt{T\mu}$. This follows by differentiating $y=f(x-ct)$: $y_t=-cy_x$. Direction matters for the signed relation. Impedance and propagation speed use the same parameters in different combinations.

## 2. Match at a massless knot

Take an incident right-moving sinusoid on string one, a reflected left-moving wave of amplitude $r$ times the incident amplitude, and a transmitted right-moving wave of amplitude $t$. The frequency is common because the boundary is stationary. Displacement continuity gives $1+r=t$ and transverse force balance gives $Z_1(1-r)=Z_2t$ after cancelling the common frequency factor. For a finite point mass the net force instead supplies its acceleration, changing the matching equations.

## 3. Solve for amplitudes

Solving yields $r=(Z_1-Z_2)/(Z_1+Z_2)$ and $t=2Z_1/(Z_1+Z_2)$. With a heavier outgoing string at the same tension, $r<0$ gives an inverted returned displacement. The limits $Z_2\to\infty$ and $Z_2\to0$ recover fixed- and free-end reflection signs. These are displacement amplitudes. A force or acoustic-pressure reflection coefficient can carry the opposite sign because the reflected force–velocity relation reverses.

## 4. Check energy conservation

Instantaneous rightward power carried across a string section is $-Ty_x y_t$. Averaging a travelling harmonic wave of displacement amplitude $A$ gives $Z\omega^2|A|^2/2$. The power coefficients are $R=|r|^2$, $\mathcal T=(Z_2/Z_1)|t|^2$. Substitution gives $R+\mathcal T=[(Z_1-Z_2)^2+4Z_1Z_2]/(Z_1+Z_2)^2=1$ for lossless propagation. Equal impedances give complete transmission at this ideal interface.

## 5. Other waves and other variables

At normal incidence on a fluid boundary, acoustic pressure and normal particle velocity are continuous in the ideal linear model. Writing $Z_a=\rho c$, the progressive-wave pressure-to-velocity ratio changes sign for the reflected wave, giving pressure coefficient $(Z_2-Z_1)/(Z_1+Z_2)$. A coupling layer can reduce reflection at a large mismatch. In a nonmagnetic transparent optical medium the ratio of electric to magnetic field magnitudes is $Z_0/n$, so the electric-field reflection from index $n_i$ to $n_j$ is $(n_i-n_j)/(n_i+n_j)$.

## 6. Add a film

Put a lossless nonmagnetic film of index $n_f$ and thickness $d$ between incident and substrate indices $n_0,n_s$. With vacuum wavelength $\lambda$, one pass adds phase $\delta=2\pi n_fd/\lambda$. Sum the directly reflected field and repeated round trips. Using $r_{ij}=(n_i-n_j)/(n_i+n_j)$, $r_{ji}=-r_{ij}$ and $t_{ij}t_{ji}=1-r_{ij}^2$ reduces the geometric series to $r=(r_{0f}+r_{fs}e^{2i\delta})/(1+r_{0f}r_{fs}e^{2i\delta})$. Reversing the time convention conjugates the phase without changing reflectance.

## 7. Quarter-wave matching

For $n_fd/\lambda=1/4$ the round-trip phase factor is $-1$. The reflected field vanishes precisely when $r_{0f}=r_{fs}$ for these real, positive indices. Cross-multiplying gives $n_f^2=n_0n_s$. At a half wave the factor is $+1$ and the reflectance equals the bare-interface value. This is wavelength- and angle-dependent interference. It differs from a single matched interface, whose reflection vanishes without a thickness phase.

## 8. A second calculation by matrices

Use units with optical admittance $n$ and the field vector $(E,H)$. A uniform film's characteristic matrix has diagonal entries $\cos\delta$ and off-diagonal entries $i\sin\delta/n_f$, $i n_f\sin\delta$ in one consistent phase convention. Multiply it by $(1,n_s)$ at the substrate to obtain input admittance $Y=H/E$. The front reflectance is $|(n_0-Y)/(n_0+Y)|^2$. In the quarter-wave limit this gives $Y=n_f^2/n_s$, independently recovering the match.

## 9. Reproduce both junctions

The script tests a string with $Z_1=1,Z_2=4$, giving displacement reflection $-0.6$ and transmission $0.4$. Its flux fractions are $0.36$ and $0.64$. For the optical example $n_0=1,n_s=2.25$ the bare reflectance is $0.147929$. At quarter-wave thickness the index $1.5$ gives zero, while $1.2$ leaves $0.048186$. The code compares the characteristic matrix with the summed complex-amplitude formula before reporting power.

## 12. Connections

<Ref to="physics/waves/waves-on-a-string">Waves on a string</Ref> establishes the speed and transverse energy flux needed for the junction.

## Further reading

French, *Vibrations and Waves*, treats string junctions. Hecht, *Optics*, develops Fresnel coefficients and single-film interference.
