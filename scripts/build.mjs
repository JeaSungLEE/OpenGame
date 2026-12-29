import { readdirSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { catalog } from './catalog.mjs'
import { readRegular } from './read.mjs'
import { MAX_FILE } from './policy.mjs'

const output = new URL('../dist/', import.meta.url)
const site = new URL('../site/', import.meta.url)
const data = catalog()

function copySite(folder = '') {
  for (const file of readdirSync(new URL(folder, site), { withFileTypes: true })) {
    const path = folder + file.name
    if (file.isDirectory() && /^(game|ui)$/.test(path)) {
      mkdirSync(new URL(path, output))
      copySite(path + '/')
    } else if (file.isFile() && /^(index\.html|style\.css|icon\.svg|main\.js|(game|ui)\/[a-z-]+\.js)$/.test(path)) {
      writeFileSync(new URL(path, output), readRegular(new URL(path, site), MAX_FILE))
    } else {
      throw new Error('Unexpected file type or path in site/')
    }
  }
}

rmSync(output, { recursive: true, force: true })
mkdirSync(output)
copySite()
writeFileSync(new URL('LICENSE.txt', output), readRegular(new URL('../LICENSE', import.meta.url), MAX_FILE))
writeFileSync(new URL('stages.json', output), data)
console.log('Built dist/ with %d stages.', JSON.parse(data).length)
