import { it, expect } from 'vitest'
import { entries } from '../src/experiments'
import { order, number, titles } from '../src/registry'
import {
  trial,
  singlet,
  port,
  malus,
  barrier,
  gaussian,
  planck,
} from '../src/models'
import { distribution, random } from '../src/physics'
it('registers the complete requested index', () => {
  expect(order).toHaveLength(38)
  expect(order.map(number)).toEqual([
    ...Array.from({ length: 30 }, (_, i) => String(i + 1).padStart(2, '0')),
    ...'ABCDEFG',
    '∞',
  ])
  expect(entries).toHaveLength(33)
  for (const entry of entries) {
    expect(entry.source.length).toBeGreaterThan(12)
    expect(entry.controls.length).toBeGreaterThan(1)
  }
})
for (const [i, s] of entries.entries())
  it('reproduces ' + titles[4 + i] + ' across control limits', () => {
    for (const end of [0, -1]) {
      const values = s.controls.map((k) => k.values.at(end)!)
      const a = trial(4 + i, values, 375)
      expect(a).toEqual(trial(4 + i, values, 375))
      expect(a.trace.every((n) => Number.isFinite(n) && n >= 0)).toBe(true)
      expect(a.text).not.toMatch(/undefined|NaN/)
    }
  })
it('tests coherent arms and the polarization convention', () => {
  expect(port(0)).toBe(1)
  expect(port(180)).toBeCloseTo(0)
  expect(malus(60)).toBeCloseTo(0.25)
  const out = trial(4, ['180', 'Closed', 'Both'], 524)
  expect(out.trace).toEqual([0, 1000, 0])
  expect(trial(4, ['180', 'Open', 'Both'], 524).trace[0]).toBeCloseTo(500, -2)
})
it('checks Gaussian widths, transmission and spectral shift', () => {
  expect(gaussian(3) * 3).toBe(0.5)
  expect(barrier(1, 0.1)).toBeGreaterThan(barrier(1, 1))
  expect(planck(483, 6000)).toBeGreaterThan(planck(650, 6000))
})
it('tests the spin CHSH convention, unbiased counts and uncertainty', () => {
  const s =
    singlet(0, 45) + singlet(0, -45) + singlet(90, 45) - singlet(90, -45)
  expect(Math.abs(s)).toBeCloseTo(2 * Math.SQRT2)
  const r = trial(9, ['0', '90', '45', '−45', 'Singlet'], 1520)
  expect(r.text).toContain('±')
  expect(+r.text.split(' ')[1]).toBeCloseTo(Math.abs(s), 1)
  const pair = trial(8, ['0', '0'], 18)
  expect(pair.trace[0] + pair.trace[2]).toBe(3000)
  expect(pair.trace[0] / 3000).toBeCloseTo(0.5, 1)
})
it('conserves each stored bin for erasure and swapping', () => {
  for (const [id, v] of [
    [11, ['90', '8000', 'Erase']],
    [11, ['0', '2000', 'Path']],
    [30, ['X', '4000']],
  ] as const) {
    const a = trial(id, [...v], 43)
    expect(a.trace.reduce((x, y) => x + y)).toBe(+v[1])
    expect(
      a.trace.map((_, j) => a.groups!.reduce((s, g) => s + g[j], 0)),
    ).toEqual(a.trace)
  }
})
it('keeps path marking independent from the monitor', () => {
  const shots = (d: number) => {
    const rng = random(76),
      m = distribution(true, d)
    return Array.from({ length: 400 }, () => m.sample(rng))
  }
  expect(shots(1)).toEqual(shots(1))
  expect(shots(1)).not.toEqual(shots(0))
})
it('verifies Bell corrections, HOM and Zeno limits', () => {
  for (const input of ['+', '0', '1', '+i'])
    for (let key = 0; key < 10000; key += 1300) {
      const bits = trial(27, [input, 'I'], key).bits!
      expect(
        trial(27, [input, ['I', 'X', 'Z', 'XZ'][bits]], key).trace,
      ).toEqual([1, 0])
    }
  expect(trial(22, ['0', 'Parallel'], 23).text).toMatch(/Coincidences 0 /)
  expect(trial(21, ['1', '1000'], 23).trace[0]).toBe(0)
})
