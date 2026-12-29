import { cells, COLS, HEIGHT, TILE, WIDTH } from './level.js'

// World units are artwork pixels. Inputs and simulations are independent of frame rate.
export const HZ = 120
export const STEP = 1 / HZ
const HALF = 5
const BODY = 15
const SPEED = 116
const GRAVITY = 680
const JUMP = 241
const SPRING = 338
const COYOTE = 12
const BUFFER = 14
const EPS = 0.001

export function spawn(level) {
  const start = cells(level, 'S')[0]
  const flag = cells(level, 'F')[0]
  return {
    level, start, flag,
    stars: cells(level, '*').map(p => ({ x: p.x, y: p.y - 8, taken: false })),
    x: start.x, y: start.y, vx: 0, vy: 0, facing: start.x < flag.x ? 1 : -1,
    grounded: true, coyote: COYOTE, jumps: 1, buffer: 0, ticks: 0, steps: 0,
    count: 0, falls: 0, respawn: 0, won: false, running: false, events: []
  }
}

function at(state, x, y) {
  return state.level.rows[Math.floor(y / TILE)]?.[Math.floor(x / TILE)]
}

function moveX(s, direction) {
  const target = direction * SPEED
  const accel = (s.grounded ? 1400 : 1040) * STEP
  s.vx += Math.max(-accel, Math.min(accel, target - s.vx))
  if (direction) s.facing = direction
  s.x += s.vx * STEP
  const sign = Math.sign(s.vx)
  if (!sign) return
  const side = s.x + HALF * sign
  if (side < 0 || side >= WIDTH || at(s, side, s.y - EPS) === '#' ||
      at(s, side, s.y - BODY) === '#') {
    const wall = (Math.floor(side / TILE) + (sign < 0 ? 1 : 0)) * TILE
    s.x = wall - sign * (HALF + EPS)
    s.vx = 0
  }
  if (s.grounded) s.steps += Math.abs(s.vx * STEP)
}

function jump(s) {
  if (!s.buffer || (!s.coyote && !s.jumps)) return
  const second = !s.coyote
  if (second) s.jumps--
  s.vy = -JUMP
  s.events.push(second ? 'double' : 'jump')
  s.grounded = false
  s.coyote = s.buffer = 0
}

function moveY(s) {
  const before = s.y
  s.vy = Math.min(s.vy + GRAVITY * STEP, 390)
  s.y += s.vy * STEP
  const left = s.x - HALF + EPS
  const right = s.x + HALF - EPS
  const head = s.y - BODY
  if (s.vy < 0 && (head < 0 || at(s, left, head) === '#' || at(s, right, head) === '#')) {
    s.y = (Math.floor(head / TILE) + 1) * TILE + BODY
    s.vy = 0
  }
  const wasGrounded = s.grounded
  s.grounded = false
  if (s.vy < 0) return
  // A cloud and a spring only catch the feet when crossed from above.
  for (let row = Math.floor(before / TILE); row <= Math.floor(s.y / TILE); row++) {
    for (let col = Math.max(0, Math.floor(left / TILE));
      col <= Math.min(COLS - 1, Math.floor(right / TILE)); col++) {
      const tile = s.level.rows[row]?.[col]
      if (tile !== '#' && tile !== '-' && tile !== 'B') continue
      const top = row * TILE + (tile === '-' ? 3 : tile === 'B' ? 6 : 0)
      if (before > top + EPS || s.y < top) continue
      s.y = top
      s.jumps = 1
      if (tile === 'B') {
        s.vy = -SPRING
        s.coyote = s.buffer = 0
        s.events.push('spring')
      } else {
        if (!wasGrounded && s.vy > 115) s.events.push('land')
        s.vy = 0
        s.coyote = COYOTE
        s.grounded = true
      }
      return
    }
  }
}

function hitHazard(s) {
  if (s.y > HEIGHT + 24) return true
  for (const dx of [-HALF + 2, 0, HALF - 2]) {
    for (const dy of [-BODY + 3, -7, -1]) {
      const x = s.x + dx
      const y = s.y + dy
      if (at(s, x, y) === '^' && y % TILE >= 5 &&
          Math.abs((x % TILE) - 8) <= Math.min(7, (y % TILE - 2) * 0.68)) return true
    }
  }
  return false
}

export function tick(s, axis = 0, pressed = false) {
  s.events.length = 0
  if (s.won || (!s.running && !axis && !pressed)) return
  s.running = true
  s.ticks++
  if (s.respawn) {
    if (--s.respawn === 0) {
      Object.assign(s, s.start, { vx: 0, vy: 0, jumps: 1, coyote: COYOTE, buffer: 0,
        facing: s.start.x < s.flag.x ? 1 : -1, grounded: true })
      s.events.push('spawn')
    }
    return
  }
  if (pressed) s.buffer = BUFFER
  if (!s.grounded && s.coyote) s.coyote--
  jump(s)
  moveX(s, Math.sign(axis))
  moveY(s)
  if (s.buffer > 0) s.buffer--
  if (hitHazard(s)) {
    s.falls++
    s.respawn = 40
    s.events.push('fall')
    return
  }
  for (const star of s.stars) {
    if (!star.taken && Math.hypot(s.x - star.x, s.y - BODY / 2 - star.y) <= 15) {
      star.taken = true
      s.count++
      s.events.push('star')
    }
  }
  if (Math.abs(s.x - s.flag.x) < 10 && s.y > s.flag.y - 30 && s.y - BODY <= s.flag.y) {
    s.won = true
    s.events.push('win')
  }
}
