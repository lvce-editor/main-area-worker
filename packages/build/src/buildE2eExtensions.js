import { build } from 'esbuild'
import { join } from 'node:path'
import { root } from './root.js'

const extensionNames = ['slow-view']

const buildE2eExtension = async (extensionName) => {
  const extensionPath = join(root, 'packages', 'e2e', 'fixtures', extensionName)
  await build({
    bundle: true,
    entryPoints: [join(extensionPath, 'main.js')],
    external: ['electron', 'node:*'],
    format: 'esm',
    outfile: join(extensionPath, 'dist', 'main.js'),
    platform: 'browser',
    target: 'esnext',
  })
}

export const buildE2eExtensions = async () => {
  await Promise.all(extensionNames.map(buildE2eExtension))
}
