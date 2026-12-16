import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-drag-highlight-child-drag-leave'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/a.txt`
  await FileSystem.setFiles([{ content: 'first line\nsecond line\nthird line', uri: file }])
  await Main.closeAllEditors()
  await Main.openUris([file])
  const dragOverlay = Locator('.DragOverlay')

  await Command.execute('Main.handleDragOver', 500, 300)
  await Main.handleClickAction('', '')
  await expect(dragOverlay).toBeVisible()

  // moving between child elements inside the main area fires a bubbling dragleave
  await Command.execute('Main.handleDragLeave', 500, 300)
  await Main.handleClickAction('', '')
  await expect(dragOverlay).toBeVisible()

  // leaving the main area hides the overlay
  await Command.execute('Main.handleDragLeave', 0, 0)
  await Main.handleClickAction('', '')
  await expect(dragOverlay).toBeHidden()
}
