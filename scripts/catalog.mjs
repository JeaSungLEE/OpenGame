import { readdirSync } from 'node:fs'
import { parseLevel, ID, MAX_BYTES } from '../site/game/level.js'
import { readRegular } from './read.mjs'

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
    const text = new TextDecoder('utf-8', { fatal: true }).decode(readRegular(path, MAX_BYTES))
    try {
      return { id, level: parseLevel(text) }
    } catch (e) {
      throw new Error('Invalid stage ' + name + ' (' + e.message + ')')
    }
  })
  return JSON.stringify(stages) + '\n'
}
