# Heat engines, refrigerators and cycles

## 1. A periodic working substance

Let $Q_h,Q_c$ denote positive magnitudes of the heat taken from the hot reservoir and rejected to the cold reservoir in engine mode. Let $W$ be work delivered to the outside. The first law over a cycle gives $W=Q_h-Q_c$, since the working substance returns to its original internal energy. This convention fixes the directions of all three transfers.

## 2. The entropy inequality

**Carnot bound.** Any cyclic engine exchanging heat only with reservoirs at fixed absolute temperatures $T_h>T_c>0$ satisfies $\eta\le1-T_c/T_h$. The hot bath loses entropy $Q_h/T_h$, the cold one gains $Q_c/T_c$, and the device has zero net entropy change. The second law therefore requires $\Sigma=Q_c/T_c-Q_h/T_h\ge0$. Rearranging and substituting $W/Q_h$ proves the bound. Equality requires zero total entropy production.

## 3. Constructing the reversible cycle

Let the working substance absorb entropy $\Delta S$ during a reversible isothermal expansion at $T_h$. Insulate it and expand reversibly until it reaches $T_c$ at the same entropy. Compress it isothermally at $T_c$ until its entropy returns to its original value, then compress it adiabatically back to its starting state. The heat magnitudes are $Q_h=T_h\Delta S$ and $Q_c=T_c\Delta S$. A reversible adiabat has zero entropy change. Insulation alone does not guarantee that for an irreversible process.

## 4. What the diagram measures

On a reversible path, $\delta Q_{\rm rev}=T\,dS$. Thus the oriented area under a path in a $T,S$ diagram measures heat. Around the Carnot rectangle the net area is $(T_h-T_c)\Delta S$. On a quasistatic pressure–volume diagram mechanical expansion work is $\int p\,dV$ when the external pressure matches the working-fluid pressure. The two enclosed areas can give the same cycle work while individual path segments represent different physical quantities.

## 5. Three other cycles

In an ideal air-standard Otto cycle, reversible adiabatic compression and expansion connect two constant-volume heat exchanges. The ideal Diesel cycle replaces the constant-volume heat addition by approximately constant-pressure addition. In a simple Rankine cycle, a pump compresses liquid, a boiler evaporates it, a turbine produces work and a condenser returns the vapour to liquid. These paths match different working substances and hardware. Compare efficiencies only with comparable reservoir temperatures and a consistent accounting boundary.

## 6. A leak with solvable losses

Put a reversible core carrying $\Delta S$ beside a conductor delivering $q$ from hot to cold each cycle. The engine now draws $T_h\Delta S+q$ and rejects $T_c\Delta S+q$. The core still delivers $(T_h-T_c)\Delta S$. The total entropy production is $q(1/T_c-1/T_h)$. A reduction in efficiency here does not require a change in the core trajectory. The lab’s leak slider specifies $q/(T_c\Delta S)$.

## 7. Refrigeration and heating

In refrigerator mode use $Q_c$ for net heat removed from the cold bath, $Q_h$ for net heat delivered to the hot bath and $W$ for input work. The first law gives $Q_h=Q_c+W$. The second law gives $Q_h/T_h-Q_c/T_c\ge0$. Substitution yields $\mathrm{COP}_{\rm cool}=Q_c/W\le T_c/(T_h-T_c)$, with $\mathrm{COP}_{\rm heat}=1+\mathrm{COP}_{\rm cool}$. A positive COP can exceed unity because the numerator includes energy transported from a reservoir.

## 8. Temperatures and power

Use kelvins in every temperature ratio. Reducing the temperature lift raises the reversible cooling COP, but the singular equal-temperature limit does not imply an arbitrarily large cooling rate. The bounds concern energy per cycle. Finite-rate heat exchange usually needs temperature differences and produces entropy, and devices have finite conductance, displacement and operating speed.

## 9. Run the energy audit

The Playground simulation uses hot and cold baths at 500 K and 300 K, and entropy transfer 1 J/K per core cycle. With no leak it yields 200 J of work and engine efficiency 0.4000. Adding a 75 J leak lowers efficiency to 0.3478 while producing 0.1000 J/K of entropy. Run backwards with that same leak, the net cooling COP falls from 1.5000 to 1.1250. The script verifies both first-law balances numerically.

## 12. Connections

<Ref to="physics/thermal/laws-of-thermodynamics">The first and second laws</Ref> fix the cycle energy balance and constrain the sign of total entropy production. Their combination gives the efficiency bound without any microscopic model of the working fluid.

## Further reading

Schroeder, *An Introduction to Thermal Physics*, chapter 4, develops reversible bounds and real refrigerator and engine cycles.
