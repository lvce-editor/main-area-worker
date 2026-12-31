import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-editor-layout-flip-three-columns'

export const test: Test = async ({ Command, expect, Locator, Main }) => {
  await Main.closeAllEditors()
  await Command.execute('Main.setEditorLayoutThreeColumns')
  const groups = Locator('.EditorGroup')
  const { actual: width } = await Command.execute<{ readonly actual: number }>(
    'TestFrameWork.checkConditionError',
    'toHaveJSProperty',
    Locator('.Main'),
    { key: 'clientWidth' },
  )
  const { actual: height } = await Command.execute<{ readonly actual: number }>(
    'TestFrameWork.checkConditionError',
    'toHaveJSProperty',
    Locator('.Main'),
    { key: 'clientHeight' },
  )
  for (let flip = 0; flip < 4; flip++) {
    await Command.execute('Main.flipEditorLayout')
    const horizontal = flip % 2 === 1
    await expect(groups).toHaveCount(3)
    for (let index = 0; index < 3; index++) {
      const group = groups.nth(index)
      await expect(group).toHaveJSProperty('clientWidth', Math.round(horizontal ? width / 3 : width))
      await expect(group).toHaveJSProperty('clientHeight', Math.round(horizontal ? height : height / 3))
    }
    const sashes = Locator('.Main .Sash')
    await expect(sashes).toHaveCount(2)
  }
}
