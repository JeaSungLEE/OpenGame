// Run only from a trusted checkout. A proposal is data from GitHub's API, never a
// checkout, archive, dependency, command, URL, import, or workflow from the PR.
import { appendFileSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { inspect, inspectProposal, isPolicy, MAX_CHANGE, MAX_FILE, MAX_FILES, safePath } from './policy.mjs'

const SHA = /^[0-9a-f]{40}$/

function inventory(response) {
  if (response.truncated !== false || !Array.isArray(response.tree)) throw new Error('Incomplete tree')
  const map = new Map()
  for (const item of response.tree) {
    if (item.type === 'tree' && item.mode === '040000') continue
    if (map.has(item.path)) throw new Error('Ambiguous tree')
    map.set(item.path, item)
  }
  return map
}

export async function review(pr, get) {
  if (!SHA.test(pr.base.sha) || !SHA.test(pr.head.sha) || pr.base.ref !== 'main') {
    throw new Error('Unexpected revision')
  }
  const notes = []
  const issues = inspectProposal(pr).map(code => 'PR — ' + code)
  const trees = sha => get('/git/trees/' + sha + '?recursive=1').then(inventory)
  const [base, head] = await Promise.all([trees(pr.base.sha), trees(pr.head.sha)])
  const changed = [...new Set([...base.keys(), ...head.keys()])].filter(path => {
    const old = base.get(path)
    const next = head.get(path)
    return !old || !next || old.sha !== next.sha || old.mode !== next.mode || old.type !== next.type
  })
  if (changed.length === 0 || changed.length > MAX_FILES) {
    return { issues: [...issues, 'Submit a focused, nonempty change of at most ' + MAX_FILES + ' files.'], notes }
  }
  let bytes = 0
  let stages = 0
  for (const path of changed) {
    if (!safePath(path)) {
      issues.push('Unsupported file path, extension or attachment. Use original text and stage data only.')
      continue
    }
    const file = head.get(path)
    if (isPolicy(path)) notes.push('Review trust or licensing changes in ' + path)
    if (!file) {
      if (isPolicy(path)) issues.push(path + ' — cannot remove a protected file')
      else notes.push('Confirm removal of ' + path)
      continue
    }
    if (file.mode !== '100644' || file.type !== 'blob' || !SHA.test(file.sha) ||
        !Number.isSafeInteger(file.size) || file.size < 0 || file.size > MAX_FILE) {
      issues.push(path + ' — only small non-executable text files are allowed')
      continue
    }
    bytes += file.size
    if (bytes > MAX_CHANGE) {
      issues.push('Change exceeds the 1 MiB review limit.')
      break
    }
    const blob = await get('/git/blobs/' + file.sha)
    if (blob.sha !== file.sha || blob.size !== file.size || blob.encoding !== 'base64' ||
        typeof blob.content !== 'string') throw new Error('Incomplete blob')
    const data = Buffer.from(blob.content, 'base64')
    if (data.length !== file.size) throw new Error('Blob size mismatch')
    for (const code of inspect(path, data)) issues.push(path + ' — ' + code)
    if (path.startsWith('levels/')) stages++
  }
  if (stages) notes.push('Playtest all changed stages. Check names, credit and shapes drawn with tiles.')
  if (changed.length !== stages) notes.push('Inspect the full diff for behavior, rights and security before approving.')
  notes.push('Reviewed ' + changed.length + ' file(s). No proposed code was run by this check.')
  return { issues, notes }
}

async function main() {
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'))
  const repo = process.env.GITHUB_REPOSITORY
  if (!/^[a-z0-9_.-]+\/[a-z0-9_.-]+$/i.test(repo) || !Number.isSafeInteger(event.number) ||
      !process.env.GH_TOKEN || process.env.GITHUB_EVENT_NAME !== 'pull_request_target') {
    throw new Error('Invalid workflow context')
  }
  async function get(path) {
    const response = await fetch('https://api.github.com/repos/' + repo + path, {
      headers: { Authorization: 'Bearer ' + process.env.GH_TOKEN, Accept: 'application/vnd.github+json' },
      redirect: 'error', signal: AbortSignal.timeout(15000)
    })
    if (!response.ok) throw new Error('GitHub API unavailable')
    return response.json()
  }
  const pr = await get('/pulls/' + event.number)
  if (pr.head.sha !== event.pull_request.head.sha || pr.base.sha !== event.pull_request.base.sha) {
    throw new Error('The PR changed')
  }
  const { issues, notes } = await review(pr, get)
  const lines = [
    '## OpenGame contribution review',
    issues.length ? '### Fix before merging' : '### Automated checks passed',
    ...issues.map(issue => '- ' + issue), '',
    '### Maintainer review still required',
    ...notes.map(note => '- ' + note), '',
    'Automated screening cannot certify legality or ownership. See CONTRIBUTING.md and SECURITY.md.',
    '자동 검사만으로 권리와 적법성을 판단할 수 없습니다. 관리자가 실제 내용을 확인해 주세요.'
  ]
  console.log(lines.join('\n'))
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n')
  if (issues.length) process.exitCode = 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(() => {
    console.error('Review incomplete. Update the branch and rerun. No untrusted details are logged.')
    process.exitCode = 1
  })
}
