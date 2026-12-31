import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-editor-layout-menu-two-columns'
// The WebKit run skips this editor group and tab interaction.
export const skip = ['webkit'] as const

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, TitleBarMenuBar }) => {
  await Main.closeAllEditors()
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/two-columns.txt`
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
  const matchingMenuItems = Locator('#Menu-1 .MenuItem', { hasText: 'Two Columns' })
  const menuItem = matchingMenuItems.nth(0)
  await expect(menuItem).toBeVisible()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright TitleBarMenuBar does not provide handleMenuClick at runtime
  await Command.execute('TitleBar.handleMenuClick', 1, 9)

  const { actual: width } = await Command.execute<{ readonly actual: number }>(
    'TestFrameWork.checkConditionError',
    'toHaveJSProperty',
    Locator('.Main'),
    { key: 'clientWidth' },
  )
  const groups = Locator('.EditorGroup')
  const firstGroup = groups.nth(0)
  const secondGroup = groups.nth(1)
  const firstGroupTab = firstGroup.locator('.MainTab[title$="two-columns.txt"]')
  const groupsContainer = Locator('.EditorGroupsContainer.EditorGroupsVertical')
  const sash = Locator('.Main .SashVertical')
  await expect(groupsContainer).toHaveCSS('width', `${width}px`)
  await expect(groups).toHaveCount(2)
  await expect(firstGroup).toHaveAttribute('style', null)
  await expect(firstGroup).toHaveCSS('width', `${width * 0.5}px`)
  await expect(firstGroupTab).toBeVisible()
  await expect(secondGroup).toHaveAttribute('style', null)
  await expect(secondGroup).toHaveCSS('width', `${width * 0.5}px`)
  await expect(groupsContainer).toHaveCount(1)
  await expect(sash).toHaveCount(1)
}
