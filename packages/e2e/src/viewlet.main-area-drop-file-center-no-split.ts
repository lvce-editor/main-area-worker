import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-drop-file-center-no-split'

export const test: Test = async ({ Command, DragAndDrop, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const original = `${tmpDir}/drop-center-original.txt`
  const dropped = `${tmpDir}/drop-center-dropped.txt`
  await FileSystem.setFiles([
    { content: 'original', uri: original },
    { content: 'dropped', uri: dropped },
  ])
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await Main.openUri(original)
  const dropId = await DragAndDrop.createDropSession([{ kind: 'string', type: 'text/uri-list', value: dropped }])

  await Command.execute('Main.handleDragOver', 500, 300)
  await Main.handleClickAction('', '')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Main.handleDrop', dropId)

  const groups = Locator('.EditorGroup')
  const group = groups.nth(0)
  await expect(groups).toHaveCount(1)
  const groupOriginalTab = group.locator('.MainTab[title$="drop-center-original.txt"]')
  await expect(groupOriginalTab).toBeVisible()
  const groupDroppedTab = group.locator('.MainTab[title$="drop-center-dropped.txt"]')
  await expect(groupDroppedTab).toBeVisible()
}
