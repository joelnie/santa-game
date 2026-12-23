import './style.css'
import { Game, STEP, type GameEvent } from './game'
import { route } from './route'
import { HighScores } from './scores'
import { stage } from './stage'

let game = new Game()
const scores = new HighScores()
let runId = crypto.randomUUID()
const view = stage(document.querySelector('canvas')!, game)
const score = document.querySelector('#score')!
const best = document.querySelector('#best')!
const ranking = document.querySelector('#ranking')!
const remaining = document.querySelector('#remaining')!
const lives = document.querySelector('#lives')!
const logo = document.querySelector('.title')!
const progress = document.querySelector('#progress')!
const exit = document.querySelector<HTMLElement>('#exit')!
const hint = document.querySelector<HTMLElement>('#hint')!
const effects = document.querySelector('#effects')!
const overlay = document.querySelector<HTMLElement>('#overlay')!
const resume = document.querySelector<HTMLButtonElement>('#resume')!
const pause = document.querySelector<HTMLButtonElement>('#pause')!
const sound = document.querySelector<HTMLButtonElement>('#sound')!
const held = new Set<string>()
let jump = false
let drop = false
let action = false
let paused = false
let muted = false
let audio: AudioContext | undefined
let previous = performance.now()
let accumulator = 0

const tones = {
  clear: [523, 784, 1047], enter: [],
  jump: [392, 587], land: [], throw: [660], hit: [880], freeze: [880, 1175, 1568],
  kick: [260, 520], combo: [784, 988, 1175], pop: [392], hurt: [294, 196],
  win: [523, 659, 784, 988, 1047], lose: [392, 330, 247, 196],
}

function play({ kind, chain }: GameEvent) {
  const ctx = audio
  if (!ctx || muted) return
  tones[kind].forEach((pitch, i) => {
    const start = ctx.currentTime + i * 0.085
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    oscillator.type = kind === 'hurt' ? 'triangle' : 'sine'
    oscillator.frequency.value = pitch * (1 + (chain ?? 0) * 0.1)
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(0.06, start + 0.009)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22)
    oscillator.connect(gain).connect(ctx.destination)
    oscillator.start(start)
    oscillator.stop(start + 0.23)
  })
}

function eventFeedback(event: GameEvent) {
  if (event.kind === 'enter') {
    view.reset()
    effects.replaceChildren()
  }
  if (event.points || event.kind === 'enter') {
    scores.record({ id: runId, score: game.score, section: game.section + 1 })
  }
  view.burst(event)
  play(event)
  if (!event.points) return
  const label = document.createElement('div')
  const chain = event.chain && event.chain > 1 ? `${event.chain}× COMBO!\n` : ''
  label.textContent = `${chain}+${event.points}`
  Object.assign(label.style, view.project(event.x, event.y + 1.26))
  effects.appendChild(label)
  label.onanimationend = () => label.remove()
}

function updateHud() {
  progress.textContent = `${game.section + 1} / ${route.length}  ·  ${route[game.section].name}`
  exit.hidden = !game.cleared || game.phase !== 'playing'
  best.textContent = String(scores.entries[0]?.score ?? 0)
  score.textContent = String(game.score).padStart(6, '0')
  remaining.textContent = String(game.remaining)
  lives.setAttribute('aria-label', `${game.player.hearts} hearts`)
  Array.from(lives.children).forEach((heart, i) => heart.classList.toggle('empty', i >= game.player.hearts))
}

function clearKeys() {
  held.clear()
  jump = drop = action = false
}

function showOverlay() {
  clearKeys()
  overlay.hidden = game.phase === 'playing' && !paused
  if (overlay.hidden) return
  ranking.replaceChildren()
  for (const entry of scores.entries) {
    const row = document.createElement('li')
    row.textContent = `Section ${entry.section}  ·  ${entry.score.toLocaleString()} pts`
    if (entry.id === runId) row.className = 'current'
    ranking.append(row)
  }
  overlay.querySelector('h3')!.textContent = scores.persistent ? 'Local high scores' : 'Session scores · storage unavailable'
  overlay.querySelector('h2')!.textContent = paused ? 'Paused' : game.phase === 'won' ? 'Village saved!' : 'Out of hearts!'
  overlay.querySelector('p')!.textContent = paused
    ? 'Hold Space to freeze and kick. Clear all the puffs, then run right on the ground. Shaking snowballs are about to thaw!'
    : `Section ${game.section + 1}  ·  ${game.score.toLocaleString()} pts`
  resume.textContent = paused ? 'Resume (P)' : 'Play again (R)'
}

function restart() {
  game = new Game()
  runId = crypto.randomUUID()
  paused = false
  effects.replaceChildren()
  accumulator = 0
  previous = performance.now()
  view.reset()
  showOverlay()
  updateHud()
}

function togglePause() {
  if (game.phase !== 'playing') return
  paused = !paused
  showOverlay()
}

function toggleSound() {
  muted = !muted
  sound.classList.toggle('muted', muted)
  sound.setAttribute('aria-label', muted ? 'Unmute' : 'Mute')
}

pause.onclick = togglePause
sound.onclick = toggleSound
resume.onclick = () => paused ? togglePause() : restart()
window.addEventListener('blur', clearKeys)
window.addEventListener('keyup', event => held.delete(event.code))
window.addEventListener('keydown', event => {
  const key = event.code
  if (event.altKey || event.ctrlKey || event.metaKey ||
    !['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyR', 'KeyM', 'KeyP', 'Escape'].includes(key)) return
  event.preventDefault()
  if (event.repeat) return
  audio ??= new AudioContext()
  if (key === 'KeyR') return restart()
  if (key === 'KeyP' || key === 'Escape') return togglePause()
  if (key === 'KeyM') return toggleSound()
  if (paused || game.phase !== 'playing') return
  if (key === 'ArrowUp') jump = true
  if (key === 'ArrowDown') drop = true
  if (key === 'Space') action = true
  held.add(key)
})

function frame(now: number) {
  const dt = Math.max(0, Math.min((now - previous) / 1000, 0.1))
  previous = now
  if (!paused && game.phase === 'playing') {
    accumulator += dt
    while (accumulator >= STEP && game.phase === 'playing') {
      const right = held.has('ArrowRight')
      const left = held.has('ArrowLeft')
      game.step({ move: Number(right) - Number(left), jump, drop, action: action || held.has('Space') })
      jump = drop = action = false
      accumulator -= STEP
      if (game.events.length) {
        game.events.forEach(eventFeedback)
        updateHud()
      }
    }
    if (game.phase !== 'playing') showOverlay()
  }
  view.draw(game, paused ? 0 : dt)
  const target = game.kickTarget
  hint.hidden = !target
  if (target) Object.assign(hint.style, view.project(target.x, target.y + 2.27))
  if (!exit.hidden) Object.assign(exit.style, view.project(9.1, 1.42))
  logo.classList.toggle('behind', game.player.y > 6.25 && Math.abs(game.player.x) < 4.9)
  requestAnimationFrame(frame)
}

updateHud()
view.draw(game, 0)
requestAnimationFrame(frame)
