import { suggestion } from './guidance'
import { react } from './reactions'
import knobVoice from './knob-voice.json'
import { Room, paint } from './room'
import { instrument } from './instrument'
import { entries } from './experiments'
import { trial, type Reading } from './models'
import { titles, number } from './registry'
import { log, plot, esc, book } from './journal'
import { seed } from './physics'
import { say, click } from './audio'
import { $, panel, note, modal, done, home, go } from './main'

type Actions = Record<string, () => void>
export function laboratory(r: Room, id: number) {
  const spec = entries[id - 4],
    device = instrument(r, id)
  const {
    controls,
    role,
    goal,
    question,
    theory,
    voice,
    open,
    action,
    source,
  } = spec
  const label = number(id) + ' · ' + titles[id],
    initial = () => controls.map((c) => c.values[0])
  const cards = ['1s↑']
  let v = initial(),
    model = true,
    guide = true,
    result: Reading | undefined,
    last: Reading | undefined,
    previous = '',
    guess = '',
    key = seed(),
    started = false
  let phase = 'ready',
    group = -1,
    combined = false,
    configuration = '',
    status = '',
    joined = false,
    base: Reading | undefined
  const visits = new Set<string>(),
    filters = new Set<number>()
  const history: { v: string[]; text: string }[] = []
  const kind =
    id === 35
      ? 'Hypothetical model'
      : id === 36
        ? 'Investigation'
        : id >= 31
          ? 'Interpretation'
          : id === 12
            ? 'Thought experiment'
            : 'Modern simulation'
  const settings = () => controls.map((k, i) => k.name + ' ' + v[i]).join(' · ')
  const setPhase = (s: string) => {
    phase = s
    render()
  }
  const choose = (i: number, direction = 1) => {
    if (!started) return
    if (
      (phase === 'flight' && i !== 1) ||
      (phase === 'bits' && i !== 1) ||
      !['ready', 'flight', 'bits', 'view'].includes(phase)
    ) {
      say('I’ll note the result before I change the setup.', true)
      return
    }
    const c = controls[i],
      n = c.values.length
    v[i] = c.values[(c.values.indexOf(v[i]) + direction + n) % n]
    click(560 + i * 150)
    if (phase === 'ready' || phase === 'view') {
      phase = 'ready'
      result = undefined
      group = -1
      status = ''
      guess = ''
    }
    say(
      (knobVoice as Record<string, string>)[c.name] ||
        'I’ll change that setting before the next trial.',
      true,
    )
    render()
  }
  const trigger = () => {
    if (phase === 'ready' || phase === 'view') run()
    else $('#panel>button')?.click()
  }
  controls.forEach((c, i) => {
    r.knobs[c.name] = (d) => choose(i, d)
    r.actions[c.name] = () => choose(i)
    r.actions[c.name + ' · adjust'] = () => choose(i)
  })
  r.actions[action] = trigger
  r.actions['Inspect scope'] = () => {
    r.lookAt([0.5, 1.6, -0.38], innerWidth < innerHeight ? 2.44 : 1.32)
    r.angle[0] = -0.43
  }
  r.onSize = () => {
    if (started) {
      device.focus()
      render()
    }
  }
  $('#desk').onclick = device.focus
  const flip = () => {
    model = !model
    say(
      model
        ? 'I’ll put the model beside the reading.'
        : 'I’m covering the diagram. Now I can see just the instrument.',
      true,
    )
    render()
  }
  function predict() {
    modal(
      '<h2>Mark a prediction</h2><p>' +
        goal +
        '</p><p>' +
        settings() +
        '</p><label>Prediction<input id="idea" maxlength="120" placeholder="What will I see?"></label><button id="ink">Write in ink</button>',
    )
    $('#ink').onclick = () => {
      guess = ($('#idea') as HTMLInputElement).value.trim()
      $('#close').click()
      say(
        'I’ll mark this as my prediction. Let’s see what survives the test.',
        true,
      )
      render()
    }
  }
  function run() {
    if (id === 36 && v[0] === v[1]) {
      status = 'Choose two different accounts.'
      render()
      return
    }
    if (id !== 31) key = seed()
    combined = false
    joined = false
    filters.clear()
    group = -1
    result = undefined
    status = ''
    configuration = settings()
    if (!guess || guess.startsWith('Decision ·'))
      guess =
        id === 36
          ? v[3]
          : id === 33
            ? 'P(Z+) = ' + v[0]
            : 'Decision · ' + v.join(' / ')
    if (id === 10) {
      say('My photon is in flight. I still have time to choose the exit.', true)
      setPhase('flight')
      return
    }
    if (id === 27) {
      say('I’ve shared the pair. I’ll keep one half at each station.', true)
      setPhase('pair')
      return
    }
    if (id === 33) {
      say('I’ve written my odds. Now I can choose what to measure.', true)
      setPhase('axis')
      return
    }
    measure()
  }
  function measure() {
    configuration = settings()
    base = trial(id, v, key, cards)
    result = base
    if (id === 20 && !base.text.startsWith('Forbidden')) cards.push(v.join(''))
    if (id === 8 || id === 12 || id === 32) {
      result = {
        text: id === 8 ? 'A+ ' + base.trace[0] + ' · B sealed' : base.text,
        trace: base.trace.slice(0, 2),
      }
      say(
        'I’ll seal my local record. The other station hasn’t heard from me.',
        true,
      )
      setPhase('sealed')
      return
    }
    if (id === 11 || id === 30) {
      say(
        'The original marks are fixed. I’ll bring over the partner log.',
        true,
      )
      setPhase('log')
      return
    }
    if (id === 27) {
      result = {
        text: 'Bell result · ' + base.bits!.toString(2).padStart(2, '0'),
        trace: [base.bits! >> 1, base.bits! & 1],
      }
      say('I’ll send my two ordinary bits to the receiver.', true)
      setPhase('send')
      return
    }
    finish()
  }
  function finish() {
    const read = base!
    result = read
    if (id === 36) {
      const accounts: Record<string, string> = {
        Everett: 'Everett retains correlated branches.',
        Copenhagen: 'The textbook account updates the state at measurement.',
        Bohm: 'Bohm adds a guided configuration.',
        GRW: 'GRW adds spontaneous localization.',
      }
      status =
        accounts[v[0]] +
        ' ' +
        accounts[v[1]] +
        ' ' +
        read.model +
        '. First prediction · ' +
        esc(localStorage.firstThought || 'No earlier prediction saved.')
    }
    previous = history.at(-1)?.text || ''
    history.push({ v: v.slice(), text: read.text })
    const answer = read.text + (read.model ? ' · ' + read.model : '')
    log({
      id: Date.now(),
      seed: key,
      model: label,
      settings: settings() + (id === 20 ? ' · ' + cards.join(', ') : ''),
      prediction: guess,
      result: answer,
      theory,
      open,
      trace: read.trace,
    })
    const changed = history.some(
      (h) => h.v.filter((s, i) => s !== v[i]).length === 1,
    )
    const tried = (i: number, s: string) => history.some((h) => h.v[i] === s)
    const variety = (i: number) => new Set(history.map((h) => h.v[i])).size >= 2
    const ok = (() => {
      switch (id) {
        case 4:
          return (
            tried(1, 'Closed') &&
            tried(2, 'Block B') &&
            history.some((h) => h.v.join() === '0,Closed,Both')
          )
        case 5:
          return tried(1, '1000') && tried(1, '1') && tried(0, '60')
        case 6:
          return variety(0) && variety(1)
        case 7:
          return tried(0, 'On') && tried(1, '+Z') && variety(2)
        case 8:
          return (
            history.some((h) => h.v[0] === h.v[1]) &&
            history.some((h) => Math.abs(+h.v[0] - +h.v[1]) === 90)
          )
        case 9:
          return variety(4)
        case 10:
          return variety(0) && variety(1)
        case 11:
        case 30:
          return combined
        case 12:
        case 32:
          return joined
        case 14:
          return variety(1)
        case 15:
          return variety(0) && variety(1)
        case 16:
          return variety(0) && variety(1)
        case 17:
          return variety(0) && variety(1) && variety(2)
        case 19:
          return (
            history.some(
              (h) => h.text.startsWith('Matched') && h.v[2] === '656',
            ) && variety(1)
          )
        case 20:
          return (
            history.some((h) => h.text.startsWith('Forbidden')) &&
            cards.length >= 3
          )
        case 22:
          return tried(0, '0') && variety(1)
        case 23:
          return variety(0)
        case 25:
          return variety(2) && variety(3)
        case 26:
          return tried(0, '+') && variety(0) && tried(1, 'X')
        case 27:
          return read.text.includes('corrected')
        case 28:
          return tried(0, '180') && variety(1)
        case 29:
          return variety(0) && variety(1)
        case 33:
          return variety(1)
        case 34:
          return variety(0) && tried(1, 'Merge')
        case 35:
          return variety(0) && variety(1)
        case 36:
          return read.model?.startsWith('Proposal')
        default:
          return changed
      }
    })()
    if (ok) {
      done()
      visits.add('complete')
    }
    if (id === 11 || id === 30)
      status =
        'Reunited · every bin matches. Open the log for the original counts.'
    if (!status)
      status = ok
        ? 'Comparison recorded. Open the log to pin both runs.'
        : changed
          ? 'One variable changed. Compare the two records.'
          : goal
    if (id === 27 && read.bits !== undefined && !ok)
      status =
        'Try ' + ['I', 'X', 'Z', 'XZ'][read.bits] + ' for these same bits.'
    const response =
      id === 36
        ? read.text.startsWith('Resolvable')
          ? 'I can resolve that difference in the model. Could I rule out stray noise?'
          : 'The two accounts give me the same numbers. This apparatus cannot settle the question.'
        : id === 5 && v[1] === '1'
          ? 'I read just one click or no click. How close would a thousand come?'
          : id === 4 &&
              v[1] === 'Closed' &&
              v[2] === 'Both' &&
              read.trace.includes(1000)
            ? 'That port is dark. Both paths are open, but their amplitudes cancel there.'
            : id === 20 && read.text.startsWith('Forbidden')
              ? 'That exact state is occupied. I need a different label.'
              : id === 4 && v[1] === 'Open'
                ? 'With the second splitter out, turning the phase plate can’t steer the counts.'
                : id === 17 && read.text.startsWith('Below')
                  ? 'Even this beam won’t release electrons below threshold.'
                  : id === 27 && !ok
                    ? 'I’ll check the order of the two bits and correct my receiver.'
                    : voice
    say(react(id, v, read.trace, read.text) || response, true)
    click(870)
    phase = 'view'
    render(true)
  }
  function filter(i: number) {
    group = i
    filters.add(i)
    const arr = base!.groups![i]
    result = {
      text:
        base!.captions![i] + ' · ' + arr.reduce((a, b) => a + b, 0) + ' events',
      trace: arr,
    }
    say(
      'I’m selecting the existing marks. I haven’t exposed another film.',
      true,
    )
    render()
  }
  function render(blink = false) {
    if (!started) return
    const actions: Actions = {}
    let title = role
    const measuring = phase !== 'ready' && phase !== 'view'
    let hint = guide
      ? goal
      : 'Choose settings freely. Mark your prediction before sampling.'
    if (guide && phase === 'view') hint = suggestion(id, v, result!.text)
    if (phase === 'sealed') {
      title = 'Record sealed'
      hint = 'Move to the other station before comparing.'
      actions[
        id === 12
          ? 'Outside · joint state'
          : id === 32 && v[0] === 'Bob'
            ? 'Move to Alice'
            : 'Move to B'
      ] = () => {
        r.lookAt([-0.6, 1.29, -0.26], 2.05)
        setPhase('outside')
      }
      if (id === 12)
        actions['Outside · mixture'] = () => {
          guess += ' · mixture'
          setPhase('outside')
        }
    } else if (phase === 'outside') {
      result = {
        text:
          (id === 32 && v[0] === 'Bob' ? 'Alice' : 'Station B') +
          ' · no message yet',
        trace: [0, 0],
      }
      hint =
        id === 12
          ? 'A mixture ignores joint phase. An isolated unitary account retains correlations. Neither lets you read the sealed entry.'
          : 'B can only compare after the channel opens.'
      actions['Open channel'] = () => {
        joined = true
        device.focus()
        status =
          (id === 8
            ? 'Both stations received the two logs. '
            : 'Same record communicated · ') + base!.text
        finish()
      }
    } else if (phase === 'flight') {
      title = 'In flight · choose the exit'
      actions['Detect photon'] = measure
    } else if (phase === 'axis') {
      title = 'Odds committed'
      actions['Measure Z'] = () => {
        v[1] = 'Z'
        measure()
      }
      actions['Measure X'] = () => {
        v[1] = 'X'
        measure()
      }
    } else if (phase === 'pair') {
      title = 'Entangled pair shared'
      actions['Measure Bell basis'] = measure
    } else if (phase === 'send') {
      title = 'Sender · ' + result!.text
      actions['Transmit bits'] = () => {
        setPhase('bits')
      }
    } else if (phase === 'bits') {
      title = 'Receiver · ' + result!.text
      actions['Apply correction'] = () => {
        base = trial(id, v, key)
        finish()
      }
    } else if (phase === 'log') {
      title = 'Unsorted records'
      actions[id === 11 ? 'Open partner log' : 'Announce Bell bits'] = () =>
        setPhase('filter')
    } else if (phase === 'filter') {
      title = 'Sort the same records'
      hint = 'Inspect each subset. Add them back without firing again.'
      base!.captions!.forEach(
        (s, i) => (actions[(filters.has(i) ? '✓ ' : '') + s] = () => filter(i)),
      )
      if (filters.size === base!.groups!.length)
        actions['Reunite'] = () => {
          const total = base!.trace.map((_, i) =>
            base!.groups!.reduce((s, g) => s + g[i], 0),
          )
          combined = total.every((n, i) => n === base!.trace[i])
          status =
            'Recombined · ' + (combined ? 'every bin matches' : 'check totals')
          finish()
        }
    } else {
      actions[action] = () => {
        run()
      }
      if (id === 27 && phase === 'view') {
        actions['Replay correction'] = () => {
          setPhase('bits')
        }
      }
      actions.Predict = predict
      actions[model ? 'Instrument only' : 'Show model'] = flip
      actions[guide ? 'Free play' : 'Guide'] = () => {
        guide = !guide
        render()
      }
      if (phase === 'view') {
        actions['Review run'] = () => $('#journal').click()
        if (id === 36) actions['Revisit experiment'] = () => $('#all').click()
        if (visits.has('complete'))
          actions[id === 36 ? 'Return to desk' : 'Next lab'] = () =>
            id === 36 ? home() : go(id === 30 ? 1 : id + 1)
      }
      actions.Reset = () => {
        v = initial()
        cards.splice(1)
        guess = ''
        result = undefined
        status = ''
        say(
          'I’ll reset the apparatus. My previous observations are safe.',
          true,
        )
        setPhase('ready')
      }
    }
    device.draw(v, result, model, blink || measuring)
    const diagram =
      (guess ? '<p>My note · ' + esc(guess) + '</p>' : '') +
      (result
        ? '<p class="read">' + esc(result.text) + '</p>' + plot(result.trace)
        : '<p class="read">' + settings() + '</p>') +
      (previous ? '<small>Previous</small><p>' + esc(previous) + '</p>' : '')
    note(
      kind,
      hint,
      role + ' · ' + (status || question),
      diagram +
        (result?.model && model ? '<p>' + esc(result.model) + '</p>' : ''),
      theory,
      open,
      source,
    )
    const extra =
      (id === 11 && phase === 'filter' && filters.size === 2
        ? '<label>Overlay <input id="overlay" type="range" min="0" max="100" value="0"></label>'
        : '') +
      '<div class="switches">' +
      controls
        .map(
          (k, i) =>
            '<button data-knob="' +
            i +
            '" ' +
            (measuring && !(i === 1 && ['flight', 'bits'].includes(phase))
              ? 'disabled'
              : '') +
            '><small>' +
            k.name +
            '</small><span>' +
            v[i] +
            ' ↻</span></button>',
        )
        .join('') +
      '</div>'
    panel(innerWidth < 800 && result ? result.text : title, actions, extra)
    if ($('#overlay'))
      $('#overlay').oninput = () => {
        const x = +($('#overlay') as HTMLInputElement).value / 100
        const [left, right] = base!.groups!
        if (x === 1) {
          actions.Reunite()
          return
        }
        device.draw(
          v,
          {
            text: 'Overlay · ' + Math.round(x * 100) + '%',
            trace: left.map((a, i) => a + x * right[i]),
            other: base!.trace,
            model: 'Partial sum / original',
          },
          true,
        )
      }
    document
      .querySelectorAll<HTMLButtonElement>('[data-knob]')
      .forEach((o) => (o.onclick = () => choose(+o.dataset.knob!)))
  }
  function start() {
    started = true
    device.unit.visible = true
    device.focus()
    render()
    say(question, true)
  }
  const historic = [5, 8, 9, 16, 17, 18, 19, 20, 25, 29, 36].includes(id)
  if (historic) {
    device.unit.visible = false
    const sheet = r.group([0, 0.925, 0.03], r.root, 'Sketch')
    const paper = paint(720, 512, (c) => {
      c.fillStyle = '#ebdbb5'
      c.fillRect(0, 0, 720, 512)
      c.fillStyle = '#36291c'
      c.font = 'italic 38px Georgia'
      c.fillText(role, 42, 78, 610)
      c.font = 'italic 32px Georgia'
      c.fillText(question, 42, 152, 628)
      c.strokeStyle = '#806442'
      c.lineWidth = 2
      c.strokeRect(43, 197, 630, 238)
      for (let i = 0; i < 3; i++) {
        c.beginPath()
        for (let x = 0; x <= 560; x++)
          c.lineTo(
            80 + x,
            315 +
              75 *
                Math.sin((x * (i + 1) * Math.PI) / 280) *
                Math.sin((x * Math.PI) / 560),
          )
        c.stroke()
      }
      if (id === 36) {
        c.font = '22px monospace'
        c.fillText(
          'First entry · ' + (localStorage.firstThought || 'Blank'),
          44,
          478,
          616,
        )
      }
    })
    r.face([0, 0, 0], 0.86, 0.611, paper, sheet, true).rotation.x = -Math.PI / 2
    r.lookAt([0, 0.94, 0], 0.65)
    r.pos[1] = 1.68
    r.angle[0] = -0.86
    r.actions.Sketch = () => {
      sheet.visible = false
      start()
    }
    note(
      'Dramatized viewpoint',
      question,
      'Sketch the question before entering the teaching model.',
      '',
      theory,
      open,
      source,
    )
    panel(role, {
      [id === 36 ? 'Design a test' : 'Sketch · enter simulation']:
        r.actions.Sketch,
    })
    say(question, true)
  } else start()
}
