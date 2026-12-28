export type Entry = {
  id: number
  seed: number
  model: string
  settings: string
  prediction: string
  result: string
  theory: string
  open: string
  trace?: number[]
}
export const book = (): Entry[] => JSON.parse(localStorage.folio || '[]')
export function log(e: Entry) {
  const all = book()
  if (all.some((x) => x.id === e.id)) return
  if (!localStorage.firstThought && e.prediction)
    localStorage.firstThought = e.prediction
  localStorage.folio = JSON.stringify([e, ...all].slice(0, 180))
}
export const esc = (s: string) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
export function plot(nums: number[] = []) {
  if (!nums.length) return ''
  const m = Math.max(...nums, 0.00001)
  return (
    '<svg viewBox="0 0 240 54" width="100%" aria-label="Reading sketch"><path stroke="#7bc8bf" fill="none" stroke-width="1.6" d="M' +
    nums
      .map((y, i) =>
        [(i * 239) / Math.max(1, nums.length - 1), 52 - (50 * y) / m].join(),
      )
      .join(' L') +
    '"/></svg>'
  )
}
export function page(e: Entry) {
  return (
    '<article><small>' +
    esc(e.model) +
    ' · ' +
    String(e.id).slice(-6) +
    '</small><p>' +
    esc(e.settings) +
    '</p>' +
    plot(e.trace) +
    '<p>Prediction · ' +
    esc(e.prediction || 'Unmarked') +
    '</p><small>What did I see?</small><p>' +
    esc(e.result) +
    '</p><small>What does the model predict?</small><p>' +
    esc(e.theory) +
    '</p><small>What is still open?</small><p>' +
    esc(e.open) +
    '</p><small>Seed ' +
    e.seed +
    '</small></article>'
  )
}
export const perspectives = [
  [
    'Everett',
    'The detector and the observer share a correlated record. Unitary evolution keeps the alternatives.',
    'What explains the status of branch weights?',
  ],
  [
    'Textbook',
    'Condition future predictions on this apparatus record. No observer’s gaze is required.',
    'Where should the measurement boundary be placed?',
  ],
  [
    'Pilot wave',
    'A configuration has a definite position, guided by the wave. This entry alone cannot reconstruct its trajectory.',
    'How should nonlocal guidance be understood?',
  ],
  [
    'Relational',
    'This entry is established relative to the interacting instrument and observer. Other systems must interact to compare.',
    'How do different relative accounts fit together?',
  ],
  [
    'QBism',
    'My odds guide an action. This outcome is grounds to reconsider them, not a way to command a detector.',
    'How can personal probabilities support shared scientific practice?',
  ],
  [
    'Consistent histories',
    'The recorded event belongs to a framework. A second incompatible history cannot simply be pasted into it.',
    'Which consistent framework answers the question?',
  ],
  [
    'Objective collapse',
    'A GRW-like change to the dynamics can suppress large superpositions. A single record cannot estimate its rate.',
    'Can conventional environmental effects be ruled out?',
  ],
]
