import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-split-sequence-right-down-right'

export const test: Test = async ({ expect, Locator, Main }) => {
  await Main.splitRight()
  await Main.splitDown()
  await Main.splitRight()

  const editorGroups = Locator('.EditorGroup')
  const horizontalSashes = Locator('.Main .SashHorizontal')
  const verticalSashes = Locator('.Main .SashVertical')
  await expect(editorGroups).toHaveCount(3)
  await expect(horizontalSashes).toHaveCount(1)
  await expect(verticalSashes).toHaveCount(1)
}
