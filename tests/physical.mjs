import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1152,height:768}})
 await p.addInitScript(()=>localStorage.outcomeSettings=JSON.stringify({quality:'Low',reduced:true}))
 await p.goto('http://localhost:5173')
 await p.click('#turn')
 await p.screenshot({path:'shots/index-new.jpg'})
 await p.click('[data-id="4"]')
 await p.waitForSelector('.switches')
 await p.waitForTimeout(1000)
 await p.screenshot({path:'shots/apparatus.jpg'})
 await p.mouse.move(253,450)
 console.log('hover',await p.locator('#target').textContent())
 await p.mouse.down();await p.mouse.move(297,450);await p.mouse.up()
 assert.match(await p.locator('[data-knob="0"]').textContent(),/45/)
 await p.mouse.click(729,450)
 console.log('reading',await p.locator('.read').textContent())
 assert.match(await p.locator('.read').textContent(),/lost/)
 console.log('knob drag and red button passed')
}finally{await b.close()}
