import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-split-right'

export const test: Test = async ({ expect, FileSystem, Locator, Main, QuickPick, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/file1.txt`,
    `content 1
content 2`,
  )
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/file1.txt`)
  await QuickPick.open()
  await QuickPick.setValue('>Split Right')

  // act
  await QuickPick.selectItem('Main: Split Right')

  // assert
  const groups = Locator('.EditorGroup')
  await expect(groups).toHaveCount(2)
  await expect(groups.nth(0).locator('.MainTab[title$="file1.txt"]')).toHaveCount(1)
  await expect(groups.nth(1).locator('.MainTabSelected[title$="file1.txt"]')).toHaveCount(1)
  const editors = Locator('.Editor')
  await expect(editors).toHaveCount(2)
  await expect(editors.nth(0)).toHaveText('content 1content 2')
  await expect(editors.nth(1)).toHaveText('content 1content 2')
}
