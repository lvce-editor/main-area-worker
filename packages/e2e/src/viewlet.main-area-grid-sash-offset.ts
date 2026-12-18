import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-grid-sash-offset'

const waitForNextFrame = async (): Promise<void> => {
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
}

const isClose = (actual: number, expected: number): boolean => {
  return Math.abs(actual - expected) <= 2
}

const assertClose = (actual: number, expected: number, message: string): void => {
  if (!isClose(actual, expected)) {
    throw new Error(`${message}: expected ${expected}, got ${actual}`)
  }
}

// A drag is applied after a worker round trip and a render, which can take more than one frame.
// Poll the layout until it settles instead of reading it once, then assert on the last values.
const pollLayout = async (read: () => Promise<readonly number[]>, isSettled: (values: readonly number[]) => boolean): Promise<readonly number[]> => {
  const deadline = Date.now() + 3000
  let values = await read()
  while (!isSettled(values) && Date.now() < deadline) {
    await waitForNextFrame()
    values = await read()
  }
  return values
}

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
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

  const getProperty = async (locator: unknown, key: string): Promise<number> => {
    const { actual } = await Command.execute('TestFrameWork.checkConditionError', 'toHaveJSProperty', locator, { key })
    return actual
  }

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

  const leftColumn = Locator('.Main > .EditorGroupsContainer > .EditorGroupsContainer').nth(0)
  const rightColumn = Locator('.Main > .EditorGroupsContainer > .EditorGroupsContainer').nth(1)
  const rootSash = Locator('.Main > .EditorGroupsContainer > .SashVertical')
  const leftNestedSash = leftColumn.locator('.SashHorizontal')
  const topLeftGroup = editorGroups.nth(0)
  const bottomLeftGroup = editorGroups.nth(1)
  const topRightGroup = editorGroups.nth(2)

  await Command.execute('PointerCapture.mock')

  // Dragging the column sash resizes the columns, keeping them aligned with the sash.
  const initialRootSashLeft = await getProperty(rootSash, 'offsetLeft')
  await drag(rootSash, { clientX: initialRootSashLeft, clientY: 100 }, { clientX: initialRootSashLeft - 80, clientY: 100 })
  const [rootSashLeft, leftColumnWidth, rightColumnLeft] = await pollLayout(
    async () => [
      await getProperty(rootSash, 'offsetLeft'),
      await getProperty(leftColumn, 'offsetWidth'),
      await getProperty(rightColumn, 'offsetLeft'),
    ],
    ([sashLeft, columnWidth, columnLeft]) =>
      isClose(sashLeft, initialRootSashLeft - 80) && isClose(columnWidth, sashLeft) && isClose(columnLeft, sashLeft),
  )
  assertClose(rootSashLeft, initialRootSashLeft - 80, 'root sash offset after drag')
  assertClose(leftColumnWidth, rootSashLeft, 'left column width')
  assertClose(rightColumnLeft, rootSashLeft, 'right column offset')

  // Dragging the left row sash down grows the top left group and shrinks the bottom left group.
  const initialTopLeftHeight = await getProperty(topLeftGroup, 'offsetHeight')
  const initialBottomLeftHeight = await getProperty(bottomLeftGroup, 'offsetHeight')
  const initialTopRightHeight = await getProperty(topRightGroup, 'offsetHeight')
  const initialNestedSashTop = await getProperty(leftNestedSash, 'offsetTop')
  await drag(leftNestedSash, { clientX: 100, clientY: initialNestedSashTop }, { clientX: 100, clientY: initialNestedSashTop + 100 })
  const [topLeftHeight, bottomLeftHeight, topRightHeight, nestedSashTop] = await pollLayout(
    async () => [
      await getProperty(topLeftGroup, 'offsetHeight'),
      await getProperty(bottomLeftGroup, 'offsetHeight'),
      await getProperty(topRightGroup, 'offsetHeight'),
      await getProperty(leftNestedSash, 'offsetTop'),
    ],
    ([topLeft, bottomLeft, topRight, sashTop]) =>
      isClose(topLeft, initialTopLeftHeight + 100) &&
      isClose(bottomLeft, initialBottomLeftHeight - 100) &&
      isClose(topRight, initialTopRightHeight) &&
      isClose(sashTop, initialNestedSashTop + 100),
  )
  assertClose(topLeftHeight, initialTopLeftHeight + 100, 'top left group height')
  assertClose(bottomLeftHeight, initialBottomLeftHeight - 100, 'bottom left group height')
  assertClose(topRightHeight, initialTopRightHeight, 'top right group height')
  assertClose(nestedSashTop, initialNestedSashTop + 100, 'left row sash offset')

  await Command.execute('PointerCapture.unmock')
}
