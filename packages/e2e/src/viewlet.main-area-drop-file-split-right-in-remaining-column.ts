import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-drop-file-split-right-in-remaining-column'

export const test: Test = async ({ Command, DragAndDrop, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const top = `${tmpDir}/remaining-column-top.txt`
  const bottom = `${tmpDir}/remaining-column-bottom.txt`
  const right = `${tmpDir}/remaining-column-right.txt`
  const dropped = `${tmpDir}/remaining-column-dropped.txt`
  await FileSystem.setFiles([
    { content: 'top', uri: top },
    { content: 'bottom', uri: bottom },
    { content: 'right', uri: right },
    { content: 'dropped', uri: dropped },
  ])
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await Main.openUri(top)
  const rightDropId = await DragAndDrop.createDropSession([{ kind: 'string', type: 'text/uri-list', value: right }])
  await Command.execute('Main.handleDragOver', 10_000, 300)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Main.handleDrop', rightDropId)
  await Main.selectTab(0, 0)
  await Main.splitDown()
  await Main.openUri(bottom)
  const groups = Locator('.EditorGroup')
  await expect(groups).toHaveCount(3)

  // Closing the right column leaves two rows that still belong to the former left column.
  await Main.handleClickCloseTab('2', '0')
  await expect(groups).toHaveCount(2)

  const droppedDropId = await DragAndDrop.createDropSession([{ kind: 'string', type: 'text/uri-list', value: dropped }])
  await Command.execute('Main.handleDragOver', 10_000, 0)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Main.handleDrop', droppedDropId)

  await expect(groups).toHaveCount(3)
  const topGroup = groups.nth(0)
  const droppedGroup = groups.nth(1)
  const bottomGroup = groups.nth(2)
  const topTab = topGroup.locator('.MainTab[title$="remaining-column-top.txt"]')
  const droppedTab = droppedGroup.locator('.MainTab[title$="remaining-column-dropped.txt"]')
  const bottomTab = bottomGroup.locator('.MainTab[title$="remaining-column-bottom.txt"]')
  const verticalSash = Locator('.Main .SashVertical')
  const horizontalSash = Locator('.Main .SashHorizontal')
  await expect(topTab).toBeVisible()
  await expect(droppedTab).toBeVisible()
  await expect(bottomTab).toBeVisible()
  await expect(verticalSash).toHaveCount(1)
  await expect(horizontalSash).toHaveCount(1)
}
