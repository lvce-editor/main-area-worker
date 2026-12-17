import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-restore-closed-tab-recreate-group'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const fileLeft = `${tmpDir}/restore-left.ts`
  const fileRight = `${tmpDir}/restore-right.ts`

  await FileSystem.setFiles([
    { content: 'left', uri: fileLeft },
    { content: 'right', uri: fileRight },
  ])
  await Workspace.setUri(tmpDir)

  await Main.openUri(fileLeft)
  await Command.execute('Main.newGroupRight')

  await Main.openUri(fileRight)
  await Main.selectTab(0, 0)
  await Main.closeActiveEditor()
  await Command.execute('Main.handleClickAction', 'restore-closed-tab')

  const editorGroups = Locator('.EditorGroup')
  await expect(editorGroups).toHaveCount(2)
  const leftTab = Locator('.MainTab[title$="restore-left.ts"]')
  await expect(leftTab).toBeVisible()
  const rightTab = Locator('.MainTab[title$="restore-right.ts"]')
  await expect(rightTab).toBeVisible()
}
