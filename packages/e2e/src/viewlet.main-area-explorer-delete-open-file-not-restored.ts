import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-explorer-delete-open-file-not-restored'

export const test: Test = async ({ Command, Dialog, expect, Explorer, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  const deletedFile = `${tmpDir}/a-delete-me.ts`
  const closedFile = `${tmpDir}/b-closed.ts`
  await FileSystem.setFiles([
    { content: 'export const deletedFile = true', uri: deletedFile },
    { content: 'export const closedFile = true', uri: closedFile },
  ])
  await Workspace.setUri(tmpDir)
  await Explorer.refresh()

  const deletedExplorerItem = Locator('[role="treeitem"][title$="a-delete-me.ts"]')
  const deletedTab = Locator('.MainTab[title$="a-delete-me.ts"]')
  const closedTab = Locator('.MainTab[title$="b-closed.ts"]')
  const tabs = Locator('.MainTab')
  await expect(deletedExplorerItem).toBeVisible()

  await Main.openUri(closedFile)
  await Main.closeActiveEditor()
  await Main.openUri(deletedFile)
  await expect(deletedTab).toBeVisible()
  await Dialog.mockConfirm(() => true)

  // act
  await Explorer.focusIndex(0)
  await Explorer.clickCurrent()
  await Explorer.removeDirent()
  await expect(deletedExplorerItem).toBeHidden()
  await expect(tabs).toHaveCount(0)
  await Command.execute('Main.restoreClosedTab')
  await Command.execute('Main.restoreClosedTab')

  // assert
  await expect(closedTab).toBeVisible()
  await expect(deletedTab).toBeHidden()
  await expect(tabs).toHaveCount(1)
}
