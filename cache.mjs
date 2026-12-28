import { sep as pathSep } from 'node:path'
import { readdirSync, writeFileSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
let files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((x) => x.isFile() && x.name != 'sw.js')
  .map((x) => x.parentPath.slice(4).split(pathSep).join('/') + '/' + x.name)
let hash = createHash('sha256')
files.forEach((f) => hash.update(readFileSync('dist' + f)))
writeFileSync(
  'dist/sw.js',
  `
const key='outcome-${hash.digest('hex').slice(0, 12)}'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(${JSON.stringify(['/', ...files])})).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('outcome-')&&k!=key).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>e.respondWith(caches.match(e.request,{ignoreVary:true}).then(r=>r||fetch(e.request)))
`,
)
