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

export const name = 'viewlet.main-area-open-folder'
// The scenario requires the integrated editor and workspace fixture.
export const skip = 1

const assert = (condition: boolean, message: string): void => {
  if (!condition) {
    throw new Error(message)
  }
}

export const test: Test = async ({ Command, FileSystem, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const folderPath = `${tmpDir}/folder-to-open`
  const uid = 101

  await FileSystem.mkdir(folderPath)
  await Workspace.setUri(tmpDir)
  await Command.execute('MainArea.create', uid, '', 0, 0, 800, 600, 0, tmpDir)
  await Command.execute('MainArea.openUri', uid, {
    focus: false,
    preview: false,
    uri: folderPath,
  })

  const savedState = await Command.execute<MainAreaState>('MainArea.saveState', uid)
  const { groups } = savedState.layout
  assert(groups.length === 1, `Expected 1 group, got ${groups.length}`)

  const [group] = groups
  assert(group.tabs.length === 1, `Expected 1 tab, got ${group.tabs.length}`)

  const [tab] = group.tabs
  assert(tab.loadingState === 'error', `Expected loadingState to be error, got ${tab.loadingState}`)
  assert(tab.errorMessage === 'Expected a file but received a folder', `Expected folder error message, got ${tab.errorMessage}`)
  assert(group.activeTabId === tab.id, 'Expected folder tab to be active')
}
