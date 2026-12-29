import { COLS, HEIGHT, ROWS, TILE, WIDTH, cells } from './level.js'
import { glow, layer, line, oval, random, rect, sprite } from './pixel.js'
import { PALETTES } from './sky.js'

const LEAVES = {
  rose: ['#46235f', '#823774', '#b94989', '#e76097', '#ff90ad', '#ffcdb9'],
  gold: ['#662653', '#b2415c', '#e16946', '#f88c3e', '#ffc054', '#ffe48c'],
  mint: ['#1d4460', '#177274', '#229776', '#62c566', '#a1e560', '#e0f579'],
  lilac: ['#3b2667', '#574299', '#765fde', '#ac95f6', '#cfbbfc', '#ffe5ff']
}
const MOSS = ['#192044', '#15404c', '#167065', '#28a66b', '#6edc73', '#bbf58c']

function foliage(c, rng, colors, x, y, r, depth) {
  // Scatter leaf clusters along a broken silhouette, with light on the upper right.
  const blobs = []
  for (let i = 0; i < 13; i++) {
    const angle = rng(Math.PI * 2)
    const distance = rng(r * 0.86)
    const dx = Math.cos(angle) * distance
    const dy = Math.sin(angle) * distance * 0.72
    blobs.push([Math.round(x + dx), Math.round(y + dy), Math.ceil((0.3 + rng(0.34)) * r)])
  }
  blobs.sort((a, b) => b[1] - a[1])
  for (const [bx, by, radius] of blobs) {
    oval(c, colors[depth], bx, by, radius, Math.ceil(radius * 0.69))
    oval(c, colors[depth + 1], bx, by - 1, radius - 1, Math.ceil(radius * 0.55))
    for (let dot = 0; dot < radius + 3; dot++) {
      const px = Math.round(bx + rng(radius * 2) - radius)
      const py = Math.round(by + rng(radius) - radius * 0.7)
      rect(c, colors[depth + (dot % 3)], px, py, (rng(3) | 0) + 1, 1 + (rng(2) | 0))
    }
    for (let dot = 0; dot < radius * 0.85; dot++) {
      const px = Math.round(bx + rng(radius * 1.6) - radius * 0.68)
      const py = Math.round(by - radius * 0.6 + rng(3) - 1)
      rect(c, colors[depth + 2], px, py, 1 + (rng(4) | 0), 2)
      if (dot % 3 === 0) rect(c, colors[depth + 3], px + 1, py - 1, 2)
    }
  }
}

function tree(c, rng, colors, tx, ty, flip) {
  const sign = flip ? -1 : 1
  const branch = (points, width) => {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1]
      const [x, y] = points[i]
      const start = tx + sign * a - Math.floor(width / 2)
      const end = tx + sign * x - Math.floor(width / 2)
      line(c, '#211935', start, ty - b - width, end, ty - y - width, width)
      line(c, '#492749', start + 1, ty - b - width + 1, end + 1, ty - y - width + 1, width - 2)
      line(c, '#79405a', start + width - 3, ty - b - width + 1, end + width - 3, ty - y - width + 1, 1)
    }
  }
  for (const [dx, dy, size] of [[-18, 64, 18], [18, 68, 18], [28, 62, 11], [3, 83, 18]]) {
    foliage(c, rng, colors, tx + dx * sign, ty - dy, size, 0)
  }
  branch([[-9, 0], [1, 4], [2, 23], [-3, 37]], 12)
  branch([[0, 1], [4, 22], [-3, 41], [-1, 59], [10, 69]], 9)
  branch([[1, 13], [8, 3], [16, 0]], 6)
  branch([[1, 29], [-14, 41], [-16, 52], [-29, 58]], 7)
  branch([[1, 34], [14, 46], [31, 50], [36, 57]], 5)
  branch([[18, 46], [22, 58], [18, 62]], 4)
  branch([[0, 45], [-8, 61], [-22, 74]], 5)
  branch([[-1, 51], [14, 59], [22, 76]], 4)
  for (const [dx, dy, size, shade] of [[-16, 58, 18, 1], [36, 58, 10, 1], [23, 68, 15, 1],
    [-4, 75, 19, 1], [5, 88, 16, 2], [23, 77, 12, 2], [-14, 82, 16, 2],
    [-22, 68, 12, 2], [36, 67, 9, 2], [2, 60, 10, 1]]) {
    foliage(c, rng, colors, tx + dx * sign, ty - dy, size, shade)
  }
  for (let n = 0; n < 52; n++) {
    rect(c, colors[1 + (rng(4) | 0)], tx + sign * (rng(83) - 29), ty - 54 - rng(35), 2, 1)
  }
  const lx = tx + sign * 25
  rect(c, '#261935', lx, ty - 51, 1, 14)
  lantern(c, lx, ty - 34)
}

function lantern(c, x, y) {
  glow(c, '#ffc14cc9', x, y, 16)
  sprite(c, { d: '#321d39', w: '#85424c', g: '#ff9941', y: '#ffdf65', a: '#fff7bd' }, [
    '...d...', '..dwd..', '.dwwwd.', 'ddddddd', '.dgygd.', '.dyayd.', '.dyayd.', '.dgygd.',
    'ddddddd', '..dwd..', '...d...'
  ], x - 3, y - 5)
}

function signpost(c, x, y, flip) {
  sprite(c, {
    d: '#2c1b39', s: '#663751', m: '#a4554a', t: '#df884d', l: '#ffc675', a: '#fff2c5'
  }, [
    '.......ddd.........',
    '......dttmd........',
    'dddddadddddddd.....',
    'dlltllllllllltd....',
    'dtttttttttattttd...',
    'dtmtttttttaattttd..',
    'dmtttaaaaaaaattttd.',
    'dttmmaaaaaaaatmtd..',
    'dmmtttttttaatmmd...',
    'dsmmmmmmsmammmd....',
    'dddddddddddddd.....',
    '......dsssd........',
    '......dmtmd........',
    '......dmtmd........',
    '......dmsmd........',
    '......dmsmd........',
    '......ddddd........'
  ], x - 9, y - 17, flip)
}

function meadow(c, x, y, width, rng, colors) {
  for (let n = 0; n < width / 22; n++) {
    const bx = x + Math.round(rng(width - 15)) + 7
    const r = Math.round(3 + rng(5))
    foliage(c, rng, MOSS, bx, y - 3, r, 0)
  }
  for (let n = 0; n < width * 0.8; n++) {
    const bx = x + Math.floor(rng(width))
    const h = Math.floor(1 + rng(4))
    line(c, MOSS[2 + n % 3], bx, y, bx + Math.round(rng(2) - 1), y - h)
  }
  for (let n = 0; n < width / 14; n++) {
    const bx = x + Math.round(rng(width - 5)) + 2
    const h = Math.round(3 + rng(5))
    rect(c, '#429d60', bx, y - h, 1, h)
    rect(c, '#77d85e', bx + 1, y - h + 3, 2)
    const color = ['#ffefab', '#ff91bb', '#fbc064', colors[4], '#f3beff'][n % 5]
    rect(c, color, bx - 1, y - h, 3)
    rect(c, color, bx, y - h - 1, 1, 3)
    rect(c, '#fffed0', bx, y - h)
  }
}

function earth(c, rng, x, y, left, right, top, foot) {
  const dark = '#17132f'
  const base = '#282043'
  const stone = ['#352858', '#2f244b', '#413265', '#473368', '#52396f']
  rect(c, base, x, y, TILE, TILE)
  for (let i = 0; i < 6; i++) {
    const ax = x + Math.floor(rng(11))
    const ay = y + Math.floor(rng(12))
    const w = Math.floor(3 + rng(5))
    const h = Math.floor(2 + rng(4))
    const col = stone[Math.floor(rng(3))]
    rect(c, col, ax, ay + 1, w, h - 1)
    rect(c, col, ax + 1, ay, w - 2)
    if (rng() > 0.45) rect(c, stone[3], ax + 2, ay, w - 3)
    rect(c, '#211a39', ax + 1, ay + h, w - 1)
  }
  if (left || right) {
    for (const side of [left && 0, right && 1]) {
      if (side === false) continue
      const edge = side ? x + TILE - 1 : x
      const dir = side ? -1 : 1
      rect(c, dark, edge, y, 1, TILE)
      for (let i = 0; i < 3; i++) {
        const py = y + i * 5
        rect(c, stone[i % 2 ? 3 : 2], edge + dir, py, 2 * dir, 4)
        rect(c, '#735283', edge + dir, py, 1, 2 + rng(2))
      }
    }
  }
  if (foot) {
    rect(c, '#1a1534', x, y + 12, TILE, 4)
    for (let i = 0; i < 10; i++) {
      const dx = x + Math.floor(rng(14))
      const dy = y + 11 + rng(5)
      rect(c, dark, dx, dy, 3, 2 + rng(3))
    }
  }
  if (!top) return
  // The strip of pale grass marks the exact collision surface.
  rect(c, '#201836', x, y, TILE, 7)
  rect(c, '#13615b', x, y, TILE, 5)
  for (let i = 0; i < TILE; i += 2) {
    const h = Math.round(3 + rng(5))
    rect(c, '#173646', x + i, y + 3, 2, h)
    rect(c, MOSS[2], x + i, y, 2, h)
    rect(c, MOSS[3], x + i, y, 2, h - 2)
    rect(c, MOSS[4], x + i, y, 2, 1 + rng(2))
    if (rng() < 0.65) rect(c, MOSS[5], x + i, y, 2)
    if (rng() < 0.65) rect(c, '#ad78a4', x + i, y + h + 3, 2)
  }
}

// Break up the hard corners below the walkable surface. The top edge stays exact.
function outcrop(c, rng, x, y, left, right) {
  for (const side of [-1, 1]) {
    if (side === -1 ? !left : !right) continue
    for (let k = 0; k < 8; k++) {
      const cut = Math.max(0, Math.round((k + rng(2)) * 0.86))
      const edge = side === -1 ? x + cut : x + TILE - cut - 1
      c.clearRect(side === -1 ? x - 1 : edge + 1, y + 8 + k, cut + 1, 5)
      rect(c, '#191431', edge, y + 8 + k)
    }
  }
  for (let j = 0; j < 3; j++) {
    const px = x + (left ? 6 : 0) + Math.round(rng(left || right ? 6 : 12))
    const h = Math.round(3 + rng(8))
    for (let i = 0; i < h; i++) {
      rect(c, '#191431', px, y + TILE - 3 + i, Math.max(1, (h - i) * 0.5))
      if (i < h / 2) rect(c, '#302350', px, y + TILE - 3 + i)
    }
  }
}

function crystal(c, x, y, flipped) {
  glow(c, '#c17dff52', x, y, 11)
  sprite(c, { a: '#e9b9ff', b: '#c37aff', c: '#8853cc', d: '#593b9c', s: '#362356' }, [
    '....a.....', '...abb....', '...acc....', '...bcd....', '.a.bcda...',
    '.bacdabc..', '.cbbdcdd..', '..cddcd...', '...sss....'
  ], x - 4, y - 4, flipped)
}

function vine(c, rng, x, y, n) {
  for (let i = 0; i < n; i++) {
    rect(c, '#123545', x, y + i, 2)
    rect(c, '#18705a', x, y + i)
    if (i % 3 === 0) {
      const dir = i % 6 === 0 ? -1 : 1
      rect(c, '#18544d', x + dir, y + i, 2 * dir, 3)
      rect(c, i < n / 2 ? '#3ead69' : '#23886b', x + dir, y + i, 2 * dir, 2)
      rect(c, i < n / 2 ? '#87d674' : '#2f9b66', x + dir * 2, y + i)
      if (rng() > 0.8) x += dir
    }
  }
}

export function islands(level, edit = false) {
  const c = layer(WIDTH, HEIGHT)
  const { rows } = level
  const colors = LEAVES[PALETTES[level.theme].leaf]
  const rng = random(345233)
  const solid = (i, j) => rows[j]?.[i] === '#'
  const top = (i, j) => solid(i, j) && !solid(i, j - 1)
  const start = cells(level, 'S')[0]
  const flag = cells(level, 'F')[0]
  const petals = []
  if (!edit) {
    for (let j = 0; j < ROWS; j++) {
      let i = 0
      while (i < COLS) {
        if (!top(i, j)) { i++; continue }
        const begin = i
        while (i < COLS && top(i, j)) i++
        const x = begin * TILE
        const y = j * TILE
        const w = (i - begin) * TILE
        if (w >= 64 && j > 6 && (begin === 0 || i === COLS)) {
          const onRight = i === COLS && begin !== 0
          const tx = onRight ? WIDTH - 4 : 17
          if (Math.abs(start.x - tx) > 24 && Math.abs(flag.x - tx) > 24) {
            if (onRight && start.x < WIDTH / 2) {
              foliage(c, rng, colors, WIDTH - 2, y - 8, 16, 1)
              foliage(c, rng, colors, WIDTH - 12, y - 6, 8, 2)
            } else {
              tree(c, rng, colors, tx, y, onRight)
              petals.push({ x: tx, y: y - 70, color: colors[4] })
            }
          }
        }
        meadow(c, x, y, w, rng, colors)
      }
    }
    const dir = start.x > flag.x ? -1 : 1
    const sx = start.x + dir * 22
    if (top(Math.floor(sx / TILE), start.y / TILE)) signpost(c, sx, start.y, dir < 0)
    const lx = flag.x + dir * 20
    if (top(Math.floor(lx / TILE), flag.y / TILE)) {
      rect(c, '#331f40', lx - 2, flag.y - 12, 4, 12)
      rect(c, '#905357', lx, flag.y - 12, 1, 12)
      lantern(c, lx, flag.y - 16)
    }
  }
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      if (!solid(i, j)) continue
      earth(c, rng, i * TILE, j * TILE, !solid(i - 1, j), !solid(i + 1, j),
        top(i, j), !solid(i, j + 1))
    }
  }
  if (!edit) {
    const decor = random(829)
    const crystals = []
    for (let j = 0; j < ROWS; j++) {
      for (let i = 0; i < COLS; i++) {
        if (solid(i, j) && rows[j + 1]?.[i] === '.') {
          outcrop(c, decor, i * TILE, j * TILE, !solid(i - 1, j), !solid(i + 1, j))
        }
        if (solid(i, j) && !top(i, j) && solid(i - 1, j) && solid(i + 1, j) && decor() < 0.13) {
          const x = i * TILE + 3 + Math.floor(decor(11))
          const y = j * TILE + 3 + Math.floor(decor(9))
          if (crystals.every(p => Math.hypot(p.x - x, p.y - y) > 30)) {
            crystal(c, x, y, i % 2)
            crystals.push({ x, y })
          }
        }
        if (!top(i, j)) continue
        const edge = !top(i - 1, j) || !top(i + 1, j)
        if (edge || rng() < 0.33) {
          const x = i * TILE + Math.round(rng(12)) + 2
          const len = Math.round(7 + rng(edge ? 29 : 14))
          vine(c, rng, x, j * TILE + 3, len)
          if (edge) vine(c, rng, x + 5, j * TILE + 3, Math.floor(len / 2))
        }
      }
    }
  }
  return { canvas: c.canvas, petals }
}
