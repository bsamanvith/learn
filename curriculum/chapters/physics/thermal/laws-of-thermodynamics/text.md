# The laws of thermodynamics

## 1. What a thermometer compares

The zeroth law states that mutual thermal equilibrium defines an equivalence relation: two systems separately in equilibrium with a third share a temperature. A thermometer uses a reproducible property of that third system. A finite thermometer can disturb a small sample; the common reading is the equilibrium value of the combined system.

## 2. Energy and process variables

Choose $Q>0$ for heat entering the system and $W>0$ for work done by it. For equilibrium endpoints, $\Delta U=Q-W$. Internal energy is a state function. Heat and work are transfers depending on the path, so they are written $\delta Q$ and $\delta W$. For a moving piston, boundary work is $\int p_{\rm ext}dV$; the gas pressure may replace the external one in the reversible limit. Free expansion against vacuum has zero such work.

## 3. A calorimetry balance

For isolated blocks with constant capacities $C_h,C_c>0$, negligible interface energy and no mechanical work, $C_h(T_f-T_{h0})+C_c(T_f-T_{c0})=0$. Solving gives $T_f=(C_hT_{h0}+C_cT_{c0})/(C_h+C_c)$. The first law fixes this possible common endpoint, but does not give the time to reach it. It also does not forbid a transfer that would increase the temperature difference.

## 4. A kinetic model for contact

Suppose each block stays internally equilibrated and the heat flow rate is $P=K(T_h-T_c)$ with constant conductance $K>0$. Then $\dot T_h=-P/C_h$ and $\dot T_c=P/C_c$. Subtracting gives $\dot{\Delta T}=-\Delta T/\tau$ with $\tau=[K(1/C_h+1/C_c)]^{-1}$. This transport law is an additional model. The first and second laws constrain it without fixing $K$.

## 5. Entropy and finite reservoirs

For each block the entropy change between equilibrium states follows from integrating $C\,dT/T$ along a reversible reference path. Thus $\Delta S_{\rm pair}=C_h\log(T_h/T_{h0})+C_c\log(T_c/T_{c0})$. During exchange its derivative is $K(T_h-T_c)(1/T_c-1/T_h)=K(T_h-T_c)^2/(T_hT_c)\ge0$. At fixed total energy, setting the first variation of $S_h+S_c$ to zero gives equal inverse temperatures, and its second variation is negative for positive heat capacities. The entropy maximum therefore reproduces the equilibrium condition.

## 6. Following an ideal gas

For a classical ideal gas with $f$ active quadratic terms per particle, $U=fNk_BT/2$ up to a constant as long as $f$ stays fixed. For monatomic gas $f=3$. Along an isothermal expansion $\Delta U=0$, while reversible work and heat input both equal $Nk_BT\log(V_f/V_i)$. In an adiabatic free expansion of the same ideal gas the temperature also stays fixed, yet $Q=W=0$. Its entropy change is the same as along the reversible isothermal route between the same endpoints. For the irreversible route $\Delta S$ cannot be calculated as the actual heat divided by temperature.

## 7. Engines as a consequence

**Carnot inequality.** Consider only two baths and a working medium returning to its initial state each cycle. Positive heat magnitudes $Q_h,Q_c$ enter from hot and leave to cold. The first law gives work $W=Q_h-Q_c$. The second law for the universe gives $Q_c/T_c-Q_h/T_h\ge0$, hence $W/Q_h\le1-T_c/T_h$. These temperatures are absolute and constant. For a finite cooling reservoir apply the entropy balance with the varying temperature; substituting an initial temperature throughout can give a wrong limit.

## 8. Potentials and constraints

At fixed $T,V,N$ with a single bath and no other work, $\Delta S_{\rm tot}=\Delta S-\Delta U/T=-\Delta F/T\ge0$ for $F=U-TS$ between states at the bath temperature. If boundary pressure is fixed and only pressure–volume work occurs, the analogous inequality uses $G=U+pV-TS$. Equilibrium minimises the appropriate potential subject to the constraints. The third law adds a low-temperature reference: for a perfect crystal with a unique ground state the entropy tends to zero as absolute temperature tends to zero. Ground-state degeneracy needs separate accounting.

## 9. Verify the contact experiment

For initial temperatures 400 K and 280 K and capacities 200 and 100 J/K the common final temperature is 360 K. The script computes a final entropy increase of 4.0593 J/K and explicitly verifies the energy balance at each sampled time. A conductance of 2 W/K gives a time constant of 33.3333 s. At one time constant the block temperatures are 374.715 and 330.570 K. Changing the conductance affects these trajectories in seconds while preserving the endpoints.

## 12. Connections

<Ref to="physics/mechanics/energy-and-momentum">Mechanical energy and momentum</Ref> supply the energy-accounting principle. Thermodynamics includes internal degrees of freedom and adds an entropy condition on which processes occur spontaneously.

## Further reading

Schroeder, *An Introduction to Thermal Physics*, chapters 1–5, develops energy, entropy, heat engines and free energies. Blundell and Blundell, *Concepts in Thermal Physics*, gives complementary treatments of reversible processes and thermodynamic potentials.
