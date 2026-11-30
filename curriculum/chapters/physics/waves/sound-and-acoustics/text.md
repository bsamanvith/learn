# Sound and acoustics

## 1. Linearised acoustics

Let a quiescent uniform fluid of density $\rho_0$ have small pressure perturbation $p'$, density perturbation $\rho'$ and longitudinal velocity $v$. In one dimension mass conservation gives $\partial_t\rho'+\rho_0\partial_xv=0$. Euler's equation gives $\rho_0\partial_t v=-\partial_xp'$. For rapid small changes with negligible heat exchange, $p'=c^2\rho'$, where $c^2=(\partial p/\partial\rho)_s$ at fixed specific entropy. Combining the equations gives $p'_{tt}=c^2p'_{xx}$.

## 2. Sound speed and medium motion

For an ideal gas under adiabatic changes $p\rho^{-\gamma}$ is constant, so $c^2=\gamma p_0/\rho_0=\gamma R_{\rm specific}T$. The script uses dry-air ideal-gas constants and obtains about $343.232\ \mathrm{m/s}$ at $20^\circ\mathrm C$. This is propagation speed relative to still air. Particle velocity is an oscillatory disturbance and is typically much smaller under the small-signal approximation. Humidity, temperature gradients and background flow can alter an actual measurement.

## 3. Energy flow

The acoustic energy density to quadratic order is $\rho_0v^2/2+p'^2/(2\rho_0 c^2)$. Multiplying the momentum and pressure equations by $v$ and $p'/(\rho_0c^2)$ respectively gives a conservation law with instantaneous flux $p'v$. A right-moving plane wave in a lossless medium obeys $p'=\rho_0 c v$. Its mean intensity is therefore $p_{\rm rms}^2/(\rho_0c)$. A standing wave can have appreciable pressure and zero net time-averaged flux, so that progressive-wave formula is not an all-purpose intensity meter.

## 4. Levels are ratios

Define $L_I=10\log_{10}(I/I_{\rm ref})$ for positive intensity. Multiplying intensity by ten adds ten decibels, while doubling it adds about $3.01030$ dB. With the same medium and progressive-wave impedance, doubling RMS pressure quadruples intensity and adds $6.02060$ dB. An absolute reported level needs its reference quantity and measurement conditions. Two independent equal-intensity sources add in mean intensity, whereas coherent pressures can interfere.

## 5. End conditions

At an ideal open end the acoustic pressure perturbation is approximately zero relative to the surrounding pressure. At a rigid end normal particle velocity vanishes. Euler's equation then gives $\partial_x p'=0$ there. Actual open ends radiate and carry an effective length correction. A string with fixed ends has displacement nodes, but acoustic pipe nodes depend on whether pressure or velocity is being described.

## 6. Pipe modes

Seek $p'(x,t)=P(x)\cos\omega t$, giving $P''+k^2P=0$ and $k=\omega/c$. For open ends at $0,L$, $P=\sin(n\pi x/L)$ up to scale and $f_n=nc/(2L)$ for positive integers $n$. With the left rigid and right open, $P=\cos[(n-\tfrac12)\pi x/L]$, hence $f_n=(2n-1)c/(4L)$. From Euler's equation velocity varies as $-P'(x)\sin\omega t$. Normalising each field separately compares its nodes and sign structure without suggesting equal pressure and velocity units.

## 7. A reverberant room

In a well-mixed diffuse room the mean wall-incident energy flux is $cw/4$ for volume energy density $w$. This follows by averaging the normal velocity component over an isotropic incoming hemisphere. Let $A=\sum_i\alpha_i S_i$ be equivalent absorption area and $V$ the volume. Balancing wall losses gives $V\dot w=-(cA/4)w$. A drop of 60 dB in energy is a factor $10^{-6}$, so $T_{60}=24\ln(10)V/(cA)$. This Sabine result assumes a sufficiently diffuse field, modest absorption and approximately exponential decay. Individual low-frequency room modes can depart strongly from it.

## 8. Interference in listening

A second pressure field can lower the pressure locally where it arrives with suitable amplitude and opposite phase. In a headphone the nearby error sensor and limited listening region make this practical over a band. Elsewhere the same secondary field may add instead, and delay matters at higher frequencies. This is superposition of pressures at selected points. It does not imply destruction of acoustic energy everywhere in a room.

## 9. Reproduce the spectrum

The NumPy script discretises the pressure wave operator with an antisymmetric ghost pressure for an open end and a symmetric one for a rigid end. At length one metre the analytical fundamentals are $171.616$ Hz and $85.808$ Hz for the two open and one rigid cases respectively. It checks four computed modes against both spectra. A separate diffuse-room example with volume $180\ \mathrm{m^3}$ and absorption area $30\ \mathrm{m^2}$ gives $T_{60}=0.96603$ s. Neither model includes instrument-bore end corrections or a detailed room geometry.

## 12. Connections

<Ref to="physics/waves/waves-on-a-string">Waves on a string</Ref> supplies the standing-wave construction. In a pipe the acoustic pressure and velocity satisfy different boundary conditions.

## Further reading

French, *Vibrations and Waves*, develops wave energy and normal modes. OpenStax, *University Physics*, volume 1, describes the musical consequences of pipe boundary conditions. [Normal Modes of a Standing Sound Wave](https://openstax.org/books/university-physics-volume-1/pages/17-4-normal-modes-of-a-standing-sound-wave)
