# Scientific reading guide

The game uses idealized predictions, simulated records and interpretive replays. Every first-person line is dramatized. The laboratory layouts are artistic reconstructions. Citations point to background and source ideas. They do not imply that each apparatus reproduces the cited experiment in detail.

## Reading a run

- The atom has a constant hazard. Decay probability by time t is 1 − 2^(−t/T), with a four-second compressed half-life T. The simulation samples a decay time once. That implementation decision makes the record repeatable and says nothing about a hidden physical outcome before measurement.
- Spin uses ideal projective measurements on X and Z. Immediately repeating the same measurement preserves the state. Measuring on the orthogonal axis gives equal probabilities.
- The slit screen samples a normalized finite grid in the far field. The single-slit sinc-squared envelope multiplies the two-path modulation 1 + V cos(phase). V = √(1 − D²) describes the ideal balanced pure-marker limit. In general V² + D² ≤ 1. Monitor power does not change detector coupling.
- The eraser and swapping benches sort correlated records. A subensemble requires joint data. No signal goes backwards in time. A Bell violation concerns local models under the test assumptions. A small simulation cannot close experimental loopholes.
- Branch diagrams, observer labels and trajectories illustrate accounts of a state. The objective-collapse exercise changes the dynamics and uses hypothetical parameters. The finale compares predictions and resolution, without claiming evidence for a collapse mechanism.

## Chapter references

| Entry | Investigation | Background |
|---|---|---|
| 01 | The Unopened Box | Schrödinger (1935), [Die gegenwärtige Situation in der Quantenmechanik](https://doi.org/10.1007/BF01491891). OpenStax University Physics III §10.3. |
| 02 | The Double Slit | OpenStax University Physics III §§3.3, 4.2–4.3. Feynman Lectures III, ch. 1. |
| 03 | Which path? | Englert (1996), [Fringe Visibility and Which-Way Information](https://doi.org/10.1103/PhysRevLett.77.2154). |
| 04 | Superposition & phase | Gerry & Knight, Introductory Quantum Optics, optical interferometry. |
| 05 | The Born rule | Born, Z. Phys. 37, 863 (1926). OpenStax University Physics III §1.7. |
| 06 | Uncertainty | OpenStax III §7.2. Heisenberg, Z. Phys. 43, 172 (1927). |
| 07 | Stern–Gerlach | Gerlach & Stern, Z. Phys. 9, 349 (1922). OpenStax III §8.3. |
| 08 | EPR & entanglement | Einstein, Podolsky & Rosen, Phys. Rev. 47, 777 (1935). Bohm, Quantum Theory (1951). |
| 09 | Bell’s inequality | Bell, Physics 1, 195 (1964). Clauser et al., PRL 23, 880 (1969). Nobel Physics 2022. |
| 10 | Delayed choice | Jacques et al., Science 315, 966 (2007). |
| 11 | Quantum eraser | Kim et al., PRL 84, 1 (2000). Simplified joint model. |
| 12 | Wigner’s friend | Wigner, Remarks on the Mind–Body Question (1961). Stanford Encyclopedia of Philosophy, Philosophical Issues in Quantum Theory. |
| 13 | Decoherence | Zurek, Rev. Mod. Phys. 75, 715 (2003). SEP, The Role of Decoherence. |
| 14 | Quantum tunnelling | OpenStax III §7.6. |
| 15 | Scanning microscope | Binnig & Rohrer, Nobel lectures (1986). OpenStax III §7.6. |
| 16 | Blackbody radiation | Planck, Ann. Phys. 4, 553 (1901). OpenStax III §6.1. |
| 17 | Photoelectric effect | Einstein, Ann. Phys. 17, 132 (1905). OpenStax III §6.2. |
| 18 | Matter waves | Davisson & Germer, Nature 119, 558 (1927). OpenStax III §6.5. |
| 19 | Hydrogen spectra | OpenStax III §6.4 and §8.1. Bohr, Phil. Mag. 26, 1 (1913). |
| 20 | Pauli exclusion | Pauli, Z. Phys. 31, 765 (1925). OpenStax III §8.4. |
| 21 | Quantum Zeno effect | Misra & Sudarshan, J. Math. Phys. 18, 756 (1977). |
| 22 | Two-photon interference | Hong, Ou & Mandel, PRL 59, 2044 (1987). |
| 23 | Interaction-free detection | Elitzur & Vaidman, Foundations of Physics 23, 987 (1993). |
| 24 | Aharonov–Bohm | Aharonov & Bohm, Phys. Rev. 115, 485 (1959). |
| 25 | Particle in a box | OpenStax III §7.4. Schrödinger, Ann. Phys. 79, 361 (1926). |
| 26 | No cloning | Wootters & Zurek, Nature 299, 802 (1982). |
| 27 | Teleportation | Bennett et al., PRL 70, 1895 (1993). IBM Quantum Learning, Quantum teleportation. |
| 28 | Quantum computing | Nielsen & Chuang, Quantum Computation and Quantum Information, Chs. 2 and 4. |
| 29 | Path integral | Feynman, Rev. Mod. Phys. 20, 367 (1948). |
| 30 | Entanglement swapping | Żukowski et al., PRL 71, 4287 (1993). |
| A | Many-Worlds | Everett (1957), [Relative State Formulation](https://doi.org/10.1103/RevModPhys.29.454). [SEP on Many-Worlds](https://plato.stanford.edu/entries/qm-manyworlds/). |
| B | Copenhagen | [SEP on Copenhagen](https://plato.stanford.edu/entries/qm-copenhagen/). Nielsen & Chuang, Quantum Computation and Quantum Information, §2.2. |
| C | Pilot wave | Stanford Encyclopedia of Philosophy, Bohmian Mechanics. |
| D | Relational quantum mechanics | Stanford Encyclopedia of Philosophy, Relational Quantum Mechanics. |
| E | QBism | Stanford Encyclopedia of Philosophy, Quantum-Bayesian and Pragmatist Views. |
| F | Consistent histories | Stanford Encyclopedia of Philosophy, The Consistent Histories Approach. |
| G | Objective collapse | Ghirardi, Rimini & Weber, Phys. Rev. D 34, 470 (1986). SEP, Collapse Theories. |
| ∞ | The Missing Page | Ghirardi et al., Phys. Rev. D 34, 470 (1986). SEP, Philosophical Issues in Quantum Theory. |

## Online reading

- [OpenStax University Physics, volume 3](https://openstax.org/books/university-physics-volume-3/pages/1-introduction) covers optics, quantum models and atomic physics.
- [Stanford Encyclopedia of Philosophy](https://plato.stanford.edu/entries/qt-issues/) distinguishes interpretive questions from the mathematical formalism. See also [decoherence](https://plato.stanford.edu/entries/qm-decoherence/), [Bohmian mechanics](https://plato.stanford.edu/entries/qm-bohm/), [relational accounts](https://plato.stanford.edu/entries/qm-relational/), [QBism](https://plato.stanford.edu/entries/quantum-bayesian/), [histories](https://plato.stanford.edu/entries/qm-consistent-histories/) and [collapse](https://plato.stanford.edu/entries/qm-collapse/).
- [Nobel Physics 2022](https://www.nobelprize.org/prizes/physics/2022/popular-information/) and the [CHSH proposal](https://doi.org/10.1103/PhysRevLett.23.880) give context for Bell tests.
- [Delayed choice](https://doi.org/10.1126/science.1136303), [quantum eraser](https://doi.org/10.1103/PhysRevLett.84.1) and [entanglement swapping](https://doi.org/10.1103/PhysRevLett.71.4287) illustrate the distinction between detection and sorting.
- [IBM Quantum Learning](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/entanglement-in-action/quantum-teleportation) and [Bennett et al.](https://doi.org/10.1103/PhysRevLett.70.1895) explain the two classical bits required for teleportation.
- [Ghirardi, Rimini and Weber](https://doi.org/10.1103/PhysRevD.34.470) propose modified dynamics for microscopic and macroscopic systems.
