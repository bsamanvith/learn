# Circuits

## 1. Lumped elements

Represent each wire junction by a single potential and each component by its terminal law. This approximation is useful when propagation delays and unintended magnetic flux through loops are negligible at the operating frequencies. An ideal resistor obeys $v=Ri$ with current entering its positive terminal. Charge conservation gives Kirchhoff's current law at a junction whose net stored charge is negligible. Summing potential differences around a closed loop telescopes to zero. Induced emfs or specified source voltages must be represented explicitly.

## 2. Assemble a conductance matrix

For each resistor of conductance $g=1/R$ connecting $i,j$, current leaving $i$ is $g(v_i-v_j)$. Adding these currents gives $Lv=s$, where $s$ is current injected from outside. Each edge adds $g$ to both diagonal entries and $-g$ to the two off-diagonal entries. A prescribed voltage node has known potential and its contribution moves to the right-hand side. Conductances add when edges share endpoints.

## 3. Existence and a reference

For an unoriented resistor network the identity $v^\mathsf{T}Lv=\sum_{ij\,\mathrm{edges}}g_{ij}(v_i-v_j)^2$ follows by grouping the two contributions per edge. With positive conductances its nullspace comprises the constants on each connected component. Net external injection must sum to zero in an isolated connected network. Pinning a reference removes the constant null vector and gives a positive-definite reduced matrix, so the node potentials are unique.

## 4. A bridge you can solve

Call the left and right midpoints $a,b$. In the explorer resistances are in kilohms and the top supply is $s$ volts. Let $g$ be the numerical conductance of the upper-right arm in millisiemens. The two equations are $3a-b=s$ and $-a+(2+g)b=gs$. Solving gives $a=s(2+2g)/(5+3g)$ and $b=s(1+3g)/(5+3g)$. The middle arm carries $a-b$ milliamperes left to right. When $g=1$, $a=b=s/2$ for every supply voltage.

## 5. Power balance

Each resistor consumes $vi=i^2R=(\Delta v)^2/R$. Multiply each node balance by its node potential and add. Internal contributions combine to give the sum of dissipated powers. External currents contribute the power supplied at the terminals. The NumPy model evaluates these two sides independently. With a one-volt supply and a two-kilohm upper-right arm the midpoint voltages are $0.461538$ and $0.384615$ V, giving $0.076923$ mA through the middle arm.

## 6. Capacitor charging

For a capacitor, $q=CV_C$ and $i=C\dot V_C$ at constant capacitance. A constant source $s$ applied through $R$ gives $RC\dot V_C=s-V_C$. The difference from equilibrium solves a homogeneous first-order equation, so $V_C(t)=s+[V_C(0)-s]e^{-t/(RC)}$. An initially uncharged capacitor reaches $0.632121$ of its final voltage after one time constant in the script. Stored energy is $\int_0^q (q'/C)dq'=CV_C^2/2$.

## 7. Inductor response

With current entering the voltage-positive terminal an ideal linear inductor obeys $v_L=L\dot i$. A series step gives $L\dot i+Ri=s$, hence $i(t)=s/R+[i(0)-s/R]e^{-Rt/L}$. Finite voltage allows finite rate of change of current. The magnetic energy follows by integrating $i v_L=L i\dot i$ to get $Li^2/2$. A finite current similarly makes an ideal capacitor's voltage continuous.

## 8. Sinusoidal steady state

Use complex amplitudes whose physical signals are real parts. The impedances are $R$, $i\omega L$ and $1/(i\omega C)$ for a resistor, inductor and capacitor respectively. For a series RLC circuit the imaginary terms cancel at $\omega_0=1/\sqrt{LC}$. The script's $0.04$ H, $10^{-4}$ F and $10$ ohm example gives $\omega_0=500$ rad/s and a total impedance of $10$ ohms. The capacitor and inductor voltages can be nonzero at series resonance.

## 9. Choose the right description

For DC steady state with bounded voltage and current, an ideal capacitor passes no current and an ideal inductor has no voltage drop. For a switching transient keep their stored states and solve a differential equation. For a sinusoidal steady state solve at the drive frequency using impedances. Kirchhoff balances are shared by all three descriptions, while the component laws and initial conditions determine what is measurable.

## 12. Connections

<Ref to="physics/em/fields-and-gauss">Fields and Gauss’s law</Ref> connects charge to the field underlying terminal voltages. <Ref to="math/linalg/systems-and-elimination">Systems and elimination</Ref> gives the algebra of simultaneous node balances. The quadratic form connects to <a href="/math/discrete/spectral-graph-theory/">spectral graph theory</a>.

## Further reading

Purcell and Morin develop current, induction and circuits. Horowitz and Hill use resistor dividers and reactive elements to analyse practical signals. Feynman gives the frequency-domain construction. [AC circuits](https://www.feynmanlectures.caltech.edu/II_22.html)
