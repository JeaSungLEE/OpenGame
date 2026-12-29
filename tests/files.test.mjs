import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { readRegular } from '../scripts/read.mjs'

test('local file checks read bounded bytes from a regular file', t => {
  const folder = mkdtempSync(join(tmpdir(), 'opengame-'))
  t.after(() => rmSync(folder, { recursive: true, force: true }))
  const file = join(folder, 'map.json')
  writeFileSync(file, '[]')
  assert.equal(readRegular(file, 2).toString(), '[]')
  assert.throws(() => readRegular(file, 1))
  assert.throws(() => readRegular(folder, 1000))
  if (process.platform !== 'win32') {
    const link = join(folder, 'not-a-file.json')
    symlinkSync(file, link)
    assert.throws(() => readRegular(link, 2))
    const tool = join(folder, 'app')
    writeFileSync(tool, 'sample', { mode: 0o755 })
    assert.throws(() => readRegular(tool, 1000))
  }
})
