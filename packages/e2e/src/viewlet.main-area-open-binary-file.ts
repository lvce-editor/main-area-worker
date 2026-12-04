import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-open-binary-file'
// The WebKit run skips this editor group and tab interaction.
export const skip = ['webkit'] as const

export const test: Test = async ({ Command, Editor, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const testFile = `${tmpDir}/archive.zip`
  const testContent = 'binary file text override'
  await FileSystem.writeFile(testFile, testContent)

  await Main.openUri(testFile)

  const binaryContent = Locator('.EditorContentBinary')
  await expect(binaryContent).toHaveText('The file is not displayed in the text editor because its contents are binary.Reopen with Text Editor')

  const openInTextEditorButton = Locator('.EditorContentBinary .Button')
  await expect(openInTextEditorButton).toBeVisible()
  await Command.execute('Main.handleClickAction', 'open-in-text-editor')

  await expect(binaryContent).toBeHidden()
  await Editor.shouldHaveText(testContent)
}
