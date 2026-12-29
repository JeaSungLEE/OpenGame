import { catalog } from './catalog.mjs'
import { HZ, spawn } from '../site/game/physics.js'
import { findRoute, replayTick } from '../site/game/route.js'

// Match only already validated catalog entries. Never evaluate or import the argument.
const file = process.argv[2]
const entry = JSON.parse(catalog()).find(({ id }) => 'levels/' + id + '.json' === file)
if (!entry || process.argv.length !== 3) {
  console.error('Choose a stage, for example npm run playtest -- levels/01-moonlit-meadow.json')
  process.exitCode = 1
} else {
  const level = entry.level
  const result = await findRoute(level)
  if (result) {
    const state = spawn(level)
    for (let frame = 0; frame < result.ticks; frame++) replayTick(state, result.inputs, frame)
    if (!state.won || state.falls || state.count !== result.count) throw new Error('Replay mismatch')
    console.log('%d/%d stars in %s seconds with no falls.', state.count, state.stars.length, (state.ticks / HZ).toFixed(2))
    console.log('100 ms inputs (0 left, 1 neutral, 2 right, add 3 to jump) %s', result.inputs)
    if (state.count < state.stars.length) console.log('Try another route for the remaining stars.')
  } else {
    console.log('No route found in this bounded search. Another route may work. Test it by hand in Build.')
  }
}
