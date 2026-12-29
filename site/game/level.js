// This is the entire level format. Both the editor and the trusted PR check use it.
export const COLS = 32
export const ROWS = 16
export const TILE = 16
export const WIDTH = COLS * TILE
export const HEIGHT = ROWS * TILE
export const MAX_BYTES = 3072
export const THEMES = ['moon', 'dawn', 'aurora', 'sunset']
export const TILES = ['#', '*', 'S', 'F', '-', 'B', '^', '.']
export const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const FIELDS = ['name', 'nameKo', 'author', 'theme', 'rows']

// Text is always rendered as plain text. Keep links, hidden controls and commands out.
const LABEL = /^[\p{L}\p{N}][\p{L}\p{M}\p{N} '’!-]*$/u
const HIDDEN = /[\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}]/u
export function validLabel(text, max = 32) {
  return typeof text === 'string' && text.length > 0 && text.length <= max &&
    text === text.trim() && text === text.normalize('NFC') &&
    LABEL.test(text) && !HIDDEN.test(text) && !/\p{M}{3}/u.test(text)
}

function containsContact(text) {
  if (!text) return false
  const compact = text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
  return /\p{Nd}{7}/u.test(compact) ||
    /(?:http|discordgg|bitly|kakaotalk|카카오톡|텔레그램|telegramme|whatsapp)/u.test(compact)
}

// Codes, never arbitrary input, go to UI messages and workflow logs.
export function validateLevel(level) {
  if (!level || typeof level !== 'object' || Array.isArray(level) ||
      Object.keys(level).some(key => !FIELDS.includes(key))) return 'format'
  if (!validLabel(level.name) ||
      ('nameKo' in level && !validLabel(level.nameKo))) return 'name'
  if ('author' in level && !validLabel(level.author, 20)) return 'author'
  if ([level.name, level.nameKo, level.author].some(containsContact)) return 'contact'
  if (!THEMES.includes(level.theme)) return 'theme'
  if (!Array.isArray(level.rows) || level.rows.length !== ROWS ||
      level.rows.some(row => typeof row !== 'string' || row.length !== COLS ||
        [...row].some(char => !TILES.includes(char)))) return 'grid'
  const tiles = level.rows.join('')
  const count = symbol => tiles.split(symbol).length - 1
  if (count('S') !== 1 || count('F') !== 1) return 'markers'
  if (count('*') < 1 || count('*') > 12) return 'stars'
  for (const marker of ['S', 'F']) {
    const location = tiles.indexOf(marker)
    const y = Math.floor(location / COLS)
    const x = location % COLS
    if (y < 2 || level.rows[y + 1]?.[x] !== '#' ||
        level.rows[y - 1]?.[x] !== '.') return 'ground'
  }
  if (count('*') + count('B') + count('^') + count('-') > 96) return 'objects'
  return null
}

export function validCatalog(entries) {
  if (!Array.isArray(entries) || !entries.length) return false
  const ids = new Set()
  for (const entry of entries) {
    if (!entry || typeof entry.id !== 'string' || !ID.test(entry.id) ||
        entry.id.length > 48 || ids.has(entry.id) || typeof entry.community !== 'boolean' ||
        validateLevel(entry.level)) return false
    ids.add(entry.id)
  }
  return true
}

// Accepted files are intentionally simple JSON, including when made with an AI tool.
// Reject duplicate keys and escaped spellings so reviewers see exactly what runs.
export function parseLevel(input) {
  if (typeof input !== 'string' || new TextEncoder().encode(input).length > MAX_BYTES ||
      input.includes('\\')) throw new Error('format')
  let level
  try {
    level = JSON.parse(input)
  } catch {
    throw new Error('format')
  }
  const code = validateLevel(level)
  if (code) throw new Error(code)
  if ([...input.matchAll(/"[^"]*"\s*:/g)].length !== Object.keys(level).length) {
    throw new Error('format')
  }
  return level
}

export function serializeLevel(level) {
  const clean = Object.fromEntries(FIELDS.filter(key => Object.hasOwn(level, key))
    .map(key => [key, level[key]]))
  return JSON.stringify(clean, null, 2) + '\n'
}

export function cells(level, symbol) {
  const result = []
  level.rows.forEach((row, y) => {
    for (let x = 0; x < COLS; x++) {
      if (row[x] === symbol) result.push({ x: (x + 0.5) * TILE, y: (y + 1) * TILE })
    }
  })
  return result
}

export function putTile(level, x, y, tile) {
  if (!TILES.includes(tile) || !Number.isInteger(x) || !Number.isInteger(y) ||
      x < 0 || y < 0 || x >= COLS || y >= ROWS || level.rows[y][x] === tile) return false
  if (tile === 'S' || tile === 'F') level.rows = level.rows.map(row => row.replaceAll(tile, '.'))
  const row = level.rows[y]
  level.rows[y] = row.slice(0, x) + tile + row.slice(x + 1)
  return true
}

export function emptyLevel(theme = 'moon') {
  const rows = Array(ROWS).fill('.'.repeat(COLS))
  rows[9] = '...............*................'
  rows[11] = '..S..........................F..'
  rows[12] = '#'.repeat(COLS)
  return { name: '', theme, rows }
}
