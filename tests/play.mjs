import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: [
    '--no-sandbox',
    '--enable-unsafe-swiftshader',
    '--disable-dev-shm-usage',
  ],
})
const errors = []
try {
  const mobile = !!process.env.MOBILE
  const p = await browser.newPage({
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 960, height: 640 },
    hasTouch: mobile,
    isMobile: mobile,
  })
  p.setDefaultTimeout(18000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.text().includes('Speech unavailable') || m.type() === 'error')
      console.log(m.text().slice(0, 180))
  })
  await p.goto('http://localhost:' + (process.env.PORT || 5173))
  await p.evaluate(() => {
    localStorage.outcomeSettings = JSON.stringify({
      reduced: true,
      quality: 'Low',
    })
  })
  await p.reload()
  await p.evaluate(() => {
    window.played = []
    let play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      this.addEventListener('playing', () => played.push(this.src.slice(0, 24)))
      return play.call(this)
    }
  })
  const shot = async (n) => {
    await p.waitForTimeout(650)
    await p.screenshot({
      path: 'shots/' + (mobile ? 'mobile-' : '') + n + '.jpg',
    })
  }
  const hit = async (s) => {
    let el = p.locator(s).first()
    await el.waitFor({ state: 'attached' })
    await el.evaluate((e) => e.click())
  }
  const act = async (...names) =>
    p.evaluate(async (list) => {
      for (const n of list) {
        for (let i = 0; i < 100; i++) {
          let button = [...document.querySelectorAll('#panel button')].find(
            (b) => b.textContent === n,
          )
          if (button) {
            button.click()
            break
          }
          if (i === 99)
            throw Error(
              n +
                ' missing. Found ' +
                document.querySelector('#panel').textContent,
            )
          await new Promise((r) => setTimeout(r, 100))
        }
      }
    }, names)
  const chapter = async (i) => {
    await p.locator('nav button:nth-child(' + i + ')').click()
    await p.waitForSelector('#panel button', { state: 'attached' })
  }
  const part = process.argv[2]
  if (part === 'cat' || !part) {
    await chapter(1)
    await shot('cat')
    await act(
      'Approach desk',
      'Sketch the experiment',
      'Inspect atom',
      'Inspect detector',
      '2 seconds · 29.3%',
      'Connect indicator',
      'Place paper cat',
      'Seal box',
      'Start timer',
      'Alive',
      'Unsure',
      'Open box',
      'Record result',
    )
    await shot('record')
    console.log(await p.evaluate(() => played.slice(0, 4)))
    const record = await p.evaluate(() => localStorage.box)
    await act('Toggle lid', 'Toggle lid')
    await p.reload()
    await chapter(1)
    await act('Last result')
    assert.equal(record, await p.evaluate(() => localStorage.box))
    await hit('#back')
    console.log('cat pass')
  }
  if (part === 'many' || !part) {
    await chapter(2)
    await act('Open box', 'Record result', 'Reveal branches')
    await p.waitForTimeout(2500)
    await shot('branches')
    const rec = await p.evaluate(() => localStorage.box)
    await act(
      'Alive replay',
      'Back to diagram',
      'Dead replay',
      'Back to diagram',
      'Reflect',
    )
    await shot('both')
    assert.equal(rec, await p.evaluate(() => localStorage.box))
    await hit('#back')
    console.log('many pass')
  }
  if (part === 'spin' || !part) {
    await chapter(3)
    await act(
      'Prepare +X',
      'Z axis',
      'Inspect probabilities',
      'Measure',
      'Repeat measurement',
      'Change basis',
    )
    await shot('spin')
    await act(
      'Measure',
      'Compare interpretations',
      'Copenhagen',
      'Many-Worlds',
      'Review cat',
    )
    await hit('#close')
    const records = await p.evaluate(() => JSON.parse(localStorage.spin))
    assert.equal(records[0], records[1])
    assert.equal(await p.evaluate(() => JSON.parse(localStorage.folio).find(e => e.model === "B · Copenhagen").prediction), "First axis Z")
    await act('Experiments')
    console.log('spin pass')
  }
  if (part === 'slits' || !part) {
    await chapter(4)
    for (let i = 0; i < 6; i++) {
      await hit('#cases button:nth-child(' + (i + 1) + ')')
      await act('Fire one', '1,000 hits')
      if (i === 2) {
        await shot('slits-2')
        await act('Controls')
        await hit('#monitor')
        assert.match(await p.locator('#live').textContent(), /1001/)
        await hit('#close')
      }
      if (i !== 2) await shot('slits-' + i)
    }
    await act('Controls')
    await p.locator('#path').evaluate((o) => {
      o.value = 90
      o.dispatchEvent(new Event('input'))
    })
    await hit('#close')
    await act('Run')
    await p.waitForTimeout(1200)
    await act('Stop', 'Results')
    assert.equal(
      await p.evaluate(
        () => Object.keys(JSON.parse(localStorage.slitRuns)).length,
      ),
      6,
    )
    await hit('#finish')
    console.log('slits pass')
  }
  console.log('errors', errors)
  assert.equal(errors.length, 0)
} finally {
  await browser.close()
}
