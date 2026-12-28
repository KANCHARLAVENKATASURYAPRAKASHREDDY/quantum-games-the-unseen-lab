import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { prefs, mix } from './audio'
export type Point = [number, number, number]
export const vec = (p: Point) => new T.Vector3(...p)
export function paint(
  w: number,
  h: number,
  fn: (c: CanvasRenderingContext2D) => void,
) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  fn(el.getContext('2d')!)
  const map = new T.CanvasTexture(el)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export class Room {
  compare?: (dead: boolean) => void
  scene = new T.Scene()
  cam = new T.PerspectiveCamera(56, 1, 0.025, 28)
  root = new T.Group()
  targets = new Map<string, T.Group>()
  ticks: ((dt: number) => void)[] = []
  renderer: T.WebGLRenderer
  mats = new Map<string, T.Material>()
  geos = new Map<string, T.BufferGeometry>()
  onSize?: () => void
  knobs: Record<string, (d: number) => void> = {}
  actions: Record<string, () => void> = {}
  pos: Point = [0, 1.64, 2.45]
  angle: Point = [-0.28, 0, 0]
  keys = new Set<string>()
  joy = [0, 0]
  focus = false
  modern: boolean
  constructor(renderer: T.WebGLRenderer, modern = false) {
    this.renderer = renderer
    this.modern = modern
    this.scene.add(this.root)
    this.scene.background = new T.Color(0x152126)
    this.scene.fog = new T.FogExp2(modern ? 0x355067 : 0x322820, 0.055)
    this.cam.rotation.order = 'YXZ'
    this.home()
    this.decorate()
  }
  mat(key: string) {
    if (!this.mats.has(key)) {
      const wood = key.startsWith('wood'),
        metal = ['brass', 'steel', 'iron'].includes(key)
      const colors: Record<string, string> = {
        wood: '#995530',
        wood2: '#5e3624',
        brass: '#d69949',
        steel: '#92a8ad',
        iron: '#263339',
        paper: '#ede0b9',
      }
      const map = wood
        ? paint(512, 256, (c) => {
            c.fillStyle = '#eee2ce'
            c.fillRect(0, 0, 512, 256)
            for (let i = 0; i < 3200; i++) {
              c.fillStyle = 'rgba(45,15,3,' + Math.random() * 0.18 + ')'
              c.fillRect(
                Math.random() * 670 - 210,
                Math.random() * 256,
                Math.random() * 260,
                0.2 + Math.random() * 1.4,
              )
            }
          })
        : null
      if (prefs.quality === 'Low' && !metal)
        this.mats.set(
          key,
          new T.MeshLambertMaterial({ color: colors[key] || key, map }),
        )
      else
        this.mats.set(
          key,
          new T.MeshStandardMaterial({
            color: colors[key] || key,
            map,
            roughness: metal ? 0.32 : 0.69,
            metalness: metal ? 0.57 : 0,
          }),
        )
    }
    return this.mats.get(key)!
  }
  group(p: Point = [0, 0, 0], parent: T.Object3D = this.root, name = '') {
    let g = new T.Group()
    g.position.set(...p)
    parent.add(g)
    if (name) {
      g.name = name
      this.targets.set(name, g)
    }
    return g
  }
  mesh(geo: T.BufferGeometry, m: string | T.Material, p: Point, g: T.Object3D) {
    let o = new T.Mesh(geo, typeof m === 'string' ? this.mat(m) : m)
    o.position.set(...p)
    g.add(o)
    o.castShadow = o.receiveShadow = true
    return o
  }
  box(
    p: Point,
    size: Point,
    m: string | T.Material,
    g: T.Object3D = this.root,
    r = 0,
  ) {
    const key = size.join() + ':' + r
    if (!this.geos.has(key))
      this.geos.set(
        key,
        r ? new RoundedBoxGeometry(...size, 2, r) : new T.BoxGeometry(...size),
      )
    return this.mesh(this.geos.get(key)!, m, p, g)
  }
  cyl(
    p: Point,
    r: number,
    h: number,
    m: string | T.Material,
    g: T.Object3D = this.root,
    top = r,
    front = false,
  ) {
    const key = 'c' + [r, h, top]
    if (!this.geos.has(key))
      this.geos.set(key, new T.CylinderGeometry(top, r, h, 32))
    const a = this.mesh(this.geos.get(key)!, m, p, g)
    if (front) a.rotation.x = Math.PI / 2
    return a
  }
  face(
    p: Point,
    w: number,
    h: number,
    map: T.Texture,
    g: T.Object3D = this.root,
    lit = false,
  ) {
    return this.mesh(
      new T.PlaneGeometry(w, h),
      lit
        ? new T.MeshBasicMaterial({ map })
        : new T.MeshStandardMaterial({ map }),
      p,
      g,
    )
  }
  text(
    p: Point,
    w: number,
    h: number,
    s: string,
    g: T.Object3D = this.root,
    bg = '#152324',
    fg = '#fce0a0',
  ) {
    return this.face(
      p,
      w,
      h,
      paint(512, 96, (c) => {
        c.fillStyle = bg
        c.fillRect(0, 0, 512, 96)
        c.textAlign = 'center'
        c.fillStyle = fg
        c.font = '42px monospace'
        c.fillText(s, 256, 62, 490)
      }),
      g,
      true,
    )
  }
  glow(p: Point, color: string, scale: number) {
    const map = paint(128, 128, (c) => {
      let gr = c.createRadialGradient(64, 64, 0, 64, 64, 64)
      gr.addColorStop(0, '#ffffff99')
      gr.addColorStop(0.28, '#ffffff30')
      gr.addColorStop(1, '#ffffff00')
      c.fillStyle = gr
      c.fillRect(0, 0, 128, 128)
    })
    let sp = new T.Sprite(
      new T.SpriteMaterial({
        map,
        color,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
    sp.position.set(...p)
    sp.scale.setScalar(scale)
    this.scene.add(sp)
  }
  decorate() {
    const modern = this.modern,
      trim = modern ? 'steel' : 'wood2',
      wall = modern ? '#71888d' : '#3a4941',
      desk = modern ? '#617780' : 'wood'
    this.scene.add(
      new T.HemisphereLight(
        modern ? 0xeafaff : 0xffedd4,
        0xa38473,
        modern ? 1.6 : 0.85,
      ),
    )
    const lamp = new T.PointLight(
      modern ? 0xd6faff : 0xffbd69,
      modern ? 13 : 5.6,
      6,
      1.7,
    )
    lamp.position.set(-1.23, modern ? 2.8 : 1.59, -0.16)
    lamp.castShadow = true
    lamp.shadow.bias = -0.0006
    lamp.shadow.mapSize.setScalar(512)
    this.scene.add(lamp)
    const fill = new T.PointLight(0x96d5ff, modern ? 9 : 4, 8)
    fill.position.set(2.4, 2.6, -2)
    this.scene.add(fill)
    if (!modern) {
      const rain = new Float32Array(3 * 2 * 230)
      for (let i = 0; i < rain.length; i += 6) {
        rain[i] = rain[i + 3] = -3.699
        rain[i + 1] = 1 + Math.random() * 2.2
        rain[i + 4] = rain[i + 1] - 0.073
        rain[i + 2] = rain[i + 5] = Math.random() * 7.2 - 3.6
      }
      const drops = new T.BufferGeometry()
      drops.setAttribute('position', new T.BufferAttribute(rain, 3))
      this.scene.add(
        new T.LineSegments(
          drops,
          new T.LineBasicMaterial({
            color: 0xb5d9db,
            transparent: true,
            opacity: 0.4,
          }),
        ),
      )
      this.ticks.push((dt) => {
        for (let i = 1; i < rain.length; i += 6) {
          rain[i] -= dt * 2.1
          if (rain[i] < 1) rain[i] = 3.32
          rain[i + 3] = rain[i] - 0.073
        }
        drops.attributes.position.needsUpdate = true
      })
    }
    for (let i = -10; i < 10; i++)
      this.box(
        [0, -0.04, 0.4 * i + 0.2],
        [8, 0.08, 0.394],
        modern ? '#45565d' : i % 2 ? 'wood' : 'wood2',
      )
    this.box([0, 3.65, 0], [8, 0.1, 8], wall)
    for (let i = 0; i < 4; i++) {
      const g = this.group()
      g.rotation.y = (i * Math.PI) / 2
      this.box([0, 1.8, -4], [8, 3.6, 0.1], wall, g)
      for (const y of [0.08, 1, 3.45])
        this.box([0, y, -3.9], [8, 0.11, 0.13], trim, g)
      for (let j = -4; j < 5; j++)
        this.box([j, 0.55, -3.92], [0.065, 0.86, 0.09], trim, g)
      if (i === 2 || i === 1) {
        for (let j = -2; j <= 2; j++) {
          const a = this.group([j * 1.46, 2.19, -3.84], g)
          this.box([0, 0, 0], [1.46, 2.42, 0.1], trim, a)
          this.face(
            [0, 0, 0.06],
            1.32,
            2.28,
            paint(170, 320, (c) => {
              const grad = c.createLinearGradient(0, 0, 60, 320)
              grad.addColorStop(0, '#122a3e')
              grad.addColorStop(0.6, '#6197a9')
              grad.addColorStop(1, '#192f35')
              c.fillStyle = grad
              c.fillRect(0, 0, 170, 320)
              for (let k = 0; k < 400; k++) {
                c.fillStyle = '#c4e6ef44'
                c.fillRect(
                  Math.random() * 170,
                  Math.random() * 320,
                  1,
                  Math.random() * 12,
                )
              }
            }),
            a,
            true,
          )
          this.box([0, 0, 0.08], [0.045, 2.3, 0.04], trim, a)
          for (let y of [-0.4, 0.4])
            this.box([0, y, 0.08], [1.4, 0.04, 0.04], trim, a)
        }
      }
    }
    if (!modern) {
      this.box([0, 2.15, -3.78], [3.72, 2.04, 0.16], 'wood', this.root, 0.03)
      this.face(
        [0, 2.15, -3.69],
        3.56,
        1.89,
        paint(1024, 512, (c) => {
          c.fillStyle = '#142c27'
          c.fillRect(0, 0, 1024, 512)
          c.fillStyle = '#e4e8d1'
          c.font = 'italic 40px serif'
          ;[
            'iℏ ∂Ψ / ∂t  =  ĤΨ',
            'Ψ  =  α | 0 ⟩ + β | 1 ⟩',
            '| α |²  +  | β |²  =  1',
            'P(t) = 1 − exp(−λt)',
            'λ = ln 2 / T½',
          ].forEach((t, i) => c.fillText(t, 50, 80 + i * 92))
          c.strokeStyle = '#bcdac6'
          c.lineWidth = 3
          c.beginPath()
          c.moveTo(576, 50)
          c.lineTo(576, 407)
          c.lineTo(985, 407)
          c.stroke()
          c.beginPath()
          for (let i = 0; i < 400; i++)
            c.lineTo(576 + i, 407 - 340 * Math.exp(-i / 130))
          c.stroke()
        }),
        this.root,
        true,
      )
      for (let x of [-2.94, 2.94]) {
        this.box([x, 1.67, -3.67], [1.95, 3.34, 0.46], trim)
        for (let i = 0; i < 7; i++) {
          this.box([x, i * 0.44 + 0.16, -3.37], [1.9, 0.052, 0.55], 'wood')
          for (let k = 0; k < 17; k++) {
            const h = 0.25 + ((k * 97 + i * 33) % 67) / 450
            const xx = x - 0.8 + k * 0.1
            this.box(
              [xx, 0.19 + i * 0.44 + h / 2, -3.32],
              [0.091, h, 0.29],
              ['#732f25', '#2d493c', '#805329', '#3c3031', '#344246'][
                (k * 3 + i * 7) % 5
              ],
            )
            this.box(
              [xx, 0.24 + i * 0.44, -3.17],
              [0.086, 0.012, 0.008],
              'brass',
            )
          }
        }
      }
    }
    for (let x of [-3, 0, 3]) this.box([x, 3.49, 0], [0.17, 0.21, 8], trim)
    for (let z of [-2.3, 1.5]) this.box([0, 3.44, z], [8, 0.18, 0.16], trim)
    if (modern)
      for (let x of [-2, 0, 2])
        this.box(
          [x, 3.36, 0],
          [0.24, 0.04, 6],
          new T.MeshBasicMaterial({ color: 0xe1ffff }),
        )
    this.box([0, 0.82, -0.32], [3.72, 0.14, 1.56], desk, this.root, 0.03)
    this.box([0, 0.71, -0.32], [3.56, 0.1, 1.46], trim)
    for (let x of [-1.65, 1.65])
      for (let z of [-0.91, 0.24])
        this.box([x, 0.34, z], [0.15, 0.68, 0.15], trim)
    if (!modern) {
      const l = this.group([-1.37, 0.89, -0.55])
      for (const [y, r, h] of [
        [0.03, 0.19, 0.06],
        [0.08, 0.12, 0.04],
        [0.4, 0.025, 0.64],
        [0.59, 0.049, 0.08],
        [0.72, 0.04, 0.04],
      ])
        this.cyl([0, y, 0], r, h, 'brass', l)
      this.box([0, 0.76, 0.13], [0.54, 0.19, 0.31], '#0b6846', l, 0.082)
      this.box(
        [0, 0.67, 0.13],
        [0.47, 0.025, 0.26],
        new T.MeshBasicMaterial({ color: 0xffedac }),
        l,
      )
      this.glow([-1.37, 1.55, -0.25], '#ffbe64', 1.05)
      for (let i = 0; i < 4; i++) {
        let paper = this.group([1.3, 0.896 + i * 0.003, 0.1])
        paper.rotation.y = i * 0.18
        this.box([0, 0, 0], [0.39, 0.002, 0.49], 'paper', paper)
        for (let j = 0; j < 10; j++)
          this.box(
            [0, 0.0012, j * 0.028 - 0.16],
            [0.29, 0.0002, 0.003],
            '#675948',
            paper,
          )
      }
      const clock = this.group([1.32, 1.2, -0.66])
      this.cyl([0, 0, 0], 0.29, 0.18, 'brass', clock, 0.29, true)
      this.box([0, -0.26, 0], [0.56, 0.1, 0.26], trim, clock, 0.02)
      this.face(
        [0, 0, 0.092],
        0.5,
        0.5,
        paint(256, 256, (c) => {
          c.fillStyle = '#efe1be'
          c.beginPath()
          c.arc(128, 128, 128, 0, 7)
          c.fill()
          c.font = '24px serif'
          c.textAlign = 'center'
          c.fillStyle = '#1b2220'
          for (let i = 1; i <= 12; i++)
            c.fillText(
              String(i),
              128 + 104 * Math.sin((i * Math.PI) / 6),
              136 - 104 * Math.cos((i * Math.PI) / 6),
            )
        }),
        clock,
        true,
      ).material.transparent = true
      for (let a of [-1, 1.6]) {
        const hand = this.group([0, 0, 0.097], clock)
        hand.rotation.z = a
        this.box([0, 0.073, 0], [0.012, 0.16, 0.006], 'iron', hand)
      }
      const sec = this.group([0, 0, 0.101], this.scene)
      sec.position.add(clock.position)
      this.box([0, 0.085, 0], [0.005, 0.18, 0.003], '#af352c', sec)
      let elapsed = 0
      this.ticks.push(
        (dt) =>
          (sec.rotation.z = (-Math.floor((elapsed += dt)) * Math.PI) / 30),
      )
    }
    const pts = new Float32Array(1100 * 3)
    for (let i = 0; i < pts.length; i++) pts[i] = (Math.random() - 0.5) * 7
    let geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.BufferAttribute(pts, 3))
    let dust = new T.Points(
      geo,
      new T.PointsMaterial({
        size: 0.006,
        color: 0xffedae,
        transparent: true,
        opacity: 0.44,
      }),
    )
    this.scene.add(dust)
    this.ticks.push((dt) => (dust.rotation.y += dt * 0.012))
    this.batch()
  }
  batch(group = this.root) {
    group.updateMatrixWorld(true)
    const list = new Map<T.Material, T.BufferGeometry[]>()
    group.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        let a = list.get(obj.material) || []
        const geo = obj.geometry.index
          ? obj.geometry.toNonIndexed()
          : obj.geometry.clone()
        geo.applyMatrix4(obj.matrixWorld)
        a.push(geo)
        list.set(obj.material, a)
      }
    })
    group.clear()
    list.forEach((arr, m) => {
      const o = this.mesh(mergeGeometries(arr), m, [0, 0, 0], group)
      if (m instanceof T.MeshBasicMaterial) o.castShadow = false
      arr.forEach((a) => a.dispose())
    })
  }
  home() {
    this.focus = false
    this.pos = [0, 1.64, 2.45]
    this.angle = [-0.28, 0, 0]
    this.cam.position.set(...this.pos)
    this.cam.rotation.set(...this.angle)
  }
  lookAt(p: Point, d = 1.15) {
    this.focus = true
    this.pos = [p[0], p[1] + d * 0.5, p[2] + d]
    this.angle = [-0.46, 0, 0]
  }
  turn(x: number, y: number) {
    this.angle[1] -= x * 0.003
    this.angle[0] = T.MathUtils.clamp(this.angle[0] - y * 0.003, -1.45, 1.45)
  }
  pick(x: number, y: number) {
    const r = new T.Raycaster()
    r.setFromCamera(
      new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2),
      this.cam,
    )
    const o = r.intersectObjects([...this.targets.values()], true).find((h) => {
      let p: T.Object3D | null = h.object
      while (p) {
        if (!p.visible) return false
        p = p.parent
      }
      return true
    })?.object
    let a: T.Object3D | null | undefined = o
    while (a && !a.name) a = a.parent
    return a?.name || ''
  }
  step(dt: number) {
    const k = (key: string) => +this.keys.has(key),
      a = this.angle[1],
      x = k('KeyD') - k('KeyA') + this.joy[0],
      z = k('KeyS') - k('KeyW') + this.joy[1]
    if (!prefs.seated && (x || z)) {
      if (this.focus && this.pos[2] < 0.75) this.pos[2] = 0.76
      this.focus = false
      let nx = T.MathUtils.clamp(
          this.pos[0] + (x * Math.cos(a) + z * Math.sin(a)) * dt * 1.9,
          -3.44,
          3.44,
        ),
        nz = T.MathUtils.clamp(
          this.pos[2] + (z * Math.cos(a) - x * Math.sin(a)) * dt * 1.9,
          -2.82,
          3.44,
        )
      if (Math.abs(nx) > 2.04 || nz > 0.74 || nz < -1.4) {
        this.pos = [nx, 1.64, nz]
      }
    }
    let t = prefs.reduced ? 1 : 1 - Math.exp(-8 * dt)
    this.cam.position.lerp(vec(this.pos), t)
    this.cam.rotation.x += (this.angle[0] - this.cam.rotation.x) * t
    this.cam.rotation.y += (this.angle[1] - this.cam.rotation.y) * t
    mix((-1.3 - this.pos[0]) / 4)
    this.ticks.forEach((f) => f(dt))
    if (!this.compare) {
      this.renderer.render(this.scene, this.cam)
      return
    }
    const cam = this.cam.clone(),
      renderer = this.renderer
    const w = innerWidth / (innerWidth > 850 ? 2.62 : 2),
      h = innerHeight
    cam.setViewOffset(w, h, 0, h * 0.12, w, h)
    cam.updateProjectionMatrix()
    for (const dead of [false, true]) {
      this.compare(dead)
      renderer.setViewport(dead ? w : 0, 0, w, h)
      renderer.setScissor(dead ? w : 0, 0, w, h)
      renderer.setScissorTest(true)
      renderer.render(this.scene, cam)
    }
    renderer.setScissorTest(false)
    renderer.setViewport(0, 0, innerWidth, h)
  }
  dispose() {
    this.scene.traverse((a: any) => {
      a.shadow?.dispose()
      a.geometry?.dispose()
      a.material?.map?.dispose()
      a.material?.dispose()
    })
    this.geos.forEach((g) => g.dispose())
  }
}
