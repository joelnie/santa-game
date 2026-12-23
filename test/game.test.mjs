import test from 'node:test'
import assert from 'node:assert/strict'
import { Game, STEP, roofs } from '../src/game.ts'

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
