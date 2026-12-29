import { WIDTH, HEIGHT } from '../game/level.js'
import { HZ, spawn } from '../game/physics.js'
import { findRoute, replayTick } from '../game/route.js'
import { renderScene } from '../game/scene.js'
import { rect } from '../game/pixel.js'
import { button, make, icon, clock } from './ui.js'
import { t } from './lang.js'

function trace(ctx, level, solution) {
  const state = spawn(level)
  for (let i = 0; i < solution.ticks; i++) {
    replayTick(state, solution.inputs, i)
    const jump = state.events.some(e => e === 'jump' || e === 'double' || e === 'spring')
    if (jump || i % 8 === 0) {
      const size = jump ? 5 : 2
      const x = state.x - size / 2, y = state.y - 8 - size / 2
      rect(ctx, '#282145', x - 1, y - 1, size + 2, size + 2)
      rect(ctx, jump ? '#ffdf66' : '#faf7ff', x, y, size, size)
    }
  }
}

export async function previewRoute(level, actions) {
  const panel = actions.dialog(t('route'), 'route-preview')
  const scene = make('canvas')
  scene.width = WIDTH
  scene.height = HEIGHT
  scene.setAttribute('aria-label', t('route'))
  scene.setAttribute('role', 'img')
  const ctx = scene.getContext('2d')
  const draw = renderScene(ctx, level)
  const start = spawn(level)
  const status = make('strong', 'route-result', t('searching'))
  status.setAttribute('role', 'status')
  const hint = make('p')
  const controls = make('div', 'edit-actions')
  controls.append(button(t('test'), 'primary', 'play', () => actions.test(level)))
  panel.append(scene, status, hint, controls)
  const visible = () => !!scene.closest('dialog[open]')
  draw(start, 0, [], true)
  const solution = await findRoute(level, () => new Promise(resolve => {
    requestAnimationFrame(() => resolve(visible()))
  }))
  if (!visible()) return
  if (!solution) {
    status.textContent = t('noRoute')
    hint.textContent = t('tryManually')
    return
  }

  const total = start.stars.length
  status.textContent = t('stars') + ' ' + solution.count + ' / ' + total + '   ·   ' + clock(solution.ticks / HZ, true)
  hint.textContent = t(solution.count === total ? 'pathGuide' : 'partialRoute')
  let frame = 0
  const watch = button('', 'secondary', null, () => {
    if (frame) return reset()
    watch.replaceChildren(icon('pause'), document.createTextNode(t('stopReplay')))
    const state = spawn(level)
    let position = 0, elapsed = 0, last
    function animate(now) {
      if (!visible()) return
      elapsed += Math.min((now - (last ?? now)) / 1000, 0.09)
      last = now
      const limit = Math.min(solution.ticks, Math.floor(elapsed * HZ))
      while (position < limit) replayTick(state, solution.inputs, position++)
      draw(state, elapsed, [], true)
      if (elapsed > solution.ticks / HZ + 0.7) reset()
      else frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
  })
  function reset() {
    cancelAnimationFrame(frame)
    frame = 0
    watch.replaceChildren(icon('go'), document.createTextNode(t('watchRoute')))
    draw(start, 0, [], true)
    trace(ctx, level, solution)
  }
  controls.prepend(watch)
  reset()
}
