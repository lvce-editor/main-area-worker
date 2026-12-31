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

export const name = 'viewlet.main-area-editor-layout-two-rows-right-from-grid'
// The scenario requires the full editor layout and its editor groups.
export const skip = 1

const assert = (condition: boolean, message: string): void => {
  if (!condition) {
    throw new Error(message)
  }
}

export const test: Test = async ({ Command, FileSystem }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const uid = 9021
  await Command.execute('MainArea.create', uid, '', 0, 0, 800, 600, 0, tmpDir)
  await Command.execute('MainArea.setEditorLayoutGrid', uid)
  await Command.execute('MainArea.setEditorLayoutTwoRowsRight', uid)
  const savedState = await Command.execute<MainAreaState>('MainArea.saveState', uid)

  assert(savedState.layout.direction === 1, `Expected horizontal layout, got ${savedState.layout.direction}`)
  assert(savedState.layout.groups.length === 3, `Expected 3 groups, got ${savedState.layout.groups.length}`)
  assert(savedState.layout.groups.map((group) => group.direction).join(',') === ',2,2', 'Expected right nested rows')
}
