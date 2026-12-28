import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const c = await b.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  const p = await c.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('unavailable'))
      console.log(m.text().slice(0, 120))
  })
  await p.goto('http://localhost:4173')
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready
    localStorage.outcomeSettings = JSON.stringify({
      quality: 'Low',
      reduced: true,
    })
  })
  await p.waitForFunction(() => !!navigator.serviceWorker.controller)
  p.on('requestfailed', (r) => console.log('Failed', r.url().slice(0, 90)))
  await c.setOffline(true)
  await p.reload()
  await p.waitForTimeout(1700)
  await p.screenshot({ path: 'shots/mobile-index.jpg' })
  await p.evaluate(() => {
    window.sounds = []
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      this.onplaying = () => sounds.push(this.src.slice(0, 48))
      return play.call(this)
    }
  })
  await p.locator('nav button').first().tap()
  await p.waitForSelector('#panel button')
  await p.waitForTimeout(1700)
  console.log('offline playback', await p.evaluate(() => sounds))
  assert(
    await p.evaluate(() =>
      sounds.some((x) => x.includes('voice') || x.includes('audio/x-wav')),
    ),
  )
  await p.tap('#pause')
  await p.tap('#pause')
  await p.tap('#replay')
  await p.tap('#notes')
  await p.locator('summary').first().tap()
  await p.tap('#notes')
  await p.tap('#stick')
  await p.tap('#desk')
  await p.locator('#panel button').first().tap()
  await p.waitForTimeout(500)
  await p.screenshot({ path: 'shots/mobile-sketch.jpg' })
  await p.tap('#settings')
  await p.locator('#seated').tap()
  await p.tap('#close')
  await p.tap('#back')
  await p.locator('nav button').last().tap()
  await p.waitForSelector('#cases')
  await p.locator('#cases button').nth(1).tap()
  await p.getByText('1,000 hits', { exact: true }).tap()
  await p.getByText('Controls', { exact: true }).tap()
  await p.tap('#det')
  await p.tap('#monitor')
  await p.tap('#close')
  await p.getByText('Fire one', { exact: true }).tap()
  await p.tap('#settings')
  console.log(
    'CPU renderer',
    await p.evaluate(() => {
      let gl = document.querySelector('canvas').getContext('webgl2')
      return gl.getParameter(
        gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL,
      )
    }),
  )
  await p.waitForTimeout(3300)
  console.log('observed', await p.locator('#fps').textContent())
  console.log('offline mobile touch passed', errors)
  assert.equal(errors.length, 0)
} finally {
  await b.close()
}
