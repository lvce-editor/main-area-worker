import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-sash-resize-extension-detail'

const waitForNextFrame = async (): Promise<void> => {
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
}

export const test: Test = async ({ Command, expect, ExtensionDetail, Locator }) => {
  // arrange
  await Command.execute('Layout.handleResize', 1400, 720)
  await ExtensionDetail.open('builtin.theme-atom-one-dark')
  const aside = Locator('.ExtensionDetail .Aside')
  await expect(aside).toBeVisible()
  await Command.execute('Main.newGroupRight')
  await expect(aside).toBeVisible()

  const border = Locator('.Main .SashVertical .SashBorder')
  const pointer = { bubbles: true, button: 0, buttons: 1, clientY: 200, pointerId: 1, pointerType: 'mouse' }
  const dragSash = async (fromClientX: number, toClientX: number): Promise<void> => {
    await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', { init: { ...pointer, clientX: fromClientX }, type: 'pointerdown' })
    await waitForNextFrame()
    await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', { init: { ...pointer, clientX: toClientX }, type: 'pointermove' })
    await waitForNextFrame()
    await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', {
      init: { ...pointer, buttons: 0, clientX: toClientX },
      type: 'pointerup',
    })
    await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', { init: {}, type: 'lostpointercapture' })
    await waitForNextFrame()
  }
  await Command.execute('PointerCapture.mock')

  // act
  await dragSash(600, 350)

  // assert
  await expect(aside).toHaveCount(0)

  // act
  await dragSash(350, 600)

  // assert
  await expect(aside).toBeVisible()
  await Command.execute('PointerCapture.unmock')
}
