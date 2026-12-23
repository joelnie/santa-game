import { route, type Roof } from './route.ts'

export const STEP = 1 / 120
export const LIMIT = 11.1
export const CROSSING = 0.75
const SPAWN = -9.85
const GRAVITY = 29
const MAX_SNOW = 3
const KICK_RANGE = 1.65

export type Input = { move: number; jump: boolean; action: boolean; drop: boolean }
type Point = { x: number; y: number }
type Body = Point & { vy: number }
export type Enemy = Body & {
  mode: 'patrol' | 'frozen' | 'rolling' | 'gone'
  facing: number
  left: number
  right: number
  speed: number
  snow: number
  stun: number
  chain: number
  thaw: number
}
type Shot = Point & { facing: number; life: number }
export type GameEvent = Point & {
  kind: 'jump' | 'land' | 'throw' | 'hit' | 'freeze' | 'kick' | 'combo' | 'hurt' | 'pop' | 'win' | 'lose' | 'clear' | 'enter'
  points?: number
  chain?: number
}

function patrol(path: Roof, x: number, speed: number, left?: number, right?: number): Enemy {
  return {
    x, y: path.y, vy: 0, mode: 'patrol', snow: 0, stun: 0, chain: 0, thaw: Infinity,
    left: left ?? path.left + 0.68, right: right ?? path.right - 0.68,
    facing: Math.sign(speed), speed: Math.abs(speed),
  }
}

function populate(section: number) {
  const paths = route[section].roofs
  if (!section) return [
    patrol(paths[0], -5.2, -1.18, -6.15, -3.75),
    patrol(paths[0], 0.3, 1.52, -1.6, 2.3),
    patrol(paths[0], 6.45, -1.62, 4.45, 8.6),
    patrol(paths[1], -6.55, -1.48),
    patrol(paths[2], 0.1, 1.7),
    patrol(paths[3], 8.5, -1.36),
    patrol(paths[4], -5.4, 1.8),
    patrol(paths[5], 5.7, -1.6),
  ]
  return paths.flatMap((path, i) => {
    const start = i === 0 ? -7.2 : path.left
    const width = ((i === 0 ? 10.7 : path.right) - start) / path.count
    return Array.from({ length: path.count }, (_, lane) => {
      const x = start + (lane + 0.5) * width
      const speed = 1.44 + 0.16 * section + 0.021 * section ** 2 + 0.16 * ((i + lane) % 3)
      const radius = width / 2 - 0.62
      return patrol(path, x, (lane + i + section) % 2 ? -speed : speed, x - radius, x + radius)
    })
  })
}

function moveVertically(body: Body, roofs: Roof[]) {
  const lastY = body.y
  body.vy -= GRAVITY * STEP
  body.y += body.vy * STEP
  // Only the downward crossing of a roof's top can stop a fall.
  for (const { left, right, y } of roofs) {
    if (body.x >= left && body.x <= right && lastY >= y && body.y <= y) {
      body.y = y
      body.vy = 0
      return true
    }
  }
  return false
}

export class Game {
  player = {
    x: SPAWN, y: 0, vy: 0, facing: 1, vx: 0, grounded: true,
    hearts: 3, immunity: 0, cooldown: 0, pose: 0, kicking: false,
  }
  section = 0
  crossing = 0
  cleared = false
  enemies = populate(0)
  shots: Shot[] = []
  events: GameEvent[] = []
  phase: 'playing' | 'won' | 'lost' = 'playing'
  score = 0
  time = 0
  private coyote = 0.1
  private jumpBuffer = 0

  get roofs() {
    return route[this.section].roofs
  }

  get remaining() {
    return this.enemies.filter(e => e.mode === 'patrol' || e.mode === 'frozen').length
  }

  get kickTarget() {
    const p = this.player
    return this.enemies.find(e => e.mode === 'frozen'
      && Math.abs(e.x - p.x) <= KICK_RANGE && Math.abs(e.y - p.y) < 0.78)
  }

  private emit(kind: GameEvent['kind'], { x, y }: Point, points?: number, chain?: number) {
    this.events.push({ kind, x, y, points, chain })
  }

  private act() {
    const p = this.player
    const target = this.kickTarget
    p.kicking = !!target
    p.pose = 0.19
    if (target) {
      target.facing = p.facing
      target.mode = 'rolling'
      p.cooldown = 0.36
      this.score += 100
      this.emit('kick', target, 100)
    } else {
      p.cooldown = 0.2
      this.shots.push({ x: p.x + 0.35 * p.facing, y: p.y + 0.76, facing: p.facing, life: 0.55 })
      this.emit('throw', p)
    }
  }

  private movePlayer(input: Input) {
    const p = this.player
    p.immunity = Math.max(0, p.immunity - STEP)
    p.pose = Math.max(0, p.pose - STEP)
    p.cooldown -= STEP
    this.jumpBuffer = input.jump ? 0.14 : this.jumpBuffer - STEP
    this.coyote = p.grounded ? 0.1 : this.coyote - STEP
    if (p.immunity < 1.59) {
      if (input.move) p.facing = input.move
      const delta = input.move * 6.7 - p.vx
      p.vx += Math.sign(delta) * Math.min(Math.abs(delta), 68 * STEP)
      if (input.drop && p.grounded && p.y > 0) {
        p.y -= 0.01
        p.vy = -2
        this.coyote = this.jumpBuffer = 0
      } else if (this.jumpBuffer > 0 && this.coyote > 0) {
        p.vy = 14.25
        this.coyote = this.jumpBuffer = 0
        this.emit('jump', p)
      }
    }
    p.x = Math.min(LIMIT, Math.max(-LIMIT, p.x + p.vx * STEP))
    const landed = moveVertically(p, this.roofs)
    if (!p.grounded && landed) this.emit('land', p)
    p.grounded = landed
    if (input.action && p.cooldown <= 0 && p.immunity < 1.59) this.act()
  }

  private shoot() {
    for (const shot of this.shots) {
      shot.x += shot.facing * 15 * STEP
      shot.life -= STEP
      const enemy = this.enemies.find(e => e.mode === 'patrol'
        && Math.abs(e.x - shot.x) < 0.73 && Math.abs(e.y + 0.7 - shot.y) < 0.73)
      if (!enemy) continue
      shot.life = 0
      enemy.snow++
      enemy.stun = 0.23
      if (enemy.snow === MAX_SNOW) {
        enemy.mode = 'frozen'
        enemy.thaw = this.section < 5 ? Infinity : 7.8 - (this.section - 5) * 1.01
        this.emit('freeze', enemy)
      } else {
        this.emit('hit', enemy)
      }
    }
    this.shots = this.shots.filter(s => s.life > 0 && Math.abs(s.x) < LIMIT + 0.9)
  }

  private roll(ball: Enemy) {
    ball.x += ball.facing * 9.6 * STEP
    moveVertically(ball, this.roofs)
    for (const e of this.enemies) {
      if (e.mode !== 'patrol' && e.mode !== 'frozen') continue
      if (Math.hypot(ball.x - e.x, ball.y - e.y) < 1.22) {
        e.mode = 'gone'
        const points = 200 * ++ball.chain
        this.score += points
        this.emit('combo', e, points, ball.chain)
      }
    }
    if (Math.abs(ball.x) > LIMIT + 0.65) {
      ball.mode = 'gone'
      this.emit('pop', ball)
    }
  }

  private patrol(e: Enemy) {
    e.stun = Math.max(0, e.stun - STEP)
    if (e.stun > 0) return
    e.x += e.facing * e.speed * (1 - e.snow * 0.32) * STEP
    if (e.x >= e.right || e.x <= e.left) e.facing *= -1
    const p = this.player
    if (p.immunity || Math.abs(e.x - p.x) > 0.95 || Math.abs(e.y - p.y) > 1) return
    // Don't punish an ascent through the underside of a platform.
    if (p.vy > 0 && p.y < e.y) return
    p.hearts--
    p.immunity = 1.8
    p.vx = p.x < e.x ? -5 : 5
    p.vy = 4.3
    this.emit('hurt', p)
    if (!p.hearts) {
      this.phase = 'lost'
      this.emit('lose', p)
    }
  }

  step(input: Input) {
    this.events.length = 0
    if (this.phase !== 'playing') return
    this.time += STEP
    if (this.crossing > 0) {
      this.crossing = Math.max(0, this.crossing - STEP)
      return
    }
    this.movePlayer(input)
    this.shoot()
    for (const e of this.enemies) if (e.mode === 'rolling') this.roll(e)
    for (const e of this.enemies) {
      if (e.mode === 'patrol') this.patrol(e)
      if (e.mode === 'frozen' && (e.thaw -= STEP) <= 0) {
        e.mode = 'patrol'
        e.snow = 0
        e.stun = 0.3
        this.emit('pop', e)
      }
    }
    if (!this.cleared && !this.remaining) {
      this.cleared = true
      if (this.section === route.length - 1) {
        this.phase = 'won'
        this.emit('win', this.player)
      } else this.emit('clear', this.player)
    }
    const p = this.player
    if (this.cleared && this.phase === 'playing' && p.x >= LIMIT && !p.y && input.move > 0) {
      this.enemies = populate(++this.section)
      this.cleared = false
      this.crossing = CROSSING
      this.shots.length = 0
      this.jumpBuffer = 0
      Object.assign(p, { x: SPAWN, vx: 0, cooldown: 0, pose: 0, immunity: 0 })
      this.emit('enter', p)
    }
  }
}
