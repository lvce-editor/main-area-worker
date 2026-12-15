import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-pin-tab-survives-close-others'

export const test: Test = async ({ ContextMenu, expect, FileSystem, Locator, Main }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  const files = Array.from({ length: 3 }, (_, index) => `${tmpDir}/pin-close-others-${index + 1}.ts`)
  await FileSystem.setFiles(files.map((uri, index) => ({ content: `export const value = ${index}`, uri })))
  await Main.openUris(files)

  // act - pin the first tab from its context menu
  await Main.selectTab(0, 0)
  await Main.handleTabContextMenu(0, 0, 0)
  await ContextMenu.selectItem('Pin')

  // assert - the pinned tab shows an unpin button instead of the close button
  const pinnedTab = Locator('.MainTabPinned[title$="pin-close-others-1.ts"]')
  await expect(pinnedTab).toBeVisible()
  const unpinButton = Locator('.MainTabPinned .EditorTabCloseButton[aria-label="Unpin"]')
  await expect(unpinButton).toBeVisible()

  // act - Close Others from the second tab
  await Main.selectTab(0, 1)
  await Main.closeOthers()

  // assert - the pinned first tab and the active second tab remain, the third tab closes
  const activeTab = Locator('.MainTabSelected[title$="pin-close-others-2.ts"]')
  await expect(activeTab).toBeVisible()
  await expect(pinnedTab).toBeVisible()
  const closedTab = Locator('.MainTab[title$="pin-close-others-3.ts"]')
  await expect(closedTab).toBeHidden()
  const allTabs = Locator('.MainTab')
  await expect(allTabs).toHaveCount(2)

  // cleanup - unpin and close everything so later scenarios that reuse this page start clean.
  // The tab menu targets the active tab, so activate the pinned tab first.
  await Main.selectTab(0, 0)
  await Main.handleTabContextMenu(0, 0, 0)
  await ContextMenu.selectItem('Unpin')
  await Main.closeAllEditors()
  await expect(allTabs).toHaveCount(0)
}
