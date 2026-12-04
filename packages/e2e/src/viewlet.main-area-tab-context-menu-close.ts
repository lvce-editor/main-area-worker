import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-tab-context-menu-close'

// The scenario requires the integrated editor and workspace fixture.
export const skip = true

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  const file1 = `${tmpDir}/file1.ts`
  const file2 = `${tmpDir}/file2.ts`
  await FileSystem.setFiles([
    { content: 'export const file1 = 1', uri: file1 },
    { content: 'export const file2 = 2', uri: file2 },
  ])
  await Main.openUri(file1)
  await Main.openUri(file2)

  const tab1 = Locator('.MainTab[title$="file1.ts"]')
  const tab2 = Locator('.MainTab[title$="file2.ts"]')
  await expect(tab1).toBeVisible()
  await expect(tab2).toBeVisible()

  // act
  await Main.handleTabContextMenu(0, 0, 0)
  const closeMenuItem = Locator('.MenuItem', { hasText: 'Close' }).nth(0)
  await expect(closeMenuItem).toBeVisible()
  await Command.execute('Main.closeFocusedTab')

  // assert
  await expect(tab1).toBeVisible()
  await expect(tab2).toBeHidden()
}
