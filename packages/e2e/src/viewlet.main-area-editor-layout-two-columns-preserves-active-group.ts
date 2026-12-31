import type { Test } from '@lvce-editor/test-with-playwright'

interface SavedTab {
  readonly id: number
  readonly uri?: string
}

interface SavedGroup {
  readonly activeTabId?: number
  readonly direction?: number
  readonly id: number
  readonly isEmpty: boolean
  readonly isFocused: boolean
  readonly size: number
  readonly tabs: readonly SavedTab[]
}

interface SavedState {
  readonly layout: {
    readonly activeGroupId: number
    readonly direction: number
    readonly groups: readonly SavedGroup[]
  }
}

export const name = 'viewlet.main-area-editor-layout-two-columns-preserves-active-group'
// The scenario requires the full editor layout and its editor groups.
export const skip = 1

const assert = (condition: boolean, message: string): void => {
  if (!condition) {
    throw new Error(message)
  }
}

export const test: Test = async ({ Command, FileSystem }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const uid = 9026
  await Command.execute('MainArea.create', uid, '', 0, 0, 800, 600, 0, tmpDir)
  await Command.execute('MainArea.splitRight', uid)
  const before = await Command.execute<SavedState>('MainArea.saveState', uid)
  await Command.execute('MainArea.setEditorLayoutTwoColumns', uid)
  const after = await Command.execute<SavedState>('MainArea.saveState', uid)

  assert(after.layout.activeGroupId === before.layout.activeGroupId, 'Expected active group to be preserved')
  assert(after.layout.groups.filter((group) => group.isFocused).length === 1, 'Expected one focused group')
}
