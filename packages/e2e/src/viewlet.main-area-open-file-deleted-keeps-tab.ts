import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-open-file-deleted-keeps-tab'

export const test: Test = async ({ Command, Editor, expect, FileSystem, Locator, Main }) => {
  // arrange
  await Main.closeAllEditors()
  const tmpDir = await FileSystem.getTmpDir()
  const file = `${tmpDir}/deleted-while-open.txt`
  await FileSystem.writeFile(file, 'kept content')
  await Main.openUri(file)
  await Editor.shouldHaveText('kept content')

  const tab = Locator('.MainTab[title$="deleted-while-open.txt"]')
  const tabTitle = Locator('.MainTab .TabTitle')
  const deletedTab = Locator('.MainTabDeleted')
  await expect(tab).toHaveCount(1)

  // act: the file is removed, as a git discard of an untracked file does, then the views refresh
  await FileSystem.remove(file)
  await Command.execute('Layout.handleWorkspaceRefresh', { changed: [file] })

  // assert: the tab stays open with its last content and is marked as deleted
  await expect(tab).toHaveCount(1)
  await expect(deletedTab).toHaveCount(1)
  await expect(tabTitle).toHaveText('deleted-while-open.txt (Deleted)')
  await Editor.shouldHaveText('kept content')

  // act: the file is created again and the views refresh
  await FileSystem.writeFile(file, 'restored content')
  await Command.execute('Layout.handleWorkspaceRefresh', { changed: [file] })

  // assert: the deleted state is cleared and the restored content is shown
  await expect(deletedTab).toHaveCount(0)
  await expect(tabTitle).toHaveText('deleted-while-open.txt')
  await Editor.shouldHaveText('restored content')
}
