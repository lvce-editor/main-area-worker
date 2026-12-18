import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-reorder-modified-tab-becomes-active'

export const test: Test = async ({ Command, DragAndDrop, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const names = ['modified-inactive-a.txt', 'modified-inactive-b.txt', 'modified-inactive-c.txt']
  const files = names.map((name) => `${tmpDir}/${name}`)
  await FileSystem.setFiles(files.map((uri, index) => ({ content: String(index), uri })))
  await Main.closeAllEditors()
  await Main.openUris(files)
  await Main.handleModifiedStatusChange(files[0], true)
  const dropId = await DragAndDrop.createDropSession([{ kind: 'string', type: 'text/uri-list', value: files[0] }])
  const tabs = Locator('.MainTab')
  const tabTitles = names.map((_name, index) => Locator(`.MainTab[data-index="${index}"] .TabTitle`))

  await expect(tabs).toHaveCount(files.length)
  await Command.execute('TestFrameWork.performAction', tabs.nth(0), 'dispatchEvent', { init: { bubbles: true, button: 0 }, type: 'mousedown' })
  await Command.execute('TestFrameWork.performAction', Locator('.MainTabs'), 'dispatchEvent', {
    init: { bubbles: true, clientX: 10_000, clientY: 10 },
    type: 'dragover',
  })
  await Main.handleClickAction('', '')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Main.handleDrop', dropId)

  await expect(tabTitles[0]).toHaveText('modified-inactive-b.txt')
  await expect(tabTitles[1]).toHaveText('modified-inactive-c.txt')
  await expect(tabTitles[2]).toHaveText('modified-inactive-a.txt')
  const selectedModifiedTab = Locator('.MainTabModified.MainTabSelected[title$="modified-inactive-a.txt"]')
  await expect(selectedModifiedTab).toBeVisible()
}
