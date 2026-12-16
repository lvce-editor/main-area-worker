import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-split-right-preserves-two-tabs'

export const test: Test = async ({ expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const files = [`${tmpDir}/split-right-two-1.ts`, `${tmpDir}/split-right-two-2.ts`]
  await FileSystem.setFiles(files.map((uri, index) => ({ content: `export const value = ${index}`, uri })))
  await Main.openUris(files)

  await Main.splitRight()

  const locator1 = Locator('.EditorGroup')
  await expect(locator1).toHaveCount(2)
  const locator2 = locator1.nth(0).locator('.MainTab')
  await expect(locator2).toHaveCount(2)
  const locator3 = locator1.nth(0).locator('.MainTab[title$="split-right-two-1.ts"]')
  await expect(locator3).toBeVisible()
  const locator4 = locator1.nth(0).locator('.MainTab[title$="split-right-two-2.ts"]')
  await expect(locator4).toBeVisible()
  const locator5 = locator1.nth(1).locator('.MainTab')
  await expect(locator5).toHaveCount(1)
  const locator6 = locator1.nth(1).locator('.MainTabSelected[title$="split-right-two-2.ts"]')
  await expect(locator6).toBeVisible()
}
