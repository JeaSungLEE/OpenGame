import { readdirSync } from 'node:fs'
import { parseLevel, ID, MAX_BYTES } from '../site/game/level.js'
import { readRegular } from './read.mjs'

const root = new URL('../levels/', import.meta.url)

// The first run and original progression stay stable regardless of new filenames.
const originals = [
  '01-moonlit-meadow', '02-cloud-crossing', '03-spring-garden', '04-needle-pass',
  '05-mirror-lake', '06-sunbeam-stairs', '07-briar-falls', '08-northern-lights',
  'moonrise-loop', 'orchard-ascent', 'red-sky-relay', 'winter-crown'
]

export function arrange(stages) {
  const byId = new Map(stages.map(stage => [stage.id, stage.level]))
  const ids = [...originals, ...[...byId.keys()].filter(id => !originals.includes(id)).sort()]
  return ids.map((id, i) => {
    if (!byId.has(id)) throw new Error('Missing original stage ' + id)
    return { id, level: byId.get(id), community: i >= originals.length }
  })
}

export function catalog() {
  const files = readdirSync(root)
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
  return JSON.stringify(arrange(stages)) + '\n'
}
