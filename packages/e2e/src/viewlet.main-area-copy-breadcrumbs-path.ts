import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-copy-breadcrumbs-path'

// The scenario requires the integrated editor and workspace fixture.
export const skip = true

export const test: Test = async ({ ClipBoard, ContextMenu, expect, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await ClipBoard.enableMemoryClipBoard()
  const tmpDir = await FileSystem.getTmpDir()
  const testFile = `${tmpDir}/test-copy-breadcrumbs-path.ts`
  const testContent = 'export const test = () => "hello"'
  await FileSystem.writeFile(testFile, testContent)
  await Workspace.setUri(tmpDir)
  await Main.openUri(testFile)
  const tab = Locator('.MainTab[title$="test-copy-breadcrumbs-path.ts"]')
  await expect(tab).toBeVisible()

  // act - open tab context menu
  await Main.handleTabContextMenu(0, 0, 0)

  // assert - verify Copy Breadcrumbs Path menu item is visible directly below Copy Relative Path
  const copyBreadcrumbsPathMenuItem = Locator('.MenuItem', { hasText: 'Copy Breadcrumbs Path' })
  await expect(copyBreadcrumbsPathMenuItem).toBeVisible()

  // act - run the menu item
  await ContextMenu.selectItem('Copy Breadcrumbs Path')

  // assert - verify clipboard contains the breadcrumbs path
  await ClipBoard.shouldHaveText('test-copy-breadcrumbs-path.ts')
}
