import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 110))
  })
  await p.context().setOffline(true)
  await p.route('http://localhost:9312/', (route) =>
    route.fulfill({ path: 'Quantum-Games-The-Unseen-Lab.html', contentType: 'text/html' }),
  )
  await p.goto('http://localhost:9312/')
  await p.waitForTimeout(1900)
  await p.screenshot({ path: 'shots/start.jpg' })
  await p.click('#settings')
  await p.selectOption('#quality', 'Low')
  await p.click('#close')
  await p.locator('nav button').first().click()
  await p.waitForSelector('#panel button')
  await p.locator('#panel button').first().click()
  await p.waitForTimeout(1800)
  await p.screenshot({ path: 'shots/paper.jpg' })
  await p.click('#back')
  assert.deepEqual(errors, [])
  console.log('Standalone opened offline and reached sketch')
} finally {
  await b.close()
}
