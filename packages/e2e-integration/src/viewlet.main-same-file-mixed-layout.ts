import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-same-file-mixed-layout'

export const test: Test = async ({ Editor, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const uri = `${tmpDir}/file.txt`
  await FileSystem.writeFile(uri, 'abc')
  await Workspace.setUri(tmpDir)
  await Main.openUri(uri)
  await Main.splitRight()
  // The layout has two levels, so add all columns before splitting one of them into rows.
  await Main.splitRight()
  await Main.splitDown()
  await Main.openUri({ reuseExisting: false, uri })
  const editors = Locator('.Editor')

  await Editor.setCursor(0, 3)
  await Editor.type('x')

  await expect(editors).toHaveCount(4)
  for (let index = 0; index < 4; index++) {
    await expect(editors.nth(index)).toHaveText('abcx')
  }
}
