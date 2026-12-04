import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-empty-group-context-menu'

// The scenario requires the full editor layout and its editor groups.
export const skip = 1

export const test: Test = async ({ Command, expect, FileSystem, Locator, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)

  await Command.execute('Main.handleContextMenu', '', 10, 10)

  const newTextFileMenuItem = Locator('.MenuItem', { hasText: 'New Text File' })
  const openFileMenuItem = Locator('.MenuItem', { hasText: 'Open File' })
  const splitUpMenuItem = Locator('.MenuItem', { hasText: 'Split Up' })
  const splitDownMenuItem = Locator('.MenuItem', { hasText: 'Split Down' })
  const splitLeftMenuItem = Locator('.MenuItem', { hasText: 'Split Left' })
  const splitRightMenuItem = Locator('.MenuItem', { hasText: 'Split Right' })
  const closeEditorGroupMenuItem = Locator('.MenuItem', { hasText: 'Close Editor Group' })
  await expect(newTextFileMenuItem).toBeVisible()
  await expect(openFileMenuItem).toBeVisible()
  await expect(splitUpMenuItem).toBeVisible()
  await expect(splitDownMenuItem).toBeVisible()
  await expect(splitLeftMenuItem).toBeVisible()
  await expect(splitRightMenuItem).toBeVisible()
  await expect(closeEditorGroupMenuItem).toHaveCount(0)
}
