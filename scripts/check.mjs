import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { inspect, MAX_FILE, safePath } from './policy.mjs'
import { catalog } from './catalog.mjs'
import { readRegular } from './read.mjs'

function inventory() {
  if (existsSync('.git')) {
    return execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
      { encoding: 'utf8' }).split('\0').filter(Boolean)
  }
  return readdirSync('.', { recursive: true, withFileTypes: true })
    .filter(entry => !entry.isDirectory())
    .map(entry => (entry.parentPath + '/' + entry.name).replace(/^\.\//, ''))
    .filter(path => !/^(dist|node_modules|coverage)\//.test(path))
}

const paths = inventory()
let failures = 0
for (const path of paths) {
  const fail = reason => {
    console.error('%s — %s', safePath(path) ? path : 'Unapproved path', reason)
    failures++
  }
  let data
  try {
    data = readRegular(path, MAX_FILE)
  } catch (error) {
    if (error.code !== 'ENOENT') fail('Only small, non-executable regular files can be committed.')
    continue
  }
  const issues = inspect(path, data)
  for (const issue of issues) fail(issue)
  if (!issues.length && /\.m?js$/.test(path)) {
    try { execFileSync(process.execPath, ['--input-type=module', '--check'], { input: data, stdio: 'pipe' }) }
    catch { fail('JavaScript syntax error') }
  }
}
const stages = JSON.parse(catalog())
if (failures) process.exitCode = 1
else console.log('Checked %d files and %d stages. Rights and context still require review.', paths.length, stages.length)
