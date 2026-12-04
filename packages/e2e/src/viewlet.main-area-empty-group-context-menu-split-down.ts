import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-empty-group-context-menu-split-down'
// The WebKit run skips this editor group and tab interaction.
export const skip = ['webkit'] as const

export const test: Test = async ({ Command, ContextMenu, expect, FileSystem, Locator, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)

  const groups = Locator('.EditorGroup')
  await expect(groups).toHaveCount(0)

  await Command.execute('Main.handleContextMenu', '', 10, 10)
  const menuItem = Locator('.MenuItem', { hasText: 'Split Down' })
  await expect(menuItem).toBeVisible()
  await ContextMenu.selectItem('Split Down')

  const groupsContainer = Locator('.EditorGroupsContainer.EditorGroupsHorizontal')
  const sash = Locator('.Main .SashHorizontal')
  await expect(groups).toHaveCount(2)
  await expect(groupsContainer).toHaveCount(1)
  await expect(sash).toHaveCount(1)
}
