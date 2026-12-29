import { HEIGHT, WIDTH } from './level.js'
import { glint, glow, layer, line, oval, random, rect } from './pixel.js'

// Distant features are rendered once per theme and reused by the stage picker.
export const PALETTES = {
  moon: {
    sky: ['#171844', '#373285', '#795bd0', '#db8cda', '#ffbbbc'],
    haze: '#fab6cb', halo: '#ffd99e57', disc: '#fff7d6', craters: '#ffe7b2',
    cloud: ['#f7a6cc', '#bb78c5', '#8563ba', '#634faa'],
    rock: ['#bb84c7', '#9974be', '#7663b5', '#5554a2', '#383e82', '#22285c', '#151c42'],
    lake: ['#6c63c0', '#b17ada', '#f7adc9'], leaf: 'rose'
  },
  dawn: {
    sky: ['#367ccc', '#62b9ee', '#87deed', '#feefca', '#ffcd9b'],
    haze: '#fff4c5', halo: '#fff2968a', disc: '#fffde2',
    cloud: ['#fffdec', '#ffedd7', '#b8dfef', '#9bc8e8'],
    rock: ['#b1dce3', '#86c3db', '#71aecc', '#5a9dc2', '#397ea7', '#255580', '#21345e'],
    lake: ['#52add1', '#76e4ea', '#fffccd'], leaf: 'mint'
  },
  sunset: {
    sky: ['#4b2b73', '#a14987', '#f78381', '#ffb873', '#ffeaaa'],
    haze: '#ffcf89', halo: '#ffef6990', disc: '#fff6b8',
    cloud: ['#ffdb90', '#ff9e81', '#d96b88', '#b15183'],
    rock: ['#f69b82', '#d27788', '#ad5d89', '#83487d', '#5d396e', '#372b59', '#211c43'],
    lake: ['#a04a87', '#ff837e', '#ffdd7a'], leaf: 'gold'
  },
  aurora: {
    sky: ['#0f163c', '#133763', '#287699', '#60d3b4', '#c4e5bb'],
    haze: '#88f5d6', halo: '#a5fbff73', disc: '#e9fffc', craters: '#c2edef',
    cloud: ['#9dfae2', '#64bfc9', '#537cac', '#4c62a3'],
    rock: ['#74bec7', '#629fba', '#4a79a9', '#365790', '#2a3b75', '#24285a', '#18183a'],
    lake: ['#3963a0', '#64cdd3', '#c5ffe7'], leaf: 'lilac'
  }
}

function firmament(c, p, rng) {
  const grad = c.createLinearGradient(0, 0, 0, 170)
  p.sky.forEach((color, i) => grad.addColorStop(i * 0.25, color))
  rect(c, grad, 0, 0, WIDTH, HEIGHT)
  if (p === PALETTES.aurora) {
    for (let band = 0; band < 2; band++) {
      for (let x = 0; x < WIDTH; x++) {
        const y = 60 + 38 * band + 17 * Math.sin(x / 76) + 6 * Math.sin(x / 30)
        const h = 48 + 12 * Math.cos(x / 10) + rng(6)
        const g = c.createLinearGradient(0, y, 0, y - h)
        g.addColorStop(0, '#77ffe100')
        g.addColorStop(0.18, band === 0 ? '#74ffce6e' : '#939aff5b')
        g.addColorStop(1, '#53fcdf00')
        rect(c, g, x, y - h, 1, h)
      }
    }
  }
  const mx = 344
  const my = 61
  if (p !== PALETTES.dawn) {
    for (let i = 0; i < 250; i++) {
      const x = rng(WIDTH) | 0
      const y = rng(124) | 0
      if (Math.hypot(x - mx, y - my) < 26) continue
      const color = ['#ffefcfce', '#f8c0ea9e', '#e0cdff7e', '#d6cdff45'][i % 4]
      if (i % 23 === 0) glint(c, x, y, color)
      else rect(c, color, x, y)
    }
    for (const [x, y, w] of [[155, 55, 28], [449, 75, 13], [258, 27, 11]]) {
      const trail = c.createLinearGradient(x, y, x + w, y - w / 2)
      trail.addColorStop(0, '#fffdebda')
      trail.addColorStop(1, '#efc9ff00')
      line(c, trail, x, y, x + w, y - w / 2)
      rect(c, '#fffae4', x, y - 1, 2, 2)
    }
  }
  glow(c, p.halo, mx, my, 88)
  for (const r of [36, 31, 28]) oval(c, p.disc + '0c', mx, my, r)
  oval(c, p.disc, mx, my, 24)
  if (p.craters) {
    for (const [x, y, r] of [[-12, -9, 4], [-6, -15, 2], [-17, -3, 2],
      [12, 7, 5], [16, 1, 2], [-3, 16, 3], [6, 13, 2]]) {
      oval(c, p.craters, mx + x, my + y, r, r - 1)
    }
    for (let y = -22; y <= 22; y++) {
      const h = 24 - Math.abs(y)
      const end = Math.round(Math.sqrt(24 ** 2 - y * y))
      rect(c, p.craters, mx + end + 1 - Math.ceil(h / 8), my + y, Math.ceil(h / 8))
    }
  }
}

function cloud(c, rng, x, base, w, h, colors) {
  // Flat strata and round, sunlit tops.
  const lumps = []
  for (let i = 0; i < 15; i++) {
    const t = (i + rng()) / 15
    const height = Math.round((0.2 + Math.sin(Math.PI * t) * 0.8) * h * (0.38 + rng(0.62)))
    lumps.push([x + Math.round(w * t), Math.max(2, height), Math.round(4 + rng(w * 0.12))])
  }
  for (let depth = 0; depth < 4; depth++) {
    for (const [cx, height, radius] of lumps) {
      const r = height - depth * (h > 16 ? 3 : 2)
      if (r <= 0) continue
      for (let i = 0; i < r; i++) {
        const span = Math.floor(radius * Math.sqrt(1 - (i / r) ** 2))
        rect(c, colors[depth], cx - span + depth, base - i, span * 2, i % 3 === 0 ? 2 : 1)
      }
    }
  }
  for (let i = 0; i < 9; i++) {
    rect(c, colors[i % 3], x - 12 + rng(w), base + rng(5), rng(w / 4) + 2, 1)
  }
}

function clouds(c, p, rng) {
  c.globalAlpha = 0.7
  for (const [x, y, w, h] of [[-15, 81, 123, 26], [92, 95, 74, 9], [189, 79, 43, 6],
    [279, 84, 67, 8], [359, 76, 75, 13], [425, 70, 115, 19]]) {
    cloud(c, rng, x, y, w, h, p.cloud)
  }
  c.globalAlpha = 1
  for (const [x, y, w, h] of [[-30, 115, 190, 26], [104, 125, 145, 17],
    [247, 130, 183, 17], [381, 113, 165, 27]]) {
    cloud(c, rng, x, y, w, h, p.cloud)
  }
  for (let i = 0; i < 38; i++) {
    rect(c, p.haze + '7d', rng(WIDTH), 93 + rng(63), rng(17) + 2)
  }
}

function mountain(c, rng, x, base, w, h, light, dark, snow) {
  let y = base - h
  let jitter = 0
  for (let j = 0; j <= h; j++) {
    jitter = jitter * 0.84 + rng(3) - 1.5
    const slope = j * w / h
    const x0 = Math.floor(x - slope + jitter)
    const x1 = Math.ceil(x + slope * 0.91 + jitter)
    const mid = x + Math.sin(j / 7) * 2 + j * 0.14 + jitter
    rect(c, light, x0, y, Math.round(mid - x0) + 1)
    rect(c, dark, mid, y, Math.max(0, Math.round(x1 - mid)))
    if (j > 5) {
      rect(c, dark, x0 + slope * 0.42, y, 1 + rng(j / 5))
      if (j > 13) rect(c, dark, x0 + slope * 0.22, y, 1 + rng(j / 10))
    }
    if (snow && j < 17) {
      const k = j < 6 ? 1 : (17 - j) / 11
      rect(c, snow, x0, y, k * (mid - x0 + 1))
      if (j < 10) rect(c, snow, mid + 1, y, 2)
    }
    y++
  }
}

function fir(c, x, y, h, color) {
  rect(c, color, x, y - h, 1, h)
  for (let j = 2; j < h - 1; j++) {
    const half = Math.floor(j / 4 * (0.6 + (j % 4) * 0.18))
    rect(c, color, x - half, y - h + j, half * 2 + 1)
    if (j % 4 === 3) rect(c, color, x - half, y - h + j + 1, 1)
  }
}

function castle(c, p, rng, x, y) {
  const stone = p.rock[3]
  const shade = p.rock[4]
  const roof = p.rock[5]
  function tower(tx, bottom, w, h, cap, banner) {
    const ty = bottom - h
    rect(c, stone, tx - w, ty, w * 2, h)
    rect(c, shade, tx - w, ty, w, h)
    rect(c, p.rock[2], tx + w - 1, ty, 1, h)
    rect(c, shade, tx - w - 1, ty, w * 2 + 2, 2)
    for (let i = 0; i < cap; i++) {
      const half = Math.floor((w + 1) * (i / cap) ** 1.4)
      rect(c, roof, tx - half, ty - cap + i, half * 2 + 1)
      rect(c, shade, tx + half, ty - cap + i, 1)
    }
    if (banner) {
      rect(c, shade, tx, ty - cap - 7, 1, 8)
      rect(c, p.cloud[0], tx + 1, ty - cap - 6, 4, 3)
      rect(c, p.cloud[0], tx + 5, ty - cap - 7, 3, 2)
    }
    for (let j = 4; j < h - 1; j += 6) {
      rect(c, rng() > 0.2 ? '#ffdc96' : roof, tx - Math.ceil(w / 2), ty + j, 1, 2)
      if (w > 3) rect(c, '#ffcb83', tx + 1, ty + j, 1, 2)
    }
  }
  tower(x + 7, y, 4, 36, 15, true)
  tower(x - 5, y, 5, 27, 13, false)
  tower(x + 1, y, 7, 20, 12, false)
  tower(x + 16, y, 3, 23, 9, false)
  tower(x - 15, y, 3, 17, 11, false)
  rect(c, shade, x - 17, y - 8, 36, 8)
  for (let n = -16; n < 19; n += 4) {
    rect(c, shade, x + n, y - 10, 2, 3)
    if (n % 8 === 0) rect(c, '#ffe391', x + n, y - 5, 1, 2)
  }
  for (let n = -55; n <= 55; n++) {
    const ridge = Math.max(0, Math.abs(n) - 16) ** 1.17 * 0.64
    rect(c, p.rock[4], x + n, y + Math.floor(ridge) - rng(3), 1, 36)
  }
  for (let i = 0; i < 16; i++) {
    const offset = rng(16) + 17
    fir(c, x + offset * (i % 2 ? 1 : -1), y + offset * 0.7 - 10, 6 + (rng(12) | 0), p.rock[4])
  }
}

function valley(c, p, rng) {
  const r = p.rock
  for (let x = -12; x < WIDTH + 50; x += 37) {
    mountain(c, rng, x, 188, 75, 43 + (rng(29) | 0), r[0], r[1])
  }
  for (const [x, height, w] of [[45, 85, 77], [168, 73, 61], [219, 86, 104],
    [309, 67, 67], [375, 94, 78], [458, 80, 96]]) {
    mountain(c, rng, x, 191, w, height, r[1], r[2], r[0])
  }
  for (let x = 0; x < WIDTH; x++) {
    const y = 167 - 11 * Math.cos(x / 30) - 8 * Math.sin(x / 41) + rng(3)
    rect(c, r[3], x, y, 1, 58)
    if (rng() < 0.35) fir(c, x, y + 3, 4 + (rng(7) | 0), r[3])
  }
  castle(c, p, rng, 105, 149)
  const lake = c.createLinearGradient(0, 191, 0, HEIGHT)
  lake.addColorStop(0, p.lake[1])
  lake.addColorStop(0.66, p.lake[0])
  lake.addColorStop(1, r[4])
  rect(c, lake, 0, 191, WIDTH, HEIGHT - 191)
  for (let i = 0; i < 263; i++) {
    const x = rng(WIDTH)
    const y = rng(68) + 191
    const color = Math.abs(x - 292) < rng(59) ? p.lake[2] : p.lake[i % 2]
    rect(c, color + 'b8', x, y, 1 + rng(15))
  }
  for (let pass = 0; pass < 3; pass++) {
    const color = r[4 + pass]
    const step = [2, 4, 6][pass]
    for (let x = -8; x < WIDTH + 12; x += step) {
      const distance = Math.abs(x - WIDTH * 0.55)
      const y = 202 + pass * 34 + Math.sin(x / 24 + pass * 8) * 9 -
        distance * (0.13 + pass * 0.037) + Math.max(0, 1 - distance / 100) * 46
      rect(c, color, x, y, step, 130)
      if (rng() > 0.14) fir(c, x, y + 5, Math.floor(6 + rng(13 + pass * 13)), color)
    }
  }
}

const cache = new Map()
export function sky(theme) {
  if (!cache.has(theme)) {
    const c = layer(WIDTH, HEIGHT)
    const p = PALETTES[theme]
    const rng = random(943)
    firmament(c, p, rng)
    clouds(c, p, rng)
    valley(c, p, rng)
    cache.set(theme, c.canvas)
  }
  return cache.get(theme)
}
