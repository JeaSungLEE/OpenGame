import { test } from 'node:test'
import assert from 'node:assert/strict'
import { catalog } from '../scripts/catalog.mjs'
import { emptyLevel, putTile, validateLevel } from '../site/game/level.js'
import { HZ, spawn } from '../site/game/physics.js'
import { findRoute, replayTick } from '../site/game/route.js'

function replay(level, result) {
  assert.match(result.inputs, /^[0-5]{1,128}$/)
  assert.ok(result.ticks <= result.inputs.length * HZ / 10)
  const state = spawn(level)
  for (let i = 0; i < result.ticks; i++) replayTick(state, result.inputs, i)
  assert.equal(state.won, true)
  assert.equal(state.falls, 0)
  assert.equal(state.ticks, result.ticks)
  assert.equal(state.count, result.count)
  return state
}

test('the route finder discovers fresh all-star runs for the originals without editing them', async () => {
  for (const { level, community } of JSON.parse(catalog())) {
    if (community) continue
    const original = structuredClone(level)
    const result = await findRoute(level)
    const state = replay(level, result)
    assert.equal(state.count, state.stars.length)
    assert.deepEqual(level, original)
  }
})

test('a reachable flag with a distant star can return a partial route', async () => {
  const level = { ...emptyLevel(), name: 'Tall Sky' }
  putTile(level, 25, 0, '*')
  assert.equal(validateLevel(level), null)
  const result = await findRoute(level)
  assert.ok(replay(level, result).count < 2)
})

test('a complete wall produces no route and search can be cancelled early', async () => {
  const level = { ...emptyLevel(), name: 'Cliff' }
  for (let y = 0; y < 12; y++) putTile(level, 16, y, '#')
  assert.equal(validateLevel(level), null)
  assert.equal(await findRoute(level), null)
  let checks = 0
  assert.equal(await findRoute(level, async () => ++checks < 2), null)
  assert.equal(checks, 2)
})
