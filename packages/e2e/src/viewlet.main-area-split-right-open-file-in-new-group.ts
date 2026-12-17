import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-split-right-open-file-in-new-group'

export const test: Test = async ({ expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const file1 = `${tmpDir}/split-right-new-group-1.ts`
  const file2 = `${tmpDir}/split-right-new-group-2.ts`

  await FileSystem.setFiles([
    { content: 'one', uri: file1 },
    { content: 'two', uri: file2 },
  ])
  await Workspace.setUri(tmpDir)

  await Main.openUri(file1)
  await Main.splitRight()
  await Main.openUri(file2)

  const locator4 = Locator('.EditorGroup')
  const leftGroup = locator4.nth(0)
  const rightGroup = locator4.nth(1)
  const locator1 = leftGroup.locator('.MainTab')
  const leftSelectedTab = leftGroup.locator('.MainTabSelected[title$="split-right-new-group-1.ts"]')
  const locator2 = rightGroup.locator('.MainTab')
  const copiedTab = rightGroup.locator('.MainTab[title$="split-right-new-group-1.ts"]')
  const locator3 = rightGroup.locator('.MainTabSelected[title$="split-right-new-group-2.ts"]')
  await expect(locator4).toHaveCount(2)
  await expect(locator1).toHaveCount(1)
  await expect(leftSelectedTab).toBeVisible()
  await expect(locator2).toHaveCount(2)
  await expect(copiedTab).toBeVisible()
  await expect(locator3).toBeVisible()
}
