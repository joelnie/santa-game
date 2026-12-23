import * as T from 'three'
import { puff, santa } from './cast'
import { CROSSING, LIMIT, type Game, type GameEvent } from './game'
import { largestPatrol } from './route'
import { ball, gold, randomSequence, snow } from './shapes'
import { sky } from './sky'
import { rooftops, village } from './village'

export function stage(canvas: HTMLCanvasElement, initial: Game) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true })
  const scene = new T.Scene()
  scene.fog = new T.Fog(0x527bcb, 32.9, 45.7)
  const camera = new T.OrthographicCamera(-12, 12, 11, -2, 0.1, 90)
  camera.position.set(0, 4.8, 32)
  camera.lookAt(0, 0, 0)
  function resize() {
    const ratio = innerWidth / innerHeight
    const w = Math.max(24.4, 13.72 * ratio)
    const h = w / ratio
    const bottom = -1.88 - (h - 13.72) * 0.35
    Object.assign(camera, { left: -w / 2, right: w / 2, top: bottom + h, bottom })
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    renderer.setSize(innerWidth, innerHeight, false)
    if (scene.background instanceof T.Texture) scene.background.dispose()
    scene.background = sky(w, h, bottom)
  }
  window.addEventListener('resize', resize)
  resize()

  const key = new T.DirectionalLight(0xffedc5, 2.06)
  key.position.set(-5, 7, 4)
  const rim = new T.DirectionalLight(0xc4efff, 1.9)
  rim.position.set(4, 5, -5)
  scene.add(new T.HemisphereLight(0xfff8fc, 0x7881ed, 1.83), key, rim)
  village(scene)
  const player = santa(scene)
  const crowd = new T.Group()
  const enemies = Array.from({ length: largestPatrol }, (_, i) => puff(crowd, i))
  let section = initial.section
  let current = rooftops(initial.roofs)
  let previous: T.Group | undefined
  scene.add(current, crowd)
  function remove(set: T.Group) {
    scene.remove(set)
    for (const part of set.children) {
      if (part instanceof T.InstancedMesh) {
        part.dispose()
        part.material.dispose()
      }
    }
  }
  const ammo = Array.from({ length: 4 }, () => ball(scene, snow, 0, 0, 0, 0.192))
  const random = randomSequence(25)
  const flakes = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 4),
    new T.MeshBasicMaterial({ color: 0xd7eeff, transparent: true, opacity: 0.76 }), 124,
  )
  const drifts = Array.from({ length: flakes.count }, () => ({
    x: (random() - 0.5) * 32, y: random() * 16,
    r: 0.015 + random() * 0.033, speed: random() * 0.66 + 0.41,
  }))
  const matrix = new T.Matrix4()
  scene.add(flakes)
  const spray = Array.from({ length: 48 }, (_, i) => ({
    mesh: ball(scene, i % 4 ? snow : gold, 0, 0, 0, 0.1),
    life: 0, vx: 0, vy: 0,
  }))
  let next = 0
  function burst(event: GameEvent) {
    if (event.kind === 'throw') return
    const low = event.kind === 'land' || event.kind === 'jump'
    const size = low ? 5 : event.kind === 'combo' || event.kind === 'win' ? 21 : 10
    for (let i = 0; i < size; i++) {
      const bit = spray[next++ % spray.length]
      bit.mesh.position.set(event.x, event.y + (low ? 0.1 : 0.65), 0.55)
      bit.life = (low ? 0.23 : 0.43) * (0.7 + random() * 0.6)
      bit.vx = (random() - 0.5) * 8
      bit.vy = (random() - 0.2) * (low ? 3 : 8)
    }
  }
  function project(x: number, y: number) {
    const point = new T.Vector3(x, y, 0).project(camera)
    return { left: `${(1 + point.x) * 50}%`, top: `${(1 - point.y) * 50}%` }
  }
  function draw(game: Game, dt: number) {
    if (section !== game.section) {
      if (previous) remove(previous)
      previous = current
      section = game.section
      current = rooftops(game.roofs)
      scene.add(current)
    }
    const slide = game.crossing / CROSSING
    current.position.x = crowd.position.x = slide * 24.4
    if (previous) {
      previous.position.x = current.position.x - 24.4
      if (!slide) {
        remove(previous)
        previous = undefined
      }
    }
    const p = game.player
    player(slide ? { ...p, x: p.x + (LIMIT - p.x) * slide, vx: 6 } : p, game.time, game.roofs)
    enemies.forEach((update, i) => update(game.enemies[i], game.time, game.roofs))
    ammo.forEach((mesh, i) => {
      const s = game.shots[i]
      mesh.visible = !!s
      if (s) mesh.position.set(s.x, s.y, 0.25)
    })
    for (const bit of spray) {
      bit.life -= dt
      bit.mesh.visible = bit.life > 0
      if (!bit.mesh.visible) continue
      bit.mesh.position.x += dt * bit.vx
      bit.vy -= dt * 19
      bit.mesh.position.y += dt * bit.vy
      bit.mesh.scale.setScalar(bit.life * 0.25)
    }
    drifts.forEach(({ x, y, r, speed }, i) => {
      matrix.makeScale(r, r, r)
      matrix.setPosition(x + Math.sin(game.time + y) * 0.38, 15 - (y + game.time * speed) % 16, -1.55)
      flakes.setMatrixAt(i, matrix)
    })
    flakes.instanceMatrix.needsUpdate = true
    renderer.render(scene, camera)
  }
  return { draw, burst, project, reset: () => spray.forEach(p => { p.life = 0 }) }
}
