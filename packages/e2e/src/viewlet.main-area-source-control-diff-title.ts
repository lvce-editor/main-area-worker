import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-source-control-diff-title'

export const test: Test = async ({ expect, FileSystem, Locator, Main }) => {
  await Main.closeAllEditors()
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/src/greeter.ts`, 'after')
  const query = new URLSearchParams({ file: 'src/greeter.ts', group: 'working-tree', provider: 'git', ref: 'HEAD', root: tmpDir })

  await Main.openUri(`diff://scm://?${query}<->${tmpDir}/src/greeter.ts`)

  const tab = Locator('.MainTab')
  const tabTitle = Locator('.MainTab .TabTitle')
  await expect(tabTitle).toHaveText('greeter.ts (Working Tree)')
  // The tooltip shows the file path instead of the uri.
  await expect(tab).toHaveAttribute('title', `${tmpDir}/src/greeter.ts (Working Tree)`)
}
