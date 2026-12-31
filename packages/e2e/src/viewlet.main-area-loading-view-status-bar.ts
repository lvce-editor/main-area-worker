import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-loading-view-status-bar'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Settings, Workspace }) => {
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/slow-view'))
  await Settings.update({ 'editor.fontFamily': 'monospace', 'statusBar.itemsVisible': true })
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.setFiles([
    { content: '# readme', uri: `${tmpDir}/README.md` },
    { content: 'slow', uri: `${tmpDir}/test.slow-view` },
  ])
  await Workspace.setUri(tmpDir)
  await Main.closeAllEditors()
  await Main.openUri(`${tmpDir}/README.md`)
  const position = Locator('.StatusBarItem[name="EditorPosition"]')
  const language = Locator('.StatusBarItem[name="EditorLanguage"]')
  await expect(position).toBeVisible()
  await expect(language).toBeVisible()

  const { promise: checked, resolve: release } = Promise.withResolvers<void>()
  void navigator.locks.request('test.slow-view', () => checked)
  const opening = Main.openUri(`${tmpDir}/test.slow-view`)
  const selectedTab = Locator('.MainTabSelected')
  const loading = Locator('.EditorContent--loading')
  await expect(selectedTab).toHaveText('test.slow-view')
  await expect(loading).toBeVisible()
  await expect(position).toHaveCount(0)
  await expect(language).toHaveCount(0)
  await expect(loading).toBeVisible()
  release()
  await opening
  await expect(position).toHaveCount(0)

  await Main.selectTab(0, 0)
  await expect(position).toBeVisible()
  await expect(language).toBeVisible()
}
