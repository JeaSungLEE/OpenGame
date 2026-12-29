export const repo = 'https://github.com/JeaSungLEE/OpenGame'
export const $ = selector => document.querySelector(selector)
export const $$ = selector => [...document.querySelectorAll(selector)]

const paths = {
  play: 'M7 5h10c2.5 0 3.4 3.4 4 6.5l.9 5.2c.5 3-2.6 4.5-4.5 2.3L15 16H9l-2.4 3c-1.9 2.2-5 .7-4.5-2.3l.9-5.2C3.6 8.4 4.5 5 7 5z M6 10.5h4m-2-2v4m7-1h.2m2-2h.2',
  build: 'M4 20l1-5L16 4a2.8 2.8 0 0 1 4 4L9 19l-5 1z M14 6l4 4M5 15l4 4M4 4v5M1.5 6.5h5M17 15v6m-3-3h6',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2c-5.4 5.5-5.4 14.5 0 20 5.4-5.5 5.4-14.5 0-20Z',
  down: 'M6 9l6 6 6-6',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  back: 'M21 12H3m7-7-7 7 7 7',
  link: 'M5 19 19 5M6 5h13v13',
  branch: 'M7 2a2.5 2.5 0 1 0 .01 0M7 17a2.5 2.5 0 1 0 .01 0M17 2a2.5 2.5 0 1 0 .01 0M7 7v10m10-10c0 8-10 4-10 10',
  on: 'M3 9h4l5-4v14l-5-4H3ZM16 8a6 6 0 0 1 0 8m2.8-11a10 10 0 0 1 0 14',
  off: 'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5',
  pause: 'M8 5v14M16 5v14',
  expand: 'M3 9V4h5m8 0h5v5m0 6v5h-5M8 20H3v-5',
  shrink: 'M8 4v5H3m18 0h-5V4m0 16v-5h5M3 15h5v5',
  restart: 'M3 4v6h6m-6 0a9 9 0 1 1 2.8 8.5',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3.1 3.1 0 1 1 4.4 2.8c-1 .5-1.4 1.1-1.4 2.2m0 3h.01',
  map: 'M2 5.3l6-2.5 8 2.5 6-2.5v15.9l-6 2.5-8-2.5-6 2.5z M8 3v15.5M16 5.5V21',
  bulb: 'M9 18h6m-5 3h4M9 15c0-3-4-3-4-7a7 7 0 1 1 14 0c0 4-4 5-4 7z',
  close: 'M5 5l14 14M19 5 5 19',
  go: 'M6 3.5v17l14-8.5z',
  plus: 'M12 5v14M5 12h14',
  jump: 'm5 17 7-7 7 7M5 10l7-7 7 7',
  walkLeft: 'M20 12H4m7-7-7 7 7 7',
  walkRight: 'M4 12h16m-7-7 7 7-7 7',
  undo: 'M9 4 3 10l6 6M3 10h11c6 0 8 4 7 9',
  redo: 'M15 4l6 6-6 6m6-6H10c-6 0-8 4-7 9',
  share: 'M12 16V3m-5 5 5-5 5 5M4 13v7h16v-7',
  save: 'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5',
  copy: 'M9 8h12v13H9ZM5 16H3V3h12v2',
  spark: 'm10 4 2.5 7 6.5 2.5-6.5 2L10 22l-2.5-6.5-6.5-2L7.5 11ZM19 2v6m-3-3h6',
  eraser: 'm3 13 10-10a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3L11 21H9l-6-6a1.4 1.4 0 0 1 0-2ZM7 9l9 8m-5 4h10',
  check: 'm4 12 5 5L20 6',
  clock: 'M12 3a9 9 0 1 1-.01 0M12 7v5l3 2',
  zoom: 'M10 3a7 7 0 1 0 .01 0M15 15l6 6M7 10h6m-3-3v6',
  more: 'M4 12h.01M12 12h.01M20 12h.01',
  heart: 'M12 20C-6 10 6-2 12 6 18-2 30 10 12 20Z'
}

export function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('class', 'icon icon-' + name)
  const path = document.createElementNS(svg.namespaceURI, 'path')
  path.setAttribute('d', paths[name])
  svg.append(path)
  return svg
}

export function make(tag, cls = '', text = '') {
  const el = document.createElement(tag)
  if (cls) el.className = cls
  if (text) el.textContent = text
  return el
}

export function button(label, cls, symbol, action) {
  const el = make('button', cls)
  if (symbol) el.append(icon(symbol))
  if (label) el.append(document.createTextNode(label))
  el.type = 'button'
  el.addEventListener('click', action)
  return el
}

export function external(label, url, cls, symbol) {
  const node = make('a', cls, label)
  node.href = url
  node.target = '_blank'
  node.rel = 'noreferrer noopener'
  if (symbol) node.prepend(icon(symbol))
  node.append(icon('link'))
  return node
}

export function labelButton(el, text) {
  el.title = text
  el.setAttribute('aria-label', text)
  return el
}

export function store(key, value) {
  try {
    localStorage.setItem('opengame.v1.' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function load(key, fallback = null) {
  try {
    return JSON.parse(localStorage.getItem('opengame.v1.' + key)) ?? fallback
  } catch {
    return fallback
  }
}

export function erase(key) {
  try { localStorage.removeItem('opengame.v1.' + key) } catch { /* Storage may be off. */ }
}

export function pad(value) { return String(value).padStart(2, '0') }
export function clock(seconds, fractions = false) {
  const n = Math.floor(seconds * 100)
  const minutes = Math.floor(n / 6000)
  const result = pad(minutes) + ':' + pad(Math.floor(n / 100) % 60)
  return fractions ? result + '.' + pad(n % 100) : result
}
