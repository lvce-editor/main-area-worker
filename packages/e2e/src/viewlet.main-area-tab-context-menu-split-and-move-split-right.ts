import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-tab-context-menu-split-and-move-split-right'

export const test: Test = async ({ Command, ContextMenu, expect, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  const first = `${tmpDir}/split-and-move-split-right-first.txt`
  const second = `${tmpDir}/split-and-move-split-right-second.txt`
  await FileSystem.setFiles([
    { content: 'first', uri: first },
    { content: 'second', uri: second },
  ])
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await Main.openUri(first)
  await Main.openUri(second)
  const groups = Locator('.EditorGroup')
  await expect(groups).toHaveCount(1)

  // act
  await Command.execute('Main.handleTabContextMenu', 0, 0, 0, '0', '1')
  await ContextMenu.selectItem('Split & Move')
  const menuItem = Locator('#Menu-1 .MenuItem', { hasText: 'Split Right' })
  await expect(menuItem).toBeVisible()
  // The parent menu also has a "Split Right" item, so select the submenu item by its index.
  await ContextMenu.selectIndex(1, 3)

  // assert
  await expect(groups).toHaveCount(2)
  const groupsContainer = Locator('.EditorGroupsContainer.EditorGroupsVertical')
  await expect(groupsContainer).toHaveCount(1)
  const firstGroup = groups.nth(0)
  const secondGroup = groups.nth(1)
  const firstGroupTabs = firstGroup.locator('.MainTab')
  await expect(firstGroupTabs).toHaveCount(2)
  const firstGroupFirstTab = firstGroup.locator('.MainTab[title$="split-and-move-split-right-first.txt"]')
  await expect(firstGroupFirstTab).toHaveCount(1)
  const firstGroupSecondTab = firstGroup.locator('.MainTab[title$="split-and-move-split-right-second.txt"]')
  await expect(firstGroupSecondTab).toHaveCount(1)
  const secondGroupTabs = secondGroup.locator('.MainTab')
  await expect(secondGroupTabs).toHaveCount(1)
  const secondGroupSecondTab = secondGroup.locator('.MainTab[title$="split-and-move-split-right-second.txt"]')
  await expect(secondGroupSecondTab).toHaveCount(1)
  const firstGroupEditor = firstGroup.locator('.Editor')
  await expect(firstGroupEditor).toHaveText('second')
  const secondGroupEditor = secondGroup.locator('.Editor')
  await expect(secondGroupEditor).toHaveText('second')
}
