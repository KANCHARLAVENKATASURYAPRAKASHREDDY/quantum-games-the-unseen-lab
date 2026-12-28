import { random, distribution, percent } from './physics'
const pi = Math.PI,
  rad = pi / 180,
  cos = Math.cos,
  sin = Math.sin
export const port = (angle: number) => cos((angle * rad) / 2) ** 2
export const malus = (angle: number) => cos(angle * rad) ** 2
export const singlet = (a: number, b: number) => -cos((a - b) * rad)
export const gaussian = (w: number) => 1 / (2 * w)
export const barrier = (e: number, l: number) =>
  1 / (1 + Math.sinh(5.123 * Math.sqrt(2 - e) * l) ** 2 / (e * (2 - e)))
export const planck = (nm: number, t: number) =>
  1e16 / nm ** 5 / Math.expm1(14387769 / (nm * t))
const line = (f: (u: number, i: number) => number, n = 128) =>
  Array.from({ length: n }, (_, i) => f(i / (n - 1), i))
const empty = (n = 96) => Array(n).fill(0) as number[]
const f = (x: number) => Number(x.toFixed(3))
const num = (s: string) => Number(s?.replace('−', '-'))
export type Reading = {
  text: string
  trace: number[]
  other?: number[]
  groups?: number[][]
  captions?: string[]
  model?: string
  angles?: number[]
  bits?: number
}
export function trial(
  id: number,
  v: string[],
  seed: number,
  states: string[] = [],
): Reading {
  const rng = random(seed),
    [a, b, c, d, e] = v,
    [x, y, z, t] = v.map(num)
  const out = (
    text: string,
    trace: number[],
    extra: Partial<Reading> = {},
  ): Reading => ({ text, trace, ...extra })
  const count = (p: number, n: number) => {
    let k = 0
    for (let j = 0; j < n; j++) if (rng() < p) k++
    return k
  }
  const binary = (p: number, n: number, name: string, curve?: number[]) => {
    const k = count(p, n)
    return out(
      name + ' ' + k + ' / ' + n + ' · P ' + percent(p),
      curve || [k, n - k],
      { model: curve ? 'Model sweep' : 'Yes / no' },
    )
  }
  const sample = (weights: number[], n = 4000) => {
    let sum = 0
    const cdf = weights.map((w) => (sum += w)),
      bins = empty(weights.length)
    for (let i = 0; i < n; i++) {
      const u = rng() * sum
      let k = 0
      while (k < weights.length - 1 && cdf[k] < u) k++
      bins[k]++
    }
    return bins
  }
  const fringe = (V: number, shift = 0) =>
    line((u) => 1 + V * cos(u * 8 * pi + shift), 96)
  const paths = (a: number, b: number, cards = false) => {
    let s = 0,
      l = 0,
      h = 0
    const n = 3000
    for (let i = 0; i < n; i++) {
      const phi = 2 * pi * rng(),
        A = cards ? Math.sign(cos(a * rad - phi)) : rng() < 0.5 ? 1 : -1
      const B = cards
        ? -Math.sign(cos(b * rad - phi))
        : A * (rng() < (1 + singlet(a, b)) / 2 ? 1 : -1)
      s += A * B
      l += +(A === 1)
      h += +(B === 1)
    }
    return { r: s / n, l, h, n }
  }
  switch (id) {
    case 4:
    case 10: {
      const p = b === 'Open' ? 0.5 : port(x),
        blocked = c === 'Block B',
        n = id === 10 ? 1 : 1000
      const lost = blocked ? count(0.5, n) : 0,
        A = count(blocked ? (b === 'Open' ? 1 : 0.5) : p, n - lost)
      return out(
        'A ' + A + ' · B ' + (n - lost - A) + ' · lost ' + lost,
        [A, n - lost - A, lost],
        {
          model:
            'A / B / lost · P(A) ' +
            percent(blocked ? (b === 'Open' ? 0.5 : 0.25) : p),
        },
      )
    }
    case 5:
      return binary(malus(x), y, 'Passed')
    case 6: {
      const sigma = b === 'Position' ? x : gaussian(x),
        bins = empty(100)
      let sum = 0,
        sq = 0
      for (let i = 0; i < 3000; i++) {
        let v =
          sigma * Math.sqrt(-2 * Math.log(1 - rng())) * cos(2 * pi * rng())
        sum += v
        sq += v * v
        bins[Math.min(99, Math.max(0, Math.floor(50 + v * 5)))]++
      }
      return out(
        'σ ' +
          f(Math.sqrt(sq / 3000 - (sum / 3000) ** 2)) +
          ' · expected ' +
          sigma,
        bins,
        { model: '3000 fresh preparations · −10 … 10' },
      )
    }
    case 7: {
      const n = 1000,
        k = count(b === '+Z' && c === 'None' ? 1 : 0.5, n)
      return a === 'Off'
        ? out(
            'One unresolved deposit',
            sample(
              line((u) => Math.exp(-((u - 0.5) ** 2) * 360)),
              n,
            ),
          )
        : out(
            'Z+ ' + k + ' · Z− ' + (n - k),
            line(
              (u) =>
                k * Math.exp(-((u - 0.76) ** 2) * 350) +
                (n - k) * Math.exp(-((u - 0.24) ** 2) * 350),
            ),
            { model: 'Deposit profile · selected beam' },
          )
    }
    case 8: {
      const { r, l, h, n } = paths(x, y)
      return out(
        'A+ ' + l + ' · B+ ' + h + ' · E ' + f(r),
        [l, n - l, h, n - h],
        { model: 'A± / B± · expected E ' + f(singlet(x, y)) },
      )
    }
    case 9: {
      const pairs = [
          [x, z],
          [x, t],
          [y, z],
          [y, t],
        ],
        obs = pairs.map(([a, b]) => paths(a, b, e === 'Cards').r),
        S = (r: number[]) => r[0] + r[1] + r[2] - r[3]
      const err = Math.sqrt(obs.reduce((s, r) => s + (1 - r * r) / 2999, 0))
      return out(
        '|S| ' + f(Math.abs(S(obs))) + ' ± ' + f(err) + ' · bound 2',
        obs.map((r) => (1 + r) / 2),
        {
          model:
            'E ' +
            obs.map(f).join(' / ') +
            ' · singlet |S| ' +
            f(Math.abs(S(pairs.map(([a, b]) => singlet(a, b))))),
        },
      )
    }
    case 11: {
      const trace = empty(),
        groups = [empty(), empty()]
      for (let i = 0; i < y; i++) {
        const j = Math.floor(96 * rng())
        trace[j]++
        groups[
          +(
            rng() >
            (c === 'Path'
              ? 0.5
              : (1 + cos((8 * pi * (j + 0.5)) / 96 + x * rad)) / 2)
          )
        ][j]++
      }
      return out(y + ' signals · ' + (c || 'Erase') + ' basis', trace, {
        groups,
        captions:
          c === 'Path' ? ['Path L', 'Path R'] : ['Fringe +', 'Fringe −'],
      })
    }
    case 12:
    case 32: {
      const plus =
        id === 12
          ? a === '+X'
            ? b === 'X'
              ? 1
              : 0.5
            : b === 'Z'
              ? 1
              : 0.5
          : 0.5
      const sign = rng() < plus ? '+' : '−'
      return out((id === 32 ? a : 'Station A') + ' · ' + sign + b, [
        +(sign === '+'),
        +(sign === '−'),
      ])
    }
    case 13:
    case 24: {
      const V = id === 13 ? (1 - x) ** y : 1
      return out(
        id === 13 ? 'Predicted V ' + percent(V) : 'Shift ' + x + ' period',
        sample(fringe(V, id === 24 ? x * 2 * pi : 0)),
        {
          other: b === 'On' ? fringe(1) : undefined,
          model: '4000 sampled arrivals',
        },
      )
    }
    case 14:
      return binary(barrier(x, y), 10000, 'Transmitted')
    case 15: {
      const h = line(
        (u) =>
          0.06 * sin(4 * pi * u) + 0.08 * Math.exp(-((u - 0.48) ** 2) * 250),
      )
      const density = line(
        (u) => 1 + (c === 'High' ? 0.55 : 0.15) * cos(22 * pi * u),
      )
      const profile = h.map((v, i) => v + Math.log(density[i]) / 20)
      const amps = profile.map((v) => Math.exp(20 * (v - x)))
      return out(
        b === 'On'
          ? 'Fixed I · ' + Math.exp(-20 * x).toExponential(2)
          : 'Peak I · ' + Math.max(...amps).toExponential(2),
        b === 'On' ? profile.map((v) => x + v) : amps,
        {
          model: b === 'On' ? 'Servo height / nm' : 'Current / relative units',
        },
      )
    }
    case 16: {
      const curve = line((u) => planck(120 + u * 1880, x))
      return out(
        'Peak ' + Math.round(2897772 / x) + ' nm · ' + b + ' fit',
        curve,
        {
          other:
            b === 'Planck'
              ? curve
              : line((u) => (1e16 * x) / 14387769 / (120 + 1880 * u) ** 4),
          model: '120–2000 nm · fit separately scaled',
        },
      )
    }
    case 17: {
      const K = 1239.84 / x - 2.2
      return binary(
        K <= z ? 0 : 0.5 * (1 - z / K),
        b === 'Bright' ? 10000 : 1000,
        K <= 0 ? 'Below threshold · e−' : 'Kmax ' + f(K) + ' eV · e−',
      )
    }
    case 18: {
      const lambda = 1.2264 / Math.sqrt(x),
        R = 10 * Math.tan(2 * Math.asin(lambda / (2 * z)))
      return out(
        'λ ' +
          f(lambda) +
          ' nm · ' +
          (b === 'Removed' ? 'direct beam' : 'r ' + f(R) + ' cm'),
        line((u) =>
          Math.exp(-((u - (b === 'Removed' ? 0 : R / 10)) ** 2) * 2000),
        ),
        { model: 'Ring profile · 0–10 cm' },
      )
    }
    case 19: {
      if (y <= x) return out('Choose an upper level above n = ' + x, [0])
      const gap = 13.6 * (1 / x ** 2 - 1 / y ** 2),
        nm = 1239.84 / gap
      return out(
        (Math.abs(nm - z) < 0.01 * nm ? 'Matched' : 'Off resonance') +
          ' · ' +
          f(gap) +
          ' eV · ' +
          Math.round(nm) +
          ' nm',
        line((u) => Math.exp(-((u - nm / 2100) ** 2) * 20000)),
        { model: d === 'Orbit' ? 'Historical orbit' : 'Modern 1s density' },
      )
    }
    case 20: {
      const card = a + b,
        blocked = states.includes(card)
      return out(
        (blocked ? 'Forbidden · ' : 'Placed · ') + card,
        ['1s', '2s', '2p'].map(
          (k) =>
            states.filter((s) => s.startsWith(k)).length +
            Number(!blocked && a === k),
        ),
        { model: '1s / 2s / 2p (m = 0)' },
      )
    }
    case 21:
      return binary(cos(pi / (2 * x)) ** (2 * x), y, 'Survived')
    case 22:
      return binary(
        (1 - (b === 'Parallel' ? Math.exp((-x * x) / 2) : 0)) / 2,
        2000,
        'Coincidences',
        line(
          (u) =>
            (1 - (b === 'Parallel' ? Math.exp(-((8 * u - 4) ** 2) / 2) : 0)) /
            2,
        ),
      )
    case 23: {
      const loss = a === 'Clear' ? 0 : count(0.5, y),
        dark = a === 'Clear' ? 0 : count(0.5, y - loss)
      return out(
        'Dark ' +
          dark +
          ' · bright ' +
          (y - loss - dark) +
          ' · absorbed ' +
          loss,
        [dark, y - loss - dark, loss],
      )
    }
    case 25: {
      const mixed = c !== 'Pure'
      return out(
        mixed
          ? 'Beat phase ' + t + '°'
          : x - 1 + ' nodes · ' + f((0.376 * x * x) / (y * y)) + ' eV',
        line((u) => {
          const p = sin(pi * x * u),
            q = sin(pi * (x + 1) * u)
          return (
            (mixed ? p * p + q * q + 2 * p * q * cos(t * rad) : 2 * p * p) / y
          )
        }),
        { model: 'Density · width ' + y + ' nm' },
      )
    }
    case 26: {
      const weights =
        a === '+'
          ? [1, 0, 0, 1]
          : b === 'X'
            ? [1, 1, 1, 1]
            : a === '0'
              ? [1, 0, 0, 0]
              : [0, 0, 0, 1]
      const hist = sample(weights, 1000)
      return out(hist.join(' · '), hist, {
        model: b === 'X' ? '++ / +− / −+ / −−' : '00 / 01 / 10 / 11',
        other: a === '+' ? (b === 'X' ? [1, 0, 0, 0] : [1, 1, 1, 1]) : weights,
      })
    }
    case 27: {
      const bits = Math.floor(4 * rng()),
        diff = bits ^ ['I', 'X', 'Z', 'XZ'].indexOf(b)
      const ok =
        a === '+'
          ? !(diff & 2)
          : a === '+i'
            ? diff === 0 || diff === 3
            : !(diff & 1)
      return out(
        'Bits ' +
          bits.toString(2).padStart(2, '0') +
          ' · ' +
          (diff === 0
            ? 'corrected'
            : ok
              ? 'matches this input only'
              : 'orthogonal'),
        [+ok, +!ok],
        { bits, model: 'Verification in input basis' },
      )
    }
    case 28:
      return binary(
        b === 'Yes' || c === 'Out' ? 0.5 : 1 - port(x),
        1000,
        'Output 1',
      )
    case 29: {
      const angles = line((u) => {
        let m = u * 4 - 2
        return z * (m * m + (m - y / 2) ** 2)
      }, x)
      let a = 0,
        b = 0
      return out(
        'Relative intensity ' +
          f(
            (angles.reduce((s, v) => s + cos(v), 0) ** 2 +
              angles.reduce((s, v) => s + sin(v), 0) ** 2) /
              x ** 2,
          ),
        angles.map((v) => {
          a += cos(v)
          b += sin(v)
          return Math.hypot(a, b)
        }),
        { angles },
      )
    }
    case 30: {
      const trace = empty(4),
        groups = [empty(4), empty(4), empty(4), empty(4)]
      for (let i = 0; i < y; i++) {
        const k = Math.floor(rng() * 4),
          l = +(rng() < 0.5),
          r = l ^ ((a === 'X' ? k >> 1 : k) & 1)
        trace[2 * l + r]++
        groups[k][2 * l + r]++
      }
      return out(y + ' outer pairs · grouped by Bell bits', trace, {
        groups,
        captions: ['00', '01', '10', '11'],
        model: '++ / +− / −+ / −−',
      })
    }
    case 31: {
      const m = distribution(b === 'Both', 0, 4, 96)
      return out(
        'Illustrative start ' + x + ' · 4000 hits',
        sample(Array.from(m.weights)),
        { model: 'Theory only · illustrative curve' },
      )
    }
    case 33: {
      const pos = rng() < (b === 'X' ? 0.5 : 0.68)
      return out(
        'Sign ' +
          (pos ? '+' : '−') +
          ' · prior ' +
          percent(b === 'X' ? 0.5 : x) +
          ' · next Z+ ' +
          percent(b === 'X' ? x : (2 * x + Number(pos)) / 3),
        [x, b === 'X' ? 0.5 : x, b === 'X' ? x : (2 * x + Number(pos)) / 3],
      )
    }
    case 34:
      return out(
        b === 'Merge'
          ? 'Rejected · incompatible alternatives'
          : a === 'X'
            ? 'Consistent · P(+X) = 1'
            : 'Interference · ½ ≠ 1',
        a === 'X' ? [1, 0] : [0.25, 0.25],
        { model: 'Intermediate contributions to final +X' },
      )
    case 35:
      return out(
        'Joint V ' +
          f(Math.exp(-z - x * y)) +
          ' · extra loss ' +
          (-Math.expm1(-x * y)).toExponential(1),
        [1, Math.exp(-z), Math.exp(-x * y), Math.exp(-z - x * y)],
        { model: 'Standard / noise / GRW / both' },
      )
    case 36: {
      const loss =
        (a === 'GRW' || b === 'GRW') && a !== b && c === 'Massive paths'
          ? 1 - Math.exp(-0.05)
          : 0
      return out(
        a === b
          ? 'Choose two different accounts'
          : (loss > num(e)
              ? 'Resolvable in principle'
              : 'Cannot distinguish here') +
              ' · Δ ' +
              f(loss),
        c === 'Spin' ? [0.5, 0.5] : a === 'GRW' ? [1 - loss, 1] : [1, 1 - loss],
        {
          model:
            d === (loss > num(e) ? 'Lower contrast' : 'Same')
              ? 'Proposal matches sensitivity'
              : 'Reconsider the detection limit',
        },
      )
    }
    default:
      throw Error('Unknown model')
  }
}
