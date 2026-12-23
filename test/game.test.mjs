import test from 'node:test'
import assert from 'node:assert/strict'
import { Game, STEP } from '../src/game.ts'
import { route } from '../src/route.ts'
import { HighScores } from '../src/scores.ts'

const roofs = route[0].roofs

function run(game, seconds, input = {}) {
  const events = []
  for (let i = 0; i < Math.round(seconds / STEP); i++) {
    game.step({ move: 0, action: false, ...input, jump: input.jump && i === 0 })
    events.push(...game.events)
  }
  return events
}

test('holding throw, then approaching, kicks the first puff through both ground patrols', () => {
  const game = new Game()
  run(game, 0.7, { action: true })
  assert.equal(game.enemies[0].mode, 'frozen')
  const events = run(game, 0.6, { move: 1, action: true }).concat(run(game, 1.5))
  assert.deepEqual(events.filter(e => e.points).map(e => e.points), [100, 200, 400])
  assert.equal(game.remaining, 5)
  assert.equal(game.player.hearts, 3)
})

test('one-way jumps reach each roof from a lower path', () => {
  for (const [from, to, x] of [[0, 1, -9], [0, 2, 0], [0, 3, 9], [1, 4, -5], [3, 5, 6]]) {
    const game = new Game()
    for (const e of game.enemies) e.mode = 'frozen'
    Object.assign(game.player, { x, y: roofs[from].y })
    run(game, 1, { jump: true })
    assert.equal(game.player.y, roofs[to].y)
    assert.ok(game.player.grounded)
  }
})

test('a kicked snowball leaves a rooftop and continues on the ground', () => {
  const game = new Game()
  Object.assign(game.player, { x: -6, y: roofs[1].y })
  Object.assign(game.enemies[3], { mode: 'frozen', x: -5 })
  run(game, 0.8, { action: true })
  assert.equal(game.enemies[3].y, 0)
  assert.equal(game.enemies[3].mode, 'rolling')
  assert.equal(game.enemies[1].mode, 'gone')
})

test('overlapping patrols cannot take multiple hearts during the damage flash', () => {
  const game = new Game()
  const crowd = () => {
    for (const e of game.enemies) Object.assign(e, { x: game.player.x, y: game.player.y })
  }
  crowd()
  run(game, 0.1)
  crowd()
  run(game, 1.6)
  assert.equal(game.player.hearts, 2)
  for (let i = 0; i < 2; i++) {
    run(game, 2)
    crowd()
    run(game, 0.1)
  }
  assert.equal(game.phase, 'lost')
  assert.equal(game.player.hearts, 0)
})

test('dropping passes one roof at a time but never passes through the ground', () => {
  const game = new Game()
  Object.assign(game.player, { x: -7.2, y: roofs[4].y })
  for (const enemy of game.enemies) enemy.mode = 'frozen'
  for (const next of [roofs[1].y, 0, 0]) {
    game.step({ drop: true, move: 0 })
    run(game, 0.7)
    assert.equal(game.player.y, next)
  }
})

test('every stretch protects spawn, supports actual jumps onto every roof and carries the run forward', () => {
  const game = new Game()
  game.score = 700
  game.player.hearts = 2
  let previousSpeed = 0
  for (const [index, section] of route.entries()) {
    assert.equal(game.section, index)
    run(game, 6)
    assert.equal(game.score, 700)
    assert.equal(game.player.hearts, 2)
    const speed = Math.max(...game.enemies.map(e => e.speed))
    assert.ok(speed > previousSpeed)
    previousSpeed = speed
    for (const e of game.enemies) e.mode = 'frozen'
    for (const target of game.roofs.slice(1)) {
      const start = game.roofs.find(r => r.y < target.y && target.y - r.y <= 3.4
        && Math.min(r.right, target.right) > Math.max(r.left, target.left))
      assert.ok(start, `No takeoff point in ${section.name}`)
      const x = (Math.max(start.left, target.left) + Math.min(start.right, target.right)) / 2
      Object.assign(game.player, { x, y: start.y })
      run(game, 1, { jump: true })
      assert.equal(game.player.y, target.y, section.name)
    }
    game.enemies.forEach(e => { e.mode = 'gone' })
    run(game, 1)
    assert.equal(game.phase, index === route.length - 1 ? 'won' : 'playing')
    for (let n = 0; n < 500 && game.section === index; n++) game.step({ move: 1 })
  }
})

test('the local board updates one entry per run, retains five, and survives a blocked write', t => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor)
    else delete globalThis.localStorage
  })
  let saved
  const store = { getItem: () => saved, setItem: (_, value) => { saved = value } }
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: store })
  const board = new HighScores()
  for (let i = 1; i <= 6; i++) {
    board.record({ id: String(i), score: 900, section: 1 })
    board.record({ id: String(i), score: 900 + 100 * i, section: 2 })
  }
  const restored = new HighScores()
  assert.deepEqual(restored.entries.map(r => r.score), [1500, 1400, 1300, 1200, 1100])
  store.setItem = () => { throw new DOMException('full') }
  restored.record({ id: '7', score: 1700, section: 3 })
  assert.equal(restored.entries[0].score, 1700)
  assert.equal(restored.persistent, false)
})
