import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
const p = await browser.newPage({ viewport: { width: 1024, height: 720 } })
let errs = []
p.on('pageerror', (e) => errs.push(e.message))
try {
  await p.addInitScript(() => {
    localStorage.outcomeSettings = JSON.stringify({
      quality: 'Low',
      reduced: true,
    })
    Object.defineProperty(window, 'speechSynthesis', { value: undefined })
    window.playing = new Set()
    window.max = 0
    const play = HTMLAudioElement.prototype.play
    HTMLAudioElement.prototype.play = function () {
      if (this.src.includes('/voice/')) {
        this.addEventListener('playing', () => {
          playing.add(this)
          window.max = Math.max(
            max,
            [...playing].filter((x) => !x.paused).length,
          )
        })
        this.onpause = this.onended = () => playing.delete(this)
      }
      return play.call(this)
    }
  })
  await p.goto('http://localhost:4173')
  const hit = async (s) =>
    p
      .locator(s)
      .first()
      .evaluate((e) => e.click())
  const enter = async (id) => {
    await hit((await p.locator('#home').isVisible()) ? '#turn' : '#all')
    await hit('[data-id="' + id + '"]')
    await p.waitForSelector('#panel button', { state: 'attached' })
  }
  const act = async (...names) =>
    p.evaluate((ns) => {
      for (const name of ns) {
        const el = [...document.querySelectorAll('#panel button')].find(
          (e) => e.textContent === name,
        )
        if (!el)
          throw Error(
            'Missing ' +
              name +
              ' found ' +
              document.querySelector('#panel').textContent,
          )
        el.click()
      }
    }, names)
  await p.locator('nav button').nth(1).click()
  await p.waitForSelector('#panel button')
  await act(
    'Fresh spin',
    'Z axis',
    'Trigger spin',
    'Stamp result',
    'Pull transparency',
    'Z ↑ replay',
    'Back to diagram',
    'Z ↓ replay',
    'Back to diagram',
    'Return to my page',
  )
  assert.equal(await p.evaluate(() => localStorage.finished1), '1')
  console.log('fresh spin OK')
  await enter(0)
  await act(
    'Approach desk',
    'Sketch the experiment',
    'Inspect atom',
    'Inspect detector',
    '4 seconds · 50.0%',
    'Connect indicator',
    'Place paper cat',
    'Seal box',
    'Start timer',
    'Dead',
  )
  await p.reload()
  await enter(0)
  await act('Resume exposure')
  await p.waitForFunction(() =>
    document.querySelector('#panel').textContent.includes('Unsure'),
  )
  await act('Detector', 'Open box', 'Record result', 'Toggle lid', 'Toggle lid')
  const ref = await p.evaluate(() => localStorage.box)
  await enter(1)
  await act(
    'Open box',
    'Record result',
    'Reveal branches',
    'Alive replay',
    'Back to diagram',
    'Dead replay',
    'Back to diagram',
    'Reflect',
    'Return to my page',
  )
  await enter(2)
  await act(
    'Prepare +X',
    'X axis',
    'Inspect probabilities',
    'Measure',
    'Mark classical record',
    'Repeat measurement',
    'Change basis',
    'Measure',
    'Compare interpretations',
    'Many-Worlds',
    'Copenhagen',
    'Experiments',
  )
  assert.equal(await p.evaluate(() => localStorage.box), ref)
  console.log('same record after reload and two perspectives')
  await enter(3)
  await act('1,000 hits', 'Right slit', '1,000 hits')
  await hit('#cases button:nth-child(2)')
  await act('1,000 hits', 'Stack films')
  assert.match(await p.locator('dialog').textContent(), /Two coherent openings/)
  await hit('#close')
  await enter(37)
  for (const n of [5, 4, 3]) {
    await hit('#cases button:nth-child(' + n + ')')
    await act('1,000 hits')
  }
  const result = await p.evaluate(() => JSON.parse(localStorage.slitRuns))
  assert.equal(result[2].visibility, result[3].visibility)
  assert.notEqual(result[3].visibility, result[4].visibility)
  assert.equal(await p.evaluate(() => localStorage.finished37), '1')
  console.log('both single films and three detector configurations OK')
  await hit('#journal')
  await hit('#same')
  assert.equal(
    await p.locator('article').first().textContent(),
    await p.locator('article').last().textContent(),
  )
  await hit('#close')
  await enter(4)
  await act('Launch photons', 'Reset', 'Launch photons')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.waitForTimeout(850)
  await p.screenshot({ path: 'shots/resized.jpg' })
  await hit('#soundToggle')
  await hit('#soundToggle')
  await hit('#back')
  assert.equal(await p.evaluate(() => window.max), 1)
  assert.deepEqual(errs, [])
  console.log('pin, resize, mute, rapid speech cancellation OK')
} finally {
  await browser.close()
}
