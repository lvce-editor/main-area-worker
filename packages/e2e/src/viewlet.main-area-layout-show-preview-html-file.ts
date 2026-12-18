import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-layout-show-preview-html-file'

// The scenario requires the full editor layout and its editor groups.
export const skip = 1

export const test: Test = async ({ Command, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const htmlFile = `${tmpDir}/test.html`
  const htmlContent = '<html><body><h1>Hello World</h1></body></html>'

  await FileSystem.writeFile(htmlFile, htmlContent)

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', htmlFile)

  const preview = Locator('.Preview')
  await expect(preview).toBeVisible()
}
