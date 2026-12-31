import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-same-file-many-groups-vertical'

export const test: Test = async ({ Editor, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const uri = `${tmpDir}/file.txt`
  await FileSystem.writeFile(uri, 'abc')
  await Workspace.setUri(tmpDir)
  await Main.openUri(uri)
  // Every row must stay tall enough to render its line, so there are fewer rows than columns in the one hundred groups test.
  for (let index = 1; index < 10; index++) {
    await Main.splitDown()
    await Main.openUri({ reuseExisting: false, uri })
  }
  const editors = Locator('.Editor')

  await Editor.setCursor(0, 3)
  await Editor.type('x')

  await expect(editors).toHaveCount(10)
  for (let index = 0; index < 10; index++) {
    await expect(editors.nth(index)).toHaveText('abcx')
  }
}
