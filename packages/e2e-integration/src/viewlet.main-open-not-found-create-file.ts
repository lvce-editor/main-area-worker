import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-open-not-found-create-file'

export const test: Test = async ({ Editor, expect, Explorer, FileSystem, KeyBoard, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const fileName = 'not-found.txt'
  const uri = `${tmpDir}/${fileName}`
  await Workspace.setUri(tmpDir)
  await Main.openUri(uri)
  const errorMessage = Locator('.TextEditorErrorMessage')
  await expect(errorMessage).toHaveText(`File not found: ${uri}`)

  await Main.closeActiveEditor()
  await Explorer.newFile()
  await Explorer.updateEditingValue(fileName)
  await KeyBoard.press('Enter')

  await expect(Locator('.Explorer input')).toBeHidden()
  await expect(Locator('.MainTabSelected[title$="not-found.txt"]')).toBeVisible()
  await expect(Locator('.EditorInput textarea')).toBeFocused()
  await expect(errorMessage).toBeHidden()
  await FileSystem.shouldHaveFile(uri, '')
  await Editor.type('Created after opening a missing file')
  await Editor.shouldHaveText('Created after opening a missing file')
}
