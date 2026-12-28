export const decay = (seconds: number, halfLife = 4) =>
  1 - 2 ** (-seconds / halfLife)
export function run(seconds: number, prediction: string, random = Math.random) {
  const decayAt = -4 * Math.log2(1 - random())
  return {
    seconds,
    prediction,
    decayAt,
    dead: decayAt <= seconds,
    created: Date.now(),
  }
}
export type Run = ReturnType<typeof run> & { seed?: number; reason?: string }
export const percent = (v: number) => (100 * v).toFixed(1) + '%'
export type Axis = 'X' | 'Z'
export type Spin = { axis: Axis; sign: number }
export function born(state: Spin, basis: Axis) {
  return state.axis === basis ? (1 + state.sign) / 2 : 0.5
}
export function measure(state: Spin, basis: Axis, rng = Math.random): Spin {
  return { axis: basis, sign: rng() < born(state, basis) ? 1 : -1 }
}
export const visibility = (d: number) => Math.sqrt(1 - d * d)
// Fraunhofer intensities over the finite screen. u = a sin(theta) / wavelength.
export function distribution(two: boolean, d: number, spacing = 4, bins = 640) {
  const weights = new Float64Array(bins)
  let total = 0
  for (let i = 0; i < bins; i++) {
    const x = ((i + 0.5) / bins - 0.5) * 3 * Math.PI
    const envelope = x === 0 ? 1 : (Math.sin(x) / x) ** 2
    total += weights[i] =
      envelope * (two ? 1 + visibility(d) * Math.cos(2 * spacing * x) : 1)
  }
  let sum = 0
  const cdf = weights.map((w) => (sum += w / total))
  return {
    weights: weights.map((w) => w / total),
    sample(rng = Math.random) {
      let lo = 0,
        hi = bins - 1,
        u = rng()
      while (lo < hi) {
        const mid = (lo + hi) >> 1
        if (u < cdf[mid]) hi = mid
        else lo = mid + 1
      }
      return lo
    },
  }
}
export const seed = () => Math.floor(Math.random() * 4294967296)
export function random(s: number) {
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}
