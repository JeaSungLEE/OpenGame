import { glow, oval, rect, sprite } from './pixel.js'

const fur = {
  d: '#281935', p: '#ff99aa', r: '#f2617e', f: '#fffdf1', s: '#d8d7ed',
  u: '#a99dc9', b: '#37213f', c: '#d32957', h: '#ff7964', a: '#aa214c', z: '#ffffff'
}
const ears = [
  '....ddd....ddd....',
  '...dfffd..dfffd...',
  '...dfpfd..dfpfd...',
  '...dfpfd..dfpfd...',
  '...dfpfd..dfpfd...',
  '...dfpfddddfpfd...',
  '...dffffffffffd...'
]
const face = [
  '..dffffffffffffd..',
  '.dsfffffffffffffd.',
  '.dsfffffffffffffd.',
  '.dfffffbbfffffbbd.',
  '.dfffffzbfffffzbd.',
  '.dsffffbbfffffbbd.',
  '.dsfppfffffbfffpd.',
  '..dsffffffffffsd..',
  '...ddssffffffdd...'
]
const coat = [
  '...dchhhhhhcccd...',
  '...dacccccccaad...',
  '....dssssffffd....',
  '...dsffsffffsfd...',
  '...dsfsfffffsfd...',
  '...ddsfffffssd....'
]

export function bunny(c, x, y, t, { facing = 1, grounded = true, vx = 0, vy = 0, steps = 0 } = {}) {
  const flip = facing < 0
  const run = grounded && Math.abs(vx) > 1
  const stride = run ? Math.floor(steps / 5) % 4 : 0
  const bounce = grounded && (run ? stride % 2 : Math.sin(t * 3) > 0.62) ? 1 : 0
  const blink = t % 4.2 > 4.05
  const xx = Math.round(x) - 9
  const yy = Math.round(y) - 24 - bounce
  if (grounded) oval(c, '#0c102b6b', Math.round(x), Math.round(y) + 1, 9, 1)
  // A cotton tail and the loose end of the scarf follow the direction of travel.
  const tail = flip ? xx + 13 : xx - 1
  sprite(c, fur, ['.ddd.', 'dfffd', 'dffsd', '.dsd.'], tail, yy + 17, flip)
  const flap = (run ? Math.sin(t * 22) : Math.sin(t * 6)) > 0
  sprite(c, fur, flap
    ? ['dddd......', 'dhhhd..ddd', '.dcchddhcd', '.dccccccad', 'daacccadd.', 'ddddddd...']
    : ['......ddd.', '.dddddhccd', 'dhhcccccad', '.dccaaadd.', 'daadddd...', 'ddd.......'],
  flip ? xx + 13 : xx - 5, yy + (vy > 0 ? 11 : 13), flip)
  sprite(c, fur, ears, xx + (run || vy < -80 ? -facing : 0), yy + (vy > 80 ? -1 : 0), flip)
  if (vy > 80) rect(c, fur.f, xx + 4, yy + 6, 10)
  const expression = blink ? face.map((row, i) => {
    if (i === 3 || i === 4) return row.replace(/[bz]/g, 'f')
    return row
  }) : face
  sprite(c, fur, expression, xx, yy + 7, flip)
  sprite(c, fur, coat, xx, yy + 16, flip)
  const foot = ['.dddd.', 'dfffsd', 'dddddd']
  const stretch = !grounded || stride === 1 || stride === 3 ? 2 : 0
  sprite(c, fur, foot, xx + 3 - stretch, Math.round(y) - 3 - (!grounded && vy < 0 ? 2 : 0), flip)
  sprite(c, fur, foot, xx + 9 + stretch, Math.round(y) - 3 - (stride === 1 ? 2 : 0), flip)
}

const starColors = {
  o: '#8d421c', d: '#c36a20', a: '#ffa72b', f: '#ffdc3c', l: '#fff585', h: '#fffde0'
}
const starShape = [
  '......o......',
  '.....oho.....',
  '.....olo.....',
  '....ohlfo....',
  '.oooohffaooo.',
  'ohhhllfffffao',
  '.ohfffffffao.',
  '..ohfffffao..',
  '...dfffffao..',
  '..olffffffo..',
  '..offfafffao.',
  '..ofadoaafao.',
  '..oao..ooad..',
  '...o.....o...'
]

export function star(c, x, y, halo = true) {
  if (halo) glow(c, '#ffd95078', x, y, 14)
  sprite(c, starColors, starShape, x - 6, y - 7)
}

export function flag(c, x, y, t) {
  const pole = '#332043'
  rect(c, pole, x - 2, y - 39, 4, 38)
  rect(c, '#ae6446', x - 1, y - 37, 2, 37)
  rect(c, '#ffd67b', x - 1, y - 37, 1, 37)
  rect(c, pole, x - 5, y - 3, 10, 3)
  rect(c, '#d7925c', x - 4, y - 3, 8)
  oval(c, pole, x, y - 39, 3)
  oval(c, '#ffba35', x, y - 39, 2)
  rect(c, '#ffffc4', x - 1, y - 40, 2)
  const flip = x > 475
  for (let i = 0; i < 22; i++) {
    const dx = x + (flip ? -1 : 1) * (i + 1)
    const dy = y - 35 + Math.round(Math.sin(i * 0.26 - t * 4.5) * i / 12)
    const edge = i < 16 ? 0 : Math.round((i - 15) * 0.87)
    const shade = i < 12 ? '#ff4760' : '#e82e55'
    rect(c, '#732049', dx, dy, 1, 8 - edge)
    rect(c, '#732049', dx, dy + 7 + edge, 1, 8 - edge)
    rect(c, shade, dx, dy + 1, 1, 7 - edge)
    rect(c, shade, dx, dy + 7 + edge, 1, 6 - edge)
    rect(c, '#ff9c82', dx, dy + 1)
  }
  sprite(c, { f: '#fff6e2' }, [
    '.f...f.', '.f...f.', '.fffff.', 'fffffff', 'ff.f.ff', '.fffff.'
  ], x + (flip ? -12 : 5), y - 31 + Math.round(Math.sin(2 - t * 4.5) / 1.6))
}

export function objectTile(c, kind, x, y, t) {
  x -= 8
  y -= 16
  if (kind === '-') {
    sprite(c, { d: '#594f94', s: '#aba7f7', w: '#fff5f4', a: '#e2dcff' }, [
      '....wwww........', '..wwwwwwww..ww..', '.wwwwwwwwwwwwww.',
      'wwwwwwwwwwwwwwww', 'waawwwwwaaawwwaw', 'saawwwaaaaaaaass',
      '.ssaaaaaasssaas.', '..dssssssdddss..', '....dddd........'
    ], x, y)
  } else if (kind === '^') {
    sprite(c, { o: '#471f45', r: '#e44262', p: '#ff8b91', a: '#fff4cc' }, [
      '.......oo.......', '.......ap.......', '......oapro.....',
      '......oapro.....', '.....oaaprro....', '.....oapprro....',
      '....oaapprrro...', '....oappprrro...', '...oaappprrrro..',
      '...oapppprrrro..', '..oaapppprrrrro.', '..oappppprrrrro.',
      '.oaprrrrrrrrrrro', 'oooooooooooooooo'
    ], x, y + 2)
  } else if (kind === 'B') {
    const lift = Math.floor(Math.sin(t * 4) * 0.7)
    sprite(c, { d: '#31204b', a: '#ffc442', l: '#fffab3', r: '#eb6936', s: '#845356' }, [
      '......llll......', '....llaaaaal....', '...laaa..aaal...',
      '..laa......aal..', '................',
      '.dddddddddddddd.', 'dlllllllllllllld', 'daaaaaaaaaaaaaad',
      '.drrrrrrrrrrrrd.', '..dddddddddddd..', '....daalald.....',
      '...dsllaaalsd...', '.....dalsd......', '....dalllld.....',
      '..dddddddddddd..', '.drrrrrrrrrrrrd.'
    ], x, y + lift)
  }
}
