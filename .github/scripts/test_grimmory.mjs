// Opens the add-on through a small copy of Home Assistant's ingress: everything under PREFIX goes
// to the add-on without the prefix, and a request outside of it is one that would miss the add-on.
import { createRequire } from 'node:module'
import http from 'node:http'

const { chromium } = createRequire(process.cwd() + '/')('playwright')
const addon = new URL(process.argv[2])
const PREFIX = '/api/hassio_ingress/test'
const user = { username: 'reader', password: 'Testpass123' }

const missed = new Set()
let sockets = 0

const target = (req) =>
  req.url.startsWith(PREFIX + '/') && {
    host: addon.hostname,
    port: addon.port,
    path: req.url.slice(PREFIX.length),
    method: req.method,
    headers: { ...req.headers, 'x-ingress-path': PREFIX },
  }

const ingress = http.createServer((req, res) => {
  if (req.url === '/') {
    res.setHeader('content-type', 'text/html')
    return res.end(`<iframe src="${PREFIX}/" style="width:1200px;height:800px"></iframe>`)
  }
  const to = target(req)
  if (!to) {
    if (req.url !== '/favicon.ico') missed.add(`${req.method} ${req.url}`)
    return res.writeHead(404).end()
  }
  const out = http.request(to, (answer) => {
    res.writeHead(answer.statusCode, answer.headers)
    answer.pipe(res)
  })
  out.on('error', () => res.destroy())
  req.pipe(out)
})
ingress.on('upgrade', (req, client) => {
  client.on('error', () => {})
  const to = target(req)
  if (!to) {
    missed.add(`WebSocket ${req.url}`)
    return client.destroy()
  }
  const out = http.request(to)
  out.on('error', () => client.destroy())
  out.on('response', () => client.destroy())
  out.on('upgrade', (answer, server) => {
    sockets++
    server.on('error', () => {})
    const headers = Object.entries(answer.headers).map(([k, v]) => `${k}: ${v}\r\n`).join('')
    client.write(`HTTP/1.1 101 Switching Protocols\r\n${headers}\r\n`)
    server.pipe(client).pipe(server)
  })
  out.end()
})
await new Promise((done) => ingress.listen(0, '127.0.0.1', done))

const post = async (path, body) => {
  const res = await fetch(new URL(path, addon), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`${path} answers ${res.status}: ${(await res.text()).slice(0, 300)}`)
}

let browser
let page
let failed = false
let reported = false
const step = async (name, run) => {
  try {
    await run()
    console.log(`ok      ${name}`)
  } catch (error) {
    console.log(`FAILED  ${name}\n${error.message}`)
    reported = true
    throw error
  }
}

try {
  await step('create the first account', () =>
    post('/api/v1/setup', { ...user, name: 'Reader', email: 'reader@example.org' }),
  )
  browser = await chromium.launch()
  page = await browser.newPage({ viewport: { width: 1280, height: 850 } })
  page.setDefaultTimeout(30_000)
  const app = page.frameLocator('iframe')
  const inApp = (path) =>
    page.frames()[1].waitForURL((url) => url.pathname.startsWith(PREFIX + path))

  await step('show the login page in the sidebar', async () => {
    await page.goto(`http://127.0.0.1:${ingress.address().port}/`, { waitUntil: 'commit' })
    await app.locator('input[type=password]').waitFor()
  })
  await step('log in', async () => {
    await app.locator('input').first().fill(user.username)
    await app.locator('input[type=password]').fill(user.password)
    await page.keyboard.press('Enter')
    await inApp('/dashboard')
  })
  await step('open the live connection', async () => {
    for (let i = 0; i < 60 && !sockets; i++) await page.waitForTimeout(250)
    if (!sockets) throw new Error('No WebSocket reached the add-on')
  })
  await step('log out', async () => {
    await app.getByText('@' + user.username).click()
    await app.getByText(/log ?out|sign out/i).first().click()
    await inApp('/login')
    await app.locator('input[type=password]').waitFor()
  })
} catch (error) {
  failed = true
  if (!reported) console.log(error)
}

if (missed.size) {
  failed = true
  console.log(`FAILED  keep all requests inside ingress\n${[...missed].join('\n')}`)
}
if (failed && page) await page.screenshot({ path: 'grimmory-test.png' })
await browser?.close()
process.exit(failed ? 1 : 0)
