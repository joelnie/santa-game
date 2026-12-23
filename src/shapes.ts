import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const orb = new T.SphereGeometry(1, 18, 12)
const bead = new T.SphereGeometry(1, 10, 7)
const cube = new T.BoxGeometry()
const tip = new T.ConeGeometry(1, 1, 18)
const boxes = new Map<string, T.BufferGeometry>()
const paint = new Map<number, T.MeshPhongMaterial>()
const light = new Map<number, T.MeshBasicMaterial>()
const dots = new T.PlaneGeometry()
const soft = new Map<number, T.MeshBasicMaterial>()

export const snow = 0xf2fcff
export const red = 0xf21b3e
export const gold = 0xffb51b
export const ink = 0x191333

function material(color: number, lit = true) {
  if (!lit) {
    if (!light.has(color)) light.set(color, new T.MeshBasicMaterial({ color }))
    return light.get(color)!
  }
  if (!paint.has(color)) paint.set(color, new T.MeshPhongMaterial({
    color, shininess: 22, specular: 0x242031,
  }))
  return paint.get(color)!
}

export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}

export function mesh(g: T.Object3D, geo: T.BufferGeometry, color: number, x: number, y: number, z: number, lit = true) {
  const piece = new T.Mesh(geo, material(color, lit))
  piece.position.set(x, y, z)
  g.add(piece)
  return piece
}

export function ball(g: T.Object3D, color: number, x: number, y: number, z: number,
  rx: number, ry = rx, rz = rx, lit = true) {
  const piece = mesh(g, rx < 0.15 ? bead : orb, color, x, y, z, lit)
  piece.scale.set(rx, ry, rz)
  return piece
}

export function box(g: T.Object3D, color: number, x: number, y: number, z: number,
  w: number, h: number, d: number, radius = 0, lit = true) {
  if (!radius) {
    const piece = mesh(g, cube, color, x, y, z, lit)
    piece.scale.set(w, h, d)
    return piece
  }
  const key = `${w},${h},${d},${radius}`
  if (!boxes.has(key)) boxes.set(key, new RoundedBoxGeometry(w, h, d, 2, radius))
  return mesh(g, boxes.get(key)!, color, x, y, z, lit)
}

export function cone(g: T.Object3D, color: number, x: number, y: number, z: number, radius: number, h: number) {
  const piece = mesh(g, tip, color, x, y, z)
  piece.scale.set(radius, h, radius)
  return piece
}

const map = document.createElement('canvas')
map.width = map.height = 96
const ctx = map.getContext('2d')!
const radial = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
radial.addColorStop(0, '#fff')
radial.addColorStop(0.4, '#ffffff80')
radial.addColorStop(1, '#ffffff00')
ctx.fillStyle = radial
ctx.fillRect(0, 0, 96, 96)
const glowMap = new T.CanvasTexture(map)

export function halo(g: T.Object3D, color: number, x: number, y: number, z: number, w: number, h = w, shadow = false) {
  if (!soft.has(color)) soft.set(color, new T.MeshBasicMaterial({
    map: glowMap, color, blending: shadow ? T.NormalBlending : T.AdditiveBlending,
    opacity: shadow ? 0.62 : 0.68, transparent: true, depthWrite: false, fog: false,
  }))
  const spot = new T.Mesh(dots, soft.get(color))
  g.add(spot)
  spot.position.set(x, y, z)
  spot.scale.set(w, h, 1)
  return spot
}

// Freeze the static set into one draw call per geometry and finish, not per roof tile or fir branch.
export function batch(set: T.Group) {
  const batches = new Map<string, T.Mesh<T.BufferGeometry, T.MeshBasicMaterial | T.MeshPhongMaterial>[]>()
  set.updateMatrixWorld()
  set.traverse(piece => {
    if (!(piece instanceof T.Mesh)) return
    const key = piece.geometry.uuid + (piece.material.transparent ? piece.material.uuid : piece.material.type)
    if (!batches.has(key)) batches.set(key, [])
    batches.get(key)!.push(piece)
  })
  set.clear()
  for (const pieces of batches.values()) {
    const { geometry, material } = pieces[0]
    const finish = material.clone()
    finish.color.set(0xffffff)
    const instances = new T.InstancedMesh(geometry, finish, pieces.length)
    pieces.forEach((piece, index) => {
      instances.setMatrixAt(index, piece.matrixWorld)
      instances.setColorAt(index, piece.material.color)
    })
    set.add(instances)
  }
}

export function randomSequence(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
