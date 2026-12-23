// Regenerate local sharing artwork from the built, static pages.
import { chromium } from 'playwright'
import { mkdir, readFile } from 'node:fs/promises'

const browser = await chromium.launch()
try {
  await mkdir('public/delen', { recursive: true })
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.route('**/*', route => {
    const path = new URL(route.request().url()).pathname
    return path.endsWith('site.js') ? route.fulfill({ contentType: 'text/javascript', body: '' })
      : route.fulfill({ path: 'dist' + path + (path.endsWith('/') ? 'index.html' : '') })
  })
  const urls = Array.from((await readFile('dist/sitemap.xml', 'utf8')).matchAll(/<loc>(.*?)<\/loc>/g), m => m[1])
  for (const url of urls) {
    const id = url.slice(urls[0].length, -1)
    await page.goto('https://cards.invalid/' + (id ? id + '/' : ''))
    const path = 'public/delen/' + (id || 'home').replace('/', '-') + '.jpg'
    await page.addStyleTag({ content: `
      body { display:grid; height:630px; grid-template-columns:1fr 1fr; overflow:hidden }
      .left { padding:55px; display:flex; flex-direction:column; justify-content:space-between }
      .left img { width:76px }
      .left b { font-size:29px; font-weight:650 }
      h1 { font:400 96px/1.04 Anton; text-transform:uppercase; letter-spacing:-.02em; width:490px }
      i { display:block; font:700 56px/1 Caveat; color:var(--blue); transform:rotate(-5deg); margin-bottom:22px }
      .right { display:grid; place-items:center; position:relative }
      .right>img { width:500px; height:425px; object-fit:contain; transform:rotate(-6deg); z-index:1 }
      .right>img.framed { object-fit:cover; border:16px solid white; box-shadow:0 12px 23px #0003 }
      .ink { z-index:0; height:100% }
    ` })
    await page.evaluate(async id => {
      const photo = document.querySelector('.photo')
      const left = document.createElement('div')
      left.className = 'left'
      left.innerHTML = '<img src="mark.svg"><div><i></i><h1></h1></div><b></b>'
      left.querySelector('i').textContent = id.startsWith('archief/') ? 'Archief · ' + id.slice(-4) :
        photo ? 'In het atelier' : 'Stichting'
      const heading = left.querySelector('h1')
      heading.innerText = document.querySelector('#heading')?.textContent ?? 'Gedachte\ngoederen'
      left.querySelector('b').textContent = id ? 'Stichting Gedachtegoederen' : 'Acht makers in Krommenie'
      const right = document.createElement('div')
      right.className = 'right'
      right.style.background = document.querySelector('.gallery')?.style.backgroundColor ?? '#b5baff'
      const ink = document.querySelector('.ink')
      if (ink) right.append(ink)
      const image = new Image()
      const covers = { archief: 'archief/2008-1', stichting: 'archief/2025-1', contact: 'archief/2025-2' }
      image.src = photo?.src ?? (covers[id] ?? (id ? 'art/groei' : 'art/wind')) + '.webp'
      if (photo || covers[id]) image.className = 'framed'
      right.append(image)
      document.body.replaceChildren(left, right)
      await Promise.all([...document.images].map(img => img.decode()))
      await document.fonts.ready
      for (let size = 96; size > 40 && (heading.scrollWidth > 490 || heading.offsetHeight > 302); size--) {
        heading.style.fontSize = size + 'px'
      }
    }, id)
    await page.screenshot({ path, quality: 90 })
  }
} finally {
  await browser.close()
}
