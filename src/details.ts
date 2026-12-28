import { Room, paint } from './room'
import * as T from 'three'
export function writingDesk(r: Room) {
  const g = r.group([1.29, 0.92, 0.055], r.root, 'Sketch the experiment')
  g.rotation.y = -0.13
  const page = paint(540, 680, (c) => {
    c.fillStyle = '#e1c995'
    c.fillRect(0, 0, 540, 680)
    for (let i = 0; i < 40000; i++) {
      c.fillStyle = '#6c411314'
      c.fillRect(Math.random() * 540, Math.random() * 680, 1, 1)
    }
    c.strokeStyle = '#997e5488'
    c.lineWidth = 1
    for (let y = 120; y < 662; y += 40) {
      c.beginPath()
      c.moveTo(25, y)
      c.lineTo(515, y)
      c.stroke()
    }
    c.fillStyle = '#472e1f'
    c.font = 'italic 42px Georgia'
    c.fillText('Gedankenexperiment', 35, 86)
    c.font = '24px monospace'
    c.fillText('E. SCHRÖDINGER    /    1935', 35, 149)
    c.strokeStyle = '#543927'
    c.lineWidth = 4
    c.strokeRect(44, 202, 450, 209)
    c.strokeRect(64, 254, 94, 105)
    c.beginPath()
    c.arc(110, 308, 23, 0, 7)
    c.stroke()
    c.beginPath()
    c.moveTo(159, 305)
    c.lineTo(280, 305)
    c.lineTo(258, 287)
    c.stroke()
    c.beginPath()
    c.moveTo(314, 350)
    c.lineTo(297, 244)
    c.lineTo(353, 277)
    c.lineTo(401, 277)
    c.lineTo(454, 244)
    c.lineTo(439, 350)
    c.quadraticCurveTo(377, 409, 314, 350)
    c.stroke()
    for (let x of [344, 403]) c.fillRect(x, 315, 14, 7)
    c.font = 'italic 32px Georgia'
    c.fillText('One atom. One detector.', 42, 484)
    c.fillText('Two possible records.', 42, 525)
    c.fillText('P(t) = 1 − exp(−λt)', 42, 613)
  })
  const ctx = page.image.getContext('2d') as CanvasRenderingContext2D
  const drawing = ctx.getImageData(0, 0, 540, 680)
  let stroke = 1,
    writing = false
  r.face([0, 0, 0], 0.41, 0.516, page, g, true).rotation.x = -Math.PI / 2
  const pen = r.group([0.225, 0.012, 0.025], g)
  pen.rotation.set(1.57, 0.15, 0)
  r.cyl([0, 0, 0], 0.009, 0.27, 'iron', pen)
  r.cyl([0, -0.151, 0], 0.001, 0.033, 'brass', pen, 0.009)
  for (let y of [-0.104, 0.037, 0.124])
    r.cyl([0, y, 0], 0.01, 0.009, 'brass', pen)
  const refresh = () => {
    ctx.putImageData(drawing, 0, 0)
    ctx.fillStyle = '#e1c995'
    ctx.fillRect(18 + stroke * 500, 184, 500 * (1 - stroke), 475)
    page.needsUpdate = true
  }
  r.ticks.push((dt) => {
    if (!writing) return
    stroke = Math.min(1, stroke + dt * 0.9)
    refresh()
    pen.rotation.x = 0.85
    pen.position.set(
      -0.19 + 0.38 * stroke,
      0.118,
      0.135 + 0.042 * Math.sin(stroke * 22),
    )
    if (stroke === 1) {
      writing = false
      pen.rotation.x = 1.57
      pen.position.set(0.225, 0.012, 0.025)
    }
  })
  return {
    blank: () => {
      stroke = 0
      refresh()
    },
    sketch: (quick: boolean) => {
      stroke = quick ? 1 : 0
      writing = !quick
      refresh()
    },
    trace: (result: string) => {
      writing = false
      stroke = 1
      refresh()
      ctx.fillStyle = '#eddbb3'
      ctx.fillRect(20, 427, 490, 239)
      ctx.fillStyle = '#332316'
      ctx.font = 'italic 35px Georgia'
      ctx.fillText('I opened the lid and saw…', 42, 489, 450)
      ctx.fillText(result, 45, 560, 448)
      ctx.fillRect(42, 576, Math.min(440, result.length * 16), 3)
      page.needsUpdate = true
    },
  }
}
export function contact(r: Room, x: number, z: number, w: number, d: number) {
  const map = paint(128, 128, (c) => {
    const grad = c.createRadialGradient(64, 64, 19, 64, 64, 64)
    grad.addColorStop(0, '#130900cc')
    grad.addColorStop(0.54, '#13090088')
    grad.addColorStop(1, '#13090000')
    c.fillStyle = grad
    c.fillRect(0, 0, 128, 128)
  })
  const m = new T.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
  })
  const shadow = r.mesh(new T.PlaneGeometry(w, d), m, [x, 0.891, z], r.root)
  shadow.rotation.x = -Math.PI / 2
  shadow.castShadow = false
}
