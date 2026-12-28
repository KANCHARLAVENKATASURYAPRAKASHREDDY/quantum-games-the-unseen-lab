export const titles = [
  'The Unopened Box',
  'Many-Worlds',
  'Copenhagen',
  'The Double Slit',
  'Superposition & phase',
  'The Born rule',
  'Uncertainty',
  'Stern–Gerlach',
  'EPR & entanglement',
  'Bell’s inequality',
  'Delayed choice',
  'Quantum eraser',
  'Wigner’s friend',
  'Decoherence',
  'Quantum tunnelling',
  'Scanning microscope',
  'Blackbody radiation',
  'Photoelectric effect',
  'Matter waves',
  'Hydrogen spectra',
  'Pauli exclusion',
  'Quantum Zeno effect',
  'Two-photon interference',
  'Interaction-free detection',
  'Aharonov–Bohm',
  'Particle in a box',
  'No cloning',
  'Teleportation',
  'Quantum computing',
  'Path integral',
  'Entanglement swapping',
  'Pilot wave',
  'Relational quantum mechanics',
  'QBism',
  'Consistent histories',
  'Objective collapse',
  'The Missing Page',
  'Which path?',
]
export const order = [
  0,
  3,
  37,
  ...Array.from({ length: 27 }, (_, i) => i + 4),
  1,
  2,
  31,
  32,
  33,
  34,
  35,
  36,
]
export function number(i: number) {
  const n = order.indexOf(i)
  return n === 37
    ? '∞'
    : n >= 30
      ? 'ABCDEFG'[n - 30]
      : String(n + 1).padStart(2, '0')
}
