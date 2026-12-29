import { HZ, spawn, tick } from './physics.js'

// One input per 100 ms. 0/1/2 move left/stay/right. Add 3 to jump on the first tick.
const period = HZ / 10
const width = 36
const steps = 128

export function replayTick(state, inputs, frame) {
  const action = Number(inputs[Math.floor(frame / period)])
  tick(state, action % 3 - 1, frame % period === 0 && action >= 3)
}

function advance(state, action) {
  // Only the star flags and event list are mutable nested state during a run.
  const copy = { ...state, stars: state.stars.map(star => ({ ...star })), events: [] }
  for (let frame = 0; frame < period && !copy.won && !copy.respawn; frame++) {
    tick(copy, action % 3 - 1, frame === 0 && action >= 3)
  }
  return copy
}

// Group similar positions and velocities. This approximation keeps the search
// small, so failing to find a route never means a stage is impossible.
function key(s) {
  const stars = s.stars.reduce((mask, star) => mask * 2 + Number(star.taken), 0)
  return [Math.round(s.x / 5), Math.round(s.y / 5), Math.round(s.vx / 65),
    Math.round(s.vy / 55), s.grounded ? 2 : s.jumps, stars].join()
}

function priority(s, collect) {
  const distance = target => Math.hypot(target.x - s.x, (target.y - s.y + 6) * 1.25)
  if (!collect) return -distance(s.flag)
  let nearest = Infinity
  for (const star of s.stars) {
    if (!star.taken) nearest = Math.min(distance(star), nearest)
  }
  if (nearest === Infinity) nearest = distance(s.flag)
  return s.count * 400 - nearest + (s.grounded ? 13 : 0) + s.jumps * 6
}

// Bounded beam search on the same physics used in play. Optional checkpoints
// let the browser repaint and stop work as soon as the player closes the dialog.
export async function findRoute(level, checkpoint) {
  const result = await search(level, checkpoint, true)
  // An unreachable star can distract the first search. Try just the flag.
  if (result === null) return (await search(level, checkpoint, false)) ?? null
  return result ?? null
}

async function search(level, checkpoint, collect) {
  let beam = [{ state: spawn(level), inputs: '' }]
  const seen = new Set()
  let best = null
  for (let step = 0; step < steps && beam.length; step++) {
    if (checkpoint && step % 6 === 0 && !await checkpoint()) return
    const candidates = []
    for (const { state, inputs } of beam) {
      for (const action of [2, 5, 0, 3, 1, 4]) {
        if (action === 1 && !state.running) continue
        if (action >= 3 && !state.coyote && !state.jumps) continue
        const next = advance(state, action)
        if (next.respawn) continue
        if (next.won) {
          if (!best || next.count > best.count) {
            best = { inputs: inputs + action, ticks: next.ticks, count: next.count }
          }
          if (!collect || next.count === next.stars.length) return best
          continue
        }
        const id = key(next)
        if (seen.has(id)) continue
        seen.add(id)
        candidates.push({ state: next, inputs: inputs + action, score: priority(next, collect) })
      }
    }
    beam = candidates.sort((a, b) => b.score - a.score).slice(0, width)
  }
  return best
}
