import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-grid-sash-offset'

const waitForNextFrame = async (): Promise<void> => {
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
}

const assertClose = (actual: number, expected: number, message: string): void => {
  if (Math.abs(actual - expected) > 2) {
    throw new Error(`${message}: expected ${expected}, got ${actual}`)
  }
}

export const test: Test = async ({ Command, Dom, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const file1 = `${tmpDir}/file1.ts`
  await FileSystem.setFiles([{ content: 'content1', uri: file1 }])

  // Manually create a 2x2 grid: two columns, each split into two rows.
  await Main.openUri(file1)
  await Main.splitRight()
  await Main.splitDown()
  await Main.selectTab(0, 0)
  await Main.splitDown()

  const editorGroups = Locator('.Main .EditorGroup')
  await expect(editorGroups).toHaveCount(4)
  const sashCorner = Locator('.Main .SashCorner')
  await expect(sashCorner).toHaveCount(1)

  const drag = async (sash: unknown, start: { clientX: number; clientY: number }, end: { clientX: number; clientY: number }): Promise<void> => {
    const border = (sash as { locator: (selector: string) => unknown }).locator('.SashBorder')
    const pointerDown = { bubbles: true, button: 0, buttons: 1, pointerId: 1, pointerType: 'mouse', ...start }
    await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', { init: pointerDown, type: 'pointerdown' })
    await waitForNextFrame()
    await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', { init: { ...pointerDown, ...end }, type: 'pointermove' })
    await waitForNextFrame()
    await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', { init: { ...pointerDown, ...end, buttons: 0 }, type: 'pointerup' })
    await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', { init: {}, type: 'lostpointercapture' })
    await waitForNextFrame()
  }

  const editorColumns = Locator('.Main > .EditorGroupsContainer > .EditorGroupsContainer')
  await expect(editorColumns).toHaveCount(2)
  const leftColumn = editorColumns.nth(0)
  const rightColumn = editorColumns.nth(1)
  const rootSash = Locator('.Main > .EditorGroupsContainer > .SashVertical')
  const leftNestedSash = leftColumn.locator('.SashHorizontal')
  const topLeftGroup = editorGroups.nth(0)
  const bottomLeftGroup = editorGroups.nth(1)
  const topRightGroup = editorGroups.nth(2)

  await Command.execute('PointerCapture.mock')

  // Dragging the column sash resizes the columns, keeping them aligned with the sash.
  const initialRootSashLeft = await Dom.getElementX(rootSash)
  await drag(rootSash, { clientX: initialRootSashLeft, clientY: 100 }, { clientX: initialRootSashLeft - 80, clientY: 100 })
  // The drag is rendered after a worker round trip, which can take more than one frame.
  // Wait until the sash follows the pointer; the groups are updated in the same render.
  await expect(rootSash).toHaveJSProperty('offsetLeft', initialRootSashLeft - 80)
  const rootSashLeft = await Dom.getElementX(rootSash)
  assertClose(rootSashLeft, initialRootSashLeft - 80, 'root sash offset after drag')
  assertClose(await Dom.getElementWidth(leftColumn), rootSashLeft, 'left column width')
  assertClose(await Dom.getElementX(rightColumn), rootSashLeft, 'right column offset')

  // Dragging the left row sash down grows the top left group and shrinks the bottom left group.
  const initialTopLeftHeight = await Dom.getElementHeight(topLeftGroup)
  const initialBottomLeftHeight = await Dom.getElementHeight(bottomLeftGroup)
  const initialTopRightHeight = await Dom.getElementHeight(topRightGroup)
  const initialNestedSashTop = await Dom.getElementY(leftNestedSash)
  await drag(leftNestedSash, { clientX: 100, clientY: initialNestedSashTop }, { clientX: 100, clientY: initialNestedSashTop + 100 })
  // Group sizes are rounded percentages: the shrinking group lands exactly on the drag distance,
  // while the growing group and the sash can be one pixel off, which assertClose tolerates.
  await expect(bottomLeftGroup).toHaveJSProperty('offsetHeight', initialBottomLeftHeight - 100)
  assertClose(await Dom.getElementHeight(topLeftGroup), initialTopLeftHeight + 100, 'top left group height')
  assertClose(await Dom.getElementHeight(bottomLeftGroup), initialBottomLeftHeight - 100, 'bottom left group height')
  assertClose(await Dom.getElementHeight(topRightGroup), initialTopRightHeight, 'top right group height')
  assertClose(await Dom.getElementY(leftNestedSash), initialNestedSashTop + 100, 'left row sash offset')

  await Command.execute('PointerCapture.unmock')
}
