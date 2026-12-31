import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-sash-horizontal'

const waitForNextFrame = async (): Promise<void> => {
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
}

// The main area worker keeps every group at least this large, so the drags below end at this size.
const minGroupWidthPx = 250

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const file1 = `${tmpDir}/file1.ts`
  const file2 = `${tmpDir}/file2.ts`

  await FileSystem.setFiles([
    { content: 'content1', uri: file1 },
    { content: 'content2', uri: file2 },
  ])

  await Main.openUri(file1)
  await Main.splitRight()

  const sash = Locator('.Main .SashVertical')
  await expect(sash).toBeVisible()
  await expect(sash).toHaveCount(1)

  const border = sash.locator('.SashBorder')
  const pointerDown = { bubbles: true, button: 0, buttons: 1, clientX: 1, clientY: 200, pointerId: 1, pointerType: 'mouse' }
  const editorGroups = Locator('.EditorGroup')
  const firstGroup = editorGroups.nth(0)
  const secondGroup = editorGroups.nth(1)
  const { actual: initialFirstGroupWidth } = await Command.execute<{ readonly actual: number }>(
    'TestFrameWork.checkConditionError',
    'toHaveJSProperty',
    firstGroup,
    {
      key: 'clientWidth',
    },
  )
  const { actual: initialSecondGroupWidth } = await Command.execute<{ readonly actual: number }>(
    'TestFrameWork.checkConditionError',
    'toHaveJSProperty',
    secondGroup,
    {
      key: 'clientWidth',
    },
  )

  await Command.execute('PointerCapture.mock')
  await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', { init: pointerDown, type: 'pointerdown' })
  await waitForNextFrame()
  await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', {
    init: { ...pointerDown, clientX: 900 },
    type: 'pointermove',
  })
  await waitForNextFrame()
  await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', {
    init: { ...pointerDown, buttons: 0, clientX: 900 },
    type: 'pointerup',
  })
  await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', { init: {}, type: 'lostpointercapture' })
  await waitForNextFrame()
  // The drag is rendered after a worker round trip, which can take more than one frame.
  // Wait until the shrinking group reached its minimum width; both groups change in the same render.
  await expect(secondGroup).toHaveJSProperty('clientWidth', minGroupWidthPx)

  const { actual: resizedFirstGroupWidth } = await Command.execute<{ readonly actual: number }>(
    'TestFrameWork.checkConditionError',
    'toHaveJSProperty',
    firstGroup,
    {
      key: 'clientWidth',
    },
  )
  const { actual: resizedSecondGroupWidth } = await Command.execute<{ readonly actual: number }>(
    'TestFrameWork.checkConditionError',
    'toHaveJSProperty',
    secondGroup,
    {
      key: 'clientWidth',
    },
  )
  if (resizedFirstGroupWidth === initialFirstGroupWidth || resizedSecondGroupWidth === initialSecondGroupWidth) {
    throw new Error(
      `Expected dragging the sash border to resize both editor groups: ${initialFirstGroupWidth} -> ${resizedFirstGroupWidth}, ${initialSecondGroupWidth} -> ${resizedSecondGroupWidth}`,
    )
  }

  await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', {
    init: { ...pointerDown, clientX: 900 },
    type: 'pointerdown',
  })
  await waitForNextFrame()
  await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', { init: { ...pointerDown, clientX: 1 }, type: 'pointermove' })
  await waitForNextFrame()
  await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', {
    init: { ...pointerDown, buttons: 0, clientX: 1 },
    type: 'pointerup',
  })
  await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', { init: {}, type: 'lostpointercapture' })
  await waitForNextFrame()
  await expect(firstGroup).toHaveJSProperty('clientWidth', minGroupWidthPx)

  const { actual: restoredFirstGroupWidth } = await Command.execute<{ readonly actual: number }>(
    'TestFrameWork.checkConditionError',
    'toHaveJSProperty',
    firstGroup,
    {
      key: 'clientWidth',
    },
  )
  if (restoredFirstGroupWidth === resizedFirstGroupWidth) {
    throw new Error('Expected a second sash border drag to resize the editor groups again')
  }
  await Command.execute('PointerCapture.unmock')
}
