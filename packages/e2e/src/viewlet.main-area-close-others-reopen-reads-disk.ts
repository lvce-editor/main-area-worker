import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-close-others-reopen-reads-disk'

export const test: Test = async ({ Editor, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const closedFile = `${tmpDir}/close-others-reopen-closed.ts`
  const keptFile = `${tmpDir}/close-others-reopen-kept.ts`
  await FileSystem.setFiles([
    { content: 'export const version = 1', uri: closedFile },
    { content: 'export const kept = true', uri: keptFile },
  ])
  await Main.openUris([closedFile, keptFile])
  await Main.selectTab(0, 1)

  await Main.closeOthers()
  const tabs = Locator('.MainTab')
  await expect(tabs).toHaveCount(1)

  await FileSystem.writeFile(closedFile, 'export const version = 2')
  await Main.openUri(closedFile)

  await Editor.shouldHaveText('export const version = 2')
}
