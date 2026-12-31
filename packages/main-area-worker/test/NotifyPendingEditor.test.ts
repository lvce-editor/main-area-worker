import { afterEach, beforeEach, expect, jest, test } from '@jest/globals'
import { createMockRpc } from '@lvce-editor/rpc'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState, Tab } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { flushDeferredDisposals } from '../src/parts/DisposeEditors/DisposeEditors.ts'
import { hasActiveTextEditor } from '../src/parts/HasActiveTextEditor/HasActiveTextEditor.ts'
import * as LoadingState from '../src/parts/LoadingState/LoadingState.ts'
import * as MainAreaStates from '../src/parts/MainAreaStates/MainAreaStates.ts'
import { notifyPendingEditor } from '../src/parts/NotifyPendingEditor/NotifyPendingEditor.ts'
import { openInputWithContext } from '../src/parts/OpenInput/OpenInput.ts'

const uid = 1
const readmeUri = 'file:///README.md'
const viewUri = 'file:///sample.view'

const createTab = (uri: string, overrides: Partial<Tab> = {}): Tab => ({
  editorInput: { type: 'editor', uri },
  editorUid: 101,
  icon: '',
  id: 1,
  isDirty: false,
  isPreview: false,
  loadingState: LoadingState.Loaded,
  title: uri,
  uri,
  viewletModuleId: 'Editor',
  ...overrides,
})

const createState = (tab: Tab): MainAreaState => ({
  ...createDefaultState(),
  fileIconCache: { [readmeUri]: 'markdown.svg', [viewUri]: 'default.svg' },
  layout: {
    activeGroupId: 1,
    direction: 1,
    groups: [{ activeTabId: 1, direction: 1, id: 1, isEmpty: false, isFocused: true, size: 100, tabs: [tab] }],
  },
  uid,
})

const events: unknown[][] = []

interface OpenOptions {
  readonly created?: Promise<void>
  readonly moduleId?: Promise<string> | string
  readonly preview?: boolean
}

const startOpen = ({ created = Promise.resolve(), moduleId = 'WebView', preview = false }: OpenOptions): Promise<void> => {
  RendererWorker.set(
    createMockRpc({
      commandMap: {
        'FileSystem.getFileSize': () => 0,
        'Layout.createViewlet': () => created,
        'Layout.getModuleId': () => moduleId,
        'Layout.handleActiveEditorChange': (...args: readonly unknown[]) => {
          events.push(['active', ...args])
        },
        'Layout.renderMainAreaPending': () => {
          events.push(['render'])
        },
        'Layout.setMountedViewlets': () => {},
        'Preferences.get': () => undefined,
        'Viewlet.dispose': () => {},
        'Viewlet.getActionsUid': () => 0,
        'Viewlet.getTitle': () => '',
        'Viewlet.runLoadContentLater': () => {},
      },
    }),
  )
  const open = MainAreaStates.wrapAsyncCommand((context) =>
    openInputWithContext(context, { editorInput: { type: 'editor', uri: viewUri }, focus: false, preview }),
  )
  return open(uid)
}

beforeEach(() => {
  jest.useFakeTimers()
  events.length = 0
  const state = createState(createTab(readmeUri))
  MainAreaStates.set(uid, state, state)
})

afterEach(async () => {
  MainAreaStates.clear()
  await flushDeferredDisposals()
  jest.useRealTimers()
})

test.each([true, false])('a loading view becomes the active editor when its tab is painted, preview: %s', async (isPreview) => {
  const state = createState(createTab(readmeUri, { isPreview }))
  MainAreaStates.set(uid, state, state)
  const { promise: created, resolve: finish } = Promise.withResolvers<void>()
  const opening = startOpen({ created, preview: isPreview })
  await jest.advanceTimersByTimeAsync(99)
  // The outgoing editor is still painted.
  expect(events).toStrictEqual([])
  await jest.advanceTimersByTimeAsync(1)
  expect(events).toStrictEqual([['active', viewUri, false], ['render']])
  finish()
  await opening
  expect(events.at(-1)).toStrictEqual(['active', viewUri, false])
})

test('a view that is resolved after its tab was painted becomes the active editor at once', async () => {
  const { promise: created, resolve: finish } = Promise.withResolvers<void>()
  const { promise: moduleId, resolve } = Promise.withResolvers<string>()
  const opening = startOpen({ created, moduleId })
  await jest.advanceTimersByTimeAsync(100)
  expect(events).toStrictEqual([['render']])
  resolve('WebView')
  await jest.advanceTimersByTimeAsync(0)
  expect(events).toStrictEqual([['render'], ['active', viewUri, false]])
  finish()
  await opening
})

test('a text editor becomes the active editor when it is ready', async () => {
  const { promise: created, resolve: finish } = Promise.withResolvers<void>()
  const opening = startOpen({ created, moduleId: 'Editor' })
  await jest.advanceTimersByTimeAsync(200)
  expect(events).toStrictEqual([['render']])
  finish()
  await opening
  expect(events.filter(([type]) => type === 'active')).toStrictEqual([['active', viewUri, true]])
})

test('a failed open leaves no active text editor', async () => {
  const { promise: created, reject } = Promise.withResolvers<void>()
  const opening = startOpen({ created, moduleId: 'Editor' })
  await jest.advanceTimersByTimeAsync(200)
  reject(new Error('file not found'))
  await opening
  expect(events.at(-1)).toStrictEqual(['active', viewUri, false])
})

test('a background tab does not change the active editor', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})
  await notifyPendingEditor(createState(createTab(viewUri, { loadingState: LoadingState.Loading, viewletModuleId: 'WebView' })), 2)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('a failed notification does not fail the open', async () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
  using _mockRpc = RendererWorker.registerMockRpc({
    'Layout.handleActiveEditorChange': () => {
      throw new Error('command unavailable')
    },
  })
  await notifyPendingEditor(createState(createTab(viewUri, { loadingState: LoadingState.Loading, viewletModuleId: 'WebView' })), 1)
  expect(warn).toHaveBeenCalledTimes(1)
  warn.mockRestore()
})

const textEditorCases: readonly { readonly expected: boolean; readonly overrides: Partial<Tab> }[] = [
  { expected: true, overrides: {} },
  { expected: true, overrides: { viewletModuleId: undefined } },
  { expected: true, overrides: { editorInput: undefined } },
  { expected: false, overrides: { editorInput: undefined, viewletModuleId: undefined } },
  { expected: false, overrides: { viewletModuleId: 'WebView' } },
  { expected: false, overrides: { loadingState: LoadingState.Error } },
  { expected: false, overrides: { loadingState: LoadingState.Large } },
  { expected: false, overrides: { loadingState: LoadingState.Binary } },
]

test.each(textEditorCases)('hasActiveTextEditor is $expected with $overrides', ({ expected, overrides }) => {
  const state = createState(createTab(readmeUri, overrides))
  expect(hasActiveTextEditor(state)).toBe(expected)
})
