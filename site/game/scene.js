import { cells, WIDTH, HEIGHT } from './level.js'
import { glint, glow, random, rect } from './pixel.js'
import { islands } from './islands.js'
import { sky } from './sky.js'
import { bunny, flag, objectTile, star } from './sprites.js'

function atmosphere(c, t, petals) {
  const rng = random(8425)
  for (let i = 0; i < 23; i++) {
    const x = Math.round(rng(WIDTH))
    const y = Math.round(rng(92))
    const alpha = Math.sin(t * 1.6 + x + y)
    if (alpha < 0 || Math.hypot(x - 344, y - 61) < 25) continue
    c.globalAlpha = alpha
    glint(c, x, y, '#ffe8bf', i % 5 === 0 ? 2 : 1)
  }
  for (let i = 0; i < 33; i++) {
    const x = Math.round(rng(WIDTH) + Math.sin(i + t / 2) * 3)
    const y = Math.round(HEIGHT - rng(117) + Math.cos(i + t) * 3)
    c.globalAlpha = Math.sin(t * 1.8 + i) * 0.36 + 0.55
    glow(c, '#effc788a', x, y, 4)
    rect(c, '#fffe9f', x, y, 1, 1)
  }
  c.globalAlpha = 1
  for (const tree of petals) {
    for (let i = 0; i < 18; i++) {
      const age = (t * (0.06 + rng(0.03)) + rng()) % 1
      const x = tree.x + rng(52) - 22 + age * 56 + 4 * Math.cos(22 * age)
      const y = tree.y + age * 144 + rng(26) - 8
      rect(c, tree.color, x, y, (i + Math.round(age * 7)) % 2 + 1)
    }
  }
}

export function renderScene(c, level, edit = false) {
  const bg = sky(level.theme)
  const terrain = islands(level, edit)
  const objects = ['-', 'B', '^'].flatMap(kind => cells(level, kind).map(p => ({ ...p, kind })))
  c.imageSmoothingEnabled = false
  return (state, time, particles = [], reduced = false) => {
    const t = reduced ? 0 : time
    c.drawImage(bg, 0, 0)
    c.drawImage(terrain.canvas, 0, 0)
    if (!edit) atmosphere(c, t, terrain.petals)
    for (const p of objects) objectTile(c, p.kind, p.x, p.y, t)
    if (state.flag) flag(c, state.flag.x, state.flag.y, t)
    for (const p of state.stars) {
      if (p.taken) continue
      const offset = edit || reduced ? 0 : Math.round(Math.sin(t * 2.8 + p.x) * 1.6)
      star(c, p.x, p.y + offset)
      if (!edit) {
        const pulse = Math.sin(p.x + t * 4)
        glint(c, p.x + (pulse > 0 ? 8 : -8), p.y + offset - 6, '#fffacd', Math.abs(pulse) > 0.72 ? 1 : 0)
      }
    }
    if (!state.respawn && state.start) {
      bunny(c, state.x, state.y, t, state)
      if (!edit && !state.running) {
        const y = state.y - 37 + Math.round(Math.sin(t * 3))
        for (let i = 0; i < 5; i++) {
          rect(c, '#331c45', state.x - 5 + i, y + i, 11 - i * 2, 2)
          rect(c, i === 0 ? '#fffed7' : '#ffda63', state.x - 4 + i, y + i, 9 - i * 2)
        }
      }
    }
    if (reduced) return
    for (const particle of particles) {
      c.globalAlpha = Math.min(1, particle.life * 5)
      if (particle.shine) glint(c, Math.round(particle.x), Math.round(particle.y), particle.color)
      else rect(c, particle.color, particle.x, particle.y, particle.size, particle.size)
    }
    c.globalAlpha = 1
  }
}
