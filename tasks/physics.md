# Physics: task ledger

Workstream: physics chapters in `curriculum/chapters/physics/**`. Written by the "Write physics" content thread. Last updated 2026-11-30.

**How to use this file.** Pick an `open` task and set it to `in-progress` with the date in the same PR as your first commit for it. Set it to `done` when the PR that finishes it merges. Add new rows at the end, with the next free id. The topic order and the full list of chapters is in the doc "Physics: the complete topic map" (https://claude.ai/artifact/EzXirE1d1hFwLcgHMutuEb). Done so far: 12 chapters written (boltzmann-distribution, partition-functions, random-walks, brownian-motion, langevin, kinematics-and-newton, energy-and-momentum, oscillators, least-action, hamiltonian, hamiltonian-monte-carlo, noether), 151 stubs mapped (PR #37).

## Tasks

| id | status | what (chapter ids / files) | next step | updated | owner | pr |
| --- | --- | --- | --- | --- | --- | --- |
| PHY-001 | done | `physics/mechanics/orbits` | none | 2026-11-30 | Physics ledger | [#127](https://github.com/bsamanvith/learn/pull/127) |
| PHY-002 | done | `physics/mechanics/rigid-bodies` | none | 2026-11-30 | Physics ledger | [#136](https://github.com/bsamanvith/learn/pull/136) |
| PHY-003 | open | `physics/mechanics/dimensional-analysis` | Reuse the draft simulation `sims/similarity.py`. Write the chapter (Buckingham π, scaling laws, scaling in ML). | 2026-12-03 |
| PHY-004 | open | `physics/stochastic/time-reversal` | Reuse the draft simulation `sims/reverse_ou.py`. Write the chapter (detailed balance, fluctuation theorems, time reversal of diffusions as used in diffusion models). | 2026-12-03 |
| PHY-005 | done | Thermodynamics and statistical mechanics (part 1): `physics/thermal/blackbody-radiation`, `physics/thermal/ensembles`, `physics/thermal/entropy-and-arrow-of-time`, `physics/thermal/heat-engines`, `physics/thermal/ideal-gas` | none | 2026-11-30 | Physics ledger | [#142](https://github.com/bsamanvith/learn/pull/142) |
| PHY-006 | done | Thermodynamics and statistical mechanics (part 2): `physics/thermal/information-and-thermodynamics`, `physics/thermal/ising-model`, `physics/thermal/kinetic-theory`, `physics/thermal/laws-of-thermodynamics`, `physics/thermal/mean-field` | none | 2026-11-30 | Physics ledger | [#147](https://github.com/bsamanvith/learn/pull/147) |
| PHY-007 | done | Thermodynamics and statistical mechanics (part 3): `physics/thermal/non-equilibrium-thermodynamics`, `physics/thermal/phase-transitions`, `physics/thermal/quantum-statistics`, `physics/thermal/renormalisation-group`, `physics/thermal/spin-glasses` | none | 2026-11-30 | Physics ledger | [#151](https://github.com/bsamanvith/learn/pull/151) |
| PHY-008 | done | Thermodynamics and statistical mechanics (part 4): `physics/thermal/statistical-mechanics-of-learning`, `physics/thermal/thermodynamic-potentials` | none | 2026-11-30 | Physics ledger | [#153](https://github.com/bsamanvith/learn/pull/153) |
| PHY-009 | done | Waves and optics (part 1): `physics/waves/coherence-and-lasers`, `physics/waves/dispersion-and-group-velocity`, `physics/waves/doppler-and-shocks`, `physics/waves/fourier-analysis-of-waves`, `physics/waves/fourier-optics` | none | 2026-11-30 | Physics ledger | [#155](https://github.com/bsamanvith/learn/pull/155) |
| PHY-010 | done | Waves and optics (part 2): `physics/waves/geometric-optics`, `physics/waves/interference-and-diffraction`, `physics/waves/metamaterials`, `physics/waves/nonlinear-and-quantum-optics`, `physics/waves/optical-instruments` | none | 2026-11-30 | Physics ledger | [#157](https://github.com/bsamanvith/learn/pull/157) |
| PHY-011 | done | Waves and optics (part 3): `physics/waves/reflection-and-impedance`, `physics/waves/solitons`, `physics/waves/sound-and-acoustics`, `physics/waves/waves-in-2d-and-3d`, `physics/waves/waves-in-random-media` | none | 2026-11-30 | Physics ledger | [#160](https://github.com/bsamanvith/learn/pull/160) |
| PHY-012 | done | Waves and optics (part 4): `physics/waves/waves-on-a-string` | none | 2026-11-30 | Physics ledger | [#161](https://github.com/bsamanvith/learn/pull/161) |
| PHY-013 | done | Electromagnetism (part 1): `physics/em/circuits`, `physics/em/coulombs-law`, `physics/em/current-and-resistance`, `physics/em/dielectrics`, `physics/em/electrostatics-with-boundaries` | none | 2026-11-30 | Physics ledger | [#162](https://github.com/bsamanvith/learn/pull/162) |
| PHY-014 | done | Electromagnetism (part 2): `physics/em/em-waves`, `physics/em/fields-and-gauss`, `physics/em/gauge-invariance`, `physics/em/induction`, `physics/em/light` | none | 2026-11-30 | Physics ledger | [#163](https://github.com/bsamanvith/learn/pull/163) |
| PHY-015 | done | Electromagnetism (part 3): `physics/em/magnetic-fields`, `physics/em/magnetic-materials`, `physics/em/maxwell`, `physics/em/potential-and-capacitance`, `physics/em/radiation-and-antennas` | none | 2026-11-30 | Physics ledger | [#164](https://github.com/bsamanvith/learn/pull/164) |
| PHY-016 | done | Electromagnetism (part 4): `physics/em/relativistic-electrodynamics`, `physics/em/waveguides-and-cavities` | none | 2026-11-30 | Physics ledger | [#165](https://github.com/bsamanvith/learn/pull/165) |
| PHY-017 | done | Quantum mechanics (part 1): `physics/quantum/angular-momentum`, `physics/quantum/decoherence`, `physics/quantum/density-matrices`, `physics/quantum/entanglement`, `physics/quantum/hydrogen-atom` | none | 2026-11-30 | Physics ledger | [#166](https://github.com/bsamanvith/learn/pull/166) |
| PHY-018 | done | Quantum mechanics (part 2): `physics/quantum/identical-particles`, `physics/quantum/interpretations`, `physics/quantum/operators-and-measurement`, `physics/quantum/path-integrals`, `physics/quantum/perturbation-theory` | none | 2026-11-30 | Physics ledger | [#167](https://github.com/bsamanvith/learn/pull/167) |
| PHY-019 | done | Quantum mechanics (part 3): `physics/quantum/quantum-computing`, `physics/quantum/quantum-error-correction`, `physics/quantum/quantum-harmonic-oscillator`, `physics/quantum/quantum-information`, `physics/quantum/quantum-machine-learning` | none | 2026-12-02 | Physics ledger | [#168](https://github.com/bsamanvith/learn/pull/168) |
| PHY-020 | open | Quantum mechanics (part 4): `physics/quantum/quantum-revolution`, `physics/quantum/relativistic-quantum-mechanics`, `physics/quantum/scattering-theory`, `physics/quantum/schrodinger`, `physics/quantum/spin-and-qubits` | Four chapters are written in #169. Finish the spin and qubits chapter. | 2026-12-03 | none | [#169](https://github.com/bsamanvith/learn/pull/169) |
| PHY-021 | open | Quantum mechanics (part 5): `physics/quantum/states-as-vectors`, `physics/quantum/symmetry-in-quantum-mechanics`, `physics/quantum/time-dependent-perturbation`, `physics/quantum/variational-and-wkb`, `physics/quantum/wave-mechanics-in-1d` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-022 | open | Relativity (part 1): `physics/relativity/black-hole-thermodynamics`, `physics/relativity/black-holes`, `physics/relativity/curvature`, `physics/relativity/einstein-equations`, `physics/relativity/four-vectors` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-023 | open | Relativity (part 2): `physics/relativity/gravitational-waves`, `physics/relativity/gravity`, `physics/relativity/lorentz-transformations`, `physics/relativity/relativistic-astrophysics`, `physics/relativity/relativity-in-practice` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-024 | open | Relativity (part 3): `physics/relativity/special-relativity` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-025 | open | Fluids and continua (part 1): `physics/fluids/boundary-layers`, `physics/fluids/compressible-flow`, `physics/fluids/computational-fluid-dynamics`, `physics/fluids/elasticity`, `physics/fluids/fluid-kinematics` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-026 | open | Fluids and continua (part 2): `physics/fluids/fluid-statics`, `physics/fluids/geophysical-flows`, `physics/fluids/ideal-flow-and-bernoulli`, `physics/fluids/instabilities`, `physics/fluids/navier-stokes` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-027 | open | Fluids and continua (part 3): `physics/fluids/reynolds-number`, `physics/fluids/soft-matter`, `physics/fluids/turbulence`, `physics/fluids/vorticity` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-028 | open | Mathematical foundations for physics (part 1): `physics/foundations/computational-physics`, `physics/foundations/data-analysis-and-error`, `physics/foundations/differential-geometry-for-physics`, `physics/foundations/greens-functions`, `physics/foundations/group-theory-for-physicists` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-029 | open | Mathematical foundations for physics (part 2): `physics/foundations/perturbation-and-asymptotics`, `physics/foundations/special-functions`, `physics/foundations/tensors-and-index-notation`, `physics/foundations/vector-calculus-for-physics`, `physics/foundations/vectors-and-coordinates` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-030 | open | Analytical mechanics (deeper): `physics/analytical/canonical-transformations`, `physics/analytical/chaos`, `physics/analytical/integrable-systems-and-kam`, `physics/analytical/nonholonomic-systems`, `physics/analytical/small-oscillations` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-031 | open | Mechanics (remaining) (part 1): `physics/mechanics/celestial-mechanics`, `physics/mechanics/classical-scattering`, `physics/mechanics/friction-and-drag`, `physics/mechanics/non-inertial-frames`, `physics/mechanics/robotics-mechanics` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-032 | open | Mechanics (remaining) (part 2): `physics/mechanics/systems-of-particles` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-033 | open | Condensed matter (part 1): `physics/condensed/band-theory`, `physics/condensed/crystals`, `physics/condensed/magnetism-in-solids`, `physics/condensed/ml-for-materials`, `physics/condensed/phonons` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-034 | open | Condensed matter (part 2): `physics/condensed/semiconductors`, `physics/condensed/strongly-correlated-systems`, `physics/condensed/superconductivity`, `physics/condensed/superfluidity`, `physics/condensed/topological-matter` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-035 | open | Atomic, molecular and optical: `physics/amo/laser-cooling`, `physics/amo/light-matter-interaction`, `physics/amo/molecules`, `physics/amo/multi-electron-atoms`, `physics/amo/precision-measurement` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-036 | open | Nuclear and particle (part 1): `physics/nuclear/beyond-the-standard-model`, `physics/nuclear/detectors-and-accelerators`, `physics/nuclear/fission-and-fusion`, `physics/nuclear/ml-in-particle-physics`, `physics/nuclear/neutrinos` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-037 | open | Nuclear and particle (part 2): `physics/nuclear/particle-symmetries`, `physics/nuclear/quarks-and-hadrons`, `physics/nuclear/radioactivity`, `physics/nuclear/standard-model`, `physics/nuclear/the-nucleus` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-038 | open | Astrophysics and cosmology (part 1): `physics/astro/compact-objects`, `physics/astro/cosmology`, `physics/astro/early-universe`, `physics/astro/exoplanets`, `physics/astro/friedmann-equations` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-039 | open | Astrophysics and cosmology (part 2): `physics/astro/galaxies-and-dark-matter`, `physics/astro/inflation`, `physics/astro/ml-in-astronomy`, `physics/astro/stars-and-light`, `physics/astro/stellar-structure` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-040 | open | Field theory (part 1): `physics/fields/classical-field-theory`, `physics/fields/feynman-diagrams-and-qed`, `physics/fields/gauge-theories`, `physics/fields/qft-first-steps`, `physics/fields/quantum-gravity` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-041 | open | Field theory (part 2): `physics/fields/renormalisation`, `physics/fields/symmetry-breaking` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-042 | open | Applied physics and physics for ML (part 1): `physics/applied/biophysics`, `physics/applied/climate-physics`, `physics/applied/fusion-energy`, `physics/applied/geophysics`, `physics/applied/neural-dynamics` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |
| PHY-043 | open | Applied physics and physics for ML (part 2): `physics/applied/physics-informed-ml`, `physics/applied/physics-of-computation`, `physics/applied/plasma-physics` | Write each chapter from stub to written (see the checklist below). | 2026-11-30 |

PHY-001 verification in [#127](https://github.com/bsamanvith/learn/pull/127): ran the NumPy simulation, exercised the four tour figures and standalone lab at 1200px and 390px, and checked all 15 retrieval questions and 14 worked exercises were present.

PHY-002 verification in [#136](https://github.com/bsamanvith/learn/pull/136): the NumPy integration and halved-step run resolve the intermediate-axis flip. The tour and standalone experiment were exercised at 1200px and 390px.

PHY-005 verification: [blackbody radiation, #139](https://github.com/bsamanvith/learn/pull/139) and [four thermal chapters, #142](https://github.com/bsamanvith/learn/pull/142). Ran all five chapter simulations and exercised all ten tour/lab figures at 1200px and 390px.

PHY-006 verification in [#147](https://github.com/bsamanvith/learn/pull/147): ran all five simulations and checked ten tour and standalone figures at 1200px and 390px, including the relative colours of the two Ising spin states.

PHY-007 verification: [work and phase transitions, #149](https://github.com/bsamanvith/learn/pull/149) and [quantum statistics, renormalisation and spin glasses, #151](https://github.com/bsamanvith/learn/pull/151). Ran all five NumPy scripts and exercised the ten tour and standalone figures at 1200px and 390px.

PHY-008 verification in [#153](https://github.com/bsamanvith/learn/pull/153): matched the finite perceptron capacity against binomial counts and two Maxwell relations against finite differences. Ran both scripts and checked all four tour and lab figures at 1200px and 390px.

PHY-009 verification in [#155](https://github.com/bsamanvith/learn/pull/155): ran the five NumPy models, exercised ten figures at 1200px and 390px, and checked the tangent construction at Mach two at both widths.

PHY-010 verification in [#157](https://github.com/bsamanvith/learn/pull/157): Ran all five simulations, checked ten tour and standalone figures at 1200px and 390px, and verified the virtual image at object distance 0.6 focal lengths.

PHY-011 verification in [#160](https://github.com/bsamanvith/learn/pull/160): Executed all five NumPy models and exercised ten figures at 1200px and 390px. Checked KdV conservation, pressure-node boundary conditions, drum-mode orthogonality, and speckle contrast against independent calculations.

PHY-012 verification in [#161](https://github.com/bsamanvith/learn/pull/161): Ran the finite-difference and Fourier-coefficient checks, exercised both figures at 1200px and 390px, and inspected the inverted reflected pluck after one crossing time.

PHY-013 verification in [#162](https://github.com/bsamanvith/learn/pull/162): Executed all five NumPy models and exercised all ten figures at 1200px and 390px. Verified bridge power balance, dipole asymptotics, current continuity, both dielectric constraints and the integral of induced charge on a grounded plane.

PHY-014 verification in [#163](https://github.com/bsamanvith/learn/pull/163): Ran all five NumPy models and inspected ten tour and standalone figures at 1200px and 390px. Verified Gaussian flux, gauge cancellation, induction by finite differences, field energy flow and polarization-analyser transmission.

PHY-015 verification in [#164](https://github.com/bsamanvith/learn/pull/164): Executed five NumPy models and checked all ten tour and playground figures at 1200px and 390px. Verified the loop field, hysteresis area, charge and energy flux in a capacitor, coaxial-shell energy and both dipole angular integrals.

PHY-016 verification in [#165](https://github.com/bsamanvith/learn/pull/165): Ran the tensor-boost and guide-cutoff NumPy models and inspected all four tour and lab figures at 1200px and 390px. Checked both Lorentz invariants, disappearance of a crossed field, the transverse TM eigenvalue, group speed and cavity energy lifetime.

PHY-017 verification in [#166](https://github.com/bsamanvith/learn/pull/166): Executed five NumPy models and checked ten tour and lab figures at 1200px and 390px. Verified spin-coupling probabilities, channel and environment reductions, mixed-state spectra, CHSH correlations and the radial Coulomb finite-difference energies.

PHY-018 verification in [#167](https://github.com/bsamanvith/learn/pull/167): Five NumPy models checked exchange correlations, local and joint records, degenerate measurement, two-site path sums and perturbative energies. All ten tour and playground figures passed at 1200 and 390 pixels. Curriculum validation, task index, typechecks and tests passed.

PHY-019 verification in [#168](https://github.com/bsamanvith/learn/pull/168): Five numerical models verified amplitude amplification, bit-flip recovery, coherent-state moments, erasure entropies and a quantum kernel with its classical feature map. All ten figures passed browser checks at both widths. Curriculum validation, task index, typechecks and tests passed.

## Checklist for one chapter (stub → written)

Copy the shape of a finished chapter, for example `curriculum/chapters/physics/analytical/noether/`.

- `chapter.yaml`: `status: written`, topics unchanged unless they are wrong, references with `depth`, at least one sourced fun fact. Add new references to `curriculum/references.yaml` (check for duplicates first).
- `tour.html`: one `section.slide` per topic anchor (the slide id equals the anchor), plus `tour-hook` and `tour-check`; one or two live figures (`figure.plate data-scene=…`).
- `text.md`: sections 1–9, then 12 Connections and Further reading. Rigorous: state and prove the theorems. Every `requires` and `applies_in` edge needs a `<Ref to="…">`; other links are plain `<a href="/id/">`.
- `checks.yaml` (about 15 retrieval questions keyed by topic), `problems/exercises.md` (about 14 problems, solutions in `<details>`).
- `sims/*.py` (numpy only). Every number quoted in the tour or text must come from it.
- Scenes go in `curriculum/shared/scenes/physics/<family>.js` and register through `window.Learn`. Read colours as `C[key]` at draw time; run `node --check`. Add a playground page in `scenes/` (copy the shell of an existing one, for example `physics/analytical/noether/scenes/charges-explorer.html`) and list it in `scenes/index.yaml`.
- Run `pnpm validate` (0 errors). Check the page in the dev server at 1200px and 390px. If a new tour doesn't show, delete `site/.astro/data-store.json` and restart the server.
- Merge `main` first, open a PR, and merge it when checks pass.
