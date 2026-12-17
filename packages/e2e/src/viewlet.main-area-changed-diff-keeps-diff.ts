import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-changed-diff-keeps-diff'

export const test: Test = async ({ expect, FileSystem, Locator, Main }) => {
  await Main.closeAllEditors()
  const tmpDir = await FileSystem.getTmpDir()
  const workingTreeFile = `${tmpDir}/changed-diff.txt`
  await FileSystem.writeFile(workingTreeFile, 'after')

  await Main.openUri(`diff://data://before<->${workingTreeFile}`)

  const tabTitle = Locator('.MainTab .TabTitle')
  const contentRight = Locator('.DiffEditorContentRight')
  await expect(contentRight).toContainText('after')

  // act: the file still differs from the original content
  await FileSystem.writeFile(workingTreeFile, 'changed again')

  // assert: the diff stays open and shows the new content
  await expect(contentRight).toContainText('changed again')
  await expect(tabTitle).not.toHaveText('changed-diff.txt')
}
