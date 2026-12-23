import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { chromium, firefox, webkit } from 'playwright'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'

const prefix = '/gedachtegoederen.nl-site/'
const mime = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css',
  '.jpg': 'image/jpeg', '.xml': 'application/xml', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }
const server = createServer(async (req, res) => {
  const name = req.url.slice(prefix.length) + (req.url.endsWith('/') ? 'index.html' : '')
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
  await openPanel('nav a[href="makers/"]')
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
  await openPanel('nav a[href="archief/"]')
  assert.equal(await page.locator('.album a').count(), 5)
  assert.match(await page.textContent('article'), /Boekarest.*Pixelpoort.*school/s)
  await page.click('.album a')
  for (const [year, count] of [[2006, 3], [2008, 4], [2014, 3], [2023, 4], [2025, 5]]) {
    await page.click('.years a[href="archief/' + year + '/"]')
    assert.equal(await page.textContent('.years [aria-current]'), String(year))
    assert.equal(await page.locator('.thumb').count(), count)
    assert.ok(await page.locator('.thumb img').evaluateAll(async images => {
      await Promise.all(images.map(img => img.decode()))
      return images.every(img => img.naturalWidth > 350)
    }))
    await page.click('.forward')
    assert.ok(page.url().endsWith('/archief/' + year + '/#2'))
    await page.click('.print')
    await page.waitForSelector('dialog.expanded')
    await page.keyboard.press('Escape')
    if (year === 2008 || year === 2025) {
      await page.click('.compare')
      await page.keyboard.press('ArrowRight')
      assert.equal(await page.inputValue('.comparison input'), '51')
      assert.ok(page.url().endsWith('/#vergelijk'))
      await page.reload()
      await page.waitForSelector('.comparison input')
      await page.click('.forward')
      await page.waitForSelector('.print')
    }
  }
  assert.match(await page.textContent('.copy'), /Wethouder Jan Blankenschool/)
  assert.match(await page.title(), /2025/)
  assert.match(await page.getAttribute('[rel=canonical]', 'href'), /archief\/2025\/$/)
  await page.click('.close')
  await openPanel('nav a[href="stichting/"]')
  assert.match(await page.textContent('article'), /december 2025/)
  assert.match(await page.getAttribute('p a', 'href'), /gymmotivationforyou/)
  await closePanel()
  await openPanel('nav a[href="contact/"]')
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
  assert.match(page.url(), /\/gemmaakt\/#2$/)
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
  assert.match(page.url(), /\/gemmaakt\/#4$/)
  assert.equal(await page.locator('dialog.expanded').count(), 0)
  await page.locator('.thumb').first().click()
  await page.click('.prev')
  assert.match(page.url(), /\/gemmaakt\/#5$/)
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
    assert.equal(await page.locator('.results a[href="' + id + '/"]').count(), 1)
  }
  await closePanel()
})

test('Legacy gallery URL, mobile timeline and browser history', async () => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto(page.url().split('#')[0] + '#jipinx/2')
  await page.waitForSelector('.photo')
  assert.match(page.url(), /jipinx\/#2$/)
  assert.equal(await page.textContent('.caption a'), 'Yijing Explorer')
  await closePanel()
  await openPanel('nav a[href="archief/"]')
  await page.click('.album a[href="archief/2025/"]')
  await page.waitForSelector('.years')
  assert.ok(await page.locator('dialog').evaluate(n => n.scrollWidth <= n.clientWidth))
  await page.click('.years a[href="archief/2023/"]')
  await page.goBack()
  await page.waitForSelector('.history .compare')
  await closePanel()
})

test('All sitemap URLs have static Dutch content and complete sharing cards without JS', async () => {
  const crawler = await browser.newPage({ javaScriptEnabled: false })
  const root = page.url()
  const xml = await crawler.request.get(root + 'sitemap.xml')
  assert.equal(xml.status(), 200)
  const urls = Array.from((await xml.text()).matchAll(/<loc>(.*?)<\/loc>/g), m => m[1])
  assert.equal(new Set(urls).size, 17)
  const titles = new Set(), cards = new Set()
  for (const url of urls) {
    const response = await crawler.goto(root + url.slice(urls[0].length), { waitUntil: 'domcontentloaded' })
    assert.equal(response.status(), 200)
    assert.equal(await crawler.getAttribute('[rel=canonical]', 'href'), url)
    assert.equal(await crawler.getAttribute('meta[property="og:url"]', 'content'), url)
    const title = await crawler.title()
    titles.add(title)
    assert.equal(await crawler.getAttribute('meta[property="og:title"]', 'content'), title)
    assert.ok((await crawler.textContent('h1')).trim())
    assert.ok((await crawler.getAttribute('meta[name=description]', 'content')).length > 40)
    const graph = JSON.parse(await crawler.textContent('script[type="application/ld+json"]'))
    assert.equal(graph['@graph'].at(-1).url, url)
    const image = await crawler.getAttribute('meta[property="og:image"]', 'content')
    assert.ok(image.startsWith(urls[0] + 'delen/'))
    cards.add(image)
    assert.equal(await crawler.getAttribute('meta[name="twitter:image"]', 'content'), image)
    assert.equal(await crawler.getAttribute('meta[name="twitter:card"]', 'content'), 'summary_large_image')
    const card = await crawler.request.get(root + image.slice(urls[0].length))
    assert.equal(card.status(), 200)
    assert.match(card.headers()['content-type'], /image\/jpeg/)
  }
  assert.equal(titles.size, urls.length)
  assert.equal(cards.size, urls.length)
  await crawler.close()
})
