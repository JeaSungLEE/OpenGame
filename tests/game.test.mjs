import test from 'node:test'
import assert from 'node:assert/strict'
import { catalog } from '../scripts/catalog.mjs'
import { emptyLevel, putTile, cells, TILE, WIDTH, HEIGHT } from '../site/game/level.js'
import { HZ, tick, spawn } from '../site/game/physics.js'

const stages = JSON.parse(catalog())
const routes = {
  '01-moonlit-meadow': '2522222252522222222222252222222222',
  '02-cloud-crossing': '225222225222222522222222525222222222',
  '03-spring-garden': '25222522225222222222252221122252222222',
  '04-needle-pass': '2522252222222522222222252222222222',
  '05-mirror-lake': '0030030000330000000000300000000500002',
  '06-sunbeam-stairs': '522222522522222252522222222225222222',
  '07-briar-falls': '222252222222222225222222222222222222',
  '08-northern-lights': '2252225222255222222222222225222222222',
  'moonrise-loop': '25222222252522222222252222252222222113000030000000330000000000030000005',
  'orchard-ascent': '0003000030000000252252102003300000000300000000022222522222252222252522222522222',
  'red-sky-relay': '25252222242222215222225212112521122225222222',
  'winter-crown': '5121322122522522222010052222222252222522222222213000003300000002'
}

test('every original stage has an all-star replay, in order', () => {
  const originals = stages.filter(stage => !stage.community)
  assert.deepEqual(originals.map(stage => stage.id), Object.keys(routes))
  assert.equal(originals.map(stage => stage.level.rows.join('')).join('').split('*').length - 1, 79)
})

function advance(s, frames, dir = 0, jump = false) {
  for (let i = 0; i < frames; i++) tick(s, dir, jump && i === 0)
}

for (const [id, route] of Object.entries(routes)) {
  test(id + ' can be cleared with every star and no falls', () => {
    const level = stages.find(stage => stage.id === id).level
    const s = spawn(level)
    // 0 left, 1 neutral, 2 right. Add 3 to jump at the start of a 100 ms interval.
    for (const n of route) advance(s, HZ / 10, Number(n) % 3 - 1, Number(n) >= 3)
    assert.equal(s.won, true)
    assert.equal(s.count, s.stars.length)
    assert.equal(s.falls, 0)
    assert.ok(s.count > 0)
    const finish = s.ticks
    advance(s, 120, 1)
    assert.equal(s.ticks, finish, 'time freezes at the flag')
  })
}

test('idle does not count, double jump works, third jump waits for landing', () => {
  const s = spawn(emptyLevel())
  advance(s, HZ)
  assert.equal(s.ticks, 0)
  advance(s, 40, 0, true)
  assert.equal(s.jumps, 1)
  const peak = s.y
  tick(s, 0, true)
  assert.deepEqual(s.events, ['double'])
  advance(s, 25)
  assert.ok(s.y < peak)
  assert.equal(s.jumps, 0)
  const velocity = s.vy
  tick(s, 0, true)
  assert.ok(s.vy > velocity)
  advance(s, HZ)
  assert.ok(s.grounded)
  assert.equal(s.jumps, 1)
})

test('a late jump after leaving a ledge still leaves a midair jump', () => {
  const s = spawn(stages[0].level)
  while (s.grounded && s.ticks < HZ) tick(s, 1)
  assert.ok(!s.grounded)
  advance(s, 5, 1)
  tick(s, 1, true)
  assert.equal(s.jumps, 1)
  assert.ok(s.vy < 0)
})

test('an early jump is buffered just before landing', () => {
  const s = spawn(emptyLevel())
  Object.assign(s, { grounded: false, y: s.start.y - 3, running: true, coyote: 0, jumps: 0, vy: 96 })
  tick(s, 0, true)
  advance(s, 8)
  assert.ok(s.vy < 0)
  assert.equal(s.jumps, 1)
})

test('a fall keeps stars and returns the rabbit to its start exactly once', () => {
  const s = spawn(stages[0].level)
  s.x = s.stars[0].x
  s.y = s.stars[0].y + 8
  tick(s, 1)
  assert.equal(s.count, 1)
  s.y = HEIGHT + 40
  tick(s)
  assert.equal(s.falls, 1)
  advance(s, s.respawn)
  assert.equal(s.x, s.start.x)
  assert.equal(s.y, s.start.y)
  assert.equal(s.count, 1)
  assert.ok(s.stars[0].taken)
  assert.equal(s.falls, 1)
})

test('stars are optional and spikes restart the attempt', () => {
  const empty = spawn(emptyLevel())
  advance(empty, 5 * HZ, 1)
  assert.ok(empty.won)
  assert.equal(empty.count, 0)
  const level = emptyLevel()
  putTile(level, 4, 11, '^')
  const s = spawn(level)
  advance(s, 40, 1)
  assert.equal(s.falls, 1)
})

test('clouds are passable from below and catch falling feet', () => {
  const level = emptyLevel()
  putTile(level, 2, 10, '-')
  const s = spawn(level)
  advance(s, 40, 0, true)
  assert.ok(s.y < 10 * TILE)
  advance(s, 85)
  assert.equal(s.y, 10 * TILE + 3)
  assert.ok(s.grounded)
})

test('a spring boosts the player, preserving a double jump', () => {
  const level = emptyLevel()
  putTile(level, 5, 11, 'B')
  const s = spawn(level)
  Object.assign(s, { x: cells(level, 'B')[0].x, y: 11 * TILE, grounded: false, vy: 100, running: true })
  advance(s, 10)
  assert.ok(s.vy < -280)
  tick(s, 1, true)
  assert.deepEqual(s.events, ['double'])
})

test('solid edges, walls and ceilings cannot be passed through', () => {
  const level = emptyLevel()
  putTile(level, 2, 9, '#')
  putTile(level, 4, 11, '#')
  const s = spawn(level)
  advance(s, 10, 0, true)
  assert.ok(s.y >= 10 * TILE + 15)
  advance(s, HZ, 1)
  assert.ok(s.x < 4 * TILE)
  advance(s, HZ, -1)
  assert.ok(s.x >= 0)
  s.x = WIDTH - 6
  advance(s, HZ, 1)
  assert.ok(s.x < WIDTH)
})
