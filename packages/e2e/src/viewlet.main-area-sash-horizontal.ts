import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-sash-horizontal'

const waitForNextFrame = async (): Promise<void> => {
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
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
  const getProperty = async (locator: unknown): Promise<number> => {
    const { actual } = await Command.execute('TestFrameWork.checkConditionError', 'toHaveJSProperty', locator, { key: 'clientWidth' })
    return actual
  }
  const initialFirstGroupWidth = await getProperty(firstGroup)
  const initialSecondGroupWidth = await getProperty(secondGroup)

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

  const [resizedFirstGroupWidth, resizedSecondGroupWidth] = await pollLayout(
    async () => [await getProperty(firstGroup), await getProperty(secondGroup)],
    ([first, second]) => first !== initialFirstGroupWidth && second !== initialSecondGroupWidth,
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

  const [restoredFirstGroupWidth] = await pollLayout(
    async () => [await getProperty(firstGroup)],
    ([first]) => first !== resizedFirstGroupWidth,
  )
  if (restoredFirstGroupWidth === resizedFirstGroupWidth) {
    throw new Error('Expected a second sash border drag to resize the editor groups again')
  }
  await Command.execute('PointerCapture.unmock')
}
