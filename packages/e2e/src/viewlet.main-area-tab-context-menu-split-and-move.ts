import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-tab-context-menu-split-and-move'

export const test: Test = async ({ Command, ContextMenu, expect, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/split-and-move.txt`
  await FileSystem.setFiles([{ content: 'split and move', uri: file }])
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await Main.openUri(file)

  // act
  await Command.execute('Main.handleTabContextMenu', 0, 0, 0, '0', '0')
  await ContextMenu.selectItem('Split & Move')

  // assert
  const subMenu = Locator('#Menu-1')
  const subMenuItems = subMenu.locator('.MenuItem')
  await expect(subMenuItems).toHaveCount(8)
  const labels = ['Split Up', 'Split Down', 'Split Left', 'Split Right', 'Move Above', 'Move Below', 'Move Left', 'Move Right']
  for (const [index, label] of labels.entries()) {
    const subMenuItem = subMenuItems.nth(index)
    await expect(subMenuItem).toHaveText(label)
  }
}
