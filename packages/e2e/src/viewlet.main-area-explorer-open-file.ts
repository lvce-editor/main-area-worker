import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-explorer-open-file'

// The scenario requires the integrated editor and workspace fixture.
export const skip = true

export const test: Test = async ({ expect, Explorer, FileSystem, Locator, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  const testFile = `${tmpDir}/opened-from-explorer.ts`
  await FileSystem.writeFile(testFile, 'export const openedFromExplorer = true')
  await Workspace.setUri(tmpDir)
  await Explorer.refresh()

  const explorerItem = Locator('[role="treeitem"][title$="opened-from-explorer.ts"]')
  await expect(explorerItem).toBeVisible()

  // act
  await Explorer.handleClick(0)

  // assert
  const tab = Locator('.MainTab[title$="opened-from-explorer.ts"]')
  const tabs = Locator('.MainTab')
  await expect(tab).toBeVisible()
  await expect(tabs).toHaveCount(1)
}
