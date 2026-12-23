import * as T from 'three'
import type { Roof } from './route'
import { ball, batch, box, cone, gold, group, halo, mesh, randomSequence, red, snow } from './shapes'

const random = randomSequence(245)
const bulbs = [0xffb329, 0xff4567, 0x57ffff, 0xffcf27, 0x76ff9a]

function light(parent: T.Group, x: number, y: number, z: number, color: number, size: number) {
  ball(parent, color, x, y, z, size, size * 1.16, size, false)
  ball(parent, 0xfff9db, x, y + 0.015, z + size * 0.85, size * 0.52, size * 0.64, size * 0.35, false)
  halo(parent, color, x, y, z + size, size * 7)
}

function roof(set: T.Group, { left, right, y }: Roof) {
  const g = group(set, (left + right) / 2, y)
  const w = right - left
  box(g, 0x5e2038, 0, -0.48, 0, w - 0.15, 0.44, 1.35, 0.13)
  box(g, 0xbf552f, 0, -0.58, 0.62, w - 0.04, 0.12, 0.23, 0.06)
  const count = Math.round(w / 0.51)
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) / count - 0.5) * w
    ball(g, i % 2 === 0 ? 0xcc2337 : 0xe33739, x, -0.32, 0.57, 0.29, 0.19, 0.27)
  }
  box(g, 0xc3e1ff, 0, -0.18, 0, w + 0.15, 0.3, 1.68, 0.15)
  box(g, snow, 0, -0.11, 0, w + 0.18, 0.26, 1.68, 0.13)
  for (let i = 0; i < count + 1; i++) {
    const x = ((i + 0.5) / (count + 1) - 0.5) * w
    ball(g, snow, x, -0.135, 0.72, 0.31 + 0.09 * random(), 0.12 + 0.13 * random(), 0.18)
    if (random() < 0.28) {
      const length = 0.16 + 0.22 * random()
      cone(g, 0xc4eeff, x, -0.25 - length / 2, 0.84, 0.068, length + 0.1).rotation.z = Math.PI
    }
  }
  const lights = Math.round(w * 1.54)
  for (let i = 0; i < lights; i++) {
    const x = (i / (lights - 1) - 0.5) * (w - 0.48)
    const depth = 0.11 * Math.abs(Math.sin((i / (lights - 1)) * Math.PI * 2))
    box(g, 0x392137, x, -0.58 - depth / 2, 0.71, 0.053, 0.16 + depth, 0.06)
    light(g, x, -0.65 - depth, 0.76, bulbs[i % bulbs.length], 0.065)
  }
}

function fir(set: T.Group, x: number, y: number, z: number, h: number, decorated = false) {
  const g = group(set, x, y, z)
  g.scale.setScalar(h / 5)
  box(g, 0x512c48, 0, 0.6, 0, 0.38, 1.4, 0.38)
  for (let tier = 0; tier < 4; tier++) {
    const r = 1.36 - tier * 0.24
    const cy = 1 + tier * 0.87
    cone(g, 0x074359, 0, cy + 0.44, 0, r, 1.87)
    cone(g, 0xb2d4f7, 0, cy + 0.59, 0, r * 0.96, 1.69)
    for (let j = 0; j < 7; j++) {
      const a = Math.PI * j / 6
      const dx = Math.cos(a) * r
      const dz = Math.sin(a) * r
      const bough = ball(g, 0xc7dcf7, dx * 0.67, cy - 0.07 + random() * 0.12, dz * 0.67,
        r * 0.34, 0.226, r * 0.32)
      bough.rotation.z = Math.cos(a) * 0.62
      if (decorated && j % 2) light(g, dx * 0.92, cy - 0.41, dz * 0.92, bulbs[(tier + j) % 5], 0.06)
    }
  }
}

function windowLight(g: T.Group, x: number, y: number, z: number) {
  box(g, 0x432741, x, y, z, 0.76, 1, 0.14)
  box(g, 0xffab3c, x, y, z + 0.08, 0.59, 0.82, 0.04, 0, false)
  box(g, 0x72363b, x, y, z + 0.13, 0.06, 0.86, 0.06)
  box(g, 0x72363b, x, y + 0.06, z + 0.13, 0.64, 0.07, 0.06)
  ball(g, snow, x, y - 0.46, z + 0.16, 0.47, 0.09, 0.16)
  halo(g, 0xff861e, x, y, z + 0.19, 1.76)
}

const gable = new T.ConeGeometry(2.27, 1.78, 4, 1, false, Math.PI / 4)

function cabin(set: T.Group, x: number, z: number, size: number, color: number, angle: number) {
  const g = group(set, x, -1.32, z)
  g.rotation.y = angle
  g.scale.setScalar(size)
  box(g, color, 0, 1.4, 0, 3.2, 2.8, 2.5)
  mesh(g, gable, color, 0, 3.69, 0).scale.z = 0.75
  box(g, color, 0, 2.99, 0, 2.52, 0.5, 2.43)
  for (const side of [-1, 1]) {
    const tilt = -side * 0.79
    box(g, 0x422340, side * 0.97, 3.44, 0, 2.99, 0.34, 3.16).rotation.z = tilt
    box(g, 0xd3e5ff, side * 1.07, 3.65, 0, 3.21, 0.37, 3.2, 0.18).rotation.z = tilt
    box(g, 0x422441, side * 1.53, 1.37, 1.25, 0.16, 2.74, 0.16)
    windowLight(g, side * 0.92, 1.65, 1.29)
  }
  ball(g, snow, 0, 4.7, 0, 0.31, 0.23, 1.61)
  box(g, 0x793b4b, 1.03, 4.1, -0.61, 0.53, 1.6, 0.6)
  ball(g, snow, 1.03, 4.94, -0.61, 0.41, 0.15, 0.46)
  windowLight(g, 0, 3.13, 1.27)
  const wall = group(g, Math.sign(-angle) * 1.61, 0, 0)
  wall.rotation.y = Math.sign(-angle) * Math.PI / 2
  windowLight(wall, 0, 1.7, 0)
}

function clockTower(set: T.Group) {
  const g = group(set, 0, 0, -9.6)
  box(g, 0x623455, 0, 0.95, 0, 1.43, 6, 1.4)
  box(g, 0x452a48, 0, 3.89, 0, 1.86, 0.3, 1.83)
  cone(g, 0xb6ccff, 0, 4.95, 0, 1.18, 2.11)
  box(g, 0xc7dcf7, 0, 4, 0, 1.98, 0.17, 1.98, 0.08)
  windowLight(g, 0, 0.33, 0.82)
  ball(g, gold, 0, 6, 0, 0.15)
  halo(g, 0xffce61, 0, 6, 0.2, 0.85)
  ball(g, 0xffce64, 0, 3.09, 0.7, 0.48, 0.48, 0.09, false)
  box(g, 0x65324c, 0, 3.21, 0.81, 0.055, 0.3, 0.03)
  box(g, 0x65324c, -0.075, 3.15, 0.81, 0.23, 0.055, 0.03).rotation.z = -0.6
  halo(g, 0xffac3d, 0, 3.09, 0.86, 1.86)
}

function present(set: T.Group, x: number, z: number, size: number, color: number, ribbon: number) {
  const g = group(set, x, 0, z)
  g.rotation.y = x * 0.23
  g.scale.setScalar(size)
  box(g, color, 0, 0.48, 0, 1, 1, 1, 0.06)
  box(g, color, 0, 0.92, 0, 1.08, 0.23, 1.08, 0.05)
  box(g, ribbon, 0, 0.52, 0, 0.2, 1.06, 1.1)
  box(g, ribbon, 0, 0.52, 0, 1.1, 1.06, 0.2)
  for (const side of [-1, 1]) {
    ball(g, ribbon, 0.16 * side, 1.15, 0, 0.22, 0.12, 0.13).rotation.z = side * 0.54
  }
}

export function rooftops(roofs: Roof[]) {
  const set = new T.Group()
  for (const r of roofs.slice(1)) roof(set, r)
  batch(set)
  return set
}

export function village(scene: T.Scene) {
  const set = group(scene)
  // The front edge of the snowbank doubles as the backdrop for the key guide.
  box(set, 0x2a497e, 0, -15.49, -1, 120, 30, 4)
  box(set, 0x9fc6f6, 0, -0.34, -1, 120, 0.55, 4.05)
  box(set, snow, 0, -0.19, -1, 120, 0.38, 4.1, 0.17)
  for (let i = -28; i <= 28; i++) {
    ball(set, snow, i * 0.63, -0.21, 1, 0.63, 0.14 + 0.23 * random(), 0.27)
    ball(set, 0xb9dbff, i, -0.12, -2, 1.4, 0.29 + random() * 0.43, 0.85)
  }
  for (const side of [-1, 1]) {
    fir(set, side * 13.9, -1, -5.7, 8.8)
    fir(set, side * 11.9, -0.4, -3.1, 7.28, true)
    fir(set, side * 10.72, -0.5, -2.5, 3.71)
    fir(set, side * 6.48, -0.6, -6, 3.9)
    fir(set, side * 2.55, -0.66, -4.7, 3.45)
    present(set, side * 11.53, -0.92, 0.78, red, gold)
    present(set, side * 10.92, -0.72, 0.52, 0x1ccdbd, snow)
    cabin(set, 9.02 * side, -7.93, side === 1 ? 1.29 : 1.23, 0x9a4157, -0.39 * side)
    cabin(set, 4.25 * side, -8, 1.07, 0x784465, 0.31 * side)
    cabin(set, 1.94 * side, -11.9, 0.77, 0x974451, -0.23 * side)
  }
  clockTower(set)
  batch(set)
}
