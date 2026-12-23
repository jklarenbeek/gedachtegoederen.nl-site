import { renderToString } from '@jarenjs/view'
import { pages, metadata } from './pages.js'
import { home, panel } from './views.js'

const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

export function documents(root) {
  return pages.map(page => {
    const { id } = page
    const { label, url, tags, json } = metadata(page, root)
    const head = Object.entries(tags).map(([key, value]) =>
      `<meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${escape(value)}">`).join('\n  ')
    const body = id
      ? '<a class="back" href="./">← Stichting Gedachtegoederen</a>' +
        renderToString(panel(id, '', { index: 0, direction: '' })).replace('<h2 ', '<h1 ').replace('</h2>', '</h1>')
      : renderToString(home({ order: [0, 2, 3, 4, 1, 5, 6] }))
    return { id, url, html: `<!doctype html>
<html lang="nl" data-root="${escape(root)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <base href="${id ? '../'.repeat(id.split('/').length) : './'}">
  <meta name="theme-color" content="#f8f6ee">
  <title>${escape(label)}</title>
  <link rel="canonical" href="${escape(url)}">
  ${head}
  <script type="application/ld+json">${json}</script>
  <link rel="icon" href="mark.svg">
  <link rel="stylesheet" href="style.css">
  <script type="module" src="site.js"></script>
</head>
<body>
  <div id="site">${body}</div>
  <dialog aria-labelledby="heading"><div id="panel"></div></dialog>
</body>
</html>` }
  })
}
