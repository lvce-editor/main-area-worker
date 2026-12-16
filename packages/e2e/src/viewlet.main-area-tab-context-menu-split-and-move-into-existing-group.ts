import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-tab-context-menu-split-and-move-into-existing-group'

export const test: Test = async ({ Command, ContextMenu, expect, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  const first = `${tmpDir}/move-existing-first.txt`
  const second = `${tmpDir}/move-existing-second.txt`
  const third = `${tmpDir}/move-existing-third.txt`
  await FileSystem.setFiles([
    { content: 'first', uri: first },
    { content: 'second', uri: second },
    { content: 'third', uri: third },
  ])
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await Main.openUri(first)
  await Main.openUri(second)
  await Main.openUri(third)
  const groups = Locator('.EditorGroup')
  await Command.execute('Main.handleTabContextMenu', 0, 0, 0, '0', '2')
  await ContextMenu.selectItem('Split & Move')
  await ContextMenu.selectItem('Move Right')
  await expect(groups).toHaveCount(2)

  // act
  await Command.execute('Main.handleTabContextMenu', 0, 0, 0, '0', '1')
  await ContextMenu.selectItem('Split & Move')
  await ContextMenu.selectItem('Move Right')

  // assert
  await expect(groups).toHaveCount(2)
  const leftGroup = groups.nth(0)
  const rightGroup = groups.nth(1)
  const leftGroupTabs = leftGroup.locator('.MainTab')
  await expect(leftGroupTabs).toHaveCount(1)
  const leftGroupFirstTab = leftGroup.locator('.MainTab[title$="move-existing-first.txt"]')
  await expect(leftGroupFirstTab).toHaveCount(1)
  const rightGroupTabs = rightGroup.locator('.MainTab')
  await expect(rightGroupTabs).toHaveCount(2)
  const rightGroupThirdTab = rightGroup.locator('.MainTab[title$="move-existing-third.txt"]')
  await expect(rightGroupThirdTab).toHaveCount(1)
  const rightGroupSecondTab = rightGroup.locator('.MainTab[title$="move-existing-second.txt"]')
  await expect(rightGroupSecondTab).toHaveCount(1)
  const leftGroupEditor = leftGroup.locator('.Editor')
  await expect(leftGroupEditor).toHaveText('first')
  const rightGroupEditor = rightGroup.locator('.Editor')
  await expect(rightGroupEditor).toHaveText('second')
}
