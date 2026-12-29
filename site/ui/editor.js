import { COLS, ROWS, TILE, TILES, WIDTH, HEIGHT, THEMES, cells, emptyLevel,
  putTile, validateLevel } from '../game/level.js'
import { renderScene } from '../game/scene.js'
import { bunny, flag, objectTile, star } from '../game/sprites.js'
import { rect } from '../game/pixel.js'
import { $, $$, make, button, labelButton, icon, load, store, erase } from './ui.js'
import { t, issueText, titleOf } from './lang.js'
import { askAI, contribute as submit } from './share.js'
import { previewRoute } from './preview.js'

const copy = level => structuredClone(level)

export function createEditor(canvas, actions) {
  const ctx = canvas.getContext('2d')
  const root = $('#editor-tools')
  const viewport = $('#viewport')
  const undo = [], redo = []
  let draft, drawing, pen = '#', hover, active = false, zoom = false, preview, pan = 0
  let beforeStroke, previous, saveOK = true
  function paint(regenerate = false) {
    if (!active) return
    if (regenerate || !preview) {
      const tmp = make('canvas')
      tmp.width = WIDTH
      tmp.height = HEIGHT
      const start = cells(draft, 'S')[0]
      const goal = cells(draft, 'F')[0]
      renderScene(tmp.getContext('2d'), draft, true)({
        start, flag: goal, ...start, stars: cells(draft, '*').map(p => ({ x: p.x, y: p.y - 8 }))
      }, 0, [], true)
      preview = tmp
    }
    ctx.drawImage(preview, 0, 0)
    for (let x = 0; x < WIDTH; x += TILE) rect(ctx, '#fcf5ff40', x, 0, 1, HEIGHT)
    for (let y = 0; y < HEIGHT; y += TILE) rect(ctx, '#fcf5ff40', 0, y, WIDTH)
    if (hover) {
      const x = hover.x * TILE, y = hover.y * TILE
      rect(ctx, '#fff9cd55', x, y, TILE, TILE)
      ctx.strokeStyle = '#ffee78'
      ctx.lineWidth = 2
      ctx.strokeRect(x + 1, y + 1, TILE - 2, TILE - 2)
    }
  }
  function position() {
    if (!active) return
    viewport.classList.toggle('zoom', zoom)
    viewport.scrollLeft = zoom ? (viewport.scrollWidth - viewport.clientWidth) * pan / 100 : 0
    $('#pan').value = pan
    $('#pan-row').hidden = !zoom
    $('#zoom').setAttribute('aria-pressed', zoom)
  }
  new ResizeObserver(position).observe(viewport)
  function changed() {
    saveOK = store('draft', draft)
    const issue = validateLevel(draft)
    $('#editor-status').textContent = issue ? issueText(issue) : t(saveOK ? 'saved' : 'localOff')
    $('#editor-status').classList.toggle('problem', !!issue || !saveOK)
    $('#undo').disabled = !undo.length
    $('#redo').disabled = !redo.length
  }
  function remember(old) {
    if (JSON.stringify(old) !== JSON.stringify(draft)) {
      undo.push(old)
      if (undo.length > 80) undo.shift()
      redo.length = 0
      changed()
    }
  }
  function restore(from, to) {
    if (!from.length) return
    to.push(copy(draft))
    draft = from.pop()
    show()
  }
  function replace(level) {
    const old = draft
    draft = copy(level)
    remember(old)
    actions.close()
    show()
  }
  function chooseTile(tile) {
    pen = tile
    for (const control of $$('.brush')) control.setAttribute('aria-pressed', control.dataset.tile === pen)
  }
  function changeCell(pos, tile) {
    if (!pos) return
    const dist = previous ? Math.max(Math.abs(pos.x - previous.x), Math.abs(pos.y - previous.y)) : 0
    if (dist > 1 && tile !== 'S' && tile !== 'F') {
      for (let i = 1; i < dist; i++) {
        const x = previous.x + Math.round((pos.x - previous.x) * i / dist)
        const y = previous.y + Math.round((pos.y - previous.y) * i / dist)
        putTile(draft, x, y, tile)
      }
    }
    previous = pos
    paint(putTile(draft, pos.x, pos.y, tile) || dist > 1)
  }
  function getCell(e) {
    const box = canvas.getBoundingClientRect()
    const x = Math.floor((e.clientX - box.left) / box.width * COLS)
    const y = Math.floor((e.clientY - box.top) / box.height * ROWS)
    return x >= 0 && x < COLS && y >= 0 && y < ROWS ? { x, y } : null
  }
  canvas.addEventListener('pointerdown', e => {
    if (!active || drawing || ![0, 2].includes(e.button)) return
    e.preventDefault()
    canvas.focus({ preventScroll: true })
    canvas.setPointerCapture(e.pointerId)
    drawing = { id: e.pointerId, tile: e.button === 2 ? '.' : pen }
    beforeStroke = copy(draft)
    hover = getCell(e)
    changeCell(hover, drawing.tile)
  })
  canvas.addEventListener('pointermove', e => {
    if (!active || (drawing && e.pointerId !== drawing.id)) return
    hover = getCell(e)
    if (drawing) changeCell(hover, drawing.tile)
    else paint()
  })
  function endStroke(e) {
    if (!drawing || (e && e.pointerId !== drawing.id)) return
    drawing = previous = null
    remember(beforeStroke)
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, endStroke)
  canvas.addEventListener('pointerleave', () => {
    if (!active || drawing) return
    hover = null
    paint()
  })
  canvas.addEventListener('contextmenu', e => { if (active) e.preventDefault() })
  document.addEventListener('keydown', e => {
    if (!active || drawing || $('dialog').open || e.target.closest('input,textarea,select')) return
    if ((e.metaKey || e.ctrlKey) && e.code === 'KeyZ') {
      e.preventDefault()
      if (e.shiftKey) restore(redo, undo)
      else restore(undo, redo)
    } else if (!e.metaKey && !e.ctrlKey && /^[1-8]$/.test(e.key)) {
      chooseTile(TILES[Number(e.key) - 1])
    } else if (e.target === canvas) {
      const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code]
      hover ??= { x: 0, y: 0 }
      if (delta) {
        e.preventDefault()
        hover.x = Math.min(COLS - 1, Math.max(0, hover.x + delta[0]))
        hover.y = Math.min(ROWS - 1, Math.max(0, hover.y + delta[1]))
        if (zoom) {
          pan = Math.max(0, Math.min(100, 100 * ((hover.x + 0.5) / COLS * 2 - 0.5)))
          position()
        }
        actions.feedback((hover.x + 1) + ', ' + (hover.y + 1) + ' ' + t(draft.rows[hover.y][hover.x]))
        paint()
      } else if (['Space', 'Backspace', 'Delete', 'Enter'].includes(e.code)) {
        e.preventDefault()
        const old = copy(draft)
        changeCell(hover, ['Backspace', 'Delete'].includes(e.code) ? '.' : pen)
        previous = null
        remember(old)
      }
    }
  })

  function remix() {
    const level = actions.current()
    return { name: titleOf(level), theme: level.theme, rows: [...level.rows] }
  }
  function enter() {
    active = true
    hover = null
    if (!draft) {
      const saved = load('draft')
      // A half-built stage may legitimately be missing the flag or have no name.
      const safe = saved && typeof saved === 'object' && typeof saved.name === 'string' &&
        saved.name.length <= 32 && !['format', 'grid', 'theme', 'name', 'author', 'contact']
          .includes(validateLevel({ ...saved, name: 'Stage' }))
      draft = safe ? saved : remix()
    }
    show()
  }
  function leave() {
    endStroke()
    active = false
    viewport.classList.remove('zoom')
    viewport.scrollLeft = 0
  }
  function clear() {
    erase('draft')
    draft = null
    undo.length = redo.length = 0
  }
  function show() {
    root.replaceChildren()
    viewport.classList.toggle('zoom', zoom)
    const brushes = make('div', 'brushes')
    for (const tile of TILES) {
      const brush = labelButton(button('', 'brush', null, () => chooseTile(tile)), t(tile))
      brush.dataset.tile = tile
      if (tile === '.') brush.append(icon('eraser'))
      else {
        const img = make('canvas')
        img.width = img.height = 24
        const c = img.getContext('2d')
        if (tile === '#') {
          for (const [color, y, height] of [['#382754', 5, 16], ['#35b468', 5, 6], ['#adf37c', 4, 3]]) {
            rect(c, color, 3, y, 18, height)
          }
          rect(c, '#725488', 6, 15, 4, 2)
          rect(c, '#57416f', 12, 13, 6, 3)
        } else if (tile === '*') star(c, 12, 12, false)
        else if (tile === 'F') { c.scale(0.55, 0.55); flag(c, 12, 43, 0) }
        else if (tile === 'S') bunny(c, 12, 24, 0)
        else objectTile(c, tile, 12, 21, 0)
        brush.append(img)
      }
      brush.append(make('span', '', t(tile)))
      brushes.append(brush)
    }
    root.append(brushes)
    chooseTile(pen)
    renderControls()
    position()
    paint(true)
    changed()
  }
  function renderControls() {
    const tools = make('div', 'edit-options')
    const historyButton = (id, action) => {
      const el = labelButton(button('', 'plain-icon', id, action), t(id))
      el.id = id
      return el
    }
    const name = make('input', 'stage-input')
    name.value = draft.name
    name.placeholder = t('stageName')
    name.maxLength = 32
    name.setAttribute('aria-label', t('stageName'))
    let old
    name.onfocus = () => { old = copy(draft) }
    name.oninput = () => {
      draft.name = name.value
      delete draft.nameKo
      changed()
    }
    name.onblur = () => { if (old) remember(old) }
    const theme = make('select')
    theme.setAttribute('aria-label', t('themeName'))
    for (const key of THEMES) theme.add(new Option(t(key), key))
    theme.value = draft.theme
    theme.onchange = () => {
      const prev = copy(draft)
      draft.theme = theme.value
      remember(prev)
      paint(true)
    }
    const controls = make('div', 'edit-commands')
    const range = make('input')
    range.id = 'pan'
    range.type = 'range'
    range.value = pan
    range.oninput = () => { pan = Number(range.value); position() }
    const panRow = make('label', '', t('pan'))
    panRow.id = 'pan-row'
    panRow.append(range)
    root.prepend(panRow)
    controls.append(historyButton('undo', () => restore(undo, redo)), historyButton('redo', () => restore(redo, undo)),
      historyButton('zoom', () => { zoom = !zoom; position() }),
      labelButton(button('', 'plain-icon', 'plus', newStage), t('newStage')),
      labelButton(button('', 'plain-icon', 'help', () => {
        actions.dialog(t('tools')).append(make('p', '', t('editorHelp')), make('p', '', t('controls')),
          make('p', '', t('editorKeys')), make('p', '', t('safety')))
      }), t('help')))
    tools.append(name, theme, controls, button(t('ai'), 'secondary', 'spark', ai),
      button(t('test'), 'secondary', 'go', () => {
        if (valid()) actions.test(copy(draft))
      }), button(t('share'), 'primary', 'share', () => { if (valid()) contribute() }))
    const status = make('span')
    status.id = 'editor-status'
    status.setAttribute('role', 'status')
    const detail = make('div', 'editor-detail')
    const route = button(t('route'), 'text-button', 'map', () => {
      if (valid()) previewRoute(copy(draft), actions)
    })
    route.id = 'find-route'
    detail.append(status, route)
    root.append(tools, detail)
  }
  function valid() {
    const issue = validateLevel(draft)
    if (issue) actions.toast(issueText(issue))
    return !issue
  }
  function newStage() {
    actions.dialog(t('newStage')).append(make('p', '', t('replace')),
      button(t('blank'), 'secondary', 'plus', () => replace({ ...emptyLevel(), name: t('title') })),
      button(t('remix'), 'secondary', 'map', () => replace(remix())),
      button(t('import'), 'secondary', 'spark', ai))
  }
  function ai() {
    askAI(draft, actions, replace)
  }
  function contribute() {
    submit(draft, actions, changed)
  }
  return { enter, leave, translate: show, clear }
}
