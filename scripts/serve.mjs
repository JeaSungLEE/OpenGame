import { readFile, lstat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname } from 'node:path'
import { catalog } from './catalog.mjs'

const port = Number(process.env.PORT || 4173)
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.json': 'application/json', '.svg': 'image/svg+xml' }

const server = createServer(async (req, res) => {
  const done = (status, data = '', type = 'text/plain') => {
    res.writeHead(status, { 'Content-Type': type + '; charset=utf-8',
      'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
    res.end(data)
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return done(405)
  if (!['127.0.0.1:' + port, 'localhost:' + port].includes(req.headers.host)) return done(403)
  const path = req.url.split('?')[0].replace(/^\/(?:OpenGame\/)?/, '') || 'index.html'
  try {
    if (path === 'stages.json') return done(200, catalog(), mime['.json'])
    if (!/^(index\.html|style\.css|icon\.svg|main\.js|(ui|game)\/[a-z-]+\.js)$/.test(path)) return done(404)
    const url = new URL('../site/' + path, import.meta.url)
    if (!(await lstat(url)).isFile()) return done(404)
    done(200, await readFile(url), mime[extname(path)])
  } catch (err) {
    if (err.code !== 'ENOENT') console.error(err.message)
    done(err.code === 'ENOENT' ? 404 : 500)
  }
})
server.listen(port, '127.0.0.1', () => console.log('Play at http://127.0.0.1:%d/', port))
