import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const mobile = !!process.env.MOBILE
  const p = await b.newPage({
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 1152, height: 768 },
    hasTouch: mobile,
    isMobile: mobile,
  })
  const errors = []
  p.on('pageerror', (e) => {
    console.log('ERROR', e.message)
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 120))
  })
  await p.addInitScript(() => {
    localStorage.outcomeSettings = JSON.stringify({
      mute: true,
      quality: 'Low',
      reduced: true,
    })
    window.speechSynthesis = undefined
  })
  await p.goto('http://localhost:' + (process.env.PORT || 5173))
  await p.waitForSelector('#turn')
  await p.waitForTimeout(1800)
  const shot = async (s) => {
    await p.waitForTimeout(600)
    await p.screenshot({
      path: 'shots/' + (mobile ? 'touch-' : '') + s + '.jpg',
    })
  }
  await shot('desk')
  const ids = process.argv.slice(2).length
    ? process.argv.slice(2).map(Number)
    : Array.from({ length: 33 }, (_, i) => i + 4)
  for (const i of ids) {
    const result = await p.evaluate(async (id) => {
      const $ = (s) => document.querySelector(s)
      const hit = (s) => {
        if (!$(s)) throw Error(s + ' missing ' + $('#panel').textContent)
        $(s).click()
      }
      hit($('#home').hidden ? '#all' : '#turn')
      hit('[data-id="' + id + '"]')
      for (let n = 0; n < 100 && !$('#panel button'); n++)
        await new Promise((r) => setTimeout(r, 40))
      const main = () => hit('#panel>button')
      if (!$('.switches')) main()
      if (!$('.switches')) throw Error('No controls ' + id)
      const act = (t) => {
        const o = [...document.querySelectorAll('#panel>button')].find(
          (b) => b.textContent === t,
        )
        if (!o) throw Error(t + ' ' + $('#panel').textContent)
        o.click()
      }
      const knob = (i) => hit('[data-knob="' + i + '"]')
      const step = (x = false) => {
        main()
        if (id === 10) {
          if (x) knob(1)
          main()
        }
        if (id === 33) {
          act(x ? 'Measure X' : 'Measure Z')
        }
        if (id === 8 || id === 12 || id === 32) {
          main()
          main()
        }
        if (id === 27) {
          main()
          main()
          const bits = $('#panel h3').textContent.slice(-2)
          const correction = ['I', 'X', 'Z', 'XZ'][parseInt(bits, 2)]
          for (
            let k = 0;
            k < 4 &&
            $('[data-knob="1"] span').textContent.split(' ')[0] !== correction;
            k++
          )
            knob(1)
          main()
        }
        if (id === 11 || id === 30) {
          main()
          for (const b of id === 11
            ? x
              ? ['Path L', 'Path R']
              : ['Fringe +', 'Fringe −']
            : ['00', '01', '10', '11'])
            act(b)
          act('Reunite')
        }
      }
      step()
      const first = $('.read').textContent
      const plan = {
        4: [[1], [2]],
        5: [[0, 0, 0, 1], [1]],
        6: [[1], [0], [1]],
        7: [[0], [1], [2]],
        8: [[1, 1]],
        9: [[4]],
        10: [[0]],
        11: [[2]],
        12: [[0]],
        13: [[0]],
        14: [[1]],
        15: [[0], [1]],
        16: [[0], [1]],
        17: [[0, 0, 1], [2]],
        18: [[0]],
        19: [[1, 2]],
        20: [[], [0]],
        21: [[0]],
        22: [[0, 0, 0], [1]],
        23: [[0, 1]],
        24: [[0]],
        25: [[2], [3]],
        26: [[0], [0, 1]],
        27: [[0]],
        28: [[0, 0, 0, 0], [1]],
        29: [[0], [1]],
        30: [[0]],
        31: [[0]],
        32: [[0]],
        33: [[0]],
        34: [[0], [1]],
        35: [[0, 0, 0], [1]],
        36: [[1, 1, 1, 2, 3, 4]],
      }
      for (const seq of plan[id]) {
        seq.forEach(knob)
        step(true)
      }
      if (!localStorage['finished' + id])
        throw Error(id + ' not completed ' + $('#panel').textContent)
      if (!$('.read')) throw Error('No reading')
      if (
        !JSON.parse(localStorage.folio).some((e) =>
          e.model.includes($('aside h2').textContent),
        )
      )
        throw Error('missing record')
      return [first, $('.read').textContent]
    }, i)
    console.log(i, result.join(' → '))
    if ([4, 9, 11, 14, 16, 22, 25, 27, 30, 31, 36].includes(i))
      await shot('chapter-' + i)
  }
  await p.evaluate(() => document.querySelector('#journal').click())
  assert.equal(await p.locator('article').count(), 2)
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
