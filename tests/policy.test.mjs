import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { inspect, inspectProposal, contentSignals, DECLARATION, MAX_FILE, safePath } from '../scripts/policy.mjs'
import { validateLevel } from '../site/game/level.js'
import { review } from '../scripts/review.mjs'

const base = 'a'.repeat(40)
const head = 'b'.repeat(40)
const sha = 'c'.repeat(40)
const data = readFileSync(new URL('../levels/01-moonlit-meadow.json', import.meta.url))
const path = 'levels/new-stage.json'
const pr = {
  title: 'Add a stage',
  body: '- [x] ' + DECLARATION,
  base: { sha: base, ref: 'main' }, head: { sha: head }
}
const entry = { path, type: 'blob', mode: '100644', size: data.length, sha }
function api({ files = [entry], previous = [], bytes = data, truncated = false } = {}) {
  return async endpoint => {
    if (endpoint === '/git/trees/' + base + '?recursive=1') return { truncated: false, tree: previous }
    if (endpoint === '/git/trees/' + head + '?recursive=1') return { truncated, tree: files }
    if (endpoint === '/git/blobs/' + sha) return {
      sha, size: bytes.length, encoding: 'base64', content: bytes.toString('base64')
    }
    assert.fail('Unexpected API endpoint')
  }
}
const check = (file, content) => inspect(file, Buffer.from(content))

test('declaration must be an affirmative line, including on the bilingual template', () => {
  const template = readFileSync('.github/pull_request_template.md', 'utf8')
  assert.deepEqual(inspectProposal(pr), [])
  assert.deepEqual(inspectProposal({ ...pr, body: template.replace('[ ]', '[X]') }), [])
  for (const body of [template, null, '- [x] yes', '> ' + pr.body, '<!--\n' + pr.body + '\n-->',
    '~~~\n' + pr.body + '\n~~~', '```text\n' + pr.body + '\n```']) {
    assert.ok(inspectProposal({ ...pr, body }).length > 0)
  }
})

test('contact details are rejected by the editor and by trusted review before sharing', () => {
  for (const label of ['Island 012-3456', '１２３４５６７８', '١٢٣٤٥٦٧٨', 'D I S C O R D gg', '텔 레 그 램']) {
    for (const key of ['name', 'nameKo', 'author']) {
      const level = { ...JSON.parse(data), [key]: label }
      assert.equal(validateLevel(level), 'contact')
      assert.ok(check(path, JSON.stringify(level)).includes('possible contact or private information'))
    }
  }
  assert.equal(validateLevel({ ...JSON.parse(data), name: 'Moon 2026' }), null)
})

test('PRs and Markdown cannot embed unchecked media, attachments or active links', () => {
  for (const text of ['![map](https://example.invalid/map.gif)', '<img src="map.jpg">',
    'https://github.com/user-attachments/assets/fixture', 'https://example.invalid/clip.mp4?raw=1',
    '[open](javascript:test)', '<video controls>', '![preview][pic]']) {
    const body = text + '\n' + pr.body
    assert.ok(inspectProposal({ ...pr, body }).includes('unreviewed attachment, embedded media or active link'))
    assert.ok(check('docs/guide.md', text).length)
  }
  const link = '[Credits](https://example.invalid/credits)'
  assert.deepEqual(inspectProposal({ ...pr, body: link + '\n' + pr.body }), [])
  assert.deepEqual(inspect('README.md', readFileSync('README.md')), [])
})

test('the shipped entry point keeps its complete restrictive content security policy', () => {
  const html = readFileSync('site/index.html', 'utf8')
  assert.deepEqual(check('site/index.html', html), [])
  assert.ok(check('site/index.html', html.replace('<meta http-equiv', '<!-- <meta http-equiv')).length)
  for (const change of ["script-src 'self'", "connect-src 'self'", "worker-src 'none'", "frame-src 'none'"]) {
    assert.ok(check('site/index.html', html.replace(change, change.split(' ')[0] + ' *')).length)
  }
})

test('the project license stays intact and is linked from the web game', () => {
  const license = readFileSync('LICENSE', 'utf8').replaceAll('\r\n', '\n')
  assert.deepEqual(check('LICENSE', license), [])
  assert.deepEqual(check('LICENSE', license.replaceAll('\n', '\r\n')), [])
  assert.ok(check('LICENSE', license.replace('MIT License', 'Another License')).length)
  assert.match(readFileSync('site/index.html', 'utf8'), /rel="license" href="\.\/LICENSE\.txt"/)
})

test('attestation does not override content and rights warnings', () => {
  for (const name of ['불법 도박', 'Ｐｏｋéｍｏｎ', '피 카 츄', 'illegal online casino',
    '무단 복제', 'copyrighted assets ripped from a game', 'white power', '불법촬영']) {
    assert.ok(contentSignals(name).length > 0)
    assert.ok(inspectProposal({ ...pr, title: name }).length > 0)
    assert.ok(check(path, data.toString().replace('Moonlit Meadow', name)).length > 0)
  }
  assert.deepEqual(inspect(path, data), [])
})

test('personal information, invisible controls and credentials are flagged without printing values', () => {
  const fake = 'gh' + 'p_' + 'X'.repeat(36)
  for (const text of [fake, 'A\u202eB', 'TEST' + '@example.invalid', '010-' + '0000-0000', '\u0000']) {
    const result = check('README.md', text)
    assert.ok(result.length)
    assert.ok(!result.join(' ').includes(text))
  }
  assert.ok(inspect('site/main.js', Buffer.from([255, 254])).length)
  assert.ok(inspect('site/main.js', Buffer.alloc(MAX_FILE + 1)).length)
})

test('guard checks data format, active content, foreign requests and action pinning', () => {
  for (const value of ['{ "name": "Test" }', '[]', '<h1>text</h1>']) assert.ok(check(path, value).length)
  for (const text of ['element.innerHTML = value', 'eval(input)', 'fetch("/api")', 'https://example.invalid/']) {
    assert.ok(check('site/main.js', text).length)
  }
  assert.ok(check('site/index.html', '<script>demo</script>').length)
  assert.ok(check('site/icon.svg', '<svg onload="demo"></svg>').length)
  assert.ok(check('docs/game.png', 'not the reviewed screenshot').length)
  assert.ok(check('.github/workflows/test.yml', ' - uses: actions/checkout@main').length)
  assert.ok(check('README.md', 'SPDX-License-Identifier: GPL-3.0-only').length)
})

test('only explicitly supported paths and plain files can be proposed', async () => {
  for (const name of ['.env', '../game.js', 'site/asset.mp3', 'site/icon.png', 'levels/x.js',
    'levels/../x.json', 'levels/ABC.json', 'levels/-abc.json', 'levels/a\n::warning::.json']) {
    assert.equal(safePath(name), false)
    assert.ok((await review(pr, api({ files: [{ ...entry, path: name }] }))).issues.length > 0)
  }
  for (const mode of ['120000', '100755', '160000']) {
    const result = await review(pr, api({ files: [{ ...entry, mode }] }))
    assert.ok(result.issues.length)
  }
})

test('trusted review passes known stage data and never needs a PR checkout', async () => {
  const result = await review(pr, api())
  assert.deepEqual(result.issues, [])
  assert.ok(result.notes.some(note => note.includes('Playtest')))
})

test('trusted review fails closed on partial data, missing protections or an oversized change', async () => {
  await assert.rejects(review(pr, api({ truncated: true })), /Incomplete/)
  await assert.rejects(review(pr, api({ bytes: Buffer.alloc(1) })), /Incomplete/)
  await assert.rejects(review({ ...pr, head: { sha: 'unverified' } }, api()), /revision/)
  const deleted = await review(pr, api({ previous: [{ ...entry, path: '.github/CODEOWNERS' }] }))
  assert.ok(deleted.issues.some(item => item.includes('protected')))
  const files = Array.from({ length: 61 }, (_, i) => ({ ...entry, path: 'levels/a-' + i + '.json' }))
  assert.ok((await review(pr, api({ files }))).issues.length > 0)
})

test('workflow privileges are separated from code and data', () => {
  const policy = readFileSync('.github/workflows/safety.yml', 'utf8')
  const tests = readFileSync('.github/workflows/test.yml', 'utf8')
  const deploy = readFileSync('.github/workflows/pages.yml', 'utf8')
  const read = policy.split('\n  inspect:')[1].split('\n  report:')[0]
  assert.doesNotMatch(read, /: write|^\s+ref:|secrets\.|npm (?:run|install|ci)/m)
  assert.doesNotMatch(tests, /: write|secrets\.|pull_request_target/)
  assert.doesNotMatch(deploy, /pull_request/)
  assert.match(deploy, /branches: \[main\]/)
  assert.match(policy, /node scripts\/review.mjs/)
  assert.equal(policy.match(/statuses: write/g)?.length, 2)
  for (const file of [policy, tests, deploy]) assert.match(file, /persist-credentials: false/)
})
