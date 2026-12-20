import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-source-control-diff-title-index'

export const test: Test = async ({ expect, FileSystem, Locator, Main }) => {
  await Main.closeAllEditors()
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/staged.ts`, 'after')
  const query = new URLSearchParams({ file: 'staged.ts', group: 'index', provider: 'git', ref: 'HEAD', root: tmpDir })

  await Main.openUri(`diff://scm://?${query}<->${tmpDir}/staged.ts`)

  const tab = Locator('.MainTab')
  const tabTitle = Locator('.MainTab .TabTitle')
  await expect(tabTitle).toHaveText('staged.ts (Index)')
  await expect(tab).toHaveAttribute('title', `${tmpDir}/staged.ts (Index)`)
}
