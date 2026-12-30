import { build, context } from 'esbuild'
import { readFile, writeFile, cp, mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

// Resolve package subpaths through the exports of the two pinned checkouts.
const alias = Object.fromEntries(['jarenjs/core', 'jarenjs/view', 'tangleai/core'].map(name => {
  const [repo, pkg] = name.split('/')
  return ['@' + name, resolve('vendor', repo, 'packages', pkg)]
}))
const options = {
  bundle: true, format: 'esm', minify: true, target: 'es2022',
  entryPoints: ['src/site.js', 'src/style.css'],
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

async function buildSite(outdir, siteUrl, serve = false) {
  await mkdir(outdir, { recursive: true })
  await cp('public', outdir, { recursive: true })
  const licenses = ['vendor/jarenjs', 'vendor/tangleai', 'node_modules/@fontsource/anton',
    'node_modules/@fontsource-variable/dm-sans', 'node_modules/@fontsource-variable/caveat']
  await writeFile(resolve(outdir, 'licenses.txt'), (await Promise.all(licenses.map(async path =>
    path + '\n' + await readFile(path + '/LICENSE', 'utf8')))).join('\n'))

  // Bundle the shared JarenJS views with the same pinned packages for static HTML.
  const { outputFiles } = await build({ ...options, outdir, entryPoints: ['src/static.js'], platform: 'node', write: false })
  const { documents } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'))
  const root = new URL(siteUrl)
  if (!root.pathname.endsWith('/')) root.pathname += '/'
  const entries = documents(root.href)
  for (const { id, html } of entries) {
    await mkdir(resolve(outdir, id), { recursive: true })
    await writeFile(resolve(outdir, id, 'index.html'), html)
  }
  const locations = entries.map(({ url }) => '<url><loc>' + url + '</loc></url>').join('\n')
  await writeFile(resolve(outdir, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + locations + '\n</urlset>\n')
  await writeFile(resolve(outdir, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + root.href + 'sitemap.xml\n')

  if (serve) {
    const ctx = await context({ ...options, outdir })
    await ctx.watch()
    const { port } = await ctx.serve({ servedir: outdir, host: '127.0.0.1', port: Number(process.env.PORT ?? 5173) })
    console.log('Gedachtegoederen · http://127.0.0.1:' + port)
  } else {
    await build({ ...options, outdir })
  }
}

if (process.argv.includes('--package')) {
  const { packageSite } = await import('./package.js')
  await packageSite(buildSite)
} else {
  const url = process.env.SITE_URL ?? 'https://jklarenbeek.github.io/gedachtegoederen.nl-site/'
  await buildSite('dist', url, process.argv.includes('--serve'))
}
