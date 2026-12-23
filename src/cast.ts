import * as T from 'three'
import type { Enemy, Game } from './game'
import type { Roof } from './route'
import { ball, batch, box, cone, gold, group, halo, ink, red, snow } from './shapes'

function shadow(scene: T.Object3D) {
  const spot = halo(scene, 0x214083, 0, 0, 0, 1.6, 0.93, true)
  spot.rotation.x = -Math.PI / 2
  return (roofs: Roof[], x: number, y: number, visible = true) => {
    spot.visible = visible
    let floor = 0
    for (const r of roofs) {
      if (x >= r.left && x <= r.right && r.y <= y && r.y > floor) floor = r.y
    }
    spot.position.set(x, floor + 0.029, 0.15)
    spot.scale.x = Math.max(0.4, 1.75 - (y - floor) * 0.37)
  }
}

export function santa(scene: T.Scene) {
  const root = group(scene)
  const suit = group(root)
  const ground = shadow(scene)
  const boots: T.Mesh[] = []
  const arms: T.Group[] = []
  ball(suit, red, 0, 0.65, 0, 0.49, 0.51, 0.43)
  ball(suit, snow, 0, 0.31, 0, 0.47, 0.123, 0.39)
  ball(suit, ink, 0, 0.51, 0, 0.513, 0.149, 0.451)
  box(suit, gold, 0, 0.51, 0.445, 0.23, 0.18, 0.06, 0.025)
  box(suit, ink, 0, 0.51, 0.48, 0.115, 0.08, 0.02)
  ball(suit, snow, 0, 1.16, 0, 0.565, 0.51, 0.49)
  ball(suit, 0xffac73, 0, 1.28, 0.175, 0.468, 0.376, 0.405)
  ball(suit, snow, 0, 0.992, 0.322, 0.478, 0.329, 0.3)
  ball(suit, 0x77243b, 0, 0.99, 0.602, 0.105, 0.087, 0.04)
  for (const side of [-1, 1]) {
    ball(suit, 0xff8062, side * 0.314, 1.182, 0.46, 0.114, 0.087, 0.061)
    ball(suit, ink, side * 0.173, 1.319, 0.54, 0.047, 0.068, 0.04)
    ball(suit, snow, side * 0.173 - 0.01, 1.345, 0.576, 0.014)
    ball(suit, snow, side * 0.181, 1.426, 0.521, 0.118, 0.041, 0.042).rotation.z = -side * 0.18
    ball(suit, snow, side * 0.147, 1.075, 0.595, 0.202, 0.093, 0.102).rotation.z = -side * 0.28
    ball(suit, snow, side * 0.268, 0.926, 0.396, 0.181, 0.204, 0.146)
    const arm = group(root, side * 0.405, 0.872, 0)
    ball(arm, red, 0, -0.137, 0, 0.172, 0.281, 0.176)
    ball(arm, snow, 0, -0.305, 0, 0.18, 0.113, 0.173)
    ball(arm, 0x0b676f, 0, -0.455, 0, 0.147, 0.178, 0.154)
    ball(arm, 0x0b676f, -side * 0.105, -0.416, 0.071, 0.072)
    arms.push(arm)
    boots.push(ball(root, ink, side * 0.242, 0.145, 0.067, 0.217, 0.165, 0.325))
  }
  ball(suit, 0xff8353, 0, 1.19, 0.607, 0.139, 0.112, 0.127)
  ball(suit, red, -0.066, 1.643, -0.046, 0.5, 0.379, 0.475)
  ball(suit, red, -0.377, 1.805, -0.043, 0.368, 0.194, 0.24).rotation.z = 0.35
  ball(suit, snow, -0.693, 1.611, -0.045, 0.177)
  ball(suit, snow, 0, 1.529, 0, 0.576, 0.166, 0.553)
  batch(suit)
  const ammo = ball(arms[1], snow, 0.05, -0.55, 0.18, 0.177)
  return (p: Game['player'], time: number, roofs: Roof[]) => {
    const stride = Math.min(1, Math.abs(p.vx) / 6.7)
    const walk = Math.sin(time * 17) * stride
    const pose = Math.sin(p.pose / 0.19 * Math.PI)
    root.visible = !p.immunity || Math.floor(p.immunity * 12) % 2 === 0
    root.position.set(p.x, p.y, 0)
    root.rotation.y = 0.61 * p.facing
    root.scale.x = p.facing
    suit.position.y = Math.abs(walk) * 0.079 + Math.sin(time * 3.3) * 0.016
    suit.rotation.z = pose * (p.kicking ? 0.13 : -0.12) - stride * 0.055
    arms[0].rotation.z = -0.37
    arms[0].rotation.x = walk * 0.86 - 0.23
    arms[1].rotation.x = -1.25 - (p.kicking ? 0 : pose * 0.66)
    arms[1].rotation.z = 0.65
    ammo.visible = p.pose <= 0
    boots.forEach((boot, i) => {
      const step = (i ? 1 : -1) * (p.grounded ? walk : 0.88)
      const kick = p.kicking && i ? pose : 0
      boot.position.z = 0.067 + step * 0.249 + kick * 0.54
      boot.position.y = 0.145 + Math.max(0, step) * 0.14 + kick * 0.28
    })
    ground(roofs, p.x, p.y)
  }
}

export function puff(scene: T.Group, index: number) {
  const root = group(scene)
  const body = group(root)
  const ground = shadow(scene)
  const fur = 0x5820ab
  const feet: T.Mesh[] = []
  const scarf = index % 2 ? 0x00dac2 : gold
  ball(body, fur, 0, 0.74, 0, 0.563, 0.59, 0.528)
  ball(body, 0x32145e, 0, 0.812, 0.16, 0.514, 0.412, 0.414)
  ball(body, scarf, 0, 0.412, 0, 0.577, 0.13, 0.518)
  ball(body, scarf, -0.512, 0.348, 0.124, 0.24, 0.088, 0.104).rotation.z = 0.41
  for (const side of [-1, 1]) {
    ball(body, fur, side * 0.521, 0.575, -0.01, 0.156, 0.213, 0.167).rotation.z = side * 0.45
    cone(body, fur, side * 0.365, 1.268, 0, 0.191, 0.433).rotation.z = -side * 0.55
    ball(body, 0xdd84ff, side * 0.383, 1.281, 0.12, 0.051, 0.086, 0.036).rotation.z = -side * 0.55
    ball(body, snow, side * 0.17, 0.846, 0.505, 0.167, 0.186, 0.088)
    ball(body, ink, side * 0.118, 0.843, 0.59, 0.067, 0.092, 0.039)
    ball(body, snow, side * 0.118 - 0.014, 0.88, 0.625, 0.021)
    ball(body, 0x260e48, side * 0.173, 0.996, 0.524, 0.217, 0.077, 0.086).rotation.z = side * 0.36
    feet.push(ball(root, 0x301250, 0.23 * side, 0.13, 0.054, 0.226, 0.147, 0.29))
  }
  ball(body, 0xff8174, 0, 0.704, 0.569, 0.071, 0.05, 0.04)
  batch(body)

  const crust = group(root)
  ball(crust, snow, 0, 0, 0, 0.723)
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5
    ball(crust, 0xe2f6ff, Math.cos(a) * 0.53, Math.sin(a) * 0.53, 0.352, 0.168)
  }
  for (const side of [-1, 1]) {
    ball(crust, ink, side * 0.133, 0.14, 0.7, 0.045, 0.084, 0.028)
  }
  batch(crust)
  return (e: Enemy | undefined, time: number, roofs: Roof[]) => {
    root.visible = !!e && e.mode !== 'gone'
    ground(roofs, e?.x ?? 0, e?.y ?? 0, root.visible)
    if (!e || !root.visible) return
    const walking = e.mode === 'patrol'
    const step = Math.sin(time * 9 + index * 0.8) * (1 - e.snow * 0.33)
    root.position.set(e.x, e.y, 0)
    body.visible = walking
    body.position.y = Math.abs(step) * 0.073
    body.rotation.y = 0.4 * e.facing
    body.rotation.z = step * 0.085 + e.stun * Math.sin(time * 50) * 0.84
    feet.forEach((foot, i) => {
      foot.visible = walking
      foot.position.y = 0.13 + Math.max(0, i ? step : -step) * 0.153
    })
    crust.visible = e.snow > 0
    crust.position.set(0, e.snow * 0.24, 0.04)
    crust.rotation.z = e.mode === 'rolling' ? -e.x / 0.72 : 0
    if (e.mode === 'frozen' && e.thaw < 1.2) crust.rotation.z = Math.sin(time * 36) * 0.28
    crust.scale.y = e.snow / 3
    crust.scale.x = 0.79 + e.snow * 0.07
  }
}
