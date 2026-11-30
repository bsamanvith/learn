# Doppler effect and shock waves

## 1. Emission time and arrival time

Work in the rest frame of a uniform medium, with nondispersive wave speed $c$. For a stationary receiver at $x_r$ and an emission from $x_s(t_e)$, arrival time is $t_a=t_e+|x_r-x_s(t_e)|/c$. This separates the emission clock from propagation delay. There is a single monotone arrival sequence for a subsonic source on one side of the receiver. Changing distance during successive emission periods changes the measured period.

## 2. Approaching and receding sources

Let the source move at constant speed $u<c$ along a line towards a stationary receiver, emitting every $T_0=1/f_0$. The earlier front moves $cT_0$ while the source covers $uT_0$. The forward wavelength is $(c-u)T_0$; behind it the spacing is $(c+u)T_0$. Dividing $c$ by each spacing gives $f_{\rm front}=f_0/(1-u/c)$ and $f_{\rm rear}=f_0/(1+u/c)$. These formulas presume the receiver remains on the corresponding side over the measured interval.

## 3. A moving receiver

For subsonic collinear propagation take $u_s>0$ when the source approaches the receiver and $u_r>0$ when the receiver moves towards the source. The receiver meets incident fronts at speed $c+u_r$ while their spacing is $(c-u_s)/f_0$. Hence $f_r=f_0(c+u_r)/(c-u_s)$. Distinguish the velocities relative to the medium. Both objects moving at the same velocity have unchanged mutual frequency for collinear propagation in this model, with the signs chosen accordingly.

## 4. The envelope of old fronts

At the chosen present time put the source at the origin and its velocity along $+x$. A pulse of age $a$ is a circle of radius $ca$ centred at $(-ua,0)$. If $u>c$ the origin is outside that circle. Draw a tangent from it. The radius to the contact point is perpendicular to the ray, making a right triangle with hypotenuse $ua$ and opposite side $ca$. Thus $\sin\theta=c/u=1/M$ for the half-angle measured from the backwards track. Every age gives the same angle, hence a common envelope.

## 5. What the geometric model measures

At $M=1$ the ideal circles meet at the current source. At $M<1$ every old circle encloses the source, so no external tangent from that point exists. This construction concerns characteristics and the location of a disturbance envelope for infinitesimal signals. A finite fluid shock is a discontinuity governed by conservation of mass, momentum and energy and an admissibility condition on entropy. Its detailed jump and thickness are beyond the kinematic diagram. Inferring amplitude from a Mach-angle sketch alone is underdetermined.

## 6. Echoes and radial motion

As a simple application let a stationary sound transmitter also receive an echo from an ideal reflector approaching radially at speed $u\ll c$. It first acts as a receiver, multiplying the incident frequency by $(c+u)/c$. The reflected signal propagating back to the transmitter acquires the moving-source factor $c/(c-u)$. The resulting ratio $(c+u)/(c-u)\simeq1+2u/c$ is sensitive to the radial component. This is a model of frequency measurement, not a full description of real scattering or signal processing.

## 7. Light and astronomical redshift

Light in vacuum has no preferred material rest frame. For a longitudinal receding emitter with relative speed $\beta c$, special relativity gives $f_{\rm obs}/f_{\rm emit}=\sqrt{(1-\beta)/(1+\beta)}$. Measured redshift is $1+z=\lambda_{\rm obs}/\lambda_{\rm emit}$. At small relative speeds the local Doppler result is $z\simeq v_r/c$. Cosmological expansion also changes wavelength with the scale factor; inferring a peculiar velocity or cosmological distance requires distinguishing these contributions.

## 8. A moving tone on an offset path

For a stationary observer off the source's straight track, differentiate the retarded-time equation. If $\hat n$ points from the emission point to the observer, then $dt_a/dt_e=1-\hat n\cdot v_s/c$. Consequently $f_{\rm obs}=f_0/(1-\hat n\cdot v_s/c)$ locally for a subsonic source and slowly sampled phase. The relevant direction is set by the emission event. A changing line of sight generally makes the observed pitch change smoothly even at constant source speed.

## 9. Reproduce the wavefront train

The script computes arrival times of equally spaced emissions at fixed receivers on each side. At $M=0.4$ the frequency ratios are $1.666667$ forward and $0.714286$ rearward. At $M=2$ the tangent half-angle is $30$ degrees. The independent numerical check verifies that a contact point lies on its wavefront and that the tangent is orthogonal to the local radius. Changing the number of displayed circles alters the history shown while leaving the angle fixed.

## 12. Connections

<Ref to="physics/waves/waves-on-a-string">Waves on a string</Ref> relates wave speed, wavelength and source frequency in a medium.

## Further reading

French, *Vibrations and Waves*, treats propagating waves in material media. OpenStax derives the wavefront geometry in *University Physics*, volume 1. [Shock waves and the Mach angle](https://openstax.org/books/university-physics-volume-1/pages/17-8-shock-waves)
