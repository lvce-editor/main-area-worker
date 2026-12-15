import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-split-resize-extension-detail'

export const test: Test = async ({ Command, expect, ExtensionDetail, Locator, Main }) => {
  // arrange
  await Command.execute('Layout.handleResize', 1200, 720)
  await ExtensionDetail.open('builtin.theme-atom-one-dark')
  const aside = Locator('.ExtensionDetail .Aside')
  await expect(aside).toBeVisible()

  // act
  await Main.splitRight()

  // assert
  await expect(aside).toHaveCount(0)
}
