import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-editor-layout-menu-split-down'
// The WebKit run skips this editor group and tab interaction.
export const skip = ['webkit'] as const

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, TitleBarMenuBar }) => {
  await Main.closeAllEditors()
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/split-down.txt`
  await FileSystem.writeFile(file, 'editor layout menu test')
  await Main.openUri(file)
  const fileTab = Locator('.MainTab[title$="' + file.split('/').at(-1) + '"]')
  await expect(fileTab).toBeVisible()

  await TitleBarMenuBar.focus()
  await TitleBarMenuBar.handleKeyArrowRight()
  await TitleBarMenuBar.handleKeyArrowRight()
  await TitleBarMenuBar.handleKeyArrowRight()
  await TitleBarMenuBar.handleKeyArrowDown()
  const editorLayoutMenuItem = Locator('#Menu-0 .MenuItem', { hasText: 'Editor Layout' })
  await expect(editorLayoutMenuItem).toBeVisible()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright TitleBarMenuBar does not provide handleMenuClick at runtime
  await Command.execute('TitleBar.handleMenuClick', 0, 4)
  const menuItem = Locator('#Menu-1 .MenuItem', { hasText: 'Split Down' })
  await expect(menuItem).toBeVisible()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright TitleBarMenuBar does not provide handleMenuClick at runtime
  await Command.execute('TitleBar.handleMenuClick', 1, 1)

  const groups = Locator('.EditorGroup')
  const firstGroup = groups.nth(0)
  const secondGroup = groups.nth(1)
  const firstGroupTab = firstGroup.locator('.MainTab[title$="split-down.txt"]')
  const secondGroupTabs = secondGroup.locator('.MainTab')
  const groupsContainer = Locator('.EditorGroupsContainer.EditorGroupsHorizontal')
  const sash = Locator('.Main .SashHorizontal')
  await expect(groups).toHaveCount(2)
  await expect(firstGroupTab).toBeVisible()
  await expect(secondGroupTabs).toHaveCount(0)
  await expect(groupsContainer).toHaveCount(1)
  await expect(sash).toHaveCount(1)
}
