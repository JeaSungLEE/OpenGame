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
    if (scripts.length !== 1 || scripts[0] !== '<script type="module" src="./main.js">' ||
        !text.includes("default-src 'none'") || !text.includes("base-uri 'none'") ||
        !text.includes("form-action 'none'")) found.push('unexpected HTML entry point')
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
  if (path.startsWith('levels/')) {
    try {
      const level = parseLevel(text)
      const label = [level.name, level.nameKo, level.author].filter(Boolean).join('\n')
      if (/(?:\d[ -]?){7,}/.test(label)) found.push('possible private information')
      if (/(?:https?|discordgg|bitly|kakaotalk|카카오톡|텔레그램)/i.test(label.replace(/\s/g, ''))) {
        found.push('contact or advertising')
      }
    } catch {
      found.push('invalid stage data')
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

export function inspectProposal({ title, body }) {
  const text = [title, body].join('\n')
  const found = [...securitySignals(text), ...contentSignals(text)]
  const lines = (body || '').replaceAll('\r', '').split('\n')
  if (!lines.some(line => /^- \[[xX]\] /.test(line) && line.slice(6).trim() === DECLARATION)) {
    found.push('read and tick the MIT and safety declaration in the PR template')
  }
  return found
}
