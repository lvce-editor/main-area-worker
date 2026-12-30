import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-custom-tab-icon'

const createIcon = (color: string): string => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><rect width="16" height="16" fill="${color}"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const uri = `${tmpDir}/custom.txt`
  const otherUri = `${tmpDir}/other.txt`
  await FileSystem.setFiles([
    { content: 'custom', uri },
    { content: 'other', uri: otherUri },
  ])
  const red = createIcon('red')
  const blue = createIcon('blue')
  const tabs = Locator('.MainTab')
  const icon = Locator('.MainTab[title$="custom.txt"] .TabIcon')

  await Command.execute('Main.openUri', { icon: red, uri })
  await expect(icon).toHaveAttribute('src', red)

  await Main.openUri(otherUri)
  await expect(tabs).toHaveCount(2)
  await expect(icon).toHaveAttribute('src', red)

  await Command.execute('Main.setTabIcon', uri, blue)
  await expect(icon).toHaveAttribute('src', blue)
}
