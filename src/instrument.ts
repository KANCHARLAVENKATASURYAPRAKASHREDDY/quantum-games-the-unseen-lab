import * as T from 'three'
import { paint, Room } from './room'
import { entries } from './experiments'
import { titles, number } from './registry'
import type { Reading } from './models'
import { prefs } from './audio'
export function instrument(r: Room, id: number) {
  const spec = entries[id - 4],
    warm = !r.modern,
    metal = warm ? 'brass' : 'steel'
  if (!warm) {
    const rear = r.group()
    const wallLight = new T.MeshBasicMaterial({ color: '#b7e8e8' })
    for (const side of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        const x = side * (j * 0.76 + 0.38)
        r.box([x, 0.55, -3.09], [0.745, 1.1, 1.16], '#516369', rear)
        for (let i = 0; i < 3; i++) {
          r.box([x, 0.23 + i * 0.335, -2.49], [0.7, 0.3, 0.04], 'steel', rear)
          r.box(
            [x, 0.29 + i * 0.335, -2.452],
            [0.25, 0.024, 0.037],
            'iron',
            rear,
          )
        }
        r.box([x, 2.43, -3.77], [0.746, 1.49, 0.33], '#263d46', rear)
        for (let i = 0; i < 8; i++)
          r.box(
            [x, i * 0.16 + 1.84, -3.593],
            [0.693, 0.018, 0.06],
            'steel',
            rear,
          )
        r.box([x, 1.64, -3.62], [0.74, 0.033, 0.075], wallLight, rear)
      }
      r.box([side * 1.9, 1.125, -3.09], [3.8, 0.064, 1.23], 'iron', rear)
      for (let j = 0; j < 3; j++) {
        const x = side * (0.74 + j * 1.15)
        r.box([x, 1.43, -2.91], [0.942, 0.53, 0.51], 'iron', rear)
        r.box([x - 0.12, 1.48, -2.642], [0.553, 0.258, 0.02], '#274751', rear)
        for (let k = 0; k < 3; k++)
          r.cyl(
            [x + 0.29, 1.29 + 0.134 * k, -2.61],
            0.046,
            0.08,
            'steel',
            rear,
            0.046,
            true,
          )
        for (let k = 0; k < 8; k++)
          r.box(
            [x - 0.35 + k * 0.062, 1.259, -2.626],
            [0.024, 0.024, 0.05],
            k % 3 ? metal : wallLight,
            rear,
          )
      }
    }
    r.batch(rear)
  }
  const unit = r.group([0, 0.916, -0.31])
  const scope = r.group([0.5, 0.705, -0.21], unit, 'Inspect scope')
  scope.rotation.x = -0.19
  const map = paint(1024, 640, () => {}),
    c = map.image.getContext('2d') as CanvasRenderingContext2D
  r.box([0, 0, -0.095], [1.65, 1.075, 0.38], metal, scope, 0.052)
  r.box([0, 0, 0.096], [1.57, 1, 0.035], 'iron', scope, 0.012)
  r.face([0, 0, 0.116], 1.49, 0.931, map, scope, true)
  for (const side of [-1, 1]) {
    r.box([side * 0.74, -0.51, -0.093], [0.08, 0.36, 0.14], 'iron', scope)
    for (const j of [-1, 1])
      r.cyl(
        [side * 0.793, 0.48 * j, 0.1],
        0.016,
        0.012,
        'iron',
        scope,
        0.016,
        true,
      )
  }
  const deck = r.group([0, 0.089, 0.334], unit)
  r.box([0, 0, -0.065], [2.77, 0.249, 0.344], 'iron', deck, 0.025)
  r.box([0, 0.004, 0.112], [2.7, 0.207, 0.016], metal, deck)
  const angles: number[] = [],
    dials = spec.controls.map(({ name }, i) => {
      const x = -1.12 + ((i + 0.5) * 2.13) / spec.controls.length
      const g = r.group([x, 0, 0.146], deck, name)
      r.cyl([0, 0, 0], 0.093, 0.04, 'iron', g, 0.093, true)
      r.cyl([0, 0, 0.027], 0.071, 0.035, metal, g, 0.071, true)
      r.box([0, 0.044, 0.048], [0.009, 0.052, 0.006], '#081814', g)
      r.text(
        [x, 0.155, 0.12],
        0.342,
        0.065,
        name.toUpperCase(),
        g.parent!,
      ).position.x = x
      angles.push(0)
      return g
    })
  const lever = r.group([1.13, 0, 0.147], deck, spec.action)
  r.cyl([0, 0, 0.02], 0.086, 0.06, 'iron', lever, 0.086, true)
  r.cyl([0, 0, 0.071], 0.062, 0.059, '#b6472e', lever, 0.062, true)
  const tray = r.group([-0.854, 0.07, -0.19], unit)
  r.box([0, 0, 0], [1.08, 0.104, 0.912], 'iron', tray, 0.025)
  for (let i = -4; i <= 4; i++)
    r.box([0, 0.054, 0.093 * i], [1.03, 0.003, 0.003], metal, tray)
  const optic = [4, 5, 10, 11, 13, 22, 23, 24, 29, 31].includes(id)
  const chip = [14, 15, 21, 26, 27, 28, 30, 35].includes(id)
  const move = r.group([0, 0.42, 0], tray, spec.controls[0].name + ' · adjust')
  const other = r.group(
    [0.32, 0.43, 0],
    tray,
    spec.controls[1].name + ' · adjust',
  )
  const colors = ['#87e3d0', '#ffab61', '#b3b6f7']
  const beam = new T.MeshBasicMaterial({ color: colors[id % 3] })
  const band = r.group([0, 0.42, 0], tray)
  if (optic) {
    for (const x of [-0.4, 0, 0.32]) {
      r.cyl([x, 0.216, 0], 0.022, 0.328, metal, tray)
      r.cyl([x, 0.092, 0], 0.081, 0.067, 'iron', tray)
    }
    for (let i = 0; i < 6; i++)
      r.cyl(
        [-0.48 + i * 0.043, 0.42, 0],
        0.114,
        0.043,
        i % 2 ? metal : 'iron',
        tray,
      ).rotation.z = Math.PI / 2
    r.mesh(new T.TorusGeometry(0.202, 0.025, 12, 40), metal, [0, 0, 0], move)
    r.cyl(
      [0, 0, 0],
      0.19,
      0.025,
      new T.MeshPhysicalMaterial({
        transparent: true,
        opacity: 0.34,
        color: colors[id % 3],
      }),
      move,
      0.19,
      true,
    )
    r.box([0, 0.115, 0.028], [0.012, 0.145, 0.01], 'paper', move)
    r.box([0, 0, 0], [0.043, 0.34, 0.264], metal, other, 0.005)
    r.box([-0.019, 0, 0], [0.688, 0.006, 0.006], beam, band)
    if ([4, 10, 22, 23, 24].includes(id)) {
      for (const s of [-1, 1])
        r.box(
          [s * 0.154, 0.116, 0],
          [0.414, 0.006, 0.006],
          beam,
          band,
        ).rotation.z = -s * 0.64
      r.box([0, 0.657, 0], [0.12, 0.05, 0.14], metal, tray)
    }
  } else if (chip) {
    for (let i = 0; i < 6; i++)
      r.cyl(
        [0, 0.12 + 0.109 * i, 0],
        i === 0 ? 0.31 : 0.264,
        0.038,
        i % 2 ? 'brass' : 'steel',
        tray,
      )
    for (const x of [-0.185, 0.185])
      for (const z of [-0.15, 0.15])
        r.cyl([x, 0.418, z], 0.014, 0.649, 'brass', tray)
    for (let i = -3; i <= 3; i++) {
      r.cyl([i * 0.043, 0.765, 0], 0.013, 0.17, 'iron', tray)
    }
    r.box([0, 0, 0.267], [0.197, 0.196, 0.023], '#23453f', move)
    r.box([0, 0, 0.285], [0.117, 0.11, 0.018], 'brass', move)
    for (let j = 0; j < 6; j++)
      r.box([0, j * 0.024 - 0.06, 0.303], [0.132, 0.006, 0.006], beam, move)
    r.cyl([0, 0, 0], 0.037, 0.428, 'steel', other, 0.004)
  } else if ([16, 17, 18, 19, 25].includes(id)) {
    for (const s of [-1, 1]) {
      r.box([s * 0.42, 0.363, 0], [0.099, 0.618, 0.21], metal, tray, 0.018)
      r.cyl([s * 0.37, 0.42, 0], 0.151, 0.11, 'iron', tray).rotation.z =
        Math.PI / 2
    }
    r.cyl(
      [0, 0, 0],
      0.108,
      0.63,
      new T.MeshPhysicalMaterial({
        color: '#bfe8fa',
        opacity: 0.32,
        transparent: true,
      }),
      move,
    ).rotation.z = Math.PI / 2
    r.cyl([0, 0, 0], 0.033, 0.641, beam, band).rotation.z = Math.PI / 2
    for (let k = -4; k <= 4; k++)
      r.mesh(
        new T.TorusGeometry(0.116, 0.008, 6, 32),
        'brass',
        [0.064 * k, 0, 0],
        band,
      ).rotation.y = 1.57
    r.cyl([0, 0.15, 0], 0.045, 0.212, metal, other)
  } else {
    for (const x of [-0.316, 0.316]) {
      r.box([x, 0.322, 0], [0.282, 0.482, 0.31], 'iron', tray, 0.025)
      r.cyl([x, 0.41, 0.174], 0.107, 0.036, metal, tray, 0.107, true)
      r.cyl([x, 0.41, 0.201], 0.085, 0.024, beam, tray, 0.085, true)
      for (let j = -2; j < 3; j++)
        r.box([x, j * 0.019 + 0.2, 0.159], [0.187, 0.006, 0.008], metal, tray)
    }
    r.box([0, 0, 0], [0.116, 0.464, 0.145], metal, move, 0.014)
    r.cyl([0, 0.193, 0], 0.048, 0.12, '#a2492f', other)
  }
  r.text(
    [0, 0.884, 0],
    0.94,
    0.15,
    (warm ? 'STUDY  ' : 'LAB  ') +
      number(id) +
      '   /   ' +
      (optic ? 'OPTICS' : chip ? 'DEVICE' : 'SOURCE'),
    tray,
  )
  let pulse = 0,
    target = 0,
    tilt = 0
  r.ticks.push((dt) => {
    const k = prefs.reduced ? 1 : Math.min(1, dt * 9)
    pulse = Math.max(0, pulse - dt * 3)
    lever.position.z = 0.147 - 0.046 * pulse
    move.rotation.z += (target - move.rotation.z) * k
    other.rotation.x += (tilt - other.rotation.x) * k
    dials.forEach((d, i) => (d.rotation.z += (angles[i] - d.rotation.z) * k))
  })
  function draw(v: string[], reading?: Reading, model = true, blink = false) {
    if (blink) pulse = 1
    spec.controls.forEach(
      (k, i) =>
        (angles[i] =
          1.98 - (3.96 * k.values.indexOf(v[i])) / (k.values.length - 1)),
    )
    target = angles[0] * (optic ? 1 : 0.22)
    tilt = angles[1] * 0.47
    if (id === 15) other.position.y = 0.35 + Number(v[0]) * 0.3
    if (id === 4 || id === 10) other.position.y = v[1] === 'Open' ? 0.7 : 0.43
    if (id === 22) move.position.x = Number(v[0].replace('−', '-')) * 0.038
    beam.color.set(reading ? '#ffcc86' : colors[id % 3])
    c.fillStyle = '#09191e'
    c.fillRect(0, 0, 1024, 640)
    const ink = (
      s: string,
      x: number,
      y: number,
      color = '#d7ece6',
      size = 30,
      w = 940,
    ) => {
      c.fillStyle = color
      c.font = size + 'px monospace'
      c.fillText(s, x, y, w)
    }
    ink(
      number(id) + '     /     ' + titles[id].toUpperCase(),
      40,
      62,
      '#eac892',
      38,
    )
    ink(v.join('    ·    '), 40, 119, '#9ccec8', 31)
    c.strokeStyle = '#254048'
    c.lineWidth = 1
    c.beginPath()
    for (let x = 42; x < 991; x += 47) {
      c.moveTo(x, 153)
      c.lineTo(x, 495)
    }
    for (let y = 153; y <= 495; y += 38) {
      c.moveTo(42, y)
      c.lineTo(982, y)
    }
    c.stroke()
    function graph(data: number[], color: string, alpha = 1) {
      const max = Math.max(...data, 1e-15)
      c.fillStyle = c.strokeStyle = color
      c.lineWidth = 5
      c.globalAlpha = alpha
      if (data.length < 15)
        data.forEach((d, i) => {
          c.fillRect(
            46 + (936 * (i + 0.2)) / data.length,
            492 - (300 * d) / max,
            554 / data.length,
            (300 * d) / max,
          )
          ink(
            String(fix(d)),
            44 + (936 * (i + 0.2)) / data.length,
            478 - (300 * d) / max,
            color,
            24,
            530 / data.length,
          )
        })
      else {
        c.beginPath()
        data.forEach((d, i) =>
          c.lineTo(42 + (940 * i) / (data.length - 1), 490 - (322 * d) / max),
        )
        c.stroke()
      }
      c.globalAlpha = 1
    }
    if (reading) {
      if (id === 18 || id === 19) {
        c.save()
        c.translate(512, 320)
        if (id === 18) {
          for (let i = 0; i < 2000; i++) {
            const a = i * 2.4,
              radius =
                reading.trace.indexOf(Math.max(...reading.trace)) * 1.23 +
                Math.sin(i * 23) * 2
            c.fillStyle = '#8ce7d9'
            c.fillRect(radius * Math.cos(a), radius * Math.sin(a), 2, 2)
          }
        } else if (v[3] === 'Orbit')
          for (let k = 1; k <= 6; k++) {
            c.beginPath()
            c.arc(0, 0, k * 26, 0, 7)
            c.strokeStyle = [+v[0], +v[1]].includes(k) ? '#ffd290' : '#44656a'
            c.stroke()
          }
        else {
          const grad = c.createRadialGradient(0, 0, 0, 0, 0, 168)
          grad.addColorStop(0, '#fcf6bc')
          grad.addColorStop(0.26, '#8ad5cb99')
          grad.addColorStop(1, '#8ad5cb00')
          c.fillStyle = grad
          c.fillRect(-170, -170, 340, 340)
        }
        c.restore()
      } else if (reading.angles && model) {
        const angles = reading.angles
        const pts = [[0, 0]]
        for (const angle of angles) {
          const [px, py] = pts.at(-1)!
          pts.push([px + Math.cos(angle), py + Math.sin(angle)])
        }
        const xs = pts.map((p) => p[0]),
          ys = pts.map((p) => p[1])
        const lo = Math.min(...xs),
          top = Math.min(...ys)
        const scale = Math.min(
          115,
          775 / (Math.max(...xs) - lo),
          255 / (Math.max(...ys) - top),
        )
        c.save()
        c.translate(112 - lo * scale, 200 - top * scale)
        for (let i = 0; i < angles.length; i++) {
          c.save()
          c.translate(pts[i][0] * scale, pts[i][1] * scale)
          c.rotate(angles[i])
          c.strokeStyle = '#ffcb76'
          c.lineWidth = 4
          c.beginPath()
          c.moveTo(0, 0)
          c.lineTo(scale, 0)
          c.lineTo(scale - 11, -8)
          c.moveTo(scale, 0)
          c.lineTo(scale - 11, 8)
          c.stroke()
          c.restore()
        }
        c.strokeStyle = '#77eed9'
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(xs.at(-1)! * scale, ys.at(-1)! * scale)
        c.stroke()
        c.restore()
      } else if (id === 7) {
        const max = Math.max(...reading.trace)
        for (let j = 0; j < reading.trace.length; j++) {
          c.fillStyle = 'rgba(215,233,220,' + reading.trace[j] / max + ')'
          c.fillRect(175, 160 + (320 * j) / reading.trace.length, 670, 4)
        }
      } else if (id === 20) {
        for (let j = 0; j < 3; j++) {
          const y = 433 - j * 110
          ink(['1s', '2s', '2p'][j], 128, y)
          c.strokeStyle = '#bcd4d4'
          c.lineWidth = 3
          c.strokeRect(288, y - 59, 456, 78)
          const n = reading.trace[j]
          if (n)
            ink(
              n === 2
                ? '↑   ↓'
                : v[0] === ['1s', '2s', '2p'][j] && j > 0
                  ? v[1]
                  : '↑',
              445,
              y,
              '#f6c171',
              55,
            )
        }
      } else if (id === 29 && !model) {
        ink('CALCULATED INTENSITY ONLY', 172, 340, '#b4cace', 36)
      } else {
        if (model && reading.other) graph(reading.other, '#f0bb77', 0.63)
        graph(reading.trace, '#8be4d2')
        if (id === 31 && model) {
          c.beginPath()
          c.moveTo(100, 470)
          c.bezierCurveTo(300, 145, 560, 400, 60 + 900 * +v[0], 160)
          c.strokeStyle = '#ffbf81'
          c.stroke()
        }
      }
      ink(reading.text, 40, 550, '#f8e8c8', 37)
      if (model)
        ink(
          reading.model || 'OBSERVATION   /   SIMULATED',
          40,
          609,
          '#95c1bd',
          26,
        )
    } else {
      ink(
        'READY   /   ' + spec.action.toUpperCase(),
        150,
        335,
        '#8bdecf',
        44,
        735,
      )
      ink(spec.goal, 40, 573, '#eed39d', 32)
      if ([26, 27, 28, 30].includes(id) && model) {
        const labels =
          id === 26
            ? ['CONTROL', 'CNOT', 'CHECK']
            : id === 27
              ? ['BELL', '2 BITS', 'X / Z']
              : id === 28
                ? ['H', 'PHASE', 'H']
                : ['AB', 'BC', 'CD']
        for (let j = 0; j < 3; j++) {
          c.strokeStyle = '#91c9c0'
          c.lineWidth = 2
          c.strokeRect(120 + j * 288, 387, 198, 75)
          ink(labels[j], 148 + j * 288, 436, '#e6c57c', 32, 145)
          if (j < 2) {
            c.beginPath()
            c.moveTo(318 + j * 288, 423)
            c.lineTo(408 + j * 288, 423)
            c.stroke()
          }
        }
      }
    }
    map.needsUpdate = true
  }
  return {
    draw,
    unit,
    focus: () => {
      r.lookAt([0, 1.27, -0.21], innerWidth < innerHeight ? 3.52 : 2.88)
      r.angle[0] = -0.34
    },
  }
}
function fix(v: number) {
  return +v.toFixed(3)
}
