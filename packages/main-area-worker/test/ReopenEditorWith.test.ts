import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getViewProviderEntries, reopenEditorWith } from '../src/parts/ReopenEditorWith/ReopenEditorWith.ts'

const createState = (): MainAreaState => ({
  ...createDefaultState(),
  height: 600,
  layout: {
    activeGroupId: 1,
    direction: 1,
    groups: [
      {
        activeTabId: 7,
        direction: 1,
        id: 1,
        isEmpty: false,
        isFocused: true,
        size: 100,
        tabs: [
          {
            editorInput: {
              type: 'image',
              uri: 'file:///workspace/image.png',
            },
            editorUid: 42,
            icon: 'image-icon',
            id: 7,
            isDirty: false,
            isPreview: false,
            loadingState: 3,
            title: 'image.png',
            uri: 'file:///workspace/image.png',
          },
        ],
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

test('getViewProviderEntries returns text editor and matching registered providers', async () => {
  using _mockRpc = RendererWorker.registerMockRpc({
    'WebView.getEditorProviders': async () => [
      {
        id: 'builtin.csv-viewer',
        name: 'CSV Viewer',
        selector: ['.csv'],
      },
      {
        id: 'builtin.markdown-preview',
        name: 'Markdown Preview',
        selector: ['.md'],
      },
    ],
  })

  await expect(getViewProviderEntries('file:///workspace/data.csv')).resolves.toStrictEqual([
    {
      id: 'editor',
      label: 'Text Editor',
      type: 'editor',
    },
    {
      id: 'builtin.csv-viewer',
      label: 'CSV Viewer',
      type: 'webview',
    },
  ])
})

test('getViewProviderEntries falls back to text editor when provider lookup fails', async () => {
  using _mockRpc = RendererWorker.registerMockRpc({
    'WebView.getEditorProviders': async () => {
      throw new Error('provider lookup failed')
    },
  })

  await expect(getViewProviderEntries('file:///workspace/image.png')).resolves.toStrictEqual([
    {
      id: 'editor',
      label: 'Text Editor',
      type: 'editor',
    },
  ])
})

test('getViewProviderEntries falls back through provider title metadata', async () => {
  using _mockRpc = RendererWorker.registerMockRpc({
    'WebView.getEditorProviders': async () => [
      {
        id: 'title-provider',
        selector: ['.png'],
        title: 'Provider Title',
      },
      {
        elements: [{ type: 'title', value: 'Element Title' }],
        id: 'element-provider',
        selector: ['.png'],
      },
      {
        id: 'id-provider',
        selector: ['.png'],
      },
    ],
  })

  const entries = await getViewProviderEntries('file:///workspace/image.png')

  expect(entries.map((entry) => entry.label)).toStrictEqual(['Text Editor', 'Provider Title', 'Element Title', 'id-provider'])
})

test('reopenEditorWith reopens an image preview as a text editor in the same tab', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ExtensionHostQuickPick.showQuickPick': async ({ items }: { readonly items: readonly { readonly value: string }[] }) => items[0].value,
    'Layout.createViewlet': async () => {},
    'Viewlet.dispose': async () => {},
    'Viewlet.getTitle': async () => undefined,
    'WebView.getEditorProviders': async () => [],
  })
  const { context, getState } = createContext(createState())

  await reopenEditorWith(context)

  const tab = getState().layout.groups[0].tabs[0]
  expect(tab).toMatchObject({
    editorInput: {
      forceText: true,
      type: 'editor',
      uri: 'file:///workspace/image.png',
    },
    icon: 'image-icon',
    id: 7,
    isPreview: false,
    loadingState: 3,
    title: 'image.png',
    uri: 'file:///workspace/image.png',
  })
  expect(tab.editorUid).not.toBe(42)
  expect(mockRpc.invocations).toStrictEqual([
    ['WebView.getEditorProviders'],
    [
      'ExtensionHostQuickPick.showQuickPick',
      {
        items: [
          {
            description: '',
            label: 'Text Editor',
            value: {
              id: 'editor',
              label: 'Text Editor',
              type: 'editor',
            },
          },
        ],
        placeholder: 'Select Editor',
      },
    ],
    ['FileSystem.getFileSize', 'file:///workspace/image.png'],
    ['Preferences.get', 'files.maxFileSizeMB'],
    ['Layout.createViewlet', 'Editor', tab.editorUid, 7, { height: 565, width: 800, x: 0, y: 35 }, 'file:///workspace/image.png'],
    ['Viewlet.getTitle', tab.editorUid],
    ['Viewlet.getActionsUid', tab.editorUid],
    ['Viewlet.dispose', 42],
  ])
})

test('reopenEditorWith directly reopens an image preview as text when requested', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Viewlet.dispose': async () => {},
    'Viewlet.getTitle': async () => undefined,
  })
  const { context, getState } = createContext(createState())

  await reopenEditorWith(context, 'editor')

  const tab = getState().layout.groups[0].tabs[0]
  expect(tab.editorInput).toStrictEqual({
    forceText: true,
    type: 'editor',
    uri: 'file:///workspace/image.png',
  })
  expect(tab).not.toHaveProperty('editorType')
  expect(mockRpc.invocations).toStrictEqual([
    ['FileSystem.getFileSize', 'file:///workspace/image.png'],
    ['Preferences.get', 'files.maxFileSizeMB'],
    ['Layout.createViewlet', 'Editor', tab.editorUid, 7, { height: 565, width: 800, x: 0, y: 35 }, 'file:///workspace/image.png'],
    ['Viewlet.getTitle', tab.editorUid],
    ['Viewlet.getActionsUid', tab.editorUid],
    ['Viewlet.dispose', 42],
  ])
})

test('reopenEditorWith opens a selected registered provider', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ExtensionHostQuickPick.showQuickPick': async ({ items }: { readonly items: readonly { readonly value: string }[] }) => items[1].value,
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'WebView',
    'Viewlet.dispose': async () => {},
    'Viewlet.getTitle': async () => undefined,
    'WebView.getEditorProviders': async () => [
      {
        id: 'builtin.image-viewer',
        name: 'Image Viewer',
        selector: ['.png'],
      },
    ],
  })
  const { context, getState } = createContext(createState())

  await reopenEditorWith(context)

  const tab = getState().layout.groups[0].tabs[0]
  expect(tab.editorInput).toStrictEqual({
    providerId: 'builtin.image-viewer',
    type: 'webview',
    uri: 'file:///workspace/image.png',
  })
  expect(tab).not.toHaveProperty('editorType')
  expect(mockRpc.invocations).toContainEqual(['Layout.getModuleId', 'file:///workspace/image.png', 'builtin.image-viewer'])
  expect(mockRpc.invocations).toContainEqual([
    'Layout.createViewlet',
    'WebView',
    tab.editorUid,
    7,
    { height: 565, width: 800, x: 0, y: 35 },
    'file:///workspace/image.png',
  ])
})

test('reopenEditorWith keeps the current editor when the quick pick is cancelled', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ExtensionHostQuickPick.showQuickPick': async () => undefined,
    'WebView.getEditorProviders': async () => [],
  })
  const initialState = createState()
  const { context, getState } = createContext(initialState)

  await reopenEditorWith(context)

  expect(getState()).toBe(initialState)
  expect(mockRpc.invocations).toStrictEqual([
    ['WebView.getEditorProviders'],
    [
      'ExtensionHostQuickPick.showQuickPick',
      expect.objectContaining({
        placeholder: 'Select Editor',
      }),
    ],
  ])
})

test('reopenEditorWith does nothing when there is no active tab', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})
  const initialState = createDefaultState()
  const { context, getState } = createContext(initialState)

  await reopenEditorWith(context)

  expect(getState()).toBe(initialState)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('reopenEditorWith keeps the current editor when a provider has no module', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ExtensionHostQuickPick.showQuickPick': async ({ items }: { readonly items: readonly { readonly value: string }[] }) => items[1].value,
    'Layout.getModuleId': async () => undefined,
    'WebView.getEditorProviders': async () => [
      {
        id: 'missing-provider',
        name: 'Missing Provider',
        selector: ['.png'],
      },
    ],
  })
  const initialState = createState()
  const { context, getState } = createContext(initialState)

  await reopenEditorWith(context)

  expect(getState()).toBe(initialState)
  expect(mockRpc.invocations).toContainEqual(['Layout.getModuleId', 'file:///workspace/image.png', 'missing-provider'])
})

test('reopenEditorWith stops when the selected tab closes during provider resolution', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ExtensionHostQuickPick.showQuickPick': async ({ items }: { readonly items: readonly { readonly value: string }[] }) => items[0].value,
    'WebView.getEditorProviders': async () => [],
  })
  const initialState = createState()
  const closedState = createDefaultState()
  let getStateCount = 0
  const context: AsyncCommandContext<MainAreaState> = {
    getState: () => {
      getStateCount++
      return getStateCount === 1 ? initialState : closedState
    },
    updateState: () => Promise.resolve(closedState),
  }

  await reopenEditorWith(context)

  expect(mockRpc.invocations).toHaveLength(2)
})

test('reopenEditorWith does not dispose an editor that has no viewlet', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ExtensionHostQuickPick.showQuickPick': async ({ items }: { readonly items: readonly { readonly value: string }[] }) => items[0].value,
    'Layout.createViewlet': async () => {},
    'Viewlet.getTitle': async () => undefined,
    'WebView.getEditorProviders': async () => [],
  })
  const initialState = createState()
  const stateWithoutViewlet: MainAreaState = {
    ...initialState,
    layout: {
      ...initialState.layout,
      groups: initialState.layout.groups.map((group) => ({
        ...group,
        tabs: group.tabs.map((tab) => ({
          ...tab,
          editorUid: -1,
        })),
      })),
    },
  }
  const { context, getState } = createContext(stateWithoutViewlet)

  await reopenEditorWith(context)

  expect(getState().layout.groups[0].tabs[0].loadingState).toBe(3)
  expect(mockRpc.invocations.some(([command]) => command === 'Viewlet.dispose')).toBe(false)
})

test('reopenEditorWith checks the text limit before replacing the current viewer', async () => {
  const size = 2 * 1024 * 1024
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.getFileSize': async () => size,
    'Preferences.get': async () => 1,
    'Viewlet.dispose': async () => {},
  })
  const { context, getState } = createContext(createState())

  await reopenEditorWith(context, 'editor')

  expect(getState().layout.groups[0].tabs[0]).toMatchObject({
    editorInput: { forceText: true, type: 'editor' },
    editorUid: -1,
    fileSize: size,
    loadingState: 6,
  })
  expect(mockRpc.invocations).toContainEqual(['Viewlet.dispose', 42])
  expect(mockRpc.invocations).not.toContainEqual(expect.arrayContaining(['Layout.createViewlet']))
})
