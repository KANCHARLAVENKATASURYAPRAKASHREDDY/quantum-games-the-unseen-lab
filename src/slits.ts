import { seed, random } from './physics'
import { log, plot } from './journal'
import { Room, paint } from './room'
import { panel, note, done, home, $, modal } from './main'
import { say, click } from './audio'
import { distribution, visibility, percent } from './physics'
import * as T from 'three'
const titles = [
  'Single slit',
  'Coherent pair',
  'Which-path record',
  'Monitor off',
  'No path detector',
  'Partial measurement',
]
const explanations = [
  'A single finite opening spreads the electron wave. The broad central peak and small side lobes are diffraction.',
  'With no path information, complex amplitudes add before squaring. Individual arrivals accumulate into fringes.',
  'Orthogonal path records remove the interference term. Both single-slit intensities add.',
  'The detector still stores a path bit for each electron. Hiding the readout does not erase that correlation.',
  'With path coupling removed and coherence restored, fringes return while you watch the final screen.',
  'Partial path information reduces the contrast. The overlap of the detector states sets the interference term.',
]
const voices = [
  'I’ll send one electron through a single slit. Where will it land?',
  'I’ve opened the second slit. Let’s build up the pattern one electron at a time.',
  'I’ll let the detector record which path each electron takes.',
  'I’ve turned the monitor off. The detector is still recording.',
  'I’m still watching, but now I’ve disconnected the path detector.',
  'I’ll vary the path information. Watch the contrast of the fringes.',
]
const refs =
  'OpenStax University Physics III, §4.3. R. Feynman, Lectures on Physics III, Ch. 1. A. Tonomura et al., Am. J. Phys. 57, 117 (1989), single-electron buildup with an electron biprism. B.-G. Englert, Phys. Rev. Lett. 77, 2154 (1996).'
export function slits(r: Room, challenge = false) {
  let key = seed(),
    rng = random(key),
    side = 0,
    prediction = '',
    recorded = false
  const films: Record<string, number[]> = JSON.parse(localStorage.films || '{}')
  function stack() {
    if (!films.left || !films.right || !films.pair) {
      modal(
        '<h2>Three exposures needed</h2><p>Collect 500 or more hits on each of the left, right and coherent two-slit films. Keep the slit width and source fixed.</p>',
      )
      return
    }
    say('I’ll stack the two films. Where did those dark bands go?', true)
    const sum = films.left.map((n, i) => n + films.right[i])
    modal(
      '<h2>Two ways to open both paths</h2><small>Single films · added counts</small>' +
        plot(sum) +
        '<small>Two coherent openings</small>' +
        plot(films.pair) +
        '<p>Each sketch is scaled to its own peak. Adding separate intensities leaves out the interference term. The two open paths add amplitudes first.</p>',
    )
    if (!challenge) done()
  }
  let two = false,
    d = 0,
    monitor = true,
    spacing = 4,
    rate = 60,
    count = 0,
    running = false,
    elapsed = 0,
    model = distribution(false, 0),
    left = 0,
    right = 0
  let mode = 0,
    baseline = 0
  const pathBits: number[] = []
  const saved: Record<
    string,
    { count: number; visibility: string; spacing: number; hist: number[] }
  > = JSON.parse(localStorage.slitRuns || '{}')
  const hist = new Uint32Array(640)
  const board = r.group([0, 0.92, -0.65])
  r.box([0, 0.68, 0], [2.56, 1.36, 0.16], 'iron', board, 0.045)
  r.box([0, 0.68, 0.08], [2.44, 1.22, 0.025], 'steel', board, 0.02)
  const screen = paint(1280, 600, () => {}),
    c = screen.image.getContext('2d') as CanvasRenderingContext2D
  r.face([0, 0.68, 0.096], 2.4, 1.18, screen, board, true)
  const lamps = ['#58c5ad', '#e6c57f'].map(
    (color) => new T.MeshBasicMaterial({ color }),
  )
  const staticLab = r.group()
  for (const x of [-1.5, 1.5]) {
    const rack = r.group([x, 1.29, -0.62], staticLab)
    r.box([0, 0, 0], [0.39, 0.78, 0.48], 'steel', rack, 0.02)
    for (let j = 0; j < 4; j++) {
      const y = j * 0.176 - 0.26
      r.box([0, y, 0.245], [0.365, 0.153, 0.02], 'iron', rack, 0.006)
      for (let k = 0; k < 5; k++)
        r.cyl(
          [k * 0.042 - 0.12, y, 0.26],
          0.01,
          0.008,
          lamps[k % 2],
          rack,
          0.01,
          true,
        )
      r.cyl([0.111, y, 0.26], 0.038, 0.04, 'steel', rack, 0.038, true)
    }
  }
  for (const x of [-2.7, 0, 2.7]) {
    r.box([x, 0.53, -3.33], [2.59, 1, 0.94], '#90a2a5')
    for (let j = 0; j < 5; j++) {
      r.box([x + j * 0.51 - 1.02, 0.51, -2.85], [0.49, 0.92, 0.035], 'steel')
      r.box([x + j * 0.51 - 1.02, 0.83, -2.816], [0.21, 0.025, 0.034], 'iron')
    }
    r.box([x, 1.06, -3.33], [2.64, 0.09, 1], 'iron')
    r.box([x, 2.05, -3.79], [2.5, 1.36, 0.08], 'iron')
    for (let k = 0; k < 7; k++)
      r.box([x, 1.56 + k * 0.16, -3.74], [2.26, 0.012, 0.015], 'steel')
    for (let k = 0; k < 8; k++)
      r.cyl([x + k * 0.27 - 1, 1.36, -3.38], 0.07, 0.52, 'steel')
  }
  r.batch(staticLab)
  r.box([0, 0.936, 0.15], [2.9, 0.084, 0.5], 'iron', r.root, 0.014)
  const source = r.group([-0.98, 1.124, 0.12], r.root, 'Fire one')
  for (let k = 0; k < 10; k++)
    r.cyl(
      [k * 0.058 - 0.28, 0, 0],
      k % 2 ? 0.116 : 0.135,
      0.058,
      k % 2 ? 'steel' : 'iron',
      source,
    ).rotation.z = Math.PI / 2
  r.cyl([0.35, 0, 0], 0.045, 0.17, 'steel', source).rotation.z = Math.PI / 2
  r.text([0, -0.126, 0.17], 0.5, 0.074, 'ELECTRON SOURCE', source)
  const gate = r.group([-0.32, 1.13, 0.11], r.root, 'Slits')
  const sides = [-1, 1].map(() =>
    r.box([0, 0, 0], [1, 0.32, 0.08], 'steel', gate),
  )
  const middle = r.box([0, 0, 0], [1, 0.32, 0.08], 'steel', gate)
  const slide = r.box([0.02, 0, 0.052], [0.026, 0.32, 0.024], 'iron', gate)
  r.box([0, -0.155, 0], [0.35, 0.02, 0.16], 'iron', gate)
  const detector = r.group([0.11, 1.115, 0.12], r.root, 'Detector')
  for (let x of [-0.09, 0.09])
    r.box([x, 0, 0], [0.095, 0.24, 0.2], '#1c515d', detector, 0.016)
  const indicator = r.group([0.75, 1.136, 0.124], r.root, 'Monitor')
  r.box([0, 0, 0], [0.73, 0.31, 0.24], 'iron', indicator, 0.02)
  const display = paint(512, 160, () => {}),
    read = display.image.getContext('2d') as CanvasRenderingContext2D
  r.face([0, 0, 0.13], 0.66, 0.224, display, indicator, true)
  const light = r.mesh(
    new T.SphereGeometry(0.018),
    new T.MeshBasicMaterial({ color: 0xffcc77 }),
    [0, 0, 0],
    r.scene,
  )
  let flash = 0
  function refresh() {
    read.fillStyle = '#071215'
    read.fillRect(0, 0, 512, 160)
    if (monitor) {
      read.fillStyle = '#86e6d4'
      read.font = '34px monospace'
      read.fillText(
        d === 1 ? 'PATH RECORD' : d ? 'PARTIAL COUPLING' : 'DISCONNECTED',
        24,
        62,
      )
      read.fillText(
        d === 1 ? 'L ' + left + '   R ' + right : 'D = ' + percent(d),
        24,
        122,
      )
    }
    display.needsUpdate = true
    c.fillStyle = '#071923'
    c.fillRect(0, 0, 1280, 75)
    c.fillStyle = '#a2e3db'
    c.font = '25px monospace'
    c.fillText('DETECTION PLANE   /   ' + titles[mode].toUpperCase(), 32, 45)
    c.fillText('N = ' + count, 970, 45)
    c.fillStyle = '#071923'
    c.fillRect(0, 437, 1280, 163)
    c.fillStyle = '#d9ba86'
    c.font = '20px monospace'
    c.fillText('PREDICTION', 24, 475)
    c.fillStyle = '#7adbd6'
    c.fillText('OBSERVED', 24, 507)
    c.fillStyle = '#7adbd680'
    const max = Math.max(...model.weights)
    if (count)
      hist.forEach((v, i) =>
        c.fillRect(i * 2, 584, 2, -Math.min(138, (120 * v) / count / max)),
      )
    c.beginPath()
    c.strokeStyle = '#edc583'
    c.lineWidth = 3
    model.weights.forEach((v, i) => c.lineTo(i * 2, 584 - (120 * v) / max))
    c.stroke()
    screen.needsUpdate = true
    if ($('#live'))
      $('#live').textContent =
        count +
        ' hits · ' +
        prediction +
        ' · ' +
        Object.keys(saved).length +
        '/6 observed'
  }
  function fire(n = 1) {
    if (!count && n === 1) say('I’ll send just one through.', true)
    if (n === 1) click(1750)
    flash = 0.15
    c.fillStyle = '#a2fff1bc'
    for (let k = 0; k < n; k++) {
      const x = model.sample(rng)
      hist[x]++
      count++
      if (d === 1) {
        const isRight = two && rng() >= 0.5
        if (isRight) right++
        else left++
        const index = (count - 1) >> 5
        pathBits[index] =
          (pathBits[index] || 0) | (+isRight << ((count - 1) % 32))
      }
      const y = 80 + rng() * 350
      c.fillRect(x * 2, y, 2.4, 2.4)
      if (count < 15) {
        c.fillStyle = '#eefffe'
        c.fillRect(x * 2 - 2, y - 2, 6, 6)
        c.fillStyle = '#a2fff1bc'
      }
    }
    if (count - baseline >= 500 && !recorded) {
      recorded = true
      const trace = Array.from(hist)
      const which = two ? titles[mode] : side ? 'Right slit' : 'Left slit'
      log({
        id: Date.now(),
        seed: key,
        model: (challenge ? '03' : '02') + ' · ' + which,
        settings:
          'd/a ' +
          spacing +
          ' · D ' +
          d +
          ' · display ' +
          (monitor ? 'on' : 'off'),
        prediction: prediction || which,
        result:
          count + ' hits · ' + left + ' left and ' + right + ' right path tags',
        theory: explanations[mode],
        open: 'Which information could distinguish the paths?',
        trace,
      })
      if (mode < 2) {
        films[two ? 'pair' : side ? 'right' : 'left'] = trace
        localStorage.films = JSON.stringify(films)
      }
      if (challenge && [2, 3, 4].every((i) => i === mode || saved[i])) done()
      say(
        [
          'A broad band. Even a single opening gives me diffraction.',
          'Now I see fringes in the individual arrivals.',
          'The fringes have disappeared.',
          'No fringes, even with the monitor dark.',
          'The fringes are back. It wasn’t my eyes that mattered.',
          'The fringes fade gradually as the two path records become easier to distinguish.',
        ][mode],
        true,
      )
      saveRun()
      if (Object.keys(saved).length === 6) {
        running = false
      }
      controls()
    }
    refresh()
  }
  function saveRun() {
    saved[mode] = {
      count,
      visibility: two ? percent(visibility(d)) : '—',
      spacing,
      hist: Array.from(hist),
    }
    localStorage.slitRuns = JSON.stringify(saved)
  }
  function configure(i: number) {
    if (count - baseline >= 500) saveRun()
    mode = i
    two = i !== 0
    d = [0, 0, 1, 1, 0, 0.65][i]
    monitor = i !== 3
    clear()
    say(voices[i], true)
  }
  function clear() {
    running = false
    recorded = false
    key = seed()
    rng = random(key)
    pathBits.length = 0
    baseline = count = left = right = elapsed = 0
    hist.fill(0)
    model = distribution(two, d, spacing)
    c.fillStyle = '#050f16'
    c.fillRect(0, 0, 1280, 600)
    const width = 0.022,
      dist = width * spacing
    middle.scale.x = dist - width
    sides.forEach((o, i) => {
      o.scale.x = 0.17 - (dist + width) / 2
      o.position.x = (i ? 1 : -1) * (0.17 - o.scale.x / 2)
    })
    slide.position.x = ((side ? -1 : 1) * dist) / 2
    slide.visible = !two
    detector.position.y = d ? 1.115 : 0.91
    controls()
    refresh()
  }
  function controls() {
    note(
      'Experiment · ' + 'ABCDEF'[mode],
      challenge
        ? 'Compare C, D and E. Collect 500 hits each.'
        : 'Make left and right films with A, then a coherent film with B. Stack all three.',
      recorded
        ? explanations[mode]
        : 'Modern electron microscopist · ' +
            (two
              ? 'Both apertures are open.'
              : 'Only the ' + (side ? 'right' : 'left') + ' aperture is open.'),
      `<p id="live"></p><small>Slits · ${two ? 2 : 1} / Monitor ${monitor ? 'on' : 'off'}<br>Path D · ${percent(d)}<br>Visibility · ${two ? percent(visibility(d)) : '—'}</small><div class="bar"><i style="width:${two ? visibility(d) * 100 : 0}%"></i></div>`,
      'Far-field model. u = a sin θ / λ, a is slit width. I ∝ sinc²(πu)[1 + V cos(2πdu/a)], where d here is center spacing. V² + D² ≤ 1, with equality for this ideal balanced pure model. We condition on arrivals within the finite screen. Vertical position is spread uniformly for legibility.',
      'Does looking at the monitor matter?',
      refs,
    )
    const actions: Record<string, () => void> = {
      'Fire one': () => fire(),
      [running ? 'Stop' : 'Run']: () => {
        running = !running
        controls()
      },
      '1,000 hits': () => fire(1000),
      Controls: options,
      Reset: () => {
        clear()
        say(
          'I’ll reset the apparatus. My previous observations are safe.',
          true,
        )
      },
      Predict: () => {
        modal(
          '<h2>What will build up?</h2><button id="stripes">Fringes</button><button id="band">Broad band</button>',
        )
        for (const k of ['stripes', 'band'])
          $('#' + k).onclick = () => {
            prediction = $('#' + k).textContent!
            $('#close').click()
            say(
              'I’ll mark this as my prediction. Let’s see what survives the test.',
              true,
            )
            controls()
          }
      },
      ...(!challenge
        ? {
            [side ? 'Left slit' : 'Right slit']: () => {
              side = 1 - side
              configure(0)
              if (side)
                say(
                  'I’ve shut the left slit. I’ll keep the source exactly as it was.',
                  true,
                )
            },
            'Stack films': stack,
          }
        : {}),
      Results: review,
    }
    panel(
      '',
      actions,
      `<div id="cases">${titles.map((t, i) => `<button class="${mode === i ? 'active' : ''}" title="${t}">${'ABCDEF'[i]}${saved[i] ? ' ✓' : ''}</button>`).join('')}<small>${titles[mode]}</small></div>`,
    )
    document
      .querySelectorAll<HTMLButtonElement>('#cases button')
      .forEach((el, i) => (el.onclick = () => configure(i)))
    document
      .querySelectorAll<HTMLButtonElement>('#panel>button')
      .forEach((el, i) => (el.onclick = () => Object.values(actions)[i]()))
    refresh()
  }
  function options() {
    modal(
      `<h2>Instrument controls</h2><label>Both slits<input type="checkbox" id="two" ${two ? 'checked' : ''}></label><label>Slit spacing <output>${spacing} a</output><input id="spacing" type="range" min="2" max="7" value="${spacing}"></label><label>Path recording<input id="det" type="checkbox" ${d ? 'checked' : ''}></label><label>Path D <output>${percent(d)}</output><input type="range" id="path" min="0" max="100" value="${d * 100}"></label><label>Path monitor<input id="monitor" type="checkbox" ${monitor ? 'checked' : ''}></label><label>Rate <output>${rate}/s</output><input type="range" min="1" max="1000" value="${rate}" id="rate"></label><p>Changing geometry or path coupling starts a fresh screen. Rate and monitor changes keep all hits.</p>`,
    )
    const inp = (id: string) => $(id) as HTMLInputElement
    const update = () => {
      mode = !two ? 0 : d === 1 ? (monitor ? 2 : 3) : d ? 5 : 4
      inp('#det').checked = !!d
      inp('#path').value = String(d * 100)
      inp('#path').previousElementSibling!.textContent = percent(d)
      clear()
    }
    inp('#two').onchange = () => {
      two = inp('#two').checked
      update()
    }
    inp('#spacing').oninput = () => {
      spacing = +inp('#spacing').value
      inp('#spacing').previousElementSibling!.textContent = spacing + ' a'
      update()
    }
    inp('#det').onchange = () => {
      d = inp('#det').checked ? 1 : 0
      update()
    }
    inp('#path').oninput = () => {
      d = +inp('#path').value / 100
      update()
    }
    inp('#monitor').onchange = () => {
      monitor = inp('#monitor').checked
      if (two && d === 1) {
        if (count - baseline >= 500) saveRun()
        recorded = false
        baseline = count
        mode = monitor ? 2 : 3
        say(voices[mode], true)
      }
      controls()
    }
    inp('#path').onchange = () => say(voices[mode], true)
    inp('#spacing').onchange = () =>
      say('I’ll change that setting before the next trial.', true)
    inp('#rate').onchange = () => say('I’ll adjust how many I send.', true)
    inp('#rate').oninput = () => {
      rate = +inp('#rate').value
      inp('#rate').previousElementSibling!.textContent = rate + '/s'
    }
  }
  function review() {
    const bits =
      d === 1 && monitor
        ? '<p>Latest path records · ' +
          Array.from({ length: Math.min(count, 16) }, (_, i) => {
            const j = Math.max(0, count - 16) + i
            return (pathBits[j >> 5] >>> (j % 32)) & 1 ? 'R' : 'L'
          }).join(' ') +
          '</p>'
        : ''
    if (count - baseline >= 500) saveRun()
    modal(
      '<h2>Detection records</h2>' +
        bits +
        titles
          .map((t, i) => {
            const row = saved[i]
            return (
              '<p>' +
              String.fromCharCode(65 + i) +
              ' · ' +
              t +
              (row
                ? ' · ' +
                  row.count +
                  ' hits<br><small>V ' +
                  row.visibility +
                  ' · spacing ' +
                  row.spacing +
                  'a</small><svg viewBox="0 0 640 60" width="100%"><polyline stroke="#94e0db" fill="none" points="' +
                  row.hist
                    .map(
                      (v, k) =>
                        k + ',' + (59 - (56 * v) / Math.max(...row.hist)),
                    )
                    .join(' ') +
                  '"/></svg>'
                : ' · pending') +
              '</p>'
            )
          })
          .join('') +
        (Object.keys(saved).length === 6
          ? '<button id="finish">Return to study</button>'
          : ''),
    )
    if ($('#finish'))
      $('#finish').onclick = () => {
        document.querySelector('dialog')!.close()
        home()
      }
  }
  r.ticks.push((dt) => {
    flash -= dt
    light.visible = flash > 0
    light.position.set(-0.63 + (0.15 - flash) * 3, 1.15, 0.12)
    if (!running) return
    elapsed += dt * rate
    if (elapsed >= 1) {
      fire(Math.floor(elapsed))
      elapsed %= 1
    }
  })
  r.onSize = () =>
    r.lookAt([0, 1.29, -0.38], innerWidth < innerHeight ? 3.45 : 2.52)
  r.onSize()
  $('#desk').onclick = r.onSize
  r.actions.Slits = options
  r.actions.Detector = () => configure(d === 0 ? (monitor ? 2 : 3) : 4)
  r.actions.Monitor = () => {
    monitor = !monitor
    if (two && d === 1) {
      if (count - baseline >= 500) saveRun()
      recorded = false
      baseline = count
      mode = monitor ? 2 : 3
    }
    say(
      monitor
        ? 'I’ll change that setting before the next trial.'
        : 'The screen is dark. Let’s see whether the stripes come back.',
      true,
    )
    controls()
  }
  configure(challenge ? 2 : 0)
}
