import { validCatalog } from './game/level.js'
import { HZ, spawn } from './game/physics.js'
import { showPicker } from './ui/picker.js'
import { star } from './game/sprites.js'
import { createPlayer } from './game/player.js'
import { lettering } from './ui/lettering.js'
import { $, make, icon, button, external, labelButton, load, store, erase, clock, pad, repo } from './ui/ui.js'
import { t, ko, translate, mountIcons, titleOf } from './ui/lang.js'
import { createEditor } from './ui/editor.js'

const world = $('#world')
const field = $('#game')
const dialog = $('#dialog')
const body = $('#dialog-body')
let mode = 'play'
let levels = []
let index = 0
let muted = load('muted') === true
let reduced = load('reduce', matchMedia('(prefers-reduced-motion: reduce)').matches) === true
let toastTimer
let cachedClock, cachedStars

mountIcons()
translate()
lettering($('#logo'), 'OpenGame', true)
star($('#star-icon').getContext('2d'), 7, 7, false)
const player = createPlayer(field, $('#touch'), { score, won, pause: pauseMenu, restart })
const editor = createEditor(field, {
  dialog: panel, close, toast, current: () => levels[index].level,
  test(level) { setMode('test'); player.start(level) },
  feedback: text => { $('#announce').textContent = text }
})

function toast(message) {
  clearTimeout(toastTimer)
  const node = $('#feedback')
  node.textContent = message
  toastTimer = setTimeout(() => { node.textContent = '' }, 3400)
}

function score(state) {
  const stars = state.count + ' / ' + state.stars.length
  const time = clock(state.ticks / HZ)
  if (stars !== cachedStars) {
    cachedStars = stars
    lettering($('#star-digits'), stars)
    labelButton($('#star-score'), t('stars') + ' ' + stars)
    $('#announce').textContent = t('stars') + ' ' + stars
  }
  if (time !== cachedClock) {
    cachedClock = time
    lettering($('#clock-digits'), time)
    labelButton($('#clock-score'), t('time') + ' ' + time)
  }
}

function panel(title, kind = '') {
  player.pause(true)
  body.replaceChildren()
  $('#dialog-title').textContent = title
  dialog.className = kind
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  return body
}

function close() {
  if (dialog.open) dialog.close()
  if (mode !== 'edit') {
    if (player.state.won) restart()
    else if (player.paused) player.pause(false)
  }
}

function soundButton(preview = false) {
  const node = $('#sound')
  labelButton(node, t(muted ? 'unmute' : 'mute'))
  node.replaceChildren(icon(muted ? 'off' : 'on'))
  player.setMuted(muted, preview)
}

function refresh(languageChange = false) {
  if (!levels.length) return
  document.title = mode === 'edit' ? t('build') + ' · OpenGame' : titleOf(levels[index].level) + ' · OpenGame'
  $('.level-number').textContent = pad(index + 1)
  $('.level-name').textContent = titleOf(levels[index].level)
  labelButton($('#level-select'), t('choose') + ' · ' + titleOf(levels[index].level))
  field.setAttribute('aria-label', mode === 'edit' ? t('editorKeys') : t('objective') + ' ' + t('jumpHelp'))
  $('#play-mode').setAttribute('aria-pressed', mode === 'play')
  $('#build-mode').setAttribute('aria-pressed', mode !== 'play')
  soundButton()
  if (mode === 'edit') {
    if (languageChange) editor.translate()
  } else if (player.state) {
    cachedClock = cachedStars = null
    score(player.state)
  }
  fullButton()
}

function setMode(next) {
  if (dialog.open) dialog.close()
  if (mode === 'edit') editor.leave()
  player.stop()
  mode = next
  world.dataset.mode = mode
  $('#hud').hidden = $('#touch').hidden = mode === 'edit'
  $('#toolbar').hidden = mode !== 'play'
  $('#editor-tools').hidden = mode !== 'edit'
  $('.playtest-badge').hidden = mode !== 'test'
  $('#test-controls').hidden = mode !== 'test'
  if (mode === 'edit') editor.enter()
  refresh()
  // Landscape editors can scroll below the game. Bring the HUD back for play.
  if (mode !== 'edit' && window.scrollY) window.scrollTo(0, 0)
}

function select(i, update = true) {
  if (i < 0 || i >= levels.length) i = 0
  index = i
  setMode('play')
  const entry = levels[index]
  if (update) history.replaceState(null, '', '#stage/' + entry.id)
  player.start(entry.level)
}

function fromHash() {
  if (location.hash === '#build') return build()
  const hash = location.hash.replace(/^#stage\//, '')
  const selected = levels.findIndex(item => item.id === hash)
  if (hash && selected < 0) toast(t('missing'))
  select(Math.max(selected, 0), false)
}

function build() {
  if (!levels.length || mode === 'edit') return
  if (world.classList.contains('theater')) toggleFull()
  history.replaceState(null, '', '#build')
  setMode('edit')
}

function restart() {
  if (mode === 'edit') return
  const level = player.state.level
  if (dialog.open) dialog.close()
  player.start(level)
}

function record(id) {
  const data = load('result.' + id)
  if (Number.isInteger(data?.count) && data.count >= 0 && data.count <= 12 &&
      Number.isSafeInteger(data?.ticks) && data.ticks > 0) return data
  return { count: 0, ticks: 0 }
}

function won(state) {
  const n = state.count
  const done = panel(t(n === state.stars.length ? 'all' : 'clear'), 'result')
  const starRow = make('div', 'reward')
  for (let i = 0; i < state.stars.length; i++) {
    const img = make('canvas', i < n ? '' : 'empty')
    img.width = img.height = 16
    star(img.getContext('2d'), 8, 8, false)
    starRow.append(img)
  }
  const summary = make('div', 'summary')
  function stat(key, text) {
    const block = make('div')
    block.append(make('span', '', t(key)), make('b', '', String(text)))
    summary.append(block)
  }
  stat('stars', n + ' / ' + state.stars.length)
  stat('time', clock(state.ticks / HZ, true))
  if (mode === 'play') {
    const id = levels[index].id
    const old = record(id)
    const best = Math.min(old.ticks || Infinity, state.ticks)
    store('result.' + id, { count: Math.max(n, old.count), ticks: best })
    stat('best', clock(best / HZ, true))
  } else stat('falls', state.falls)
  done.append(starRow, summary)
  if (mode === 'test') {
    done.append(button(t('edit'), 'primary', 'build', build))
  } else if (index < levels.length - 1) {
    done.append(button(t('next'), 'primary', 'right', () => select(index + 1)))
  } else done.append(button(t('choose'), 'primary', 'map', choose))
  done.append(button(t('retry'), 'secondary', 'restart', restart))
  if (mode === 'play') done.append(button(t('build'), 'text-button', 'build', build))
  done.querySelector('.primary').focus()
}

function choose() {
  showPicker(panel(t('choose'), 'picker'), levels, index, { record, select, build })
}

function pauseMenu() {
  if (mode === 'edit' || dialog.open || player.state?.won) return
  const menu = panel(t('paused'), 'pause-menu')
  const entry = mode === 'test' ? t('testing') : pad(index + 1) + '  ' + titleOf(levels[index].level)
  menu.append(make('p', 'subhead', entry),
    button(t('continue'), 'primary', 'go', close),
    button(t('restart'), 'secondary', 'restart', restart),
    mode === 'test' ? button(t('edit'), 'secondary', 'build', build) : button(t('choose'), 'secondary', 'map', choose),
    button(t('help'), 'text-button', 'help', help))
  menu.querySelector('.primary').focus()
}

function help() {
  const info = panel(t('help'))
  info.append(make('p', '', t('objective')), make('p', '', t('jumpHelp')), make('p', '', t('objectsHelp')))
  const items = [
    ['move', '← →', 'A D'], ['jump', 'Space', 'W', '↑'], ['restart', 'R'], ['pause', 'P', 'Esc']
  ]
  const keys = make('div', 'key-list')
  for (const [label, ...codes] of items) {
    const row = make('div')
    row.append(make('span', '', t(label)), ...codes.map(code => make('kbd', '', code)))
    keys.append(row)
  }
  const toggle = make('label', 'motion')
  const check = make('input')
  check.type = 'checkbox'
  check.checked = reduced
  check.onchange = () => {
    reduced = check.checked
    store('reduce', reduced)
    player.reduce(reduced)
  }
  toggle.append(check, document.createTextNode(t('motion')))
  info.append(keys, make('p', '', t('touchHelp')), toggle)
}

function about() {
  const info = panel(t('about'))
  info.append(...['story', 'policy', 'privacy'].map(k => make('p', '', t(k))),
    external(t('guideline'), repo + '/blob/main/' + (ko() ? 'CONTRIBUTING.ko.md' : 'CONTRIBUTING.md'), 'secondary', 'branch'),
    external(t('report'), repo + '/security/policy', 'secondary', 'help'),
    external(t('license'), './LICENSE.txt', 'text-button'))
  if (mode !== 'play') return
  info.append(button(t('remove'), 'text-button', 'restart', () => {
    const confirm = panel(t('confirmRemove'))
    confirm.append(button(t('cancel'), 'primary', null, close),
      button(t('remove'), 'secondary', 'restart', () => {
        for (const { id } of levels) erase('result.' + id)
        editor.clear()
        close()
        restart()
        toast(t('removed'))
      }))
  }))
}

function fullButton() {
  const full = world.classList.contains('theater')
  const el = $('#fullscreen')
  el.replaceChildren(icon(full ? 'shrink' : 'expand'))
  labelButton(el, t(full ? 'exitFull' : 'full'))
}

async function toggleFull() {
  const active = world.classList.toggle('theater')
  fullButton()
  try {
    if (active && world.requestFullscreen) await world.requestFullscreen()
    else if (!active && document.fullscreenElement) await document.exitFullscreen()
  } catch { /* Theater layout also works without native fullscreen support. */ }
}

function init() {
  $('#close').onclick = close
  dialog.addEventListener('cancel', event => { event.preventDefault(); close() })
  dialog.addEventListener('click', e => {
    const box = dialog.getBoundingClientRect()
    if (e.target === dialog && (e.clientX < box.left || e.clientX > box.right ||
        e.clientY < box.top || e.clientY > box.bottom)) close()
  })
  $('#level-select').onclick = choose
  $('#play-mode').onclick = () => { if (mode !== 'play') select(index) }
  $('#build-mode').onclick = build
  $('#sound').onclick = () => {
    muted = !muted
    store('muted', muted)
    soundButton(true)
  }
  $('#pause').onclick = pauseMenu
  $('#retry').onclick = restart
  $('#help').onclick = help
  $('#about').onclick = about
  $('#language').onclick = () => { translate(true); refresh(true) }
  $('#fullscreen').onclick = toggleFull
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) world.classList.remove('theater')
    fullButton()
  })
  window.addEventListener('hashchange', fromHash)
  const test = make('div', 'toolbar')
  test.id = 'test-controls'
  const edit = button('', 'text-button', 'back', build)
  const label = make('span', '', t('edit'))
  label.dataset.t = 'edit'
  edit.append(label)
  const retry = labelButton(button('', 'plain-icon', 'restart', restart), t('restart'))
  retry.dataset.label = 'restart'
  test.append(edit, retry)
  $('#frame').append(test)
  player.reduce(reduced)
  fromHash()
}

async function boot() {
  const app = $('.app')
  const message = $('#startup-message')
  const retry = $('#retry-load')
  app.setAttribute('aria-busy', 'true')
  retry.hidden = true
  message.textContent = t('loading')
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)
  try {
    const response = await fetch('./stages.json', {
      credentials: 'omit', mode: 'same-origin', signal: controller.signal, cache: 'no-cache'
    })
    if (!response.ok) throw new Error('Stage catalog unavailable')
    const data = await response.json()
    if (!validCatalog(data)) throw new Error('Invalid catalog')
    levels = data
  } catch {
    message.textContent = t('loadError')
    retry.hidden = false
    retry.onclick = boot
    return
  } finally {
    clearTimeout(timeout)
    app.setAttribute('aria-busy', 'false')
  }
  $('#startup').hidden = true
  field.hidden = false
  init()
  for (const id of ['#play-mode', '#build-mode', '#about', '#language']) $(id).disabled = false
}

await boot()
