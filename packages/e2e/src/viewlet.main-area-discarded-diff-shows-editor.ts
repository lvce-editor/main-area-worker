import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-discarded-diff-shows-editor'

export const test: Test = async ({ Editor, expect, FileSystem, Locator, Main }) => {
  await Main.closeAllEditors()
  const tmpDir = await FileSystem.getTmpDir()
  const workingTreeFile = `${tmpDir}/discarded-diff.txt`
  await FileSystem.writeFile(workingTreeFile, 'after')

  await Main.openUri(`inline-diff://data://before<->${workingTreeFile}`)

  const tab = Locator('.MainTab')
  const tabTitle = Locator('.MainTab .TabTitle')
  await expect(tab).toHaveCount(1)
  await expect(tabTitle).toHaveText('discarded-diff.txt (Working Tree)')

  // act: discard the change, the file has the original content again
  await FileSystem.writeFile(workingTreeFile, 'before')

  // assert: the diff is replaced by a normal editor for the file in the same tab
  await expect(tab).toHaveCount(1)
  await expect(tabTitle).toHaveText('discarded-diff.txt')
  await Editor.shouldHaveText('before')
}
