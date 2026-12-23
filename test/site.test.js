import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { chromium, firefox, webkit } from 'playwright'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'

const prefix = '/gedachtegoederen.nl-site/'
const mime = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }
const server = createServer(async (req, res) => {
  const name = req.url.slice(prefix.length) || 'index.html'
  if (req.url.startsWith(prefix) && /^[a-z0-9._/-]+$/i.test(name) && !name.includes('..')) {
    try {
      const file = await readFile('dist/' + name)
      res.writeHead(200, { 'Content-Type': mime[extname(name)] })
      res.end(file)
      return
    } catch { /* Missing assets should fail the browser test. */ }
  }
  res.writeHead(404).end()
})

let page, browser
const errors = []
before(async () => {
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  browser = await ({ chromium, firefox, webkit }[process.env.ENGINE ?? 'chromium']).launch()
  page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1366, height: 768 } })
  page.on('pageerror', err => errors.push(err.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  page.setDefaultTimeout(10000)
  await page.goto(process.env.PREVIEW ?? 'http://127.0.0.1:' + server.address().port + prefix)
  await page.waitForSelector('h1')
  await page.evaluate(() => document.fonts.ready)
})
after(async () => {
  await browser?.close()
  server.close()
  assert.deepEqual(errors, [])
})

async function openPanel(selector) {
  await page.click(selector)
  await page.waitForSelector('dialog[open]')
}
async function closePanel() {
  await page.keyboard.press('Escape')
  await page.waitForSelector('dialog', { state: 'hidden' })
}

test('Each atelier opens its own portfolio and works on refresh', async () => {
  assert.equal(await page.locator('.piece').count(), 7)
  for (const [art, domain] of Object.entries({
    groei: 'dotunusual.com', ruimte: 'stephanschagen.nl', wind: 'www.merelkarhof.nl',
    klank: 'dirkjanschrander.com', stem: 'www.tinekeogink.nl', pixel: 'jipinx.nl', patroon: 'magicaleggonair.wixsite.com',
  })) {
    await openPanel('[data-art=' + art + ']')
    const links = await page.locator('dialog .links a').evaluateAll(nodes => nodes.map(a => a.hostname))
    assert.ok(links.includes(domain))
    const thumbnails = page.locator('.thumb img')
    assert.equal(await thumbnails.count(), art === 'pixel' ? 6 : 5)
    assert.ok(await thumbnails.evaluateAll(async nodes => {
      await Promise.all(nodes.map(img => img.decode()))
      return nodes.every(img => img.naturalWidth >= 500)
    }))
    if (art === 'pixel') {
      assert.deepEqual(links, ['jipinx.nl', 'github.com', 'www.linkedin.com'])
      assert.deepEqual(await page.locator('.demos a').evaluateAll(nodes => nodes.map(a => a.href)),
        ['monkeygrove', 'yijingjs', 'protosim'].map(id => 'https://jklarenbeek.github.io/' + id + '/'))
    }
    if (art === 'wind') {
      await page.reload()
      await page.waitForSelector('dialog[open]')
      assert.equal(await page.textContent('#heading'), 'Merel Karhof')
    }
    await closePanel()
  }
})

test('TangleAI retrieval by medium, given name and partial word', async () => {
  await openPanel('nav a[href="#makers"]')
  for (const [query, name] of [['wol', 'Merel'], ['gemma', 'Gemmaakt'], ['yijing', 'Jipinx'], ['Jungle', 'Gemmaakt'], ['gitaar', 'Dirk'], ['archi', 'Stephan']]) {
    await page.fill('input', query)
    assert.match(await page.locator('.results a').first().textContent(), new RegExp(name))
  }
  await page.fill('input', 'zzzz')
  assert.match(await page.textContent('.results'), /Niets/)
  await page.fill('input', '')
  assert.equal(await page.locator('.results a').count(), 7)
  await page.locator('.results a').first().click()
  await page.waitForSelector('.profile')
  await page.locator('.pages a').last().click()
  await page.waitForSelector('h2:text("Stephan Schagen")')
  await closePanel()
})

test('History, building, gym, address and email', async () => {
  await openPanel('nav a[href="#archief"]')
  assert.equal(await page.locator('section').count(), 5)
  assert.match(await page.textContent('article'), /Boekarest.*Pixelpoort.*Krommenie/s)
  await page.click('.close')
  await openPanel('nav a[href="#stichting"]')
  assert.match(await page.textContent('article'), /december 2025/)
  assert.match(await page.getAttribute('p a', 'href'), /gymmotivationforyou/)
  await closePanel()
  await openPanel('nav a[href="#contact"]')
  assert.match(await page.textContent('address'), /Populierenlaan 46/)
  assert.equal(await page.getAttribute('.email', 'href'), 'mailto:info@gedachtegoederen.nl')
  await closePanel()
})

test('Drag without opening a link, shuffle and toggle sound', async () => {
  const piece = page.locator('.piece').first()
  let { x, y, width } = await piece.boundingBox()
  await page.mouse.move(x + width / 2, y + width / 2)
  await page.mouse.down()
  await page.mouse.move(615, 400, { steps: 12 })
  await page.mouse.up()
  assert.ok((await piece.boundingBox()).x > x + 120)
  assert.equal(await page.locator('dialog').isVisible(), false)
  const positions = () => page.locator('.piece').evaluateAll(nodes => nodes.map(n => n.className))
  const previous = await positions()
  await page.click('.audio')
  await page.click('.shuffle')
  assert.ok((await positions()).every((pos, i) => pos !== previous[i]))
  assert.equal(await piece.getAttribute('style'), null)
  assert.equal(await page.textContent('.audio'), 'Geluid aan')
  await page.click('.audio')
})

test('Paint a rotational pattern and undo it', async () => {
  await page.click('.draw')
  await page.click('.symmetry')
  await page.mouse.move(800, 384)
  await page.mouse.down()
  await page.mouse.move(845, 384, { steps: 5 })
  await page.mouse.up()
  const pixels = () => page.locator('canvas').evaluate(canvas => {
    const ctx = canvas.getContext('2d')
    return [[830, 384], [683, 531], [536, 384]].map(([x, y]) => ctx.getImageData(x, y, 1, 1).data[3])
  })
  assert.ok((await pixels()).every(alpha => alpha > 0))
  await page.click('.undo')
  assert.deepEqual(await pixels(), [0, 0, 0])
  await page.click('.done')
})

test('Labels and controls stay accessible at phone, tablet and desktop sizes', async () => {
  await page.reload()
  for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1024, 768], [1440, 900]]) {
    await page.setViewportSize({ width, height })
    await page.waitForSelector('.piece')
    await page.evaluate(() => document.fonts.ready)
    const clipped = await page.locator('.label,nav a,.tools button').evaluateAll(nodes => nodes.filter(n => {
      const b = n.getBoundingClientRect()
      return b.left < 0 || b.right > innerWidth || b.bottom > innerHeight || !n.contains(
        document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2))
    }).map(n => n.textContent))
    assert.deepEqual(clipped, [], width + 'px')
    if (width === 390) {
      await openPanel('[data-art=pixel]')
      assert.ok(await page.locator('dialog').evaluate(n => n.scrollWidth <= n.clientWidth))
      await closePanel()
    }
  }
})

test('Gallery deep links, swipe, keyboard, full view, zoom and return', async () => {
  await page.setViewportSize({ width: 390, height: 844 })
  await openPanel('[data-art=patroon]')
  assert.equal(await page.textContent('#heading'), 'Gemmaakt')
  await page.click('.forward')
  assert.match(page.url(), /#gemmaakt\/2$/)
  await page.keyboard.press('ArrowRight')
  assert.equal(await page.textContent('.caption a'), 'Het Kanten Randje')
  await page.reload()
  await page.waitForSelector('.print')
  assert.match(await page.getAttribute('.photo', 'src'), /patroon-3.webp$/)
  const { x, y, width, height } = await page.locator('.print').boundingBox()
  await page.mouse.move(x + width * .8, y + height / 2)
  await page.mouse.down()
  await page.mouse.move(x + width * .2, y + height / 2, { steps: 6 })
  await page.mouse.up()
  assert.match(page.url(), /#gemmaakt\/4$/)
  assert.equal(await page.locator('dialog.expanded').count(), 0)
  await page.locator('.thumb').first().click()
  await page.click('.prev')
  assert.match(page.url(), /#gemmaakt\/5$/)
  await page.click('.print')
  await page.waitForSelector('dialog.expanded')
  await page.click('.print')
  await page.waitForSelector('.print.zoomed')
  await page.keyboard.press('ArrowRight')
  assert.equal(await page.locator('.zoomed').count(), 0)
  assert.equal(await page.textContent('.caption a'), 'Jungle Drawings')
  await page.keyboard.press('Escape')
  await page.waitForSelector('dialog[open]:not(.expanded)')
  await closePanel()
})

test('Legacy shared link now offers both independent profiles', async () => {
  await page.goto(page.url().split('#')[0] + '#jipinx-gemmaakt')
  await page.waitForSelector('.results')
  for (const id of ['gemmaakt', 'jipinx']) {
    assert.equal(await page.locator('.results a[href="#' + id + '"]').count(), 1)
  }
  await closePanel()
})
