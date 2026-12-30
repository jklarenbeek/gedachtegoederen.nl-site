import { mkdtemp, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import { zipSync } from 'fflate'
import manifest from './package.json' with { type: 'json' }

export async function packageSite(buildSite, destination = '.') {
  const filename = `gedachtegoederen.nl-v${manifest.version}.zip`
  const stage = await mkdtemp(join(destination, '.provider-'))
  try {
    const root = join(stage, 'site')
    await buildSite(root, 'https://gedachtegoederen.nl/')

    const files = Object.create(null)
    for (const entry of await readdir(root, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile()) continue
      const path = join(entry.parentPath, entry.name)
      const name = relative(root, path).split(sep).join('/')
      const level = /\.(jpg|webp|woff2)$/i.test(name) ? 0 : 6
      files[name] = [await readFile(path), { level }]
    }

    // Replace a previous package only after the new archive has been written.
    const zip = join(stage, filename)
    await writeFile(zip, zipSync(files))
    await rename(zip, join(destination, filename))
    console.log('Provider ZIP · ' + join(destination, filename))
  } finally {
    await rm(stage, { recursive: true, force: true })
  }
}
