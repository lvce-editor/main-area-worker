import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-close-bottom-right-restores-equal-rows'
// The WebKit run skips this editor group and tab interaction.
export const skip = ['webkit'] as const

const clickEventInit = { bubbles: true } as unknown as string

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  const topFile = `${tmpDir}/top.ts`
  const bottomFile = `${tmpDir}/bottom.ts`
  await FileSystem.setFiles([
    { content: 'top', uri: topFile },
    { content: 'bottom', uri: bottomFile },
  ])

  await Main.openUri(topFile)
  await Main.splitDown()
  await Main.openUri(bottomFile)
  await Command.execute('Main.newGroupRight')

  const { actual: height } = await Command.execute<{ readonly actual: number }>(
    'TestFrameWork.checkConditionError',
    'toHaveJSProperty',
    Locator('.Main'),
    { key: 'clientHeight' },
  )
  const groups = Locator('.EditorGroup')
  const firstGroup = groups.nth(0)
  const secondGroup = groups.nth(1)
  const horizontalContainers = Locator('.EditorGroupsContainer.EditorGroupsHorizontal')
  const verticalContainers = Locator('.EditorGroupsContainer.EditorGroupsVertical')
  const horizontalSashes = Locator('.Main .SashHorizontal')
  const verticalSashes = Locator('.Main .SashVertical')
  await expect(groups).toHaveCount(3)
  await Command.execute('TestFrameWork.performAction', groups.nth(2).locator('.EmptyGroupCloseButton'), 'dispatchEvent', {
    init: clickEventInit,
    type: 'click',
  })
  await Main.handleClickAction('', '')

  await expect(groups).toHaveCount(2)
  await expect(firstGroup).toHaveAttribute('style', null)
  await expect(firstGroup).toHaveCSS('height', `${height * 0.5}px`)
  await expect(secondGroup).toHaveAttribute('style', null)
  await expect(secondGroup).toHaveCSS('height', `${height * 0.5}px`)
  await expect(horizontalContainers).toHaveCount(1)
  await expect(verticalContainers).toHaveCount(0)
  await expect(horizontalSashes).toHaveCount(1)
  await expect(verticalSashes).toHaveCount(0)
}
