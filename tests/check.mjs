import { chromium } from 'playwright'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: [
    '--no-sandbox',
    '--enable-unsafe-swiftshader',
    '--disable-dev-shm-usage',
  ],
})
const p = await browser.newPage({ viewport: { width: 1200, height: 780 } })
p.on('pageerror', (e) => console.log('ERROR', e.message))
p.on('console', (m) => {
  if (['warning', 'error'].includes(m.type()))
    console.log(m.text().slice(0, 180))
})
await p.goto('http://localhost:5173')
const shot = async (n) => {
  await p.waitForTimeout(1200)
  await p.screenshot({ path: 'shots/' + n + '.jpg' })
}
await p.waitForTimeout(900)
await shot('index')
await p.locator('nav button').first().click()
await p.keyboard.down('w')
await p.waitForTimeout(400)
await p.keyboard.up('w')
await p.mouse.move(300, 350)
await p.mouse.down()
await p.mouse.move(350, 340)
await p.mouse.up()
await shot('study')
await p.click('#notes')
await p.click('#settings')
await p.locator('#seated').evaluate((el) => el.click())
await p.click('#close')
await p.click('#back')
await browser.close()
