import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { unzipSync } from 'fflate'
import { packageSite } from '../package.js'
import manifest from '../package.json' with { type: 'json' }

test('Provider ZIP is fresh, rooted at index.html and survives a failed rebuild', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'gedachtegoederen-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const name = `gedachtegoederen.nl-v${manifest.version}.zip`
  const readZip = () => readFile(join(dir, name))
  await packageSite(async root => {
    await mkdir(root)
    await writeFile(join(root, 'old.js'), 'old')
  }, dir)
  await packageSite(async (root, url) => {
    await mkdir(join(root, 'makers'), { recursive: true })
    await writeFile(join(root, 'index.html'), url)
    await writeFile(join(root, 'makers/index.html'), 'Makers')
  }, dir)
  const latest = await readZip()
  const files = unzipSync(latest)
  assert.deepEqual(Object.keys(files).sort(), ['index.html', 'makers/index.html'])
  assert.equal(new TextDecoder().decode(files['index.html']), 'https://gedachtegoederen.nl/')

  await assert.rejects(packageSite(async () => { throw new Error('build failed') }, dir), /build failed/)
  assert.deepEqual(await readZip(), latest)
  assert.deepEqual(await readdir(dir), [name])
})
