import { readdirSync, readFileSync, lstatSync } from 'node:fs'
import { parseLevel, ID, MAX_BYTES } from '../site/game/level.js'

const root = new URL('../levels/', import.meta.url)

export function catalog() {
  const files = readdirSync(root).sort()
  if (!files.length) throw new Error('No stages found')
  const stages = files.map(name => {
    const id = name.slice(0, -5)
    if (!name.endsWith('.json') || !ID.test(id) || id.length > 48) {
      throw new Error('Stage files require a short lower-case, hyphenated .json name')
    }
    const path = new URL(name, root)
    const info = lstatSync(path)
    if (!info.isFile() || info.size > MAX_BYTES) throw new Error('Invalid stage file ' + name)
    const text = new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(path))
    try {
      return { id, level: parseLevel(text) }
    } catch (e) {
      throw new Error('Invalid stage ' + name + ' (' + e.message + ')')
    }
  })
  return JSON.stringify(stages) + '\n'
}
