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

export const name = 'viewlet.main-area-complex-scenarios'
// The scenario requires the integrated editor and workspace fixture.
export const skip = true

const assert = (condition: boolean, message: string): void => {
  if (!condition) {
    throw new Error(message)
  }
}

export const test: Test = async ({ Command, FileSystem }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const file1 = `${tmpDir}/file1.ts`
  const file2 = `${tmpDir}/file2.ts`
  const file3 = `${tmpDir}/file3.ts`
  const file4 = `${tmpDir}/file4.ts`
  const file5 = `${tmpDir}/file5.ts`

  await FileSystem.setFiles([
    { content: 'content1', uri: file1 },
    { content: 'content2', uri: file2 },
    { content: 'content3', uri: file3 },
    { content: 'content4', uri: file4 },
    { content: 'content5', uri: file5 },
  ])

  const uid = 3

  await Command.execute('MainArea.create', uid, '', 0, 0, 800, 600, 0, tmpDir)

  await Command.execute('MainArea.openUri', uid, {
    focus: false,
    preview: false,
    uri: file1,
  })

  await Command.execute('MainArea.openUri', uid, {
    focus: false,
    preview: false,
    uri: file2,
  })

  await Command.execute('MainArea.openUri', uid, {
    focus: false,
    preview: false,
    uri: file3,
  })

  const savedState1 = await Command.execute<MainAreaState>('MainArea.saveState', uid)
  const groupId1 = savedState1.layout.groups[0].id

  await Command.execute('MainArea.handleClick', uid, 'split-right', { groupId: String(groupId1) })
  const savedState2 = await Command.execute<MainAreaState>('MainArea.saveState', uid)
  assert(savedState2.layout.groups.length === 2, `Expected 2 groups, got ${savedState2.layout.groups.length}`)

  await Command.execute('MainArea.selectTab', uid, 0, 1)
  const savedState3 = await Command.execute<MainAreaState>('MainArea.saveState', uid)
  assert(savedState3.layout.groups[0].activeTabId === savedState3.layout.groups[0].tabs[1].id, 'Active tab should be second tab')

  await Command.execute('MainArea.handleClickCloseTab', uid, '0', '1')
  const savedState4 = await Command.execute<MainAreaState>('MainArea.saveState', uid)
  assert(savedState4.layout.groups[0].tabs.length === 2, `Expected 2 tabs, got ${savedState4.layout.groups[0].tabs.length}`)
  assert(savedState4.layout.groups[0].activeTabId === savedState4.layout.groups[0].tabs[1].id, 'Active tab should be second tab')

  await Command.execute('MainArea.openUri', uid, {
    focus: false,
    preview: false,
    uri: file4,
  })

  await Command.execute('MainArea.openUri', uid, {
    focus: false,
    preview: false,
    uri: file5,
  })

  const savedState5 = await Command.execute<MainAreaState>('MainArea.saveState', uid)
  const focusedGroup = savedState5.layout.groups.find((g) => g.isFocused)
  if (focusedGroup === undefined) {
    throw new Error('Focused group should exist')
  }
  assert(focusedGroup.tabs.length > 0, 'Focused group should have tabs')

  await Command.execute('MainArea.selectTab', uid, 1, 0)
  const savedState6 = await Command.execute<MainAreaState>('MainArea.saveState', uid)
  assert(savedState6.layout.groups[1].isFocused === true, 'Second group should be focused')

  await Command.execute('MainArea.handleClickCloseTab', uid, '1', '0')
  const savedState7 = await Command.execute<MainAreaState>('MainArea.saveState', uid)
  assert(savedState7.layout.groups[1] !== undefined, 'Second group should exist')

  await Command.execute('MainArea.openUri', uid, {
    focus: false,
    preview: false,
    uri: file1,
  })

  const savedState8 = await Command.execute<MainAreaState>('MainArea.saveState', uid)
  const groupWithFile1 = savedState8.layout.groups.find((g) => g.tabs.some((t) => t.path === file1))
  if (groupWithFile1 === undefined) {
    throw new Error('Group with file1 should exist')
  }
  const tab1 = groupWithFile1.tabs.find((t) => t.path === file1)
  if (tab1 === undefined) {
    throw new Error('Tab with file1 should exist')
  }
  assert(groupWithFile1.activeTabId === tab1.id, 'Active tab should be file1')
}
