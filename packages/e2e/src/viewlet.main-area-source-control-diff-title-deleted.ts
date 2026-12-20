import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-source-control-diff-title-deleted'

export const test: Test = async ({ expect, FileSystem, Locator, Main }) => {
  await Main.closeAllEditors()
  const tmpDir = await FileSystem.getTmpDir()
  const query = new URLSearchParams({ file: 'deleted-file.ts', group: 'working-tree', provider: 'git', ref: 'HEAD', root: tmpDir })

  // A deleted file has no working tree version: the right side is empty.
  await Main.openUri(`diff://scm://?${query}<->untitled://`)

  const tab = Locator('.MainTab')
  const tabTitle = Locator('.MainTab .TabTitle')
  await expect(tabTitle).toHaveText('deleted-file.ts (Deleted)')
  await expect(tab).toHaveAttribute('title', `${tmpDir}/deleted-file.ts (Deleted)`)
}
