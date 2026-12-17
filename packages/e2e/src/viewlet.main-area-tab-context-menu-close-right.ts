import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-tab-context-menu-close-right'
// The WebKit run skips this editor group and tab interaction.
export const skip = ['webkit'] as const

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  const file1 = `${tmpDir}/file1.ts`
  const file2 = `${tmpDir}/file2.ts`
  const file3 = `${tmpDir}/file3.ts`
  await FileSystem.setFiles([
    { content: 'export const file1 = 1', uri: file1 },
    { content: 'export const file2 = 2', uri: file2 },
    { content: 'export const file3 = 3', uri: file3 },
  ])
  await Main.openUri(file1)
  await Main.openUri(file2)
  await Main.openUri(file3)

  const tab1 = Locator('.MainTab[title$="file1.ts"]')
  const tab2 = Locator('.MainTab[title$="file2.ts"]')
  const tab3 = Locator('.MainTab[title$="file3.ts"]')
  await expect(tab1).toBeVisible()
  await expect(tab2).toBeVisible()
  await expect(tab3).toBeVisible()

  // act
  await Main.selectTab(0, 1)
  await Main.handleTabContextMenu(0, 0, 0)
  const closeRightMenuItem = Locator('.MenuItem', { hasText: 'Close To The Right' })
  await expect(closeRightMenuItem).toBeVisible()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Main.closeTabsRight')

  // assert
  await expect(tab1).toBeVisible()
  await expect(tab2).toBeVisible()
  await expect(tab3).toBeHidden()
}
