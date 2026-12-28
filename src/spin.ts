import { log } from './journal'
import { seed, random } from './physics'
import * as T from 'three'
import { Room } from './room'
import { say, click } from './audio'
import { panel, note, done, go, home, modal } from './main'
import { born, measure, percent, type Spin, type Axis } from './physics'
import { outcome, record, commit } from './cat'
import { run } from './physics'
export function spin(r: Room) {
  let state: Spin = { axis: 'X', sign: 1 },
    basis: Axis = 'Z',
    stage = 0,
    progress = 1
  const readings: string[] = []
  const key = seed(),
    rng = random(key)
  let guess = ''
  const bench = r.group([0, 0.93, -0.29])
  r.box([0, 0, 0], [2.36, 0.078, 0.8], 'iron', bench, 0.022)
  for (const x of [-1, 0, 1]) {
    r.cyl([x, 0.1, 0], 0.13, 0.13, 'brass', bench)
    r.cyl([x, 0.27, 0], 0.055, 0.37, 'steel', bench)
  }
  const source = r.group([-0.94, 0.46, 0], bench, 'Prepare +X')
  for (let i = 0; i < 12; i++) {
    r.cyl(
      [i * 0.033 - 0.17, 0, 0],
      i % 2 ? 0.137 : 0.154,
      0.034,
      i % 2 ? 'iron' : 'brass',
      source,
    ).rotation.z = 1.57
  }
  const magnets = r.group([-0.34, 0.46, 0], bench, 'Change basis')
  for (const side of [-1, 1]) {
    r.box(
      [0, side * 0.202, 0],
      [0.43, 0.25, 0.46],
      side === 1 ? '#8c3226' : '#2c5367',
      magnets,
      0.024,
    )
    r.box([0, side * 0.332, 0], [0.5, 0.036, 0.52], 'brass', magnets)
    r.text(
      [0, 0.21 * side, 0.233],
      0.23,
      0.087,
      side === 1 ? 'N' : 'S',
      magnets,
    )
  }
  const screen = r.group([0.15, 0.46, 0], bench, 'Measure')
  r.box([0, 0, 0], [0.27, 0.69, 0.39], 'iron', screen, 0.022)
  const lamps = [1, -1].map((d) => {
    r.cyl([0, d * 0.17, 0.21], 0.084, 0.05, 'brass', screen, 0.084, true)
    return r.cyl(
      [0, d * 0.17, 0.241],
      0.061,
      0.018,
      new T.MeshBasicMaterial({ color: '#303635' }),
      screen,
      0.061,
      true,
    )
  })
  r.text([0, 0, 0.199], 0.22, 0.068, '+  /  −', screen)
  const sphere = r.group([0.73, 0.51, 0.045], bench, 'Inspect probabilities')
  for (let j = 0; j < 6; j++) {
    let ring = r.mesh(
      new T.TorusGeometry(0.328, 0.0026, 6, 60),
      'brass',
      [0, 0, 0],
      sphere,
    )
    ring.rotation.y = (j * Math.PI) / 6
  }
  r.mesh(
    new T.TorusGeometry(0.328, 0.005, 6, 60),
    'brass',
    [0, 0, 0],
    sphere,
  ).rotation.x = Math.PI / 2
  const arrow = new T.ArrowHelper(
    new T.Vector3(1, 0, 0),
    new T.Vector3(),
    0.315,
    0x96ebd9,
    0.076,
    0.057,
  )
  sphere.add(arrow)
  r.text([0.73, 0.09, 0.33], 0.52, 0.085, 'BLOCH  ·  MODEL', bench)
  const dot = r.mesh(
    new T.SphereGeometry(0.023),
    new T.MeshBasicMaterial({ color: '#ffde88' }),
    [0, 0, 0],
    bench,
  )
  r.ticks.push((dt) => {
    magnets.rotation.x +=
      ((basis === 'X' ? Math.PI / 2 : 0) - magnets.rotation.x) *
      Math.min(1, dt * 7)
    progress = Math.min(1, progress + dt * 1.5)
    dot.visible = progress < 1
    dot.position.set(
      -0.73 + progress * 0.87,
      0.46 + Math.max(0, progress - 0.55) * 0.38 * state.sign,
      0,
    )
  })
  const refs =
    'MIT OpenCourseWare 8.04 Quantum Physics I, spin and measurement. IBM Quantum Learning, Basics of quantum information, Single systems. J. J. Sakurai & J. Napolitano, Modern Quantum Mechanics, Ch. 1. N. Bohr, Nature 121, 580–590 (1928).'
  const deep =
    'The wave function encodes probability amplitudes. The Born rule squares their magnitudes. For a pure spin state, P(+) = (1 + r · n)/2. Here r is the Bloch vector and n the measurement axis. Complementarity limits simultaneous sharp predictions for incompatible arrangements.'
  function draw() {
    const p = born(state, basis)
    const sign = state.sign > 0 ? '+' : '−'
    arrow.visible = stage > 0
    arrow.setDirection(
      new T.Vector3(
        state.axis === 'X' ? state.sign : 0,
        state.axis === 'Z' ? state.sign : 0,
        0,
      ),
    )
    lamps.forEach((o, i) =>
      (o.material as T.MeshBasicMaterial).color.set(
        readings.length && i === Number(state.sign < 0) ? '#ffcc79' : '#354248',
      ),
    )
    const objectives = [
      'Prepare a spin state',
      'Choose an arrangement',
      'Inspect probabilities',
      'Measure the particle',
      'Repeat in the same basis',
      'Change basis',
      'Measure again',
      'Compare the records',
    ]
    const info = [
      'An idealized non-destructive spin measurement, inspired by Stern–Gerlach. The sphere is a state diagram.',
      'The +X state is an equal superposition of +Z and −Z. It is definite along X.',
      'The axis changes which question the apparatus asks.',
      'The graph predicts the next reading. The arrow represents the state, not a physical spinning ball.',
      'Textbook collapse updates the state to the recorded eigenstate. Eyesight is irrelevant.',
      'An immediate ideal repeat gives the same result.',
      'The new axis is perpendicular. Both signs are equally likely again.',
      'Complementary measurements can change what the next instrument will record.',
    ]
    note(
      'Textbook model',
      objectives[stage],
      info[stage],
      stage
        ? `<small>State ${sign}${state.axis} · Axis ${basis}</small><div class="bar"><i style="width:${100 * p}%"></i></div>+ ${percent(p)} &nbsp; − ${percent(1 - p)}<p>Records · ${readings.join(' → ') || '—'}</p>`
        : '',
      deep,
      'What counts as a measurement?',
      refs,
    )
    const next = () => {
      stage++
      draw()
    }
    const choose = (x: Axis) => {
      basis = x
      if (stage === 1) guess = 'First axis ' + x
      say('I’ll align the magnets along ' + x + '.')
      next()
    }
    const fire = () => {
      state = measure(state, basis, rng)
      progress = 0
      click(810)
      readings.push((state.sign === 1 ? '+' : '−') + basis)
      say(
        (stage === 4
          ? 'The same record again. '
          : stage === 6
            ? 'On the new axis, I get '
            : 'My apparatus records ') +
          (state.sign === 1 ? 'positive ' : 'negative ') +
          basis +
          '.',
        true,
      )
      next()
    }
    switch (stage) {
      case 0:
        say('I want to know what my apparatus can tell me about a single spin.')
        panel('Copenhagen · Measurement laboratory', {
          'Prepare +X': () => {
            r.lookAt([0, 1.36, -0.3], innerWidth < innerHeight ? 3.18 : 1.94)
            say(
              'I’ve prepared a definite spin along X. Along Z, it’s a superposition.',
            )
            next()
          },
        })
        break
      case 1:
        panel('Set measurement axis', {
          'Z axis': () => choose('Z'),
          'X axis': () => choose('X'),
        })
        break
      case 2:
        panel('Axis ' + basis, {
          'Inspect probabilities': () => {
            say(
              p === 0.5
                ? 'Both results have equal probability.'
                : 'I expect a definite positive result.',
            )
            next()
          },
        })
        break
      case 3:
      case 6:
        panel('Next reading · + ' + percent(p) + ' / − ' + percent(1 - p), {
          Measure: fire,
        })
        break
      case 4:
        panel('Recorded ' + readings.at(-1), {
          'Repeat measurement': fire,
          'Mark classical record': () => {
            say(
              'I’ll use the instrument’s record to update my description.',
              true,
            )
            panel('Ink record · ' + readings[0], { 'Repeat measurement': fire })
          },
        })
        break
      case 5:
        panel(readings.join(' → '), {
          'Change basis': () => choose(basis === 'X' ? 'Z' : 'X'),
        })
        break
      case 7:
        localStorage.spin = JSON.stringify(readings)
        log({
          id: Date.now(),
          seed: key,
          model: 'B · Copenhagen',
          settings: 'Prepared +X',
          prediction: guess || 'Axis selected',
          result: readings.join(' → '),
          theory:
            'Immediate repeats agree. Orthogonal axes give equal probabilities.',
          open: 'Where does an apparatus become a classical record?',
        })
        panel(readings.join(' → '), {
          'Compare interpretations': compare,
          'Prepare again': () => go(2),
        })
        break
    }
  }
  function compare() {
    let a = record()
    if (!a) {
      const k = seed()
      a = { ...run(4, 'Independent run', random(k)), seed: k }
      commit(a)
    }
    const cat = outcome(a),
      visited = new Set<string>()
    const view = (mode: string) => {
      if (mode) visited.add(mode)
      const info =
        mode === 'Copenhagen'
          ? 'In a textbook collapse account, measurement yields one recorded result and updates the state. Copenhagen includes several historical viewpoints.'
          : mode
            ? 'Under unitary evolution, the observer becomes correlated with one record in each branch. This is an interpretation.'
            : 'Select each account to explain the same observations.'
      note(
        'Interpretations',
        'Read both accounts',
        info,
        '<p>Spin · ' +
          readings.join(' → ') +
          '<br>Cat · ' +
          cat +
          ' (' +
          a.seconds +
          ' s)</p>',
        deep,
        'Can this evidence distinguish the two?',
        refs,
      )
      if (mode)
        say(
          mode === 'Copenhagen'
            ? 'I update the state to match the reading. The instrument has already left its mark.'
            : 'I can also describe a larger state in which each observer has one definite record.',
          true,
        )
      const actions: Record<string, () => void> = {
        Copenhagen: () => view('Copenhagen'),
        'Many-Worlds': () => view('Many-Worlds'),
        'Review cat': () =>
          modal(
            '<h2>' +
              cat +
              '</h2><p>' +
              a.seconds +
              ' seconds · ' +
              (a.prediction === 'Independent run'
                ? 'Independent example'
                : 'Prediction · ' + a.prediction) +
              '</p><p>' +
              info +
              '</p>',
          ),
      }
      if (visited.size === 2) {
        done()
        actions.Experiments = home
        actions['Explore branches'] = () => go(1)
      }
      panel(
        'Same evidence · ' + readings.join(' → ') + ' · Cat ' + cat,
        actions,
        mode ? '<p style="max-width:470px">' + info + '</p>' : '',
      )
    }
    view('')
  }
  draw()
}
