import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-drag-only-tab-split-right'

export const test: Test = async ({ Command, DragAndDrop, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/drag-only-tab-split-right.txt`
  await FileSystem.writeFile(file, 'content')
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await Main.openUri(file)
  const dropId = await DragAndDrop.createDropSession([{ kind: 'string', type: 'text/uri-list', value: file }])

  const tab = Locator('.MainTab[title$="drag-only-tab-split-right.txt"]')
  await Command.execute('TestFrameWork.performAction', tab, 'dispatchEvent', { init: { bubbles: true, button: 0 }, type: 'mousedown' })
  await Command.execute('Main.handleDragOver', 10_000, 300)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Main.handleDrop', dropId)

  const groups = Locator('.EditorGroup')
  const group = groups.nth(0)
  await expect(groups).toHaveCount(1)
  const groupTabs = group.locator('.MainTab')
  await expect(groupTabs).toHaveCount(1)
  const groupTab = group.locator('.MainTab[title$="drag-only-tab-split-right.txt"]')
  await expect(groupTab).toBeVisible()
}
