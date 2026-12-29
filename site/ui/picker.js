import { HZ, spawn } from '../game/physics.js'
import { renderScene } from '../game/scene.js'
import { star } from '../game/sprites.js'
import { button, clock, icon, labelButton, make, pad } from './ui.js'
import { t, titleOf } from './lang.js'

const pageSize = 12

function miniStar() {
  const img = make('canvas')
  img.width = img.height = 16
  img.setAttribute('aria-hidden', 'true')
  star(img.getContext('2d'), 8, 8, false)
  return img
}

function card({ level, slot, total, best }, current, select) {
  const item = button('', 'stage-card', null, () => select(slot))
  const preview = make('canvas')
  preview.width = 512
  preview.height = 256
  preview.setAttribute('aria-hidden', 'true')
  renderScene(preview.getContext('2d'), level)(spawn(level), 0, [], true)
  const top = make('span', 'card-label')
  top.append(make('span', 'level-number', pad(slot + 1)), make('bdi', 'level-name', titleOf(level)))
  const meta = make('span', 'card-meta')
  meta.append(miniStar(), make('span', 'visually-hidden', t('stars')), make('span', '', best.count + ' / ' + total))
  if (best.ticks) {
    meta.append(icon('clock'), make('span', 'visually-hidden', t('best')), make('span', '', clock(best.ticks / HZ, true)))
  }
  item.append(preview, top)
  if (level.author) item.append(make('bdi', 'card-author level-name', level.author))
  item.append(meta)
  if (current === slot) item.setAttribute('aria-current', 'true')
  return item
}

function copyLink(id) {
  const el = button(t('shareStage'), 'text-button', 'copy', async () => {
    const url = location.href.split('#')[0] + '#stage/' + id
    try {
      await navigator.clipboard.writeText(url)
      el.replaceChildren(icon('check'), document.createTextNode(t('copied')))
    } catch {
      const input = make('input')
      input.readOnly = true
      input.value = url
      input.setAttribute('aria-label', t('shareStage'))
      el.replaceWith(input)
      input.select()
    }
  })
  return el
}

export function showPicker(list, levels, index, { record, select, build }) {
  const groups = [[], []]
  for (const [slot, { id, level, community }] of levels.entries()) {
    const total = level.rows.join('').split('*').length - 1
    const best = record(id)
    best.count = Math.min(best.count, total)
    groups[community ? 1 : 0].push({ slot, level, total, best })
  }
  const filters = make('div', 'stage-filters')
  const stats = make('span', 'stage-total')
  stats.setAttribute('aria-live', 'polite')
  const buttons = ['starter', 'community'].map((key, group) => {
    const label = t(key) + (groups[group].length ? ' (' + groups[group].length + ')' : '')
    return button(label, '', null, () => show(group))
  })
  filters.append(...buttons, stats)
  const grid = make('div', 'stage-grid')
  const pages = make('div', 'stage-pages')
  const actions = make('div', 'picker-actions')
  actions.append(copyLink(levels[index].id), button(t('build'), 'text-button', 'build', build))
  list.append(filters, grid, pages, actions)

  function show(group, page) {
    buttons.forEach((btn, i) => btn.setAttribute('aria-pressed', i === group))
    const entries = groups[group]
    const selected = entries.findIndex(entry => entry.slot === index)
    page ??= Math.max(0, Math.floor(selected / pageSize))
    const first = page * pageSize
    const count = entries.reduce((sum, entry) => sum + entry.best.count, 0)
    const total = entries.reduce((sum, entry) => sum + entry.total, 0)
    stats.hidden = !entries.length
    stats.replaceChildren(miniStar(), make('span', 'visually-hidden', t('stars')), count + ' / ' + total)
    pages.replaceChildren()
    grid.replaceChildren()
    actions.hidden = !entries.length
    if (!entries.length) {
      const welcome = make('div', 'first-stage')
      const rabbit = make('img')
      rabbit.src = './icon.svg'
      rabbit.width = rabbit.height = 72
      rabbit.alt = ''
      welcome.append(rabbit, make('h3', '', t('invite')), make('p', '', t('inviteGuide')),
        button(t('build'), 'primary', 'build', build))
      grid.append(welcome)
    }
    for (const entry of entries.slice(first, first + pageSize)) grid.append(card(entry, index, select))
    pages.hidden = entries.length <= pageSize
    if (!pages.hidden) {
      const pageCount = Math.ceil(entries.length / pageSize)
      const change = delta => {
        show(group, page + delta)
        grid.firstElementChild.focus()
      }
      const prev = labelButton(button('', 'secondary', 'left', () => change(-1)), t('prevPage'))
      const next = labelButton(button('', 'secondary', 'right', () => change(1)), t('nextPage'))
      prev.disabled = page === 0
      next.disabled = page === pageCount - 1
      pages.append(prev, make('span', '', (page + 1) + ' / ' + pageCount), next)
    }
    list.closest('dialog').scrollTop = 0
  }
  show(levels[index].community ? 1 : 0)
}
