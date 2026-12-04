import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-empty-group-context-menu-open-file'
// The scenario requires the full editor layout and its editor groups.
export const skip = true

export const test: Test = async ({ Command, expect, FileSystem, Locator, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const testFile = `${tmpDir}/context-menu-open-file.ts`

  await FileSystem.writeFile(testFile, 'export const value = 1')
  await Workspace.setUri(tmpDir)

  await Command.execute('Main.handleContextMenu', '', 10, 10)
  await Command.execute('Viewlet.openWidget', 'QuickPick', 'file')

  const quickPickItem = Locator('.QuickPickItemLabel').nth(0)
  await expect(quickPickItem).toBeVisible()
  await expect(quickPickItem).toContainText('context-menu-open-file.ts')
}
