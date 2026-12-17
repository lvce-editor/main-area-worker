import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-drag-tab-split-right'

export const test: Test = async ({ Command, DragAndDrop, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const first = `${tmpDir}/drag-tab-split-right-first.txt`
  const second = `${tmpDir}/drag-tab-split-right-second.txt`
  await FileSystem.setFiles([
    { content: 'first', uri: first },
    { content: 'second', uri: second },
  ])
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await Main.openUri(first)
  await Main.openUri(second)
  const dropId = await DragAndDrop.createDropSession([{ kind: 'string', type: 'text/uri-list', value: first }])

  const firstTab = Locator('.MainTab[title$="drag-tab-split-right-first.txt"]')
  await Command.execute('TestFrameWork.performAction', firstTab, 'dispatchEvent', { init: { bubbles: true, button: 0 }, type: 'mousedown' })
  await Command.execute('Main.handleDragOver', 10_000, 300)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Main.handleDrop', dropId)

  const groups = Locator('.EditorGroup')
  const leftGroup = groups.nth(0)
  const rightGroup = groups.nth(1)
  await expect(groups).toHaveCount(2)
  const leftGroupTabs = leftGroup.locator('.MainTab')
  await expect(leftGroupTabs).toHaveCount(1)
  const leftGroupSecondTab = leftGroup.locator('.MainTab[title$="drag-tab-split-right-second.txt"]')
  await expect(leftGroupSecondTab).toBeVisible()
  const rightGroupTabs = rightGroup.locator('.MainTab')
  await expect(rightGroupTabs).toHaveCount(1)
  const rightGroupFirstTab = rightGroup.locator('.MainTab[title$="drag-tab-split-right-first.txt"]')
  await expect(rightGroupFirstTab).toBeVisible()
}
