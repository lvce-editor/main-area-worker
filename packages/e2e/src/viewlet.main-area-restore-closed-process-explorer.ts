import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-restore-closed-process-explorer'

export const test: Test = async ({ Command, expect, Locator, Main }) => {
  await Main.closeAllEditors()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Developer.openProcessExplorer')

  const processExplorer = Locator('.ProcessExplorer')
  const selectedTab = Locator('.MainTabSelected[title="process-explorer://"]')
  await expect(processExplorer).toBeVisible()
  await expect(selectedTab).toBeVisible()

  await Main.closeActiveEditor()
  await expect(processExplorer).toHaveCount(0)
  await expect(selectedTab).toHaveCount(0)

  await Command.execute('Main.restoreClosedTab')
  await expect(selectedTab).toBeVisible()
  await expect(processExplorer).toBeVisible()
}
