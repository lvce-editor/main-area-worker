import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-restore-closed-tab-three-groups'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const file1 = `${tmpDir}/restore-groups-1.ts`
  const file2 = `${tmpDir}/restore-groups-2.ts`
  const file3 = `${tmpDir}/restore-groups-3.ts`

  await FileSystem.setFiles([
    { content: 'one', uri: file1 },
    { content: 'two', uri: file2 },
    { content: 'three', uri: file3 },
  ])
  await Workspace.setUri(tmpDir)

  await Main.openUri(file1)
  await Command.execute('Main.newGroupRight')
  await Main.openUri(file2)
  await Command.execute('Main.newGroupRight')
  await Main.openUri(file3)

  await Main.selectTab(1, 0)
  await Main.closeActiveEditor()
  await Command.execute('Main.handleClickAction', 'restore-closed-tab')

  const editorGroups = Locator('.EditorGroup')
  await expect(editorGroups).toHaveCount(3)
  const tab1 = Locator('.MainTab[title$="restore-groups-1.ts"]')
  await expect(tab1).toBeVisible()
  const tab2 = Locator('.MainTab[title$="restore-groups-2.ts"]')
  await expect(tab2).toBeVisible()
  const tab3 = Locator('.MainTab[title$="restore-groups-3.ts"]')
  await expect(tab3).toBeVisible()
}
