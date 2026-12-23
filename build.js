import { build, context } from 'esbuild'
import { readFile, writeFile, cp, mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

// Resolve package subpaths through the exports of the two pinned checkouts.
const alias = Object.fromEntries(['jarenjs/core', 'jarenjs/view', 'tangleai/core'].map(name => {
  const [repo, pkg] = name.split('/')
  return ['@' + name, resolve('vendor', repo, 'packages', pkg)]
}))
await mkdir('dist', { recursive: true })
await cp('public', 'dist', { recursive: true })
const licenses = ['vendor/jarenjs', 'vendor/tangleai', 'node_modules/@fontsource/anton',
  'node_modules/@fontsource-variable/dm-sans', 'node_modules/@fontsource-variable/caveat']
await writeFile('dist/licenses.txt', (await Promise.all(licenses.map(async path =>
  path + '\n' + await readFile(path + '/LICENSE', 'utf8')))).join('\n'))

const options = {
  bundle: true, format: 'esm', minify: true, target: 'es2022',
  entryPoints: ['src/site.js', 'src/style.css'], outdir: 'dist',
  loader: { '.svg': 'file', '.woff2': 'file' },
  plugins: [{
    name: 'vendor-packages',
    setup(builder) {
      builder.onResolve({ filter: /^@(jarenjs|tangleai)\// }, async ({ path }) => {
        const [scope, name, ...subpath] = path.split('/')
        const dir = alias[scope + '/' + name]
        const { exports } = JSON.parse(await readFile(dir + '/package.json', 'utf8'))
        const entry = exports[['.', ...subpath].join('/')]
        return { path: resolve(dir, entry.default ?? entry) }
      })
    },
  }],
}
// Bundle the shared JarenJS views with the same pinned packages for static HTML.
const { outputFiles } = await build({ ...options, entryPoints: ['src/static.js'], platform: 'node', write: false })
const { documents } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'))
const root = new URL(process.env.SITE_URL ?? 'https://jklarenbeek.github.io/gedachtegoederen.nl-site/')
if (!root.pathname.endsWith('/')) root.pathname += '/'
const entries = documents(root.href)
for (const { id, html } of entries) {
  await mkdir(resolve('dist', id), { recursive: true })
  await writeFile(resolve('dist', id, 'index.html'), html)
}
const locations = entries.map(({ url }) => '<url><loc>' + url + '</loc></url>').join('\n')
await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + locations + '\n</urlset>\n')
await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + root.href + 'sitemap.xml\n')

if (process.argv.includes('--serve')) {
  const ctx = await context(options)
  await ctx.watch()
  const { port } = await ctx.serve({ servedir: 'dist', host: '127.0.0.1', port: Number(process.env.PORT ?? 5173) })
  console.log('Gedachtegoederen · http://127.0.0.1:' + port)
} else {
  await build(options)
}
