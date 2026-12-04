import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-tab-context-menu'

// The scenario requires the integrated editor and workspace fixture.
export const skip = 1

export const test: Test = async ({ expect, FileSystem, Locator, Main }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  const testFile = `${tmpDir}/test-context-menu.ts`
  const testContent = 'export const test = () => "hello"'
  await FileSystem.writeFile(testFile, testContent)
  await Main.openUri(testFile)
  const tab = Locator('.MainTab[title$="test-context-menu.ts"]')
  await expect(tab).toBeVisible()

  // act
  await Main.handleTabContextMenu(0, 0, 0)

  // assert
  const closeMenuItem = Locator('.MenuItem', { hasText: 'Close' }).nth(0)
  await expect(closeMenuItem).toBeVisible()
  const closeOthersMenuItem = Locator('.MenuItem', { hasText: 'Close Others' })
  await expect(closeOthersMenuItem).toBeVisible()
  const closeToTheRightMenuItem = Locator('.MenuItem', { hasText: 'Close To The Right' })
  await expect(closeToTheRightMenuItem).toBeVisible()
  const closeAllMenuItem = Locator('.MenuItem', { hasText: 'Close All' })
  await expect(closeAllMenuItem).toBeVisible()
  const revealInExplorerMenuItem = Locator('.MenuItem', { hasText: 'Reveal in Explorer' })
  await expect(revealInExplorerMenuItem).toBeVisible()
  const findReferencesMenuItem = Locator('.MenuItem', { hasText: 'Find File References' })
  await expect(findReferencesMenuItem).toBeVisible()
}
