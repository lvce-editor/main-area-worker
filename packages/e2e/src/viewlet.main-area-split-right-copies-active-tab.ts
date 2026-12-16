import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-split-right-copies-active-tab'

export const test: Test = async ({ expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  const file1 = `${tmpDir}/split-right-copy-1.ts`
  const file2 = `${tmpDir}/split-right-copy-2.ts`

  await FileSystem.setFiles([
    { content: 'one', uri: file1 },
    { content: 'two', uri: file2 },
  ])
  await Main.openUri(file1)
  await Main.openUri(file2)

  await Main.splitRight()

  const groups = Locator('.EditorGroup')
  const sashes = Locator('.Main .SashVertical')
  const leftGroup = groups.nth(0)
  const rightGroup = groups.nth(1)
  const leftTabs = leftGroup.locator('.MainTab')
  const rightTabs = rightGroup.locator('.MainTab')
  const copiedTab = rightGroup.locator('.MainTabSelected[title$="split-right-copy-2.ts"]')
  const editors = Locator('.Editor')
  const leftEditor = editors.nth(0)
  const rightEditor = editors.nth(1)
  await expect(groups).toHaveCount(2)
  await expect(sashes).toHaveCount(1)
  await expect(leftTabs).toHaveCount(2)
  await expect(rightTabs).toHaveCount(1)
  await expect(copiedTab).toBeVisible()
  await expect(editors).toHaveCount(2)
  await expect(leftEditor).toHaveText('two')
  await expect(rightEditor).toHaveText('two')
}
