import lines from './lines.json'
export const prefs = {
  mute: false,
  speed: 1,
  ambience: true,
  seated: false,
  quality: 'Auto',
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  ...JSON.parse(localStorage.outcomeSettings || '{}'),
}
export function save() {
  localStorage.outcomeSettings = JSON.stringify(prefs)
}
let ctx: AudioContext, volume: GainNode, pan: StereoPannerNode
export function sound() {
  if (ctx) {
    void ctx.resume()
    return
  }
  ctx = new AudioContext()
  volume = ctx.createGain()
  volume.connect(ctx.destination)
  pan = ctx.createStereoPanner()
  pan.connect(volume)
  mix()
  const rain = new Audio('/rain.mp3')
  rain.loop = true
  rain.volume = 0.31
  ctx.createMediaElementSource(rain).connect(volume)
  rain.play().catch(() => {})
  setInterval(() => {
    if (!document.hidden) click(Date.now() % 2000 > 1000 ? 1400 : 960, 0.023)
  }, 1000)
}
export function mix(x = -0.4) {
  if (volume) {
    volume.gain.value = prefs.ambience ? 1 : 0
    pan.pan.value = Math.min(1, Math.max(-1, x))
  }
}
export function click(hz = 410, loud = 0.09) {
  if (!ctx) return
  const o = ctx.createOscillator(),
    g = ctx.createGain(),
    t = ctx.currentTime
  o.type = 'triangle'
  o.frequency.setValueAtTime(hz, t)
  o.frequency.exponentialRampToValueAtTime(hz * 0.35, t + 0.06)
  g.gain.setValueAtTime(loud, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09)
  o.connect(g)
  g.connect(pan)
  o.start()
  o.stop(t + 0.1)
}
export const transcript: string[] = []
let current = '',
  id = 0,
  player: HTMLAudioElement | undefined,
  timer = 0

export let paused = false
const caption = () => document.querySelector<HTMLElement>('#caption')!
export function silence() {
  id++

  player?.pause()
  player = undefined
  clearTimeout(timer)
  window.speechSynthesis?.cancel()
  caption().textContent = ''
  paused = false
}
export function reset() {
  silence()

  current = ''
}
export function say(line: string, important = false) {
  if (!line || (line === current && caption().textContent)) return

  if (important || caption().textContent) silence()
  transcript.push(line)
  if (transcript.length > 160) transcript.shift()

  void speak(line)
}
export function replay() {
  if (current) {
    silence()
    void speak(current)
  }
}
async function speak(line: string) {
  current = line
  const n = ++id
  caption().textContent = line
  const end = () => {
    if (n !== id) return
    if (paused) {
      timer = window.setTimeout(end, 250)
      return
    }
    caption().textContent = ''
  }
  const textOnly = () => {
    if (n === id)
      timer = window.setTimeout(
        end,
        Math.max(2500, (line.length * 65) / prefs.speed),
      )
  }
  if (prefs.mute) return textOnly()
  const recorded = (lines as Record<string, string>)[line]
  if (recorded) {
    try {
      player = new Audio(recorded)
      player.playbackRate = prefs.speed
      player.onended = end
      if (!paused) await player.play()
      return
    } catch {
      if (n !== id || paused) return
    }
  }
  const voice = window.speechSynthesis
    ?.getVoices()
    .find((v) => v.localService && /^en/i.test(v.lang))
  if (voice) {
    const u = new SpeechSynthesisUtterance(line)
    u.voice = voice
    u.rate = prefs.speed
    u.onend = end
    u.onerror = textOnly
    speechSynthesis.speak(u)
  } else textOnly()
}
export function pause() {
  paused = !paused
  if (paused) {
    player?.pause()
    window.speechSynthesis?.pause()
  } else {
    void player?.play()
    window.speechSynthesis?.resume()
  }
}
