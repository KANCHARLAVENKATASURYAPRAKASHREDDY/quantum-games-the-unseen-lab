import { log } from './journal'
import { seed, random } from './physics'
import { contact, writingDesk } from './details'
import * as T from 'three'
import { Room, paint } from './room'
import { say, prefs, click } from './audio'
import { panel, note, go, done, modal, $ } from './main'
import { run, decay, percent, type Run } from './physics'
export const outcome = (a: Run) => (a.dead ? 'Dead' : 'Alive')
export function record(): Run | undefined {
  return JSON.parse(localStorage.box || 'null')
}
export function commit(a: Run) {
  const history: Run[] = JSON.parse(localStorage.historyBox || '[]')
  if (!history.some((b) => b.created === a.created)) {
    history.push(a)
    localStorage.historyBox = JSON.stringify(history.slice(-100))
  }
  localStorage.box = JSON.stringify(a)
  log({
    id: a.created,
    seed: a.seed || 0,
    model: '01 · Cat',
    settings: a.seconds + ' s · ' + (a.reason || 'Open question'),
    prediction: a.prediction,
    result: outcome(a),
    theory: percent(decay(a.seconds)) + ' decay probability',
    open: 'What establishes a definite record?',
    trace: [decay(a.seconds), 1 - decay(a.seconds)],
  })
}
export function apparatus(r: Room) {
  const paper = writingDesk(r)
  contact(r, 0, -0.36, 1.94, 1.23)
  contact(r, -0.91, -0.07, 0.67, 0.5)
  contact(r, 0.856, -0.1, 0.87, 0.65)
  const b = r.group([0, 0.895, -0.36], r.root, 'Open box'),
    lid = r.group([0, 0.48, -0.34], b)
  r.box([0, 0.03, 0], [1.12, 0.06, 0.74], 'wood2', b, 0.012)
  for (let side of [-1, 1]) {
    r.box([side * 0.54, 0.25, 0], [0.045, 0.46, 0.73], 'wood', b)
    r.box([0, 0.25, side * 0.35], [1.06, 0.46, 0.04], 'wood', b)
    r.box(
      [side * 0.392, 0.049, 0.34],
      [0.065, 0.116, 0.766],
      'brass',
      lid,
      0.006,
    )
    r.box([side * 0.392, 0.246, 0.374], [0.065, 0.47, 0.012], 'brass', b)
    for (let y of [0.07, 0.17, 0.38, 0.45])
      r.cyl([side * 0.392, y, 0.385], 0.011, 0.012, 'iron', b, 0.011, true)
  }
  r.box([0, 0.05, 0.34], [1.14, 0.1, 0.75], 'wood2', lid, 0.015)
  r.box([0, 0.465, 0.387], [0.115, 0.14, 0.028], 'brass', b, 0.012)
  r.cyl([0, 0.452, 0.404], 0.016, 0.01, 'iron', b, 0.016, true)
  r.text([0, 0.237, 0.374], 0.54, 0.116, 'VERSUCH   ·   1935', b)
  const card = r.group([0, 0.55, 0.39], b)
  const picture = r.face(
    [0, 0.13, 0],
    0.44,
    0.31,
    paint(440, 310, (c) => {
      c.fillStyle = '#f0dfba'
      c.fillRect(0, 0, 440, 310)
      c.fillStyle = '#332920'
      let cat = new Path2D(
        'M140 195 Q85 115 116 30 L175 74 Q218 61 265 74 L324 30 Q355 115 300 195 Q220 250 140 195',
      )
      c.fill(cat)
      c.fillStyle = '#f1d288'
      for (let x of [175, 265]) {
        c.beginPath()
        c.ellipse(x, 138, 19, 8, 0, 0, 7)
        c.fill()
        c.fillStyle = '#211b16'
        c.fillRect(x - 2, 130, 4, 16)
        c.fillStyle = '#f1d288'
      }
      c.font = '23px monospace'
      c.fillStyle = '#392d22'
      c.textAlign = 'center'
      c.fillText('GEDANKENEXPERIMENT', 220, 278)
    }),
    card,
  )
  const result = [false, true].map((d) =>
    r.text(
      [0, 0.34, 0.006],
      0.48,
      0.09,
      prefs.neutral
        ? d
          ? 'DECAY'
          : 'STABLE'
        : d
          ? '✧   DEAD   ✧'
          : '✧   ALIVE   ✧',
      card,
      d ? '#523b30' : '#194838',
    ),
  )
  const atom = r.group([-0.91, 1.13, -0.07], r.root, 'Inspect atom')
  r.cyl([0, -0.2, 0], 0.157, 0.07, 'brass', atom)
  r.mesh(
    new T.SphereGeometry(0.052),
    new T.MeshBasicMaterial({ color: '#ffc46b' }),
    [0, 0, 0],
    atom,
  )
  for (let a of [0, 1, 2]) {
    let ring = r.mesh(
      new T.TorusGeometry(0.13, 0.004, 6, 42),
      'brass',
      [0, 0, 0],
      atom,
    )
    ring.rotation.set(0.6, a, 0)
  }
  r.glow([-0.91, 1.13, -0.06], '#fda94b', 0.52)
  const glass = new T.MeshPhysicalMaterial({
    color: '#a9dfec',
    transparent: true,
    opacity: 0.105,
    roughness: 0.1,
    metalness: 0.25,
    depthWrite: false,
  })
  r.cyl([0, 0, 0], 0.152, 0.336, glass, atom)
  r.cyl([0, 0.173, 0], 0.153, 0.015, 'brass', atom)
  const meter = r.group([0.856, 1.087, -0.1], r.root, 'Inspect detector')
  r.box([0, 0, 0], [0.434, 0.39, 0.44], 'iron', meter, 0.025)
  r.face(
    [0, 0.06, 0.223],
    0.346,
    0.181,
    paint(400, 210, (c) => {
      c.fillStyle = '#f9edca'
      c.fillRect(0, 0, 400, 210)
      c.translate(200, 200)
      for (let i = -10; i <= 10; i++) {
        c.save()
        c.rotate(i * 0.09)
        c.fillRect(-1, -170, 3, i % 5 ? 14 : 26)
        c.restore()
      }
      c.fillStyle = '#972904'
      c.rotate(-0.65)
      c.fillRect(-3, -145, 6, 145)
    }),
    meter,
  )
  for (let x of [-0.12, 0, 0.12])
    r.cyl([x, -0.109, 0.24], 0.037, 0.047, 'brass', meter, 0.037, true)
  const cable = r.mesh(
    new T.TubeGeometry(
      new T.CatmullRomCurve3([
        new T.Vector3(0.74, 0.98, 0.155),
        new T.Vector3(0.68, 0.928, 0.23),
        new T.Vector3(0.51, 1.145, 0.03),
      ]),
      24,
      0.014,
      8,
    ),
    '#25170f',
    [0, 0, 0],
    r.root,
  )
  let open = true,
    show = false
  r.ticks.push((dt) => {
    const k = prefs.reduced ? 1 : 1 - Math.exp(-6 * dt)
    lid.rotation.x += ((open ? -1.84 : 0) - lid.rotation.x) * k
    card.position.y += ((open && show ? 0.54 : 0.075) - card.position.y) * k
    card.position.z = open ? 0.18 : 0
    atom.rotation.y += dt * 0.5
  })
  picture.position.z = 0.002
  return {
    paper,
    set(isOpen: boolean, visible: boolean, dead?: boolean, wire = true) {
      open = isOpen
      show = visible
      card.visible = visible
      cable.visible = wire
      result.forEach((m, i) => (m.visible = dead === !!i))
      if (!isOpen) card.position.y = 0.075
    },
    center: () => r.lookAt([0, 1.31, -0.2], 1.39),
  }
}
const refs =
  'E. Schrödinger, Die gegenwärtige Situation in der Quantenmechanik (1935), §5. OpenStax University Physics III, §10.3 Radioactive Decay.'
export function cat(r: Room) {
  const a = apparatus(r)
  let stage = 0,
    seconds = 4,
    prediction = '',
    sample: Run | undefined,
    stop = 0,
    now = 0,
    hesitated = false
  let sketchTime = 0
  r.ticks.push((dt) => {
    if (sketchTime > 0) {
      sketchTime -= dt
      if (sketchTime <= 0 && stage === 1) next()
    }
  })
  const model = r.targets.get('Open box')!
  const anchor = r.targets.get('Sketch the experiment')!
  r.ticks.push((dt) => {
    const to = stage === 1 ? 0.04 : 1
    model.scale.setScalar(
      model.scale.x +
        (to - model.scale.x) * (prefs.reduced ? 1 : Math.min(1, dt * 5)),
    )
    model.position.x = (1 - model.scale.x) * anchor.position.x
    model.position.z = -0.36 * model.scale.x
  })
  const steps = [
    [
      'Approach desk',
      'I’m Erwin Schrödinger. It’s 1935. I’ll put a puzzle on paper. No real cat will enter this box.',
      'A thought experiment only. The apparatus and the cat are symbols.',
    ],
    [
      'Sketch the experiment',
      'An atom is easy to describe with symbols. How far can I take those symbols?',
      'The original proposal challenges applying the quantum state to everyday objects.',
    ],
    [
      'Inspect atom',
      'I cannot predict the instant of decay. But I can calculate the odds.',
      'The brass rings are a symbol for an unstable nucleus, not electron trajectories.',
    ],
    [
      'Inspect detector',
      'I’ll use this detector to turn a microscopic decay into a lasting record.',
      'The detector correlates a microscopic event with a macroscopic indicator.',
    ],
    [
      'Set exposure',
      'One half-life gives me even odds. How long shall I let the detector run?',
      'The simulated nucleus has a four-second half-life. Each additional half-life halves the surviving fraction.',
    ],
    [
      'Connect indicator',
      'If the detector clicks, the indicator will read dead. Otherwise it will read alive.',
      'Only a symbolic label changes. No animal is involved.',
    ],
    [
      'Place paper cat',
      'I’ll use this drawing to stand for the cat.',
      'Under unitary evolution the nucleus, detector and cat become entangled. Their states are correlated.',
    ],
    [
      'Seal box',
      'Now the tiniest event in the box has a consequence I couldn’t possibly miss.',
      'A coherent superposition has relative phases. A hidden coin merely leaves us ignorant about an existing value.',
    ],
    [
      'Start timer',
      'Now the box is sealed. What can I actually say about what’s happening inside?',
      'The exposure lasts for the chosen time, even if you wait longer to open the lid.',
    ],
    [
      'Predict the outcome',
      'I’ll leave the whole system alone. What should I write down before I look?',
      'Your prediction does not affect the apparatus.',
    ],
    [
      'Open box',
      'The detector has stopped. I can leave the box shut a little longer.',
      'Environmental interactions can suppress observable interference before anyone looks.',
    ],
    [
      'Record result',
      '',
      'One result cannot distinguish interpretations. The simulation samples an observable record without resolving the measurement problem.',
    ],
    [
      'Review the record',
      'Where, exactly, did the two possibilities in my calculation become this one experience?',
      'The same record can be examined through two different interpretations.',
    ],
  ]
  function next() {
    stage++
    draw()
  }
  function draw() {
    const [title, line, info] = steps[stage],
      p = decay(seconds)
    const answer = sample ? outcome(sample) : ''
    a.set(
      (stage > 1 && stage <= 7) || stage >= 11,
      stage >= 7,
      stage >= 11 ? sample?.dead : undefined,
      stage >= 6,
    )
    if (stage === 1) {
      a.paper.blank()
      r.lookAt([1.29, 0.92, 0.055], 0.48)
      r.pos[1] = 1.53
      r.angle[0] = -0.94
    }
    if (stage === 2 || stage === 4 || stage === 7 || stage === 11) a.center()
    if (stage === 3) r.lookAt([-0.91, 1.13, -0.07], 0.65)
    if (stage === 5) r.lookAt([0.856, 1.087, -0.1], 0.73)

    if (stage === 11)
      say(
        sample!.dead
          ? 'The counter fired. I have one definite entry for my notebook.'
          : 'No decay this time. My notebook still has just one entry.',
        true,
      )
    else say(line, stage === 10 || stage === 3 || stage === 7 || stage === 9)
    note(
      'Thought experiment',
      title,
      info,
      `<small>Accelerated · ${seconds / 4} half-lives · ${seconds} s</small><div class="bar"><i style="width:${p * 100}%"></i></div>Decay ${percent(p)} · Survival ${percent(1 - p)}${prediction ? '<p>Prediction · ' + prediction + '</p>' : ''}${stage >= 11 ? '<strong>Observed · ' + answer + '</strong>' : ''}`,
      'P(decay) = 1 − 2⁻ᵗ⸍ᵀ. A random decay time reproduces the statistics here. It makes no claim about a pre-existing value in quantum mechanics. Decoherence alone does not select a unique result.',
      'When does a possibility become a record?',
      refs,
    )
    const actions: Record<string, () => void> = {}
    if (stage === 4)
      for (const t of [4, 2, 8])
        actions[t + ' seconds · ' + percent(decay(t))] = () => {
          seconds = t
          next()
          if (t === 4)
            say(
              'Over this interval, decay and no decay have equal chances.',
              true,
            )
        }
    else if (stage === 8)
      actions[title] = () => {
        stop = Date.now() + seconds * 1000
        const key = seed()
        sample = { ...run(seconds, '', random(key)), seed: key }
        localStorage.pendingBox = JSON.stringify({ sample, stop })
        next()
      }
    else if (stage === 9)
      for (const v of ['Alive', 'Dead'])
        actions[v] = () => {
          prediction = v
          sample!.prediction = v
          localStorage.pendingBox = JSON.stringify({ sample, stop })
          if (Date.now() >= stop) next()
          else panel('Exposure in progress', {}, '<small id="count"></small>')
        }
    else if (stage === 10 && !sample!.reason) {
      for (const idea of ['Detector', 'Opening', 'No collapse', 'Unsure'])
        actions[idea] = () => {
          sample!.reason = idea
          localStorage.pendingBox = JSON.stringify({ sample, stop })
          draw()
          say(
            'I’ll note when I think the outcome became definite. My entry alone can’t settle it.',
            true,
          )
        }
    } else if (stage === 11)
      actions[title] = () => {
        commit(sample!)
        localStorage.removeItem('pendingBox')
        done()
        next()
      }
    else if (stage === 12) {
      let open = true
      actions['Toggle lid'] = () => a.set((open = !open), true, sample!.dead)
      actions['Try interference'] = () => go(3)
      actions.Repeat = () => go(0)
      actions['Many-Worlds'] = () => go(1)
      actions.Copenhagen = () => go(2)
      actions.Review = () =>
        modal(
          '<h2>Experimental record</h2><p>' +
            info +
            '</p><p>' +
            JSON.parse(localStorage.historyBox)
              .slice(-6)
              .reverse()
              .map(
                (v: Run) =>
                  v.seconds +
                  ' s · predicted ' +
                  v.prediction +
                  ' · observed ' +
                  outcome(v),
              )
              .join('<br>') +
            '</p>',
        )
    } else actions[title] = next
    if (stage === 1)
      actions[title] = () => {
        a.paper.sketch(prefs.reduced)
        if (prefs.reduced) {
          next()
          return
        }
        sketchTime = 1.15
        panel('Drawing the two alternatives…', {})
      }
    if (stage === 12) a.paper.trace(answer)
    if (stage === 0)
      r.actions['Open box'] = () => {
        if (stage === 0) next()
        else if (stage === 7) next()
        else if (stage === 10 && sample?.reason) next()
        else a.center()
      }
    if (stage === 12) r.actions['Open box'] = actions['Toggle lid']
    if (stage === 12)
      actions['My page'] = () => {
        r.lookAt([1.29, 0.92, 0.055], 0.48)
        r.pos[1] = 1.53
        r.angle[0] = -0.94
      }
    if (stage === 8 || stage === 10)
      actions['Sketch alternatives'] = () =>
        modal(
          '<h2>Two correlations</h2><p>Intact → silent → alive<br>Decayed → click → dead</p><p>In the ideal joint superposition these terms carry amplitudes and a relative phase. A sealed envelope with an unknown classical answer lacks this coherence.</p>',
        )
    if (stage === 0 && localStorage.pendingBox)
      actions['Resume exposure'] = () => {
        const saved = JSON.parse(localStorage.pendingBox)
        sample = saved.sample
        seconds = sample!.seconds
        stop = saved.stop
        prediction = sample!.prediction
        stage = prediction && stop <= Date.now() ? 10 : 9
        a.center()
        draw()
      }
    if (stage === 0 && record())
      actions['Last result'] = () => {
        sample = record()
        seconds = sample!.seconds
        prediction = sample!.prediction
        stage = 12
        a.center()
        draw()
      }
    panel(
      stage >= 11
        ? answer + ' · ' + (sample!.dead ? 'Decay detected' : 'No decay')
        : stage === 0
          ? 'Erwin Schrödinger · 1935 · Thought experiment'
          : stage === 10 && !sample!.reason
            ? 'When does it become definite?'
            : stage === 4 || stage === 9
              ? title
              : '',
      actions,
    )
  }
  r.ticks.push(() => {
    if (stage === 9 && prediction) {
      now = stop - Date.now()
      if (now <= 0) next()
      else if ($('#count'))
        $('#count').textContent = (now / 1000).toFixed(1) + ' s'
    }
    if (stage === 10 && !hesitated && Date.now() > stop + 8500) {
      hesitated = true
      say('Does opening this box change reality, or only reveal a record?')
    }
  })
  draw()
}
