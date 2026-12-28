import { it, expect } from 'vitest'
import { decay, run } from '../src/physics'
it('uses half-lives and preserves sampled records', () => {
  expect([0, 4, 8, 12].map((t) => decay(t))).toEqual([0, 0.5, 0.75, 0.875])
  const sample = run(4, 'alive', () => 0.51)
  expect(JSON.parse(JSON.stringify(sample)).dead).toBe(false)
  expect(run(4, 'dead', () => 0.49).dead).toBe(true)
  let n = 0
  for (let i = 0; i < 10000; i++) n += +run(8, '', () => i / 10000).dead
  expect(n / 10000).toBeCloseTo(0.75, 3)
})
import { born, measure, type Spin } from '../src/physics'
it('repeats ideal spin measurements and changes bases', () => {
  const x: Spin = { axis: 'X', sign: 1 }
  expect(born(x, 'Z')).toBe(0.5)
  const z = measure(x, 'Z', () => 0.91)
  expect(z.sign).toBe(-1)
  expect(measure(z, 'Z', () => 0)).toEqual(z)
  expect(born(z, 'X')).toBe(0.5)
  expect(measure(x, 'X')).toEqual(x)
})
import { distribution, visibility } from '../src/physics'
it('normalizes coherent, incoherent and partial distributions', () => {
  const one = distribution(false, 0).weights
  expect(distribution(true, 1).weights).toEqual(one)
  for (const d of [0, 0.2, 0.5, 0.9, 1]) {
    let { weights, sample } = distribution(true, d)
    expect(visibility(d) ** 2 + d * d).toBeCloseTo(1)
    expect(weights.reduce((a, b) => a + b)).toBeCloseTo(1)
    for (let i = 0; i < 640; i++)
      expect(weights[i]).toBeCloseTo(weights[639 - i], 10)
    let counts = new Uint32Array(640)
    for (let n = 0; n < 20000; n++) counts[sample(() => n / 20000)]++
    for (let j = 0; j < 640; j++)
      expect(Math.abs(counts[j] / 20000 - weights[j])).toBeLessThan(0.00006)
  }
  expect(distribution(true, 0).weights[320]).toBeGreaterThan(1.9 * one[320])
})
it('maintains branch weight sums and spin statistics', () => {
  for (const t of [2, 4, 8]) {
    const d = decay(t)
    expect(d + (1 - d)).toBeCloseTo(1)
  }
  for (const axis of ['X', 'Z'] as const) {
    const state = { axis, sign: 1 }
    let positives = 0
    for (let k = 0; k < 1000; k++) {
      const reading = measure(
        state,
        axis === 'X' ? 'Z' : 'X',
        () => (k + 0.5) / 1000,
      )
      positives += Number(reading.sign === 1)
      expect(measure(reading, reading.axis)).toEqual(reading)
    }
    expect(positives).toBe(500)
  }
})
