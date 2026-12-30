import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { EditorInput } from '../src/parts/EditorInput/EditorInput.ts'
import type { MainAreaState, Tab } from '../src/parts/MainAreaState/MainAreaState.ts'
import { convertDiffTabToEditor, getUnchangedDiffTabs } from '../src/parts/ConvertUnchangedDiffTabs/ConvertUnchangedDiffTabs.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'

const diffUri = 'inline-diff://data://before<->/workspace/file.txt'

const createTab = (id: number, editorInput: EditorInput, editorUid = 42, isDirty = false): Tab => ({
  editorInput,
  editorUid,
  icon: 'file-icon',
  id,
  isDirty,
  isPreview: false,
  loadingState: 3,
  title: 'file.txt (Working Tree)',
  uri: 'uri' in editorInput ? editorInput.uri : '',
})

const createState = (tabs: readonly Tab[]): MainAreaState => ({
  ...createDefaultState(),
  height: 600,
  layout: {
    activeGroupId: 1,
    direction: 1,
    groups: [
      {
        activeTabId: tabs[0].id,
        direction: 1,
        id: 1,
        isEmpty: false,
        isFocused: true,
        size: 100,
        tabs,
      },
    ],
  },
  width: 800,
})

const createContext = (initialState: MainAreaState): { context: AsyncCommandContext<MainAreaState>; getState: () => MainAreaState } => {
  let state = initialState
  return {
    context: {
      getState: () => state,
      updateState: (updater) => {
        state = updater(state)
        return Promise.resolve(state)
      },
    },
    getState: () => state,
  }
}

test('getUnchangedDiffTabs returns source control diffs whose file matches the original content again', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.readFile': async () => 'before',
  })
  const editorInput: EditorInput = { type: 'editor', uri: diffUri }
  const state = createState([createTab(1, editorInput)])

  const result = await getUnchangedDiffTabs(state, (uri) => uri === '/workspace/file.txt')

  expect(result).toStrictEqual([{ editorInput, editorUid: 42, tabId: 1, uri: 'file:///workspace/file.txt' }])
  expect(mockRpc.invocations).toStrictEqual([['FileSystem.readFile', 'file:///workspace/file.txt']])
})

test('getUnchangedDiffTabs ignores diffs that still have changes', async () => {
  using _mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.readFile': async () => 'after',
  })
  const state = createState([createTab(1, { type: 'editor', uri: diffUri })])

  const result = await getUnchangedDiffTabs(state, () => true)

  expect(result).toStrictEqual([])
})

test('getUnchangedDiffTabs ignores diffs whose file did not change', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.readFile': async () => 'before',
  })
  const state = createState([createTab(1, { type: 'editor', uri: diffUri })])

  const result = await getUnchangedDiffTabs(state, () => false)

  expect(result).toStrictEqual([])
  expect(mockRpc.invocations).toStrictEqual([])
})

test('getUnchangedDiffTabs ignores comparisons of two files and modified diffs', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.readFile': async () => 'same',
  })
  const state = createState([
    createTab(1, { type: 'diff-editor', uriLeft: '/workspace/a.txt', uriRight: '/workspace/b.txt' }, 41),
    createTab(2, { type: 'editor', uri: 'diff://data://same<->/workspace/c.txt' }, 42, true),
  ])

  const result = await getUnchangedDiffTabs(state, () => true)

  expect(result).toStrictEqual([])
  expect(mockRpc.invocations).toStrictEqual([])
})

test('getUnchangedDiffTabs keeps the diff when the file cannot be read', async () => {
  using _mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.readFile': async () => {
      throw new Error('ENOENT')
    },
  })
  const state = createState([createTab(1, { type: 'editor', uri: diffUri })])

  const result = await getUnchangedDiffTabs(state, () => true)

  expect(result).toStrictEqual([])
})

test('convertDiffTabToEditor replaces the diff view with a text editor in the same tab', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'EditorText',
    'Viewlet.dispose': async () => {},
    'Viewlet.getTitle': async () => undefined,
  })
  const editorInput: EditorInput = { type: 'editor', uri: diffUri }
  const { context, getState } = createContext(createState([createTab(7, editorInput)]))

  await convertDiffTabToEditor(context, { editorInput, editorUid: 42, tabId: 7, uri: '/workspace/file.txt' })

  const tab = getState().layout.groups[0].tabs[0]
  expect(tab).toMatchObject({
    editorInput: {
      type: 'editor',
      uri: '/workspace/file.txt',
    },
    id: 7,
    loadingState: 3,
    title: 'file.txt',
    uri: '/workspace/file.txt',
  })
  expect(tab.editorUid).not.toBe(42)
  expect(tab.editorUid).not.toBe(-1)
  expect(mockRpc.invocations).toStrictEqual([
    ['Layout.getModuleId', '/workspace/file.txt'],
    ['Layout.createViewlet', 'EditorText', tab.editorUid, 7, { height: 565, width: 800, x: 0, y: 35 }, '/workspace/file.txt'],
    ['Viewlet.getTitle', tab.editorUid],
    ['Viewlet.getActionsUid', tab.editorUid],
    ['Viewlet.dispose', 42],
  ])
})

test('convertDiffTabToEditor updates a tab without a rendered viewlet', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})
  const editorInput: EditorInput = { type: 'editor', uri: diffUri }
  const { context, getState } = createContext(createState([createTab(7, editorInput, -1)]))

  await convertDiffTabToEditor(context, { editorInput, editorUid: -1, tabId: 7, uri: '/workspace/file.txt' })

  expect(getState().layout.groups[0].tabs[0]).toMatchObject({
    editorInput: { type: 'editor', uri: '/workspace/file.txt' },
    editorUid: -1,
    title: 'file.txt',
    uri: '/workspace/file.txt',
  })
  expect(mockRpc.invocations).toStrictEqual([])
})

test('convertDiffTabToEditor does nothing when the tab changed in the meantime', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})
  const editorInput: EditorInput = { type: 'editor', uri: diffUri }
  const state = createState([createTab(7, editorInput, 43)])
  const { context, getState } = createContext(state)

  await convertDiffTabToEditor(context, { editorInput, editorUid: 42, tabId: 7, uri: '/workspace/file.txt' })

  expect(getState()).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

const sourceControlDiffUri = 'diff://scm://?provider=git&group=working-tree&ref=HEAD&root=%2Fworkspace&file=src%2Ffile.txt<->/workspace/src/file.txt'

test('getUnchangedDiffTabs compares source control diffs with the HEAD version from the provider', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ExtensionHostSourceControl.getFileBefore': async (providerId: string, file: string) =>
      providerId === 'git' && file === 'src/file.txt' ? 'head' : 'other',
    'FileSystem.readFile': async () => 'head',
  })
  const editorInput: EditorInput = { type: 'editor', uri: sourceControlDiffUri }
  const state = createState([createTab(1, editorInput)])

  const result = await getUnchangedDiffTabs(state, (uri) => uri === '/workspace/src/file.txt')

  expect(result).toStrictEqual([{ editorInput, editorUid: 42, tabId: 1, uri: 'file:///workspace/src/file.txt' }])
  expect(mockRpc.invocations).toStrictEqual([
    ['FileSystem.readFile', 'file:///workspace/src/file.txt'],
    ['ExtensionHostSourceControl.getFileBefore', 'git', 'src/file.txt'],
  ])
})

test('getUnchangedDiffTabs keeps source control diffs whose file still differs from HEAD', async () => {
  using _mockRpc = RendererWorker.registerMockRpc({
    'ExtensionHostSourceControl.getFileBefore': async () => 'head',
    'FileSystem.readFile': async () => 'changed',
  })
  const state = createState([createTab(1, { type: 'editor', uri: sourceControlDiffUri })])

  const result = await getUnchangedDiffTabs(state, () => true)

  expect(result).toStrictEqual([])
})

test('getUnchangedDiffTabs keeps source control diffs when the HEAD version cannot be read', async () => {
  using _mockRpc = RendererWorker.registerMockRpc({
    'ExtensionHostSourceControl.getFileBefore': async () => {
      throw new Error('no provider')
    },
    'FileSystem.readFile': async () => 'head',
  })
  const state = createState([createTab(1, { type: 'editor', uri: sourceControlDiffUri })])

  const result = await getUnchangedDiffTabs(state, () => true)

  expect(result).toStrictEqual([])
})

test('getUnchangedDiffTabs does not ask providers for versions other than HEAD', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.readFile': async () => '',
  })
  const uri = 'diff://scm://?provider=git&ref=index&file=a.txt<->/workspace/a.txt'
  const state = createState([createTab(1, { type: 'editor', uri })])

  const result = await getUnchangedDiffTabs(state, () => true)

  expect(result).toStrictEqual([])
  expect(mockRpc.invocations).toStrictEqual([['FileSystem.readFile', 'file:///workspace/a.txt']])
})
