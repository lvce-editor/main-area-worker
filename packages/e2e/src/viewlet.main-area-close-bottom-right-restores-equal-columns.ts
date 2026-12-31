import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-close-bottom-right-restores-equal-columns'
// The WebKit run skips this editor group and tab interaction.
export const skip = ['webkit'] as const

const clickEventInit = { bubbles: true } as unknown as string

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  const leftFile = `${tmpDir}/left.ts`
  const rightFile = `${tmpDir}/right.ts`
  await FileSystem.setFiles([
    { content: 'left', uri: leftFile },
    { content: 'right', uri: rightFile },
  ])

  await Main.openUri(leftFile)
  await Main.splitRight()
  await Main.openUri(rightFile)
  await Main.splitDown()

  const { actual: width } = await Command.execute<{ readonly actual: number }>(
    'TestFrameWork.checkConditionError',
    'toHaveJSProperty',
    Locator('.Main'),
    { key: 'clientWidth' },
  )
  const groups = Locator('.EditorGroup')
  const firstGroup = groups.nth(0)
  const secondGroup = groups.nth(1)
  const verticalContainers = Locator('.EditorGroupsContainer.EditorGroupsVertical')
  const horizontalContainers = Locator('.EditorGroupsContainer.EditorGroupsHorizontal')
  const verticalSashes = Locator('.Main .SashVertical')
  const horizontalSashes = Locator('.Main .SashHorizontal')
  await expect(groups).toHaveCount(3)
  await Command.execute('TestFrameWork.performAction', groups.nth(2).locator('.EmptyGroupCloseButton'), 'dispatchEvent', {
    init: clickEventInit,
    type: 'click',
  })
  await Main.handleClickAction('', '')

  await expect(groups).toHaveCount(2)
  await expect(firstGroup).toHaveAttribute('style', null)
  await expect(firstGroup).toHaveCSS('width', `${width * 0.5}px`)
  await expect(secondGroup).toHaveAttribute('style', null)
  await expect(secondGroup).toHaveCSS('width', `${width * 0.5}px`)
  await expect(verticalContainers).toHaveCount(1)
  await expect(horizontalContainers).toHaveCount(0)
  await expect(verticalSashes).toHaveCount(1)
  await expect(horizontalSashes).toHaveCount(0)
}
