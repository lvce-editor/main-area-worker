import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-sash-vertical'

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
  await Main.splitDown()

  const sash = Locator('.Main .SashHorizontal')
  await expect(sash).toBeVisible()
  await expect(sash).toHaveCount(1)

  const border = sash.locator('.SashBorder')
  const pointerDown = { bubbles: true, button: 0, buttons: 1, clientX: 500, clientY: 1, pointerId: 1, pointerType: 'mouse' }
  const editorGroups = Locator('.EditorGroup')
  const firstGroup = editorGroups.nth(0)
  const secondGroup = editorGroups.nth(1)
  const getProperty = async (locator: unknown): Promise<number> => {
    const { actual } = await Command.execute('TestFrameWork.checkConditionError', 'toHaveJSProperty', locator, { key: 'clientHeight' })
    return actual
  }
  const initialFirstGroupHeight = await getProperty(firstGroup)
  const initialSecondGroupHeight = await getProperty(secondGroup)

  await Command.execute('PointerCapture.mock')
  await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', { init: pointerDown, type: 'pointerdown' })
  await waitForNextFrame()
  await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', {
    init: { ...pointerDown, clientY: 600 },
    type: 'pointermove',
  })
  await waitForNextFrame()
  await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', {
    init: { ...pointerDown, buttons: 0, clientY: 600 },
    type: 'pointerup',
  })
  await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', { init: {}, type: 'lostpointercapture' })
  await waitForNextFrame()

  const [resizedFirstGroupHeight, resizedSecondGroupHeight] = await pollLayout(
    async () => [await getProperty(firstGroup), await getProperty(secondGroup)],
    ([first, second]) => first !== initialFirstGroupHeight && second !== initialSecondGroupHeight,
  )
  if (resizedFirstGroupHeight === initialFirstGroupHeight || resizedSecondGroupHeight === initialSecondGroupHeight) {
    throw new Error(
      `Expected dragging the sash border to resize both editor groups: ${initialFirstGroupHeight} -> ${resizedFirstGroupHeight}, ${initialSecondGroupHeight} -> ${resizedSecondGroupHeight}`,
    )
  }

  await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', {
    init: { ...pointerDown, clientY: 600 },
    type: 'pointerdown',
  })
  await waitForNextFrame()
  await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', { init: { ...pointerDown, clientY: 1 }, type: 'pointermove' })
  await waitForNextFrame()
  await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', {
    init: { ...pointerDown, buttons: 0, clientY: 1 },
    type: 'pointerup',
  })
  await Command.execute('TestFrameWork.performAction', border, 'dispatchEvent', { init: {}, type: 'lostpointercapture' })
  await waitForNextFrame()

  const [restoredFirstGroupHeight] = await pollLayout(
    async () => [await getProperty(firstGroup)],
    ([first]) => first !== resizedFirstGroupHeight,
  )
  if (restoredFirstGroupHeight === resizedFirstGroupHeight) {
    throw new Error('Expected a second sash border drag to resize the editor groups again')
  }
  await Command.execute('PointerCapture.unmock')
}
