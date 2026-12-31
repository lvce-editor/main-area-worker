import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-editor-layout-menu-flip-layout'
// The WebKit run skips this editor group and tab interaction.
export const skip = ['webkit'] as const

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, TitleBarMenuBar }) => {
  await Main.closeAllEditors()
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/flip-layout.txt`
  await FileSystem.writeFile(file, 'editor layout menu test')
  await Main.openUri(file)
  await Command.execute('Main.newGroupRight')
  const second = `${tmpDir}/flip-layout-second.txt`
  await FileSystem.writeFile(second, 'second editor')
  await Main.openUri(second)
  const editors = Locator('.Editor')
  await expect(editors).toHaveCount(2)

  await TitleBarMenuBar.focus()
  await TitleBarMenuBar.handleKeyArrowRight()
  await TitleBarMenuBar.handleKeyArrowRight()
  await TitleBarMenuBar.handleKeyArrowRight()
  await TitleBarMenuBar.handleKeyArrowDown()
  const editorLayoutMenuItem = Locator('#Menu-0 .MenuItem', { hasText: 'Editor Layout' })
  await expect(editorLayoutMenuItem).toBeVisible()
  // Exercise the rendered menu: the page object has no submenu click API.
  await Command.execute('TestFrameWork.performAction', editorLayoutMenuItem, 'click', { bubbles: true, button: 0, cancable: true, detail: 1 })
  const menuItem = Locator('#Menu-1 .MenuItem', { hasText: 'Flip Layout' })
  await expect(menuItem).toBeVisible()
  // Keep selection on the same DOM event path that opened this submenu.
  await Command.execute('TestFrameWork.performAction', menuItem, 'click', { bubbles: true, button: 0, cancable: true, detail: 1 })

  const { actual: height } = await Command.execute<{ readonly actual: number }>(
    'TestFrameWork.checkConditionError',
    'toHaveJSProperty',
    Locator('.Main'),
    { key: 'clientHeight' },
  )
  const { actual: width } = await Command.execute<{ readonly actual: number }>(
    'TestFrameWork.checkConditionError',
    'toHaveJSProperty',
    Locator('.Main'),
    { key: 'clientWidth' },
  )
  const group = Locator('.EditorGroup')
  const tab = group.locator('.MainTab[title$="flip-layout.txt"]')
  await expect(group).toHaveCount(2)
  const firstGroup = group.nth(0)
  await expect(firstGroup).toHaveJSProperty('clientWidth', width)
  await expect(firstGroup).toHaveJSProperty('clientHeight', Math.round(height / 2))
  const secondGroup = group.nth(1)
  await expect(secondGroup).toHaveJSProperty('clientWidth', width)
  await expect(secondGroup).toHaveJSProperty('clientHeight', Math.round(height / 2))
  const secondTab = group.nth(1).locator('.MainTab[title$="flip-layout-second.txt"]')
  await expect(secondTab).toBeVisible()
  await expect(tab).toBeVisible()
}
