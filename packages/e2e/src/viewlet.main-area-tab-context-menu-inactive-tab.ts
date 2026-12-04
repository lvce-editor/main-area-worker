import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-tab-context-menu-inactive-tab'
// The WebKit run skips this editor group and tab interaction.
export const skip = ['webkit'] as const

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  const file1 = `${tmpDir}/context-menu-inactive-1.ts`
  const file2 = `${tmpDir}/context-menu-inactive-2.ts`
  await FileSystem.setFiles([
    { content: 'export const first = 1', uri: file1 },
    { content: 'export const second = 2', uri: file2 },
  ])
  await Main.openUri(file1)
  await Main.openUri(file2)

  const inactiveTab = Locator('.MainTab[title$="context-menu-inactive-1.ts"]')
  const activeTab = Locator('.MainTabSelected[title$="context-menu-inactive-2.ts"]')
  await expect(inactiveTab).toBeVisible()
  await expect(activeTab).toBeVisible()

  // act
  await Command.execute('Main.handleTabContextMenu', 2, 0, 0, '0', '0')

  // assert
  await expect(activeTab).toBeVisible()
  const inactiveSelectedTab = Locator('.MainTabSelected[title$="context-menu-inactive-1.ts"]')
  await expect(inactiveSelectedTab).toBeHidden()
  const closeMenuItem = Locator('.MenuItem', { hasText: 'Close' }).nth(0)
  await expect(closeMenuItem).toBeVisible()
}
