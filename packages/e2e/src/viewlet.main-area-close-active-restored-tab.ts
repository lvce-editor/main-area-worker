import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-close-active-restored-tab'

// The e2e harness does not provide the Window.reload command (renderer worker: "Command not found").
// The restored-tab state is covered by unit tests in test/CloseTabRestoredTab.test.ts.
// Enable this regression once the harness supports reloading the application.
export const skip = 1

export const test: Test = async ({ Command, Editor, expect, FileSystem, Locator, Main }) => {
  // arrange - two file tabs; after reload only the active one has an editor
  const tmpDir = await FileSystem.getTmpDir()
  const firstFile = `${tmpDir}/restored-close-first.ts`
  const secondFile = `${tmpDir}/restored-close-second.ts`
  await FileSystem.setFiles([
    { content: 'first file', uri: firstFile },
    { content: 'second file', uri: secondFile },
  ])
  await Main.openUri(firstFile)
  await Main.openUri(secondFile)
  await Command.execute('Window.reload')

  const firstTab = Locator('.MainTab[title$="restored-close-first.ts"]')
  const secondTab = Locator('.MainTab[title$="restored-close-second.ts"]')
  await expect(firstTab).toBeVisible()
  await expect(secondTab).toBeVisible()

  // act - close the active tab; the restored first tab becomes active
  await Main.closeActiveEditor()

  // assert - the remaining file is shown with its contents
  await expect(secondTab).toBeHidden()
  const selectedFirstTab = Locator('.MainTabSelected[title$="restored-close-first.ts"]')
  await expect(selectedFirstTab).toBeVisible()
  await Editor.shouldHaveText('first file')
}
