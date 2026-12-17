import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-split-right-10000-times'

// The scenario requires the integrated editor and workspace fixture.
export const skip = 1

const splitCount = 10_000

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const file1 = `${tmpDir}/file1.ts`

  await FileSystem.writeFile(file1, 'content1')
  await Workspace.setUri(tmpDir)

  await Main.openUri(file1)

  // Layout stress test: add empty groups. Split right would open a copy of the file in each of them.
  for (let i = 0; i < splitCount; i++) {
    await Command.execute('Main.newGroupRight')
  }

  const editorGroups = Locator('.EditorGroup')
  await expect(editorGroups).toHaveCount(splitCount + 1)
}
