// Small integer drawing helpers keep all artwork on the same 512 × 256 pixel grid.
export function layer(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = false
  return ctx
}

export function random(seed) {
  let n = seed | 0
  return (max = 1) => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296 * max
  }
}

export function rect(ctx, color, x, y, w = 1, h = 1) {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}

export function line(ctx, color, x1, y1, x2, y2, width = 1) {
  const n = Math.max(1, Math.abs(x2 - x1), Math.abs(y2 - y1))
  for (let i = 0; i <= n; i++) {
    rect(ctx, color, x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, width, width)
  }
}

export function oval(ctx, color, x, y, rx, ry = rx) {
  for (let i = -ry; i <= ry; i++) {
    const span = Math.round(rx * Math.sqrt(1 - (i * i) / ((ry + 0.25) ** 2)))
    rect(ctx, color, x - span, y + i, span * 2 + 1)
  }
}

export function glow(ctx, color, x, y, radius) {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, radius)
  grad.addColorStop(0, color)
  grad.addColorStop(1, color.slice(0, 7) + '00')
  rect(ctx, grad, x - radius, y - radius, radius * 2, radius * 2)
}

export function sprite(ctx, colors, rows, x, y, flip = false) {
  rows.forEach((row, i) => {
    for (let j = 0; j < row.length; j++) {
      const color = colors[row[j]]
      if (color) rect(ctx, color, x + (flip ? row.length - 1 - j : j), y + i)
    }
  })
}

export function glint(ctx, x, y, color, size = 1) {
  rect(ctx, color, x - size, y, size * 2 + 1)
  rect(ctx, color, x, y - size, 1, size * 2 + 1)
  rect(ctx, '#fffde7', x, y)
}
