import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-open-editor-split-vertical'

export const test: Test = async ({ expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const file1 = `${tmpDir}/file1.ts`
  const file2 = `${tmpDir}/file2.ts`
  const file3 = `${tmpDir}/file3.ts`

  await FileSystem.setFiles([
    { content: 'content1', uri: file1 },
    { content: 'content2', uri: file2 },
    { content: 'content3', uri: file3 },
  ])
  await Workspace.setUri(tmpDir)

  await Main.openUri(file1)

  await Main.splitRight()

  const editorGroups = Locator('.EditorGroup')
  await expect(editorGroups).toHaveCount(2)
  const editorGroupHeaders = Locator('.EditorGroupHeader')
  await expect(editorGroupHeaders).toHaveCount(2)
  const mainTabs = Locator('.MainTabs')
  await expect(mainTabs).toHaveCount(2)
  const copiedTabs = Locator('.MainTab[title$="file1.ts"]')
  await expect(copiedTabs).toHaveCount(2)
  const editorGroupsContainer = Locator('.EditorGroupsContainer.EditorGroupsVertical')
  await expect(editorGroupsContainer).toHaveCount(1)
}
