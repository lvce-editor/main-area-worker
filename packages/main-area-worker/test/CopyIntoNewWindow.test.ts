import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { EditorInput } from '../src/parts/EditorInput/EditorInput.ts'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import type { Tab } from '../src/parts/Tab/Tab.ts'
import { copyIntoNewWindow } from '../src/parts/CopyIntoNewWindow/CopyIntoNewWindow.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'

const createTab = (tab: Partial<Tab> = {}): Tab => ({
  editorUid: 7,
  icon: '',
  id: 1,
  isDirty: false,
  isPreview: false,
  title: 'file.txt',
  uri: '/workspace/file.txt',
  ...tab,
})

const createState = (tab: Partial<Tab> = {}): MainAreaState => ({
  ...createDefaultState(),
  layout: {
    activeGroupId: 1,
    direction: 1,
    groups: [
      {
        activeTabId: 1,
        direction: 1,
        id: 1,
        isEmpty: false,
        isFocused: true,
        size: 100,
        tabs: [createTab(tab)],
      },
    ],
  },
})

test('copies the active tab, including unsaved state, into a detached editor window and keeps it open', async () => {
  using mockRpc = RendererWorker.registerMockRpc({ 'ElectronWindow.openNewWithEditorInput': async () => {} })
  const state = createState({ isDirty: true })
  const result = await copyIntoNewWindow(state)
  expect(mockRpc.invocations).toStrictEqual([
    ['ElectronWindow.openNewWithEditorInput', { type: 'editor', uri: '/workspace/file.txt' }, 7, true, { copy: true }],
  ])
  expect(result).toBe(state)
})

test.each<EditorInput>([
  { type: 'process-explorer' },
  { providerId: 'heap-snapshot-viewer', type: 'webview', uri: 'file:///snapshot.heapsnapshot' },
  { type: 'diff-editor', uriLeft: 'file:///before', uriRight: 'file:///after' },
])('copies typed input %j, including inputs without a uri', async (editorInput) => {
  using mockRpc = RendererWorker.registerMockRpc({ 'ElectronWindow.openNewWithEditorInput': async () => {} })
  const state = createState({ editorInput, uri: undefined })
  expect(await copyIntoNewWindow(state)).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([['ElectronWindow.openNewWithEditorInput', editorInput, 7, false, { copy: true }]])
})

test('copies the right-clicked tab instead of the active tab', async () => {
  using mockRpc = RendererWorker.registerMockRpc({ 'ElectronWindow.openNewWithEditorInput': async () => {} })
  const state = createState()
  const group = state.layout.groups[0]
  const withSecondTab: MainAreaState = {
    ...state,
    layout: {
      ...state.layout,
      groups: [{ ...group, tabs: [...group.tabs, createTab({ editorUid: 8, id: 2, title: 'other.txt', uri: '/workspace/other.txt' })] }],
    },
  }
  expect(await copyIntoNewWindow(withSecondTab, 1, 2)).toBe(withSecondTab)
  expect(mockRpc.invocations).toStrictEqual([
    ['ElectronWindow.openNewWithEditorInput', { type: 'editor', uri: '/workspace/other.txt' }, 8, false, { copy: true }],
  ])
})

test('propagates transfer failures and keeps the source tab', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ElectronWindow.openNewWithEditorInput': async () => {
      throw new Error('failed to initialize')
    },
  })
  const state = createState()
  await expect(copyIntoNewWindow(state)).rejects.toThrow('failed to initialize')
  expect(state.layout.groups[0].tabs).toHaveLength(1)
  expect(mockRpc.invocations).toHaveLength(1)
})

test.each([{ terminal: true }, { editorInput: undefined, uri: undefined }])('ignores non-transferable tabs %j', async (tab) => {
  using mockRpc = RendererWorker.registerMockRpc({})
  const state = createState(tab)
  expect(await copyIntoNewWindow(state)).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('ignores missing groups and tabs', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})
  const empty = createDefaultState()
  expect(await copyIntoNewWindow(empty)).toBe(empty)
  const state = createState()
  const noActiveTab = { ...state, layout: { ...state.layout, groups: [{ ...state.layout.groups[0], activeTabId: -1 }] } }
  expect(await copyIntoNewWindow(noActiveTab)).toBe(noActiveTab)
  expect(await copyIntoNewWindow(state, 99, 1)).toBe(state)
  expect(await copyIntoNewWindow(state, 1, 99)).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})
