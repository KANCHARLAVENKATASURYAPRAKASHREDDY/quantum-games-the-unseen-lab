import { seed, random } from './physics'
import { log } from './journal'
import * as T from 'three'
import { Room } from './room'
import { say } from './audio'
import { panel, note, done, go, home, $ } from './main'
import { run, decay, percent } from './physics'
import { apparatus, record, commit, outcome } from './cat'
export function many(r: Room) {
  const a = apparatus(r),
    previous = record(),
    key = seed(),
    sample = previous || {
      ...run(4, 'Independent run', random(key)),
      seed: key,
    },
    p = decay(sample.seconds)
  const question =
    'If every version of you remembers only one outcome, how could you ever know that another version exists?'
  const deep =
    'Everett proposed a relative-state formulation in 1957. In later Many-Worlds accounts, the state evolves without a special collapse. Entanglement with the environment suppresses observable interference between macroscopic records. Squared amplitudes give the displayed Born weights, not a count of worlds.'
  const refs =
    'H. Everett III, “Relative State” Formulation of Quantum Mechanics, Rev. Mod. Phys. 29, 454 (1957). W. Zurek, Decoherence, einselection, and the quantum origins of the classical, Rev. Mod. Phys. 75, 715 (2003).'
  const seen = new Set<boolean>()
  const threads = r.group([0, 1.39, 0.22])
  threads.visible = false
  for (let sign of [-1, 1])
    for (let j = -8; j <= 8; j++) {
      const points = []
      for (let i = 0; i <= 70; i++) {
        let t = i / 70
        points.push(
          new T.Vector3(
            sign * t * 0.94,
            0.03 +
              Math.sin(t * 1.6) * (0.36 + j * 0.006) +
              Math.cos(t * 13 + j * 0.23) * 0.06,
            Math.sin(t * 13 + j * 0.21) * 0.085,
          ),
        )
      }
      r.mesh(
        new T.TubeGeometry(new T.CatmullRomCurve3(points), 65, 0.0026, 4),
        new T.MeshBasicMaterial({
          color: sign < 0 ? '#7ce8df' : '#ffbc7a',
          transparent: true,
          opacity: 0.63,
        }),
        [0, 0, 0],
        threads,
      )
    }
  const labels = [false, true].map((d) =>
    r.text(
      [d ? 0.87 : -0.87, 0.53, 0],
      0.61,
      0.109,
      (d ? 'DEAD  ' : 'ALIVE  ') + percent(d ? p : 1 - p),
      threads,
    ),
  )
  let age = 0
  r.ticks.push((dt) => {
    age += dt
    if (threads.visible) {
      threads.scale.x = Math.min(1, threads.scale.x + dt * 0.7)
      const meter = document.getElementById('coherence')
      if (meter)
        meter.textContent =
          'Illustrative coherence · ' +
          Math.round(100 * (1 - threads.scale.x)) +
          '%'
      threads.position.y = 1.39 + 0.014 * Math.sin(age * 1.5)
    }
  })
  const diagram = `<svg viewBox="0 0 250 122" width="100%"><g fill="none" stroke-width="2"><path d="M4 60H42C83 60 65 22 105 22" stroke="#86d8cd"/><path d="M42 60C83 60 65 99 105 99" stroke="#edb079"/></g><g font-size="14" fill="#f7e3bc"><text x="113" y="26">Alive · ${percent(1 - p)}</text><text x="113" y="103">Dead · ${percent(p)}</text><text x="77" y="65">Detector + observer</text></g></svg>`
  function explain(title: string, info: string, end = false) {
    note(
      'Interpretation',
      title,
      info,
      threads.visible
        ? '<small id="coherence"></small>' +
            (labels[0].visible
              ? diagram
              : 'System → detector → environment → observer')
        : '',
      deep,
      end ? question : 'What does a single observer remember?',
      refs,
    )
  }
  a.set(false, true)
  a.center()
  say(
    'The same clock. The same box. What if the equation never selected a single outcome?',
  )
  explain(
    'Open the box',
    previous
      ? 'Revisiting your recorded exposure.'
      : 'Independent replay setup. The exposure is one half-life.',
  )
  panel('Researcher · Everett’s 1957 proposal', {
    'Fresh spin': spinChoice,
    'Open box': () => {
      a.set(true, true, sample.dead)
      say(
        sample.dead
          ? 'I see a decay. I write down dead.'
          : 'No signal. I write down alive.',
        true,
      )
      explain('Record this outcome', 'The detector and my notebook agree.')
      panel(outcome(sample), {
        'Record result': () => {
          commit(sample)
          a.paper.trace(outcome(sample))
          say(
            'I can read this page perfectly. What does the equation say about the person reading it?',
          )
          explain(
            'Trace the correlations',
            'Many-Worlds is an interpretation. No experiment has confirmed the existence of other worlds.',
          )
          panel('One entry in my notebook', { 'Reveal branches': compare })
        },
      })
    },
  })
  function spinChoice() {
    a.set(false, false)
    r.lookAt([0, 1.49, -0.32], 1.54)
    const g = r.group([0, 1.66, -0.22], r.root, 'Trigger spin')
    r.box([0, 0, 0], [0.54, 0.39, 0.3], 'iron', g, 0.028)
    const lamps = [1, -1].map((v) =>
      r.cyl(
        [0, v * 0.09, 0.16],
        0.065,
        0.04,
        new T.MeshBasicMaterial({ color: '#454747' }),
        g,
        0.065,
        true,
      ),
    )
    const dial = r.cyl([0.17, 0, 0.16], 0.052, 0.05, 'brass', g, 0.052, true)
    const hand = r.box([0.17, 0, 0.19], [0.008, 0.09, 0.008], 'paper', g)
    say('I’ll measure one spin. Which way should I align the magnets?', true)
    explain(
      'Choose an axis',
      'A +Y preparation gives equal weights along X or Z.',
    )
    const choose = (axis: string) => {
      hand.rotation.z = axis === 'X' ? 1.57 : 0
      const down = random(key)() < 0.5,
        id = Date.now()
      const entry = (v: boolean) => axis + (v ? ' ↓' : ' ↑')
      function lamp(v: boolean) {
        lamps.forEach((o, i) =>
          (o.material as T.MeshBasicMaterial).color.set(
            i === +v ? '#ffe489' : '#454747',
          ),
        )
      }
      panel('+Y preparation · ' + axis, {
        'Trigger spin': () => {
          lamp(down)
          panel('My observation · ' + entry(down), {
            'Stamp result': () => {
              log({
                id,
                seed: key,
                model: 'A · Everett spin',
                settings: '+Y → ' + axis,
                prediction: 'Equal weights',
                result: entry(down),
                theory: 'Two equal Born weights',
                open: question,
              })
              say(
                'I’ve stamped the result in ink. Now I can pull the sheet across.',
                true,
              )
              panel('Entry ' + String(id).slice(-6), {
                'Pull transparency': overlay,
              })
            },
          })
        },
      })
      function overlay() {
        threads.visible = true
        threads.scale.x = 0.1
        g.visible = false
        labels.forEach((l) => (l.visible = false))
        explain(
          'Compare perspectives',
          'Teaching replay · +Y → ' +
            axis +
            '. Two weights of ½, not a count of worlds. Environmental records suppress accessible interference.',
        )
        const options: Record<string, () => void> = {}
        for (const v of [false, true])
          options[entry(v) + ' replay'] = () => {
            threads.visible = false
            g.visible = true
            lamp(v)
            seen.add(v)
            say(
              v
                ? 'The lower lamp flashed. I circled the arrow pointing down.'
                : 'The upper lamp flashed. I circled the arrow pointing up.',
              true,
            )
            explain(
              'First-person replay',
              'I circled ' + entry(v) + '. This observer has one record.',
            )
            panel('Educational replay · ' + entry(v), {
              'Back to diagram': overlay,
            })
          }
        if (seen.size === 2)
          options['Return to my page'] = () => {
            threads.visible = false
            g.visible = true
            lamp(down)
            done()
            say('Could my page alone tell me which explanation is right?', true)
            explain(
              'Original record · ' + entry(down),
              'Textbook account · update to the observed eigenstate. Everett · observer and instrument are correlated. Both give this same record.',
              true,
            )
            panel('Original · ' + entry(down), {
              Copenhagen: () => go(2),
              Experiments: home,
            })
          }
        panel('Educational comparison · ½ each', options)
      }
    }
    panel('Align analyzer', {
      'X axis': () => choose('X'),
      'Z axis': () => choose('Z'),
    })
  }
  function compare() {
    a.set(false, false)
    threads.visible = true
    threads.scale.x = 0.2
    r.lookAt([0, 1.48, -0.16], innerWidth < 700 ? 2.5 : 1.89)
    say(
      'I can draw the correlations, but I cannot send a message across this diagram.',
      true,
    )
    explain(
      'Compare both first-person records',
      'Educational replay only. The two curves represent correlations between nucleus, detector, environment and observer. No decision creates a world.',
    )
    const actions: Record<string, () => void> = {}
    for (const dead of [false, true])
      actions[
        (seen.has(dead) ? '✓ ' : '') + (dead ? 'Dead' : 'Alive') + ' replay'
      ] = () => {
        threads.visible = false
        seen.add(dead)
        a.paper.trace(dead ? 'Dead' : 'Alive')
        a.center()
        a.set(true, true, dead)
        say(
          dead
            ? 'My detector clicked. I remember only this result.'
            : 'The detector remained silent. This is the only outcome I remember.',
          true,
        )
        explain(
          'Educational replay · ' + (dead ? 'B' : 'A'),
          'This observer records ' +
            (dead ? 'a decay.' : 'no decay.') +
            ' Replays cannot change your saved record.',
        )
        panel('Educational replay · ' + (dead ? 'Dead' : 'Alive'), {
          'Back to diagram': compare,
        })
      }
    if (seen.size === 2)
      actions['Reflect'] = () => {
        threads.visible = false
        r.lookAt([0, 1.35, -0.14], innerWidth < 700 ? 2.25 : 1.68)
        a.set(true, true, false)
        r.compare = (dead) => a.set(true, true, dead)
        done()
        explain(
          'Two correlated records',
          'The diagram lets us compare perspectives. Neither observer sees the other record.',
          true,
        )
        say(question, true)
        panel(question, {
          'Return to my page': () => {
            r.compare = undefined
            a.set(true, true, sample.dead)
            a.paper.trace(outcome(sample))
            r.lookAt([1.29, 0.92, 0.055], 0.48)
            r.pos[1] = 1.53
            r.angle[0] = -0.94
            say('Could my page alone tell me which explanation is right?', true)
            explain(
              'Entry ' + String(sample.created).slice(-6),
              'Original result · ' +
                outcome(sample) +
                '. Choose Copenhagen to read the very same record in a textbook account.',
            )
            panel('Could my page alone tell me which explanation is right?', {
              'Compare explanations': () => $('#journal').click(),
              Copenhagen: () => go(2),
              Experiments: home,
            })
          },
          Copenhagen: () => go(2),
          Experiments: home,
        })
      }
    panel('Educational visualization · branch weights', actions)
  }
}
