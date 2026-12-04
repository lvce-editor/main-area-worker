import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-copy-relative-path'

// The scenario requires the integrated editor and workspace fixture.
export const skip = true

export const test: Test = async ({ ClipBoard, expect, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await ClipBoard.enableMemoryClipBoard()
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  const testFile = `${tmpDir}/test-copy-relative-path.ts`
  const testContent = 'export const test = () => "hello"'
  await FileSystem.writeFile(testFile, testContent)
  await Main.openUri(testFile)
  const tab = Locator('.MainTab[title$="test-copy-relative-path.ts"]')
  await expect(tab).toBeVisible()

  // act - open tab context menu
  await Main.handleTabContextMenu(0, 0, 0)

  // assert - verify Copy Relative Path menu item is visible
  const copyRelativePathMenuItem = Locator('.MenuItem', { hasText: 'Copy Relative Path' })
  await expect(copyRelativePathMenuItem).toBeVisible()

  // act - execute copy relative path command
  await Main.copyRelativePath()

  // assert - verify clipboard contains the relative path
  await ClipBoard.shouldHaveText('test-copy-relative-path.ts')
}
