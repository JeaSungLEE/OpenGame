// Trusted moderation policy. Heuristics flag risks for review. They cannot grant rights.
import { parseLevel } from '../site/game/level.js'
import { createHash } from 'node:crypto'

export const MAX_FILE = 128 * 1024
export const MAX_CHANGE = 1024 * 1024
export const MAX_FILES = 60
export const DECLARATION = 'I can share this work under MIT and have checked it for safety, including any AI output.'

const rules = [
  /^docs\/game\.png$/,
  /^(?:LICENSE|\.editorconfig|\.gitignore|package(?:-lock)?\.json)$/,
  /^[A-Z_]+(?:\.ko)?\.md$/,
  /^docs\/[A-Za-z0-9_-]+(?:\.ko)?\.md$/,
  /^\.github\/(?:CODEOWNERS|pull_request_template\.md|dependabot\.yml)$/,
  /^\.github\/(?:ISSUE_TEMPLATE|workflows)\/[a-z0-9_-]+\.yml$/,
  /^levels\/[a-z0-9]+(?:-[a-z0-9]+)*\.json$/,
  /^site\/(?:index\.html|style\.css|icon\.svg|main\.js|(?:game|ui)\/[a-z-]+\.js)$/,
  /^(?:scripts|tests)\/[a-z-]+(?:\.test)?\.mjs$/
]
export const safePath = path => typeof path === 'string' && path.length <= 80 &&
  (!path.startsWith('levels/') || path.length <= 60) && rules.some(re => re.test(path))
export const isPolicy = path => path.startsWith('.github/') || path.startsWith('scripts/') ||
  /^(?:LICENSE|package(?:-lock)?\.json|site\/game\/level\.js|SECURITY\.md)$/.test(path)

const hidden = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/u
const secrets = [
  /-----BEGIN (?:[A-Z0-9 ]{1,32} )?PRIVATE KEY-----/,
  /\b(?:gh[opusr]_[\w-]{30,}|github_pat_[\w-]{30,}|sk-(?:proj-)?[\w-]{24,}|AKIA[A-Z0-9]{16}|AIza[\w-]{35}|xox[baprs]-[\w-]{18,})\b/,
  /\b(?:api[_-]?key|client[_-]?secret|access[_-]?token|password)\b["' ]{0,5}[:=]\s{0,5}["'][A-Za-z0-9_+/.=-]{12,}["']/i,
  /https?:\/\/[^\s/:@]{1,60}:[^\s/@]{1,120}@/i,
  /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{16,}/
]

// Apply to public content, not the policy and tests which describe violations.
const signals = {
  'sexual abuse or exploitation': /(?:csam|child(?:sexualabuse|porn)|revengeporn|deepfakeporn|pornhub|불법촬영|아동(?:성착취|포르노)|성착취물|미성년자성매매|몰카유포|児童ポルノ|儿童色情)/u,
  'harassment or violent hate': /(?:killall(?:jews|muslims|blacks|gays|asians)|whitepower|heilhitler|인종청소|살해협박|신상털기|신상공개|doxxing|人肉搜索)/u,
  'illegal trade, scams or gambling': /(?:buycocaine|sellmeth|drugdealer|fakepassport|cardingshop|stolencreditcards|realmoney(?:bet|casino|gambling)|onlinecasino|paydayloans|cryptodoubler|마약(?:구매|판매|거래)|대포통장|불법도박|사설토토|현금환전|온라인카지노|보이스피싱|違法賭博|网络赌博)/u,
  'possible rights conflict': /(?:asset(?:sripped|ripfrom)|rippedfrom|piratedgame|warezdownload|unlicensedmusic|allrightsreserved|무단복제|불법복제|저작권무시|무단도용|에셋추출|디즈니|포켓몬|슈퍼마리오|헬로키티|피카츄|젤다의전설|disney|pokemon|pikachu|supermario|hellokitty|minecraft|sonicthehedgehog|legendofzelda|ポケモン|宝可梦)/u
}

export function contentSignals(text) {
  const normalized = text.normalize('NFKC').toLowerCase().normalize('NFD')
    .replace(/\p{M}/gu, '').normalize('NFC')
  const folded = normalized.replace(/[^\p{L}\p{N}]/gu, '')
  const found = []
  for (const [key, pattern] of Object.entries(signals)) {
    if (pattern.test(folded)) found.push(key)
  }
  if (/(?:\b(?:porn|nsfw|xxxvideo|rape|casino|hentai|bombmaking|terroristpropaganda)\b|음란물|야동|강간|도박사이트)/u.test(normalized)) {
    found.push('adult or harmful content')
  }
  if (/(?:\b[\w.+-]{1,64}@[\w.-]{1,100}\.[a-z]{2,24}\b|(?:^|\D)(?:\+?82[-. ]?1[016789]|01[016789])[-. ]?\d{3,4}[-. ]?\d{4}(?!\d)|\b\d{6}[- ][1-8]\d{6}\b|\b\d{3}-\d{2}-\d{4}\b)/im.test(normalized)) {
    found.push('possible private information')
  }
  return found
}

function securitySignals(text) {
  const found = []
  if (hidden.test(text)) found.push('hidden character or binary data')
  if (secrets.some(re => re.test(text))) found.push('possible credential')
  if (/data:[^,\n]{0,60};base64,|[A-Za-z0-9+/]{500,}={0,2}/i.test(text)) found.push('encoded payload')
  return found
}

// Do not fetch or render links in a proposal. Ordinary source citations can
// stay in the text for a maintainer to verify. Only the pinned preview is bundled.
function markdownSignals(text, readme = false) {
  const source = text.normalize('NFKC')
  const body = readme ? source.replace(/!\[[^\]\r\n]{0,240}\]\(docs\/game\.png\)/g, '') : source
  const embedded = /!\[[^\]\r\n]{0,512}\]\s*[\[(]|<\s*(?:img|picture|audio|video|iframe|object|embed|svg|source|script)\b/i
  const attachment = /(?:github\.com\/user-attachments\/|user-images\.githubusercontent\.com\/|https?:\/\/[^\s<>()]{1,512}\.(?:webp|png|jpe?g|svg|gif|avif|mp[34]|mov|webm|m4a|ogg|wav|zip|pdf|exe)(?:\b|$))/i
  const active = /(?:javascript|vbscript):|data:(?:text|application|image)\//i
  if (embedded.test(body) || attachment.test(body) || active.test(body)) {
    return ['unreviewed attachment, embedded media or active link']
  }
  return []
}

const csp = [
  "default-src 'none'", "script-src 'self'", "style-src 'self'", "img-src 'self'",
  "connect-src 'self'", "base-uri 'none'", "form-action 'none'", "object-src 'none'",
  "worker-src 'none'", "frame-src 'none'"
].join('; ')

function siteSignals(path, text) {
  const found = []
  if (/\b(?:eval|Function|atob|WebSocket|XMLHttpRequest|EventSource|Worker|sendBeacon|insertAdjacentHTML|document\.write(?:ln)?)\s*\(|\b(?:innerHTML|outerHTML|srcdoc|document\.cookie|serviceWorker|indexedDB)\b/i.test(text)) {
    found.push('unsafe browser API')
  }
  if (/\bfetch\s*\((?!\s*['"]\.\/stages\.json['"]\s*,)/.test(text)) found.push('unexpected network request')
  const withoutProject = text
    .replaceAll(/https:\/\/github\.com\/JeaSungLEE\/OpenGame(?=\/|['"\s])/g, '')
    .replaceAll(/http:\/\/www\.w3\.org\/2000\/svg(?=['"])/g, '')
  if (/(?:https?:\/\/|javascript:|data:text\/html|@import\s|url\s*\(\s*['"]?\/\/|['"]\/\/[a-z])/i.test(withoutProject)) {
    found.push('unreviewed URL')
  }
  if (/\.(?:html|svg)$/.test(path) && /<\s*(?:iframe|object|embed|foreignObject|base|form)\b|\son\w+\s*=|\bunsafe-(?:eval|inline)\b|(?:^|\s)(?:xlink:)?href\s*=\s*['"]\s*\/\//i.test(text)) {
    found.push('active markup or weak content security policy')
  }
  if (path === 'site/icon.svg' && /<\s*(?:script|a|use|image|animate|set|style)\b/i.test(text)) found.push('active SVG')
  if (path === 'site/index.html') {
    const scripts = text.match(/<script\b[^>]*>/gi) ?? []
    const policy = '<meta http-equiv="Content-Security-Policy" content="' + csp + '">'
    const start = /^<!doctype html>\s*<html lang="en">\s*<head>\s*<meta charset="utf-8">\s*/i.exec(text)
    if (scripts.length !== 1 || scripts[0] !== '<script type="module" src="./main.js">' ||
        !start || !text.startsWith(policy, start[0].length)) {
      found.push('unexpected HTML entry point or content security policy')
    }
  }
  return found
}

export function inspect(path, data) {
  if (!safePath(path)) return ['file type or path not allowed']
  if (!(data instanceof Uint8Array) || data.byteLength > MAX_FILE) return ['file exceeds size limit']
  if (path === 'docs/game.png') {
    // The only binary is the reviewed screenshot of this game, outside the site.
    const expected = 'a8e64476e330b4e6a324444740f66defa56221d3e1292f0bda5080973e80db1a'
    return createHash('sha256').update(data).digest('hex') === expected ? [] : ['unapproved media']
  }
  let text
  try {
    text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(data)
  } catch {
    return ['expected UTF-8 text']
  }
  const found = securitySignals(text)
  if (path === 'LICENSE') {
    const original = '031536f814fed0022eed6d90493f56a6a5f8093a8850c606c8afda4424c394bd'
    if (createHash('sha256').update(text.replaceAll('\r\n', '\n')).digest('hex') !== original) {
      found.push('changes to the project license require separate policy review')
    }
  }
  if (path.endsWith('.md')) found.push(...markdownSignals(text, path === 'README.md'))
  if (path.startsWith('levels/')) {
    try {
      parseLevel(text)
    } catch (error) {
      found.push(error.message === 'contact' ? 'possible contact or private information' : 'invalid stage data')
    }
  }
  if (path !== 'scripts/policy.mjs' && path !== 'tests/policy.test.mjs') {
    found.push(...contentSignals(path + '\n' + text))
    if (/SPDX-License-Identifier:\s*(?!MIT\s*$)\S+/im.test(text)) found.push('check third-party licensing')
  }
  if (path.startsWith('site/')) found.push(...siteSignals(path, text))
  if (path.startsWith('.github/workflows/')) {
    for (const match of text.matchAll(/^\s*(?:-\s*)?uses:\s*(\S+)/gm)) {
      if (!/^actions\/[a-z-]+@[a-f0-9]{40}$/.test(match[1])) found.push('unapproved or unpinned action')
    }
  }
  return [...new Set(found)]
}

// Look for a standalone checkbox outside HTML comments and fenced examples.
function declaresRights(body) {
  let fence = ''
  let comment = false
  for (const line of body.replaceAll('\r', '').split('\n')) {
    if (fence) {
      const marker = line.trim()
      if (marker.length >= fence.length && [...marker].every(char => char === fence[0])) fence = ''
      continue
    }
    if (comment || line.includes('<!--')) {
      const start = line.lastIndexOf('<!--')
      const end = line.lastIndexOf('-->')
      if (start !== end) comment = start > end
      continue
    }
    const open = /^ {0,3}(`{3,}|~{3,})/.exec(line)
    if (open) fence = open[1]
    else if (/^- \[[xX]\] /.test(line) && line.slice(6).trim() === DECLARATION) return true
  }
  return false
}

export function inspectProposal({ title, body }) {
  const text = [title, body].join('\n')
  const found = [...securitySignals(text), ...contentSignals(text), ...markdownSignals(text)]
  if (!declaresRights(body || '')) {
    found.push('read and tick the MIT and safety declaration in the PR template')
  }
  return found
}
