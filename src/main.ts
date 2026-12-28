import { book, page, esc, perspectives } from './journal'
import { titles, order, number } from './registry'
import { transcript } from './audio'
import './style.css'
import * as T from 'three'
import { Room } from './room'
import {
  prefs,
  save,
  click,
  sound,
  pause,
  paused,
  replay,
  say,
  reset,
  mix,
} from './audio'
export const $ = (s: string) => document.querySelector<HTMLElement>(s)!
export const names = titles
const paths = [
  'M3 9l13-6 13 6-13 6z M3 9v14l13 6 13-6V9M16 15v14',
  'M4 16h5Q16 16 18 9T28 3M9 16Q16 16 18 23T28 29M9 16h19',
  'M3 24a14 14 0 1 1 26 0zM16 20l7-11M6 16h3M23 16h3M16 5v4',
  'M4 3v9m0 3v3m0 3v9M9 9q9 7 0 14M14 6q12 10 0 20M20 3q15 13 0 26',
  'M3 12h6l8-7v22l-8-7H3zM22 10q6 6 0 12M26 6q10 10 0 20',
  'M4 8h7m5 0h12M4 16h15m5 0h4M4 24h7m5 0h12M11 5v6h5V5zM19 13v6h5v-6zM11 21v6h5v-6z',
  'M3 12h6l8-7v22l-8-7H3zM22 12l8 8m0-8-8 8',
]
const icon = (i: number, w = 22) =>
  `<svg width="${w}" viewBox="0 0 32 32" stroke="currentColor" fill="none" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[i]}"/></svg>`
$('em').textContent =
  'If the detector has already made a record, what exactly changes when I look?'
$('.rule').textContent = 'Begin here'
$('#index').insertAdjacentHTML(
  'beforeend',
  '<button id="turn">Turn the page  ·  All 30 chapters →</button>',
)
$('#home').insertAdjacentHTML(
  'beforeend',
  '<button aria-label="Touch the sealed box" id="boxStart"></button>',
)
$('#boxStart').onclick = () => go(0)
$('#turn').onclick = index
$('nav').innerHTML = names
  .slice(0, 4)
  .map(
    (s, i) =>
      `<button data-ch="${i}"><small>${number(i)}</small>${icon(i, 38)}${s}<b>→</b></button>`,
  )
  .join('')
for (let i = 0; i < 76; i++)
  $('#dust').innerHTML +=
    `<i style="left:${Math.random() * 55}%;top:${Math.random() * 100}%;animation-delay:-${Math.random() * 9}s"></i>`
let first = true
let room: Room | undefined,
  renderer: T.WebGLRenderer,
  ch = 0,
  handlers: Record<string, () => void> = {},
  started = false
const intro =
  'If the detector has already made a record, what exactly changes when I look?'
function unlock() {
  sound()
  if (!started) {
    started = true
    say(intro)
  }
}
document.addEventListener('pointerdown', unlock, { once: true })
function footer() {
  $('footer').innerHTML =
    `<button id="soundToggle">${icon(prefs.mute ? 6 : 4)}Sound ${prefs.mute ? 'off' : 'on'}</button>${room ? `<button id="pause">${paused ? 'Resume' : 'Pause'}</button><button id="replay">Replay</button>` : ''}<button id="settings">${icon(5)}Settings</button>`
  $('#soundToggle').onclick = () => {
    prefs.mute = !prefs.mute
    prefs.ambience = !prefs.mute
    mix()
    save()
    replay()
    footer()
  }
  $('#settings').onclick = settings
  if (room) {
    $('#pause').onclick = () => {
      pause()
      footer()
    }
    $('#replay').onclick = replay
  }
}
footer()
export function modal(s: string) {
  const d = document.querySelector('dialog')!
  d.innerHTML = s + '<button id="close">Close</button>'
  d.showModal()
  $('#close').onclick = () => d.close()
}
function settings() {
  modal(
    `<h2>Settings</h2><label>Text size<input type="range" min="13" max="23" value="${prefs.copy || 15}" id="copy"></label>${Object.entries(
      {
        quality: 'Graphics',
        speed: 'Speech speed',
        seated: 'Seated mode',
        reduced: 'Reduced motion',
        ambience: 'Room sounds',
        mute: 'Mute voice',
        neutral: 'Neutral indicator',
      },
    )
      .map(
        ([k, v]) =>
          `<label>${v}${['quality', 'speed'].includes(k) ? `<select id="${k}">${(k === 'quality' ? ['Auto', 'Low', 'Medium', 'High'] : [0.75, 1, 1.25, 1.5]).map((a) => `<option ${prefs[k] == a ? 'selected' : ''}>${a}</option>`).join('')}</select>` : `<input type="checkbox" id="${k}" ${prefs[k] ? 'checked' : ''}>`}</label>`,
      )
      .join(
        '',
      )}<p>WASD to walk. Drag to look. Select an instrument or use the action below it. E activates the first action. R returns to the desk. On touchscreens, use the left stick to move.</p><small id="fps"></small><p></p>`,
  )
  document
    .querySelectorAll<HTMLInputElement>('dialog input,dialog select')
    .forEach(
      (o) =>
        (o.onchange = () => {
          prefs[o.id] =
            o.type === 'checkbox'
              ? o.checked
              : o.id === 'speed'
                ? +o.value
                : o.value
          document.documentElement.style.setProperty(
            '--copy',
            (prefs.copy || 15) + 'px',
          )
          save()
          mix()
          resize()
          footer()
          if (['mute', 'speed'].includes(o.id)) replay()
        }),
    )
}
export function panel(
  title: string,
  actions: Record<string, () => void>,
  extra = '',
) {
  handlers = actions
  $('#panel').innerHTML =
    `<h3>${title}</h3>${extra}` +
    Object.keys(actions)
      .map((k) => `<button>${k}</button>`)
      .join('')
  document.querySelectorAll<HTMLButtonElement>('#panel>button').forEach(
    (o, i) =>
      (o.onclick = () => {
        click()
        Object.values(actions)[i]()
      }),
  )
}
export function note(
  type: string,
  objective: string,
  info: string,
  diagram: string,
  deep: string,
  question: string,
  refs: string,
) {
  const priorSheet = ($('aside label input') as HTMLInputElement)?.value || 39
  const open = $('aside details')?.hasAttribute('open')
  $('aside').innerHTML =
    `<label>Sheet <input type="range" min="22" max="56" value="${priorSheet}" oninput="document.documentElement.style.setProperty('--sheet',this.value+'dvh')"></label><small>${number(ch)} · ${type}</small><h2>${names[ch]}</h2><small>Objective</small><p>${objective}</p>${diagram}<p>${info}</p><h3>${question}</h3><details ${open ? 'open' : ''}><summary>Go deeper</summary><p>${deep}</p></details><details><summary>References</summary><p>${refs}</p></details><small>Original dramatization</small>`
}
export function home() {
  reset()
  room?.dispose()
  room = undefined
  $('#target').textContent = ''
  $('#scene').hidden = true
  $('#home').hidden = false
  footer()
}
export function done() {
  localStorage['finished' + ch] = '1'
  if (ch < 4) $('nav').children[ch].querySelector('b')!.textContent = '✓'
}
names.slice(0, 4).forEach((_, i) => {
  if (localStorage['finished' + i])
    $('nav').children[i].querySelector('b')!.textContent = '✓'
  ;($('nav').children[i] as HTMLElement).onclick = () => go(i)
})
let scale = 1,
  frames = 0,
  since = 0,
  last = 0
function resize() {
  if (!room) return
  const q = prefs.quality
  scale =
    q === 'Auto'
      ? innerWidth < 800
        ? 1
        : 0.9
      : q === 'Low'
        ? 0.7
        : q === 'High'
          ? 1.5
          : 1
  renderer.setPixelRatio(Math.min(devicePixelRatio, scale))
  renderer.setSize(innerWidth, innerHeight)
  renderer.shadowMap.enabled = q === 'High' || q === 'Medium'
  room.cam.aspect = innerWidth / innerHeight
  room.cam.fov = innerWidth < innerHeight ? 76 : 56
  room.cam.setViewOffset(
    innerWidth,
    innerHeight,
    !$('aside').hidden && innerWidth > 850 ? innerWidth * 0.115 : 0,
    innerHeight *
      (ch >= 4 && ch <= 36 ? (innerWidth > innerHeight ? 0.17 : 0.115) : 0.055),
    innerWidth,
    innerHeight,
  )
  room.cam.updateProjectionMatrix()
}
window.onresize = () => {
  if (room && innerWidth <= 850) $('aside').hidden = true
  resize()
  room?.onSize?.()
}
function frame(now: number) {
  if (
    room &&
    $('#pause') &&
    $('#pause').textContent !== (paused ? 'Resume' : 'Pause')
  )
    $('#pause').textContent = paused ? 'Resume' : 'Pause'
  requestAnimationFrame(frame)
  if (!room) return
  if (prefs.quality === 'Low' && now - last < 33) return
  room.step(Math.min(0.15, (now - last) / 1000))
  last = now
  frames++
  if (now - since > 2200) {
    let fps = Math.round((frames * 1000) / (now - since))
    if ($('#fps'))
      $('#fps').textContent =
        fps + ' fps · ' + renderer.info.render.calls + ' draw calls'
    if (prefs.quality === 'Auto' && frames > 2 && fps < 28 && scale > 0.6) {
      scale -= 0.1
      renderer.setPixelRatio(scale)
    }
    frames = 0
    since = now
  }
}
requestAnimationFrame(frame)
export async function go(i: number) {
  unlock()
  room?.dispose()
  if (!first) reset()
  first = false
  ch = i
  if (!renderer) {
    renderer = new T.WebGLRenderer({ antialias: prefs.quality !== 'Low' })
    renderer.shadowMap.type = T.PCFShadowMap
    $('#world').append(renderer.domElement)
  }
  const r = (room = new Room(
    renderer,
    i >= 3 && ![12, 16, 19, 20, 25, 29, 32, 34, 36].includes(i),
  ))
  resize()
  $('#scene').hidden = false
  $('#home').hidden = true
  $('aside').hidden = innerWidth <= 850
  $('header').innerHTML =
    '<button id="back">← Desk</button><button id="desk">Focus</button><button id="all">Index</button><button id="journal">Log</button><button id="notes">Notebook</button>'
  $('#all').onclick = index
  $('#journal').onclick = journal
  $('#back').onclick = home
  $('#desk').onclick = () => r.home()
  $('#notes').onclick = () => {
    $('aside').hidden = !$('aside').hidden
    resize()
  }
  resize()
  $('#target').textContent = ''
  footer()
  panel('', {})
  $('aside').innerHTML = ''
  if (i >= 4 && i <= 36) {
    const m = await import('./lab')
    if (room === r) m.laboratory(r, i)
  }
  if (i === 0) {
    const m = await import('./cat')
    if (room === r) m.cat(r)
  }
  if (i === 1) {
    const m = await import('./many')
    if (room === r) m.many(r)
  }
  if (i === 2) {
    const m = await import('./spin')
    if (room === r) m.spin(r)
  }
  if (i === 3 || i === 37) {
    const m = await import('./slits')
    if (room === r) m.slits(r, i === 37)
  }
}
document.documentElement.style.setProperty('--copy', (prefs.copy || 15) + 'px')
function index() {
  const links = (ids: number[]) =>
    '<div class="grid">' +
    ids
      .map(
        (i) =>
          '<button data-id="' +
          i +
          '"><small>' +
          number(i) +
          '</small>' +
          names[i] +
          (localStorage['finished' + i] ? ' ✓' : '') +
          '</button>',
      )
      .join('') +
    '</div>'
  modal(
    '<small>Field notebook · original dramatizations</small><h2>Experiments</h2><p>Suggested route · The Unopened Box → Many-Worlds → Copenhagen → The Double Slit</p><button id="logs">My records & transcript</button><h3>Seven perspectives</h3>' +
      links(order.slice(30, 37)) +
      '<h3>Thirty experiments</h3>' +
      links(order.slice(0, 30)) +
      '<h3>Finale</h3>' +
      links([36]),
  )
  $('#logs').onclick = journal
  document.querySelectorAll<HTMLButtonElement>('[data-id]').forEach(
    (b) =>
      (b.onclick = () => {
        document.querySelector('dialog')!.close()
        go(+b.dataset.id!)
      }),
  )
}
function journal() {
  say('I’ll open my log. What did I expect the first time?', true)
  const list = book()
  const menu = list
    .map(
      (e, i) =>
        '<option value="' +
        i +
        '">' +
        esc(e.model) +
        ' · ' +
        String(e.id).slice(-6) +
        '</option>',
    )
    .join('')
  modal(
    '<h2>Field records</h2><p>Pin two trials to compare their evidence.</p>' +
      (menu
        ? '<div class="spread">' +
          [0, 1]
            .map(
              () =>
                '<div><select style="max-width:100%">' +
                menu +
                '</select><section></section></div>',
            )
            .join('') +
          '</div>'
        : '<p>No recorded trials yet.</p>') +
      (menu
        ? '<h3>Same evidence · different accounts</h3><button id="same">Use left record on both pages</button><div class="spread">' +
          [0, 1]
            .map(
              (i) =>
                '<div><select class="angle" style="max-width:100%">' +
                perspectives
                  .map(
                    ([name], k) =>
                      '<option value="' +
                      k +
                      '" ' +
                      (i === k ? 'selected' : '') +
                      '>' +
                      name +
                      '</option>',
                  )
                  .join('') +
                '</select><p></p></div>',
            )
            .join('') +
          '</div>'
        : '') +
      '<details><summary>Transcript · this visit</summary>' +
      transcript.map((t) => '<p>' + esc(t) + '</p>').join('') +
      '</details>',
  )
  if (menu) {
    const picks = document.querySelectorAll<HTMLSelectElement>(
      '.spread select:not(.angle)',
    )
    $('#same').onclick = () => {
      picks[1].value = picks[0].value
      picks[1].dispatchEvent(new Event('change'))
      say(
        'That readout is my original record. I’ll change only the explanatory layer.',
        true,
      )
    }
    document
      .querySelectorAll<HTMLSelectElement>('select.angle')
      .forEach((o) => {
        const update = () => {
          const [, a, q] = perspectives[+o.value]
          o.nextElementSibling!.innerHTML = a + '<br><em>' + q + '</em>'
        }
        o.onchange = update
        update()
      })
  }
  document
    .querySelectorAll<HTMLSelectElement>('.spread select:not(.angle)')
    .forEach((o, i) => {
      const pin = () => {
        o.nextElementSibling!.innerHTML = page(list[+o.value])
        localStorage['pin' + i] = list[+o.value].id
      }
      o.onchange = () => {
        pin()
        say('I’ll compare my two entries side by side.', true)
      }
      const n = list.findIndex((x) => x.id === +localStorage['pin' + i])
      o.selectedIndex = n >= 0 ? n : Math.min(i, list.length - 1)
      pin()
    })
}
let picked = ''
let start = [0, 0],
  prev = start,
  drag = -1
const world = $('#world')
world.onpointerdown = (e) => {
  world.setPointerCapture(e.pointerId)
  picked = room?.pick(e.clientX, e.clientY) || ''
  drag = e.pointerId
  prev = start = [e.clientX, e.clientY]
}
world.onpointermove = (e) => {
  if (!room) return
  if (drag === e.pointerId) {
    if (picked && room.knobs[picked]) {
      if (Math.abs(e.clientX - prev[0]) > 30) {
        room.knobs[picked](Math.sign(e.clientX - prev[0]))
        prev = [e.clientX, e.clientY]
      }
      return
    }
    room.turn(e.clientX - prev[0], e.clientY - prev[1])
    prev = [e.clientX, e.clientY]
  } else if (e.pointerType === 'mouse') {
    const t = $('#target')
    t.textContent = room.pick(e.clientX, e.clientY)
    t.style.left = Math.min(innerWidth - 160, e.clientX + 14) + 'px'
    t.style.top = e.clientY + 'px'
  }
}
world.onpointerleave = () => ($('#target').textContent = '')
world.onpointerup = (e) => {
  drag = -1
  if (!room || Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 7)
    return
  const key = room.pick(e.clientX, e.clientY)
  $('#target').textContent = ''
  if (key && (room.actions[key] || handlers[key])) {
    click()
    ;(room.actions[key] || handlers[key])()
  } else if (key) {
    const v = room.targets.get(key)!.getWorldPosition(new T.Vector3())
    room.lookAt(v.toArray())
  }
}
onkeydown = (e) => {
  if (!room || document.querySelector('dialog')!.open) return
  if (e.code === 'ArrowLeft' || e.code === 'ArrowRight')
    room.turn(e.code === 'ArrowLeft' ? -18 : 18, 0)
  if (e.code === 'ArrowUp' || e.code === 'ArrowDown')
    room.turn(0, e.code === 'ArrowUp' ? -18 : 18)
  room.keys.add(e.code)
  if (e.repeat) return
  if (e.code === 'KeyE') $('#panel>button')?.click()
  if (e.code === 'KeyR') room.home()
  if (e.code === 'Escape') home()
}
onkeyup = (e) => room?.keys.delete(e.code)
onblur = () => room?.keys.clear()
const stick = $('#stick')
function joy(e: PointerEvent) {
  if (!room || !stick.hasPointerCapture(e.pointerId)) return
  const a = stick.getBoundingClientRect()
  room.joy = [
    e.clientX - a.x - a.width / 2,
    e.clientY - a.y - a.height / 2,
  ].map((x) => T.MathUtils.clamp(x / 28, -1, 1))
  $('#stick i').style.transform =
    'translate(' + room.joy.map((x) => x * 24 + 'px').join() + ')'
}
stick.onpointerdown = (e) => {
  stick.setPointerCapture(e.pointerId)
  joy(e)
}
stick.onpointermove = joy
stick.onlostpointercapture = () => {
  if (room) room.joy = [0, 0]
  $('#stick i').style.transform = ''
}
if (
  document.querySelector('link[rel=manifest]') &&
  import.meta.env.PROD &&
  location.protocol !== 'file:' &&
  'serviceWorker' in navigator
)
  navigator.serviceWorker.register('/sw.js')
