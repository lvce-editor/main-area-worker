import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-reorder-before-itself-noop'

export const test: Test = async ({ Command, DragAndDrop, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const names = ['before-self-a.txt', 'before-self-b.txt', 'before-self-c.txt']
  const files = names.map((name) => `${tmpDir}/${name}`)
  await FileSystem.setFiles(files.map((uri, index) => ({ content: String(index), uri })))
  await Main.closeAllEditors()
  await Main.openUris(files)
  const dropId = await DragAndDrop.createDropSession([{ kind: 'string', type: 'text/uri-list', value: files[1] }])
  const tabs = Locator('.MainTab')
  const tabTitles = names.map((_name, index) => Locator(`.MainTab[data-index="${index}"] .TabTitle`))

  await expect(tabs).toHaveCount(files.length)
  await Command.execute('TestFrameWork.performAction', tabs.nth(1), 'dispatchEvent', { init: { bubbles: true, button: 0 }, type: 'mousedown' })
  await Main.handleClickAction('', '')
  await Command.execute('Main.handleDragOver', 0, 10, '0', '1', 100, 100, 0)
  await Main.handleClickAction('', '')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Main.handleDrop', dropId)

  await expect(tabTitles[0]).toHaveText('before-self-a.txt')
  await expect(tabTitles[1]).toHaveText('before-self-b.txt')
  await expect(tabTitles[2]).toHaveText('before-self-c.txt')
}
