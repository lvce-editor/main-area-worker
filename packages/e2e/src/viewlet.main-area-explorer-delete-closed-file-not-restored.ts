import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-explorer-delete-closed-file-not-restored'

export const test: Test = async ({ Command, Dialog, expect, Explorer, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  const deletedFile = `${tmpDir}/a-delete-me.ts`
  const remainingFile = `${tmpDir}/b-keep-me.ts`
  await FileSystem.setFiles([
    { content: 'export const deletedFile = true', uri: deletedFile },
    { content: 'export const remainingFile = true', uri: remainingFile },
  ])
  await Workspace.setUri(tmpDir)
  await Explorer.refresh()

  const deletedExplorerItem = Locator('[role="treeitem"][title$="a-delete-me.ts"]')
  const deletedTab = Locator('.MainTab[title$="a-delete-me.ts"]')
  const remainingTab = Locator('.MainTab[title$="b-keep-me.ts"]')
  const tabs = Locator('.MainTab')
  await expect(deletedExplorerItem).toBeVisible()

  await Main.openUri(remainingFile)
  await Main.openUri(deletedFile)
  await Main.closeActiveEditor()
  await expect(tabs).toHaveCount(1)
  await Dialog.mockConfirm(() => true)

  // act
  await Explorer.focusIndex(0)
  await Explorer.clickCurrent()
  await Explorer.removeDirent()
  await expect(deletedExplorerItem).toBeHidden()
  await Command.execute('Main.restoreClosedTab')

  // assert
  await expect(remainingTab).toBeVisible()
  await expect(deletedTab).toBeHidden()
  await expect(tabs).toHaveCount(1)
}
