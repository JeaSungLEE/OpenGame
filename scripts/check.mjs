import { execFileSync } from 'node:child_process'
import { existsSync, lstatSync, readFileSync, readdirSync } from 'node:fs'
import { inspect, MAX_FILE, safePath } from './policy.mjs'
import { catalog } from './catalog.mjs'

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
  if (!existsSync(path)) continue // A tracked file may have been removed locally.
  const stat = lstatSync(path)
  const fail = reason => {
    console.error('%s — %s', safePath(path) ? path : 'Unapproved path', reason)
    failures++
  }
  if (!stat.isFile() || stat.size > MAX_FILE || (stat.mode & 0o111)) {
    fail('Only small, non-executable regular files can be committed.')
    continue
  }
  const issues = inspect(path, readFileSync(path))
  for (const issue of issues) fail(issue)
  if (!issues.length && path.endsWith('.js')) {
    try { execFileSync(process.execPath, ['--check', path], { stdio: 'pipe' }) }
    catch { fail('JavaScript syntax error') }
  }
}
const stages = JSON.parse(catalog())
if (failures) process.exitCode = 1
else console.log('Checked %d files and %d stages. Rights and context still require review.', paths.length, stages.length)
