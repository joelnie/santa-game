import * as T from 'three'
import { randomSequence } from './shapes'

// A single painted backdrop keeps even the distant forest to one draw call.
export function sky(width: number, height: number, bottom: number) {
  const random = randomSequence(1224)
  const paper = document.createElement('canvas')
  const scale = Math.min(96, 3072 / Math.max(width, height))
  paper.width = Math.ceil(width * scale)
  paper.height = Math.ceil(height * scale)
  const c = paper.getContext('2d')!
  c.scale(scale, -scale)
  c.translate(width / 2, -height - bottom)
  const top = bottom + height
  function gradient(y1: number, y2: number, colors: string[]) {
    const fill = c.createLinearGradient(0, y1, 0, y2)
    colors.forEach((col, i) => fill.addColorStop(i / (colors.length - 1), col))
    return fill
  }
  function ellipse(x: number, y: number, rx: number, ry = rx) {
    c.beginPath()
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
    c.fill()
  }
  c.fillStyle = gradient(top, 3.2, ['#0f1852', '#233f9f', '#4a88dc', '#f0b8db'])
  c.fillRect(-width / 2, bottom, width, height)
  const band = 7.32 + (top - 11.4) * 0.39
  for (let i = 0; i < 2; i++) {
    const h = Math.max(3.4, top * 0.29)
    for (let x = -width / 2; x < width / 2; x += 0.048) {
      const edge = band + h * (0.24 - 0.11 * i + 0.22 * Math.cos(x * 0.32 + i))
      const amplitude = h * (0.78 + random() * 0.22 + 0.21 * Math.cos(x * 3))
      c.fillStyle = gradient(edge, edge + amplitude, [
        '#64ffd600', i ? '#b390ef34' : '#49ffe846', '#50d6ed08', '#76cbff00',
      ])
      c.fillRect(x, edge, 0.05, amplitude)
    }
  }
  for (let i = 0; i < width * (top - 4) * 1.2; i++) {
    const x = (random() - 0.5) * width
    const y = 4 + (top - 4) * random()
    const radius = 0.009 + random() * 0.022
    c.fillStyle = `rgba(218,247,255,${0.35 + random() * 0.65})`
    ellipse(x, y, radius)
    if (random() < 0.1) {
      ellipse(x, y, radius * 4, radius * 0.5)
      ellipse(x, y, radius * 0.5, radius * 5)
    }
  }
  const mx = 7.2, my = 8.94 + (top - 11.4) * 0.28
  const moonSize = Math.min(2, 0.81 + Math.max(0, top - 13) * 0.05)
  const aura = c.createRadialGradient(mx, my, 0, mx, my, 4.5 * moonSize)
  aura.addColorStop(0, '#fffbc9')
  aura.addColorStop(0.2, '#fff4bd88')
  aura.addColorStop(0.32, '#fbf7ce3b')
  aura.addColorStop(1, '#fff9d500')
  c.fillStyle = aura
  ellipse(mx, my, 4.5 * moonSize)
  c.fillStyle = gradient(my + moonSize, my - moonSize, ['#fffef0', '#ffebaa'])
  ellipse(mx, my, moonSize)
  for (const [x, y, w] of [[-8.2, my - 0.75, 3], [-3.7, 7.7, 2.4], [8, my - moonSize, 3.3], [3, 7.15, 2.6]]) {
    c.fillStyle = gradient(y + 0.6, y - 0.08, ['#badfff70', '#ddefff00'])
    c.beginPath()
    c.moveTo(x - w, y - 0.1)
    c.quadraticCurveTo(x - w * 0.8, y + 0.2, x - 0.6, y + 0.13)
    c.bezierCurveTo(x - 0.47, y + 0.6, x + 0.29, y + 0.68, x + 0.55, y + 0.22)
    c.quadraticCurveTo(x + 1.25, y + 0.31, x + w, y - 0.1)
    c.fill()
  }
  for (const [x, y, w] of [
    [-15, 7, 7], [14, 7.7, 7], [-6.4, 6.2, 7], [4.4, 6.4, 8],
    [-9.7, 7.65, 5.8], [-2.25, 6.95, 6.2], [9.9, 7.25, 7],
  ]) {
    c.fillStyle = gradient(y, 2, ['#a3c4f8', '#517ace', '#5366b0'])
    c.beginPath()
    c.moveTo(x - w, 2)
    c.lineTo(x - 0.5, y - 0.2)
    c.quadraticCurveTo(x, y + 0.24, x + 0.46, y - 0.15)
    c.lineTo(x + w, 2)
    c.fill()
    c.fillStyle = gradient(y, 3, ['#658ddd', '#485fb2'])
    c.beginPath()
    c.moveTo(x + 0.05, y - 0.06)
    c.lineTo(x + 0.7, y - 1.36)
    c.lineTo(x + 0.5, y - 1.15)
    c.lineTo(x + w * 0.45, 2)
    c.lineTo(x + w, 2)
    c.lineTo(x + 0.46, y - 0.15)
    c.fill()
  }
  for (let i = 0; i < 3; i++) {
    c.fillStyle = ['#576fbe', '#38559b', '#2c4581'][i]
    for (let x = -width / 2; x <= width / 2; x += 0.16) {
      const y = 4.05 - i * 0.83 + Math.cos(x * 0.67 + i * 3) * 0.62 + random() * 0.2
      const h = (0.38 + random() * 0.8) * (1 + i * 0.34)
      c.fillRect(x - 0.1, 0, 0.21, y)
      for (let n = 0; n < 3; n++) {
        const s = h * (0.14 + 0.05 * n)
        c.beginPath()
        c.moveTo(x, y + h * (1 - n * 0.25))
        c.lineTo(x + s, y + h * (0.58 - n * 0.3))
        c.lineTo(x - s, y + h * (0.58 - n * 0.3))
        c.fill()
      }
    }
  }
  const texture = new T.CanvasTexture(paper)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}
