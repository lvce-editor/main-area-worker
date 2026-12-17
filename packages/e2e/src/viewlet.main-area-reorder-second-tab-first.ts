import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-reorder-second-tab-first'

export const test: Test = async ({ Command, DragAndDrop, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const first = `${tmpDir}/a.txt`
  const second = `${tmpDir}/b.txt`
  await FileSystem.setFiles([
    { content: 'first', uri: first },
    { content: 'second', uri: second },
  ])
  await Main.closeAllEditors()
  await Main.openUris([first, second])
  const dropId = await DragAndDrop.createDropSession([{ kind: 'string', type: 'text/uri-list', value: second }])
  const tabs = Locator('.MainTab')
  const firstTab = tabs.nth(0)
  const secondTab = tabs.nth(1)
  await expect(tabs).toHaveCount(2)
  const tabDropIndicator = Locator('.MainTab[style*="box-shadow"]')

  await Command.execute('TestFrameWork.performAction', secondTab, 'dispatchEvent', { init: { bubbles: true, button: 0 }, type: 'mousedown' })
  await Main.handleClickAction('', '')
  await Command.execute('Main.handleDragOver', 0, 10, '0', '0', 0, 100, 0)
  await Main.handleClickAction('', '')

  await expect(firstTab).toHaveAttribute('style', 'box-shadow: white 2px 0px 0px inset;')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Main.handleDrop', dropId)
  const firstTabTitle = firstTab.locator('.TabTitle')
  await expect(firstTabTitle).toHaveText('b.txt')
  const secondTabTitle = secondTab.locator('.TabTitle')
  await expect(secondTabTitle).toHaveText('a.txt')
  await expect(tabDropIndicator).toHaveCount(0)
}
