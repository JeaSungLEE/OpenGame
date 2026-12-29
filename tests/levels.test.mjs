import { test } from 'node:test'
import assert from 'node:assert/strict'
import { arrange, catalog } from '../scripts/catalog.mjs'
import { COLS, ROWS, MAX_BYTES, parseLevel, serializeLevel, validateLevel, validCatalog,
  putTile, cells, emptyLevel } from '../site/game/level.js'

const model = () => ({ ...emptyLevel(), name: '작은 섬' })
test('every stage round-trips and has a stable unique id', () => {
  const levels = JSON.parse(catalog())
  assert.ok(validCatalog(levels))
  assert.equal(levels.filter(stage => !stage.community).length, 12)
  assert.equal(new Set(levels.map(entry => entry.id)).size, levels.length)
  for (const entry of levels) {
    assert.equal(validateLevel(entry.level), null)
    assert.deepEqual(parseLevel(serializeLevel(entry.level)), entry.level)
  }
})

test('the browser rejects incomplete or ambiguous catalogs before starting', () => {
  const entry = { id: 'my-stage', level: model(), community: true }
  assert.ok(validCatalog([entry]))
  for (const catalog of [null, {}, [], [null], [entry, entry], [{ ...entry, id: 3 }],
    [{ ...entry, level: null }], [{ ...entry, id: 'a'.repeat(49) }], [{ ...entry, community: 'true' }]]) {
    assert.equal(validCatalog(catalog), false)
  }
})

test('a single new file becomes a community stage without replacing the first game', () => {
  const originals = JSON.parse(catalog()).filter(stage => !stage.community)
  const submitted = { id: '000-new-island', level: model(), community: false }
  const ordered = arrange([{ ...submitted, id: 'sunrise' }, ...originals.toReversed(), submitted])
  assert.deepEqual(ordered.slice(0, 12), originals)
  assert.deepEqual(ordered.slice(12).map(stage => stage.id), ['000-new-island', 'sunrise'])
  assert.ok(ordered.slice(12).every(stage => stage.community))
  assert.throws(() => arrange(originals.slice(1)), /Missing original stage/)
  assert.equal(validateLevel({ ...model(), community: false }), 'format')
})

test('the stage format has no script fields or escaped and duplicate keys', () => {
  const stage = serializeLevel(model())
  assert.throws(() => parseLevel('{"name":"Other",' + stage.slice(1)), /format/)
  assert.throws(() => parseLevel('{"__proto__":{},' + stage.slice(1)), /format/)
  assert.throws(() => parseLevel(stage.replace('작은 섬', 'X\\u0062')), /format/)
  assert.throws(() => parseLevel(' '.repeat(MAX_BYTES) + stage), /format/)
  for (const value of [null, [], false, 3, { ...model(), onStart: 'demo' }]) {
    assert.equal(validateLevel(value), 'format')
  }
})

test('stage metadata accepts international names but excludes URLs, markup and hidden characters', () => {
  for (const name of ['Soleil levant', '달빛 언덕', '夜空', 'Öppna Öar', 'يا قمر', 'तारे']) {
    assert.equal(validateLevel({ ...model(), name }), null)
  }
  for (const name of ['', ' ', ' # ', 'x@y', 'https://example.invalid', 'A\u202eB', 'x\u200dy', '<div>', 'a'.repeat(33)]) {
    assert.equal(validateLevel({ ...model(), name }), 'name')
  }
  assert.equal(validateLevel({ ...model(), author: 3 }), 'author')
  assert.equal(validateLevel({ ...model(), theme: 'missing' }), 'theme')
})

test('markers are moved, not duplicated. Terrain and bounds are checked.', () => {
  const level = model()
  assert.equal(putTile(level, -1, 13, '#'), false)
  assert.equal(putTile(level, COLS, 0, '#'), false)
  assert.equal(putTile(level, 0, ROWS, '#'), false)
  assert.equal(putTile(level, 1, 1, 'x'), false)
  assert.equal(putTile(level, 6, 5, 'S'), true)
  assert.equal(cells(level, 'S').length, 1)
  assert.equal(validateLevel(level), 'ground')
  putTile(level, 6, 6, '#')
  assert.equal(validateLevel(level), null)
  putTile(level, 6, 4, 'B')
  assert.equal(validateLevel(level), 'ground')
  putTile(level, 6, 5, '.')
  assert.equal(validateLevel(level), 'markers')
})

test('the grid has fixed size and object limits', () => {
  assert.equal(validateLevel({ ...model(), rows: [] }), 'grid')
  const level = model()
  level.rows[5] = '?'.repeat(COLS)
  assert.equal(validateLevel(level), 'grid')
  level.rows[5] = '*'.repeat(COLS)
  assert.equal(validateLevel(level), 'stars')
  level.rows.fill('^'.repeat(COLS), 0, 6)
  assert.equal(validateLevel(level), 'objects')
})
