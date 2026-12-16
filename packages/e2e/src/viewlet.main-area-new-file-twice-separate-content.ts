import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-new-file-twice-separate-content'

export const test: Test = async ({ Command, Editor, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)

  await Command.execute('Main.newFile')
  const untitledTabs = Locator('.MainTab[title^="untitled:///"]')
  await expect(untitledTabs).toHaveCount(1)
  await Editor.type('first file')
  await Editor.shouldHaveText('first file')

  await Command.execute('Main.newFile')
  await expect(untitledTabs).toHaveCount(2)
  await Editor.shouldHaveText('')
  await Editor.type('second file')
  await Editor.shouldHaveText('second file')

  await Main.selectTab(0, 0)
  await Editor.shouldHaveText('first file')
}
