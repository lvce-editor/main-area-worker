import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-drop-bottom-tab-resizes-editor'

export const test: Test = async ({ Command, DragAndDrop, expect, FileSystem, Locator, Main }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  const topFile = `${tmpDir}/drop-resize-top.txt`
  const bottomFile = `${tmpDir}/drop-resize-bottom.txt`
  const lines = Array.from({ length: 100 }, (_, index) => `line ${index + 1}`).join('\n')
  await FileSystem.setFiles([
    { content: 'top', uri: topFile },
    { content: lines, uri: bottomFile },
  ])
  await Main.closeAllEditors()
  await Main.openUri(topFile)
  await Main.splitDown()
  await Main.openUri(bottomFile)
  const upperRow = Locator('.EditorRow', { hasText: 'line 8' })
  const lowerRow = Locator('.EditorRow', { hasText: 'line 22' })
  await expect(upperRow).toBeVisible()
  await expect(lowerRow).toHaveCount(0)
  const dropId = await DragAndDrop.createDropSession([{ kind: 'string', type: 'text/uri-list', value: bottomFile }])
  const bottomTab = Locator('.MainTab[title$="drop-resize-bottom.txt"]')
  await Command.execute('TestFrameWork.performAction', bottomTab, 'dispatchEvent', {
    init: { bubbles: true, button: 0 },
    type: 'mousedown',
  })

  // act
  await Command.execute('Main.handleDragOver', 90, 10, '0', '0', 0, 100, 0)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Main.handleDrop', dropId)

  // assert
  const groups = Locator('.EditorGroup')
  const selectedBottomTab = Locator('.MainTabSelected[title$="drop-resize-bottom.txt"]')
  await expect(groups).toHaveCount(1)
  await expect(selectedBottomTab).toBeVisible()
  await expect(lowerRow).toBeVisible()
}
