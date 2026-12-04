import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-open-webm-file'

// The scenario requires the integrated editor and workspace fixture.
export const skip = 1

export const test: Test = async ({ expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const testFile = `${tmpDir}/test.webm`
  await FileSystem.writeFile(testFile, '')

  await Main.openUri(testFile)

  const tab = Locator('.MainTab[title$="test.webm"]')
  await expect(tab).toBeVisible()

  const video = Locator('video').nth(0)
  await expect(video).toBeVisible()
}
