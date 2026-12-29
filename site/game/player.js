import { WIDTH, HEIGHT } from './level.js'
import { spawn, tick, STEP, HZ } from './physics.js'
import { renderScene } from './scene.js'
import { makeSounds, burst, age } from './effects.js'

const keys = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  Space: 'jump', ArrowUp: 'jump', KeyW: 'jump'
}

export function createPlayer(canvas, touch, handlers) {
  const c = canvas.getContext('2d', { alpha: false })
  const audio = makeSounds()
  const particles = []
  const held = new Map()
  let state, draw, enabled = false, paused = false, muted = false, reduced = false
  let queued = false, prev = 0, elapsed = 0, accumulator = 0, winDelay = 0
  let camera = 0, scale = 1, visible = WIDTH, frame = 0
  let lastDraw = -1

  function clear() {
    held.clear()
    queued = false
    for (const control of touch.querySelectorAll('button')) control.classList.remove('held')
  }
  function press(id, input) {
    if (!enabled || paused || state.won) return
    if (!muted) audio.unlock()
    held.set(id, input)
    if (input === 'jump') queued = true
  }
  function start(level) {
    clear()
    state = spawn(level)
    draw = renderScene(c, level)
    particles.length = 0
    enabled = true
    camera = accumulator = prev = elapsed = winDelay = 0
    paused = false
    handlers.score(state)
    resize()
    loop()
  }
  function resize() {
    if (!enabled) return
    scale = canvas.parentElement.clientHeight / HEIGHT
    visible = Math.min(WIDTH, canvas.parentElement.clientWidth / scale)
    paint(true)
  }
  function paint(snap = false) {
    const desired = Math.max(0, Math.min(WIDTH - visible, state.x - visible * 0.46))
    camera = snap || reduced ? desired : camera + (desired - camera) * 0.21
    canvas.style.transform = 'translateX(' + (-Math.round(camera * scale)) + 'px)'
    draw(state, elapsed, particles, reduced)
    lastDraw = elapsed
  }
  function update() {
    const directions = [...held.values()]
    const axis = Number(directions.includes('right')) - Number(directions.includes('left'))
    tick(state, axis, queued)
    queued = false
    if (state.events.length || state.ticks % HZ === 0) handlers.score(state)
    for (const event of state.events) {
      if (!muted) audio.play(event)
      if (!reduced) burst(particles, state, event)
      if (event === 'win') winDelay = reduced ? 0.01 : 0.52
    }
  }
  function loop(now = performance.now()) {
    cancelAnimationFrame(frame)
    if (!enabled || paused) return
    const dt = prev ? Math.max(0, Math.min((now - prev) / 1000, 0.09)) : 0
    prev = now
    elapsed += dt
    if (state.running || held.size || queued) {
      accumulator += dt
      while (accumulator >= STEP && !state.won) {
        update()
        accumulator -= STEP
      }
      age(particles, dt)
      paint()
      if (state.won) {
        winDelay -= dt
        if (winDelay <= 0) {
          pause(true)
          handlers.won(state)
          return
        }
      }
    } else if (!reduced && elapsed - lastDraw >= 1 / 30) paint()
    frame = requestAnimationFrame(loop)
  }
  function pause(next) {
    clear()
    paused = next
    prev = 0
    if (enabled && !paused) loop()
  }

  document.addEventListener('keydown', e => {
    if (!enabled || paused || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return
    if (e.code === 'Space' && e.target.closest('button, a') && e.target.matches(':focus-visible')) return
    if (e.code in keys) {
      e.preventDefault()
      if (!e.repeat) {
        canvas.focus({ preventScroll: true })
        press(e.code, keys[e.code])
      }
    } else if (!e.repeat) {
      if (e.code === 'Escape' || e.code === 'KeyP') handlers.pause()
      if (e.code === 'KeyR') handlers.restart()
    }
  })
  document.addEventListener('keyup', e => held.delete(e.code))
  window.addEventListener('blur', () => {
    clear()
    if (enabled && state.running && !state.won && !paused) handlers.pause()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && enabled && state.running && !state.won && !paused) handlers.pause()
  })

  for (const el of touch.querySelectorAll('[data-input]')) {
    el.addEventListener('pointerdown', e => {
      e.preventDefault()
      el.setPointerCapture(e.pointerId)
      press(e.pointerId, el.dataset.input)
      el.classList.add('held')
    })
    for (const kind of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      el.addEventListener(kind, e => {
        held.delete(e.pointerId)
        if (![...held.values()].includes(el.dataset.input)) el.classList.remove('held')
      })
    }
    el.addEventListener('contextmenu', e => e.preventDefault())
  }
  canvas.addEventListener('pointerdown', e => {
    if (enabled && e.button === 0) {
      canvas.focus({ preventScroll: true })
      press(e.pointerId, 'jump')
      held.delete(e.pointerId)
    }
  })
  new ResizeObserver(resize).observe(canvas.parentElement)

  return {
    start, pause, resize,
    get state() { return state },
    get paused() { return paused },
    stop() {
      enabled = false
      cancelAnimationFrame(frame)
      clear()
      canvas.style.transform = ''
    },
    setMuted(value, preview = false) {
      muted = value
      if (!muted && preview) { audio.unlock(); audio.play('spawn') }
    },
    reduce(value) { reduced = value; if (enabled) paint(true) }
  }
}
