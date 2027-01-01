import type { Test } from '@lvce-editor/test-with-playwright'

interface MainAreaTab {
  readonly errorMessage?: string
  readonly id: number
  readonly loadingState?: string
  readonly path: string
  readonly uri: string
}

interface MainAreaGroup {
  readonly activeTabId?: number
  readonly direction?: number | string
  readonly id: number
  readonly isEmpty?: boolean
  readonly isFocused: boolean
  readonly size: number
  readonly tabs: readonly MainAreaTab[]
}

interface MainAreaState {
  readonly layout: {
    readonly direction: number | string
    readonly activeGroupId?: number
    readonly groups: readonly MainAreaGroup[]
  }
}

export const name = 'viewlet.main-area-open-uris-first-already-exists'

const assert = (condition: boolean, message: string): void => {
  if (!condition) {
    throw new Error(message)
  }
}

// The scenario requires the integrated editor and workspace fixture.
export const skip = 1

export const test: Test = async ({ Command, FileSystem }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const uid = 103
  const file1 = `${tmpDir}/open-uris-existing-1.ts`
  const file2 = `${tmpDir}/open-uris-existing-2.ts`

  await FileSystem.setFiles([
    { content: 'export const existing = 1', uri: file1 },
    { content: 'export const newFile = 2', uri: file2 },
  ])

  await Command.execute('MainArea.create', uid, '', 0, 0, 800, 600, 0, tmpDir)
  await Command.execute('MainArea.openUri', uid, { uri: file1 })
  await Command.execute('MainArea.openUris', uid, [file1, file2])

  const savedState: MainAreaState = await Command.execute<MainAreaState>('MainArea.saveState', uid)
  const [group] = savedState.layout.groups
  assert(group.tabs.length === 2, `Expected 2 tabs, got ${group.tabs.length}`)

  const file1Tabs = group.tabs.filter((tab) => tab.uri === file1)
  assert(file1Tabs.length === 1, `Expected exactly one tab for ${file1}, got ${file1Tabs.length}`)

  const file2Tabs = group.tabs.filter((tab) => tab.uri === file2)
  assert(file2Tabs.length === 1, `Expected exactly one tab for ${file2}, got ${file2Tabs.length}`)

  assert(group.activeTabId === file1Tabs[0].id, 'Expected first URI tab to be active')
}
