import { build } from 'vite'
import { readFileSync, writeFileSync } from 'node:fs'
const bundle = await build({
  build: {
    write: false,
    modulePreload: false,
    assetsInlineLimit: 2000000,
    rolldownOptions: { output: { codeSplitting: false } },
  },
})
const files = (bundle[0] || bundle).output
const data = (file, type) =>
  'data:' + type + ';base64,' + readFileSync('public' + file).toString('base64')
const code = files
  .find((x) => x.type === 'chunk')
  .code.replace(/\/(voice\/\d+|rain)\.mp3/g, (s) => data(s, 'audio/mpeg'))
  .replace(/<\/script/gi, '<\\/script')
const style = files
  .find((x) => x.fileName.endsWith('.css'))
  .source.replaceAll('/study.webp', data('/study.webp', 'image/webp'))
const html = readFileSync('index.html', 'utf8')
  .replace(/<link[^>]+>/g, '')
  .replace('</head>', () => '<style>' + style + '</style></head>')
  .replace(
    /<script.*?<\/script>/,
    () => '<script type="module">' + code + '</script>',
  )
const credits = readFileSync('public/credits.txt', 'utf8')
writeFileSync('Quantum-Games-The-Unseen-Lab.html', html + '<!--' + credits + '-->')
