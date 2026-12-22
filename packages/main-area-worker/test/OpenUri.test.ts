import { expect, test, afterEach } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import type { OpenUriOptions } from '../src/parts/OpenUriOptions/OpenUriOptions.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as MainAreaStates from '../src/parts/MainAreaStates/MainAreaStates.ts'
import { openUri } from '../src/parts/OpenUri/OpenUri.ts'

const isSetupInvocation = ([command]: readonly unknown[]): boolean =>
  [
    'FileSystem.getFileSize',
    'Preferences.get',
    'Viewlet.getTitle',
    'Viewlet.getActionsUid',
    'Layout.renderMainAreaPending',
    'Viewlet.runLoadContentLater',
  ].every((method) => method !== command)

// Clear the global state store between tests to prevent interference
afterEach(() => {
  // Reset state for uid 0 (used by most tests)
  const defaultState = createDefaultState()
  MainAreaStates.set(0, defaultState, defaultState)
})

test('openUri should create a new group and tab when no groups exist', async () => {
  const state: MainAreaState = createDefaultState()
  const options: OpenUriOptions = {
    focus: false,
    preview: false,
    uri: 'file:///path/to/file.ts',
  }

  const result = await openUri(state, options)

  expect(result).toBeDefined()
  expect(result.layout.groups).toHaveLength(1)
  expect(result.layout.activeGroupId).toBeDefined()
  expect(result.layout.groups[0].tabs).toHaveLength(1)
  expect(result.layout.groups[0].tabs[0].uri).toBe('file:///path/to/file.ts')
  expect(result.layout.groups[0].tabs[0].title).toBe('file.ts')
  expect(result.layout.groups[0].activeTabId).toBe(result.layout.groups[0].tabs[0].id)
  expect(result.layout.groups[0].isFocused).toBe(true)
})

test('openUri should add tab to active group when group exists', async () => {
  const state: MainAreaState = {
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
          tabs: [
            {
              editorUid: -1,
              errorMessage: '',
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              language: 'plaintext',
              loadingState: 1,
              title: 'Existing File',
              uri: 'file:///existing/file',
            },
          ],
        },
      ],
    },
  }
  const options: OpenUriOptions = {
    focus: false,
    preview: false,
    uri: 'file:///path/to/new/file.ts',
  }

  const result = await openUri(state, options)

  expect(result).toBeDefined()
  expect(result.layout.groups).toHaveLength(1)
  expect(result.layout.groups[0].tabs).toHaveLength(2)
  expect(result.layout.groups[0].tabs[1].uri).toBe('file:///path/to/new/file.ts')
  expect(result.layout.groups[0].activeTabId).toBe(result.layout.groups[0].tabs[1].id)
})

test('openUri should default preview to false when omitted', async () => {
  const state: MainAreaState = createDefaultState()
  const options = {
    focus: false,
    uri: 'file:///path/to/file.ts',
  }

  const result = await openUri(state, options)

  expect(result.layout.groups[0].tabs[0].isPreview).toBe(false)
})

test('openUri should create a preview tab when requested', async () => {
  const state: MainAreaState = createDefaultState()
  const result = await openUri(state, {
    focus: true,
    preview: true,
    uri: 'file:///path/to/preview.ts',
  })

  expect(result.layout.groups[0].tabs[0].isPreview).toBe(true)
})

test('openUri should pass editor context to the created viewlet', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'editor.text',
    'Viewlet.focusSelector': async () => {},
  })
  const editorContext = {
    endColumnIndex: 17,
    endRowIndex: 42,
    startColumnIndex: 12,
    startRowIndex: 42,
  }

  await openUri(createDefaultState(), {
    focus: true,
    uri: 'file:///path/to/definition.ts',
    ...editorContext,
  })

  expect(mockRpc.invocations).toContainEqual([
    'Layout.createViewlet',
    'editor.text',
    expect.any(Number),
    expect.any(Number),
    { height: -35, width: 0, x: 0, y: 35 },
    'file:///path/to/definition.ts',
    [{ ...editorContext, deferLoadContentLater: true, focus: true }],
  ])
})

test('openUri should replace active preview tab instead of adding a new tab', async () => {
  const state: MainAreaState = {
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
          tabs: [
            {
              editorUid: -1,
              errorMessage: '',
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: true,
              language: 'typescript',
              loadingState: 1,
              title: 'Preview File',
              uri: 'file:///path/to/preview-file.ts',
            },
          ],
        },
      ],
    },
  }
  const options: OpenUriOptions = {
    focus: false,
    preview: false,
    uri: 'file:///path/to/replacement.ts',
  }

  const result = await openUri(state, options)

  expect(result.layout.groups[0].tabs).toHaveLength(1)
  expect(result.layout.groups[0].tabs[0].id).not.toBe(1)
  expect(result.layout.groups[0].tabs[0].uri).toBe('file:///path/to/replacement.ts')
  expect(result.layout.groups[0].tabs[0].isPreview).toBe(false)
  expect(result.layout.groups[0].activeTabId).toBe(result.layout.groups[0].tabs[0].id)
})

test('openUri should replace a preview with a new tab identity and matching editor input', async () => {
  using _mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'editor.text',
    'Viewlet.dispose': async () => {},
  })
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 2,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: [
            {
              editorInput: {
                type: 'editor',
                uri: 'file:///workspace/index.html',
              },
              editorUid: 41,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              loadingState: 3,
              title: 'index.html',
              uri: 'file:///workspace/index.html',
            },
            {
              editorInput: {
                type: 'editor',
                uri: 'file:///workspace/package.json',
              },
              editorUid: 42,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: true,
              loadingState: 3,
              title: 'package.json',
              uri: 'file:///workspace/package.json',
            },
          ],
        },
      ],
    },
  }

  const result = await openUri(state, {
    focus: true,
    preview: true,
    uri: 'file:///workspace/vite.config.js',
  })

  const [indexTab, viteTab] = result.layout.groups[0].tabs
  expect(indexTab).toBe(state.layout.groups[0].tabs[0])
  expect(viteTab).toMatchObject({
    editorInput: {
      type: 'editor',
      uri: 'file:///workspace/vite.config.js',
    },
    isPreview: true,
    title: 'vite.config.js',
    uri: 'file:///workspace/vite.config.js',
  })
  expect(viteTab.id).not.toBe(2)
  expect(viteTab.editorUid).not.toBe(42)
  expect(result.layout.groups[0].activeTabId).toBe(viteTab.id)
})

test('openUri should dispose the replaced preview editor and create a new one', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.stat': async () => 1,
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'editor.text',
    'Viewlet.dispose': async () => {},
  })
  const state: MainAreaState = {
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
          tabs: [
            {
              editorUid: 42,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: true,
              loadingState: 3,
              title: 'Preview File',
              uri: 'file:///path/to/preview-file.ts',
            },
          ],
        },
      ],
    },
  }

  const result = await openUri(state, {
    focus: true,
    preview: true,
    uri: 'file:///path/to/replacement.ts',
  })

  const [tab] = result.layout.groups[0].tabs
  expect(tab.editorUid).not.toBe(42)
  expect(mockRpc.invocations).toContainEqual(['Viewlet.dispose', 42])
  expect(mockRpc.invocations).toContainEqual([
    'Layout.createViewlet',
    'editor.text',
    tab.editorUid,
    tab.id,
    { height: -35, width: 0, x: 0, y: 35 },
    'file:///path/to/replacement.ts',
    [{ deferLoadContentLater: true, focus: true }],
  ])
})

test('openUri should activate existing tab if URI already exists', async () => {
  const state: MainAreaState = {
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
          tabs: [
            {
              editorUid: -1,
              errorMessage: '',
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              language: 'typescript',
              loadingState: 1,
              title: 'Existing File',
              uri: 'file:///path/to/file.ts',
            },
            {
              editorUid: -1,
              errorMessage: '',
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              language: 'typescript',
              loadingState: 1,
              title: 'Other File',
              uri: 'file:///path/to/other/file.ts',
            },
          ],
        },
      ],
    },
  }
  const options: OpenUriOptions = {
    focus: false,
    preview: false,
    uri: 'file:///path/to/file.ts',
  }

  const result = await openUri(state, options)

  expect(result).toBeDefined()
  expect(result.layout.groups[0].tabs).toHaveLength(2)
  expect(result.layout.groups[0].activeTabId).toBe(1)
})

test('openUri should pin an existing preview tab when opened as non-preview', async () => {
  const state: MainAreaState = {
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
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: true,
              loadingState: 3,
              title: 'Preview File',
              uri: 'file:///path/to/file.ts',
            },
          ],
        },
      ],
    },
  }

  const result = await openUri(state, {
    focus: true,
    preview: false,
    uri: 'file:///path/to/file.ts',
  })

  expect(result.layout.groups[0].tabs).toHaveLength(1)
  expect(result.layout.groups[0].tabs[0].isPreview).toBe(false)
})

test('openUri should activate existing tab in different group', async () => {
  const state: MainAreaState = {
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
          size: 50,
          tabs: [
            {
              editorUid: -1,
              errorMessage: '',
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              language: 'typescript',
              loadingState: 1,
              title: 'File 1',
              uri: 'file:///path/to/file1.ts',
            },
          ],
        },
        {
          activeTabId: 2,
          direction: 1,
          id: 2,
          isEmpty: false,
          isFocused: false,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              errorMessage: '',
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              language: 'typescript',
              loadingState: 1,
              title: 'File 2',
              uri: 'file:///path/to/file2.ts',
            },
          ],
        },
      ],
    },
  }
  const options: OpenUriOptions = {
    focus: false,
    preview: false,
    uri: 'file:///path/to/file2.ts',
  }

  const result = await openUri(state, options)

  expect(result).toBeDefined()
  expect(result.layout.groups).toHaveLength(2)
  expect(result.layout.groups[0].tabs).toHaveLength(1)
  expect(result.layout.groups[1].tabs).toHaveLength(1)
  expect(result.layout.activeGroupId).toBe(2)
  expect(result.layout.groups[1].activeTabId).toBe(2)
  expect(result.layout.groups[1].isFocused).toBe(true)
})

test('openUri should create group when activeGroupId points to non-existent group', async () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 999,
      direction: 1,
      groups: [],
    },
  }
  const options: OpenUriOptions = {
    focus: false,
    preview: false,
    uri: 'file:///path/to/file.ts',
  }

  const result = await openUri(state, options)

  expect(result).toBeDefined()
  expect(result.layout.groups).toHaveLength(1)
  expect(result.layout.activeGroupId).toBeDefined()
  expect(result.layout.groups[0].tabs).toHaveLength(1)
  expect(result.layout.groups[0].tabs[0].uri).toBe('file:///path/to/file.ts')
})

test('openUri should open extension detail URIs with extension detail editor input', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
  })

  const state = createDefaultState()

  const result = await openUri(state, {
    focus: false,
    preview: false,
    uri: 'extension-detail:///chat',
  })

  const tab = result.layout.groups[0].tabs[0]

  expect(tab).not.toHaveProperty('editorType')
  expect(tab.editorInput).toStrictEqual({
    extensionId: 'chat',
    type: 'extension-detail-view',
  })
  expect(mockRpc.invocations.filter(isSetupInvocation)).toStrictEqual([
    ['Layout.createViewlet', 'ExtensionDetail', tab.editorUid, tab.id, { height: -35, width: 0, x: 0, y: 35 }, 'extension-detail:///chat'],
  ])
})

test('openUri should use Process Explorer title for process explorer URI', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
  })

  const state = createDefaultState()

  const result = await openUri(state, {
    focus: false,
    preview: false,
    uri: 'process-explorer://',
  })

  const tab = result.layout.groups[0].tabs[0]

  expect(tab.uri).toBe('process-explorer://')
  expect(tab.title).toBe('Process Explorer')
  expect(tab).not.toHaveProperty('editorType')
  expect(tab.editorInput).toStrictEqual({
    type: 'process-explorer',
  })
  expect(mockRpc.invocations.filter(isSetupInvocation)).toStrictEqual([
    ['Layout.createViewlet', 'ProcessExplorer', tab.editorUid, tab.id, { height: -35, width: 0, x: 0, y: 35 }, 'process-explorer://'],
  ])
})

test('openUri should validate state parameter', async () => {
  const options: OpenUriOptions = {
    focus: false,
    preview: false,
    uri: 'file:///path/to/file.ts',
  }

  await expect(openUri(null as unknown as Parameters<typeof openUri>[0], options)).rejects.toThrow("Cannot destructure property 'uid'")
})

test('openUri should validate options parameter', async () => {
  const state: MainAreaState = createDefaultState()

  await expect(openUri(state, null as unknown as Parameters<typeof openUri>[1])).rejects.toThrow("Cannot read properties of null (reading 'uri')")
})

// Tests for lines 45-85: viewlet creation, bounds calculation, and lifecycle management

test('openUri should calculate bounds with correct TAB_HEIGHT offset', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'editor.text',
  })

  const state: MainAreaState = {
    ...createDefaultState(),
    height: 600,
    uid: 1,
    width: 800,
    x: 100,
    y: 200,
  }
  const options: OpenUriOptions = {
    focus: false,
    preview: false,
    uri: 'file:///path/to/file.ts',
  }

  const result = await openUri(state, options)
  const tab = result.layout.groups[0].tabs[0]

  expect(result).toBeDefined()
  expect(mockRpc.invocations.filter(isSetupInvocation)).toStrictEqual([
    ['Layout.getModuleId', 'file:///path/to/file.ts', null, true],
    [
      'Layout.createViewlet',
      'editor.text',
      tab.editorUid,
      tab.id,
      { height: 565, width: 800, x: 100, y: 235 },
      'file:///path/to/file.ts',
      [{ deferLoadContentLater: true, focus: false }],
    ],
  ])
})

test('openUri should create viewlet for new tab', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'editor.text',
  })

  const state: MainAreaState = createDefaultState()
  const options: OpenUriOptions = {
    focus: false,
    preview: false,
    uri: 'file:///path/to/file.ts',
  }

  const result = await openUri(state, options)
  const tab = result.layout.groups[0].tabs[0]

  expect(result).toBeDefined()
  expect(mockRpc.invocations.filter(isSetupInvocation)).toStrictEqual([
    ['Layout.getModuleId', 'file:///path/to/file.ts', null, true],
    [
      'Layout.createViewlet',
      'editor.text',
      tab.editorUid,
      tab.id,
      { height: -35, width: 0, x: 0, y: 35 },
      'file:///path/to/file.ts',
      [{ deferLoadContentLater: true, focus: false }],
    ],
  ])
})

test('openUri should not create viewlet when getViewletModuleId returns undefined', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.getModuleId': async () => undefined,
  })

  const state: MainAreaState = createDefaultState()
  const options: OpenUriOptions = {
    focus: false,
    preview: false,
    uri: 'file:///path/to/file.ts',
  }

  const result = await openUri(state, options)

  expect(result).toBeDefined()
  expect(mockRpc.invocations.filter(isSetupInvocation)).toStrictEqual([['Layout.getModuleId', 'file:///path/to/file.ts', null, true]])
})

test('openUri should assign valid editorUid after viewlet creation', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'editor.text',
  })

  const state: MainAreaState = createDefaultState()
  const options: OpenUriOptions = {
    focus: false,
    preview: false,
    uri: 'file:///path/to/file.ts',
  }

  const result = await openUri(state, options)

  expect(result).toBeDefined()
  // Verify that the tab has a valid editorUid assigned (not -1)
  const tab = result.layout.groups[0]?.tabs[0]
  expect(tab).toBeDefined()
  expect(tab.editorUid).not.toBe(-1)
  expect(typeof tab.editorUid).toBe('number')
  expect(mockRpc.invocations.filter(isSetupInvocation)).toStrictEqual([
    ['Layout.getModuleId', 'file:///path/to/file.ts', null, true],
    [
      'Layout.createViewlet',
      'editor.text',
      tab.editorUid,
      tab.id,
      { height: -35, width: 0, x: 0, y: 35 },
      'file:///path/to/file.ts',
      [{ deferLoadContentLater: true, focus: false }],
    ],
  ])
})

test('openUri should pass correct parameters to createViewlet', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'editor.text',
  })

  const state: MainAreaState = {
    ...createDefaultState(),
    height: 800,
    width: 1000,
    x: 50,
    y: 100,
  }
  const options: OpenUriOptions = {
    focus: false,
    preview: false,
    uri: 'file:///path/to/test.js',
  }

  const result = await openUri(state, options)
  const tab = result.layout.groups[0].tabs[0]

  expect(mockRpc.invocations.filter(isSetupInvocation)).toStrictEqual([
    ['Layout.getModuleId', 'file:///path/to/test.js', null, true],
    [
      'Layout.createViewlet',
      'editor.text',
      tab.editorUid,
      tab.id,
      { height: 765, width: 1000, x: 50, y: 135 },
      'file:///path/to/test.js',
      [{ deferLoadContentLater: true, focus: false }],
    ],
  ])
})

test('openUri should switch viewlet from previous tab to new tab', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'editor.text',
  })

  const state: MainAreaState = {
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
          tabs: [
            {
              editorUid: 5,
              errorMessage: '',
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              language: 'typescript',
              loadingState: 1,
              title: 'Existing File',
              uri: 'file:///existing/file.ts',
            },
          ],
        },
      ],
    },
  }
  const options: OpenUriOptions = {
    focus: false,
    preview: false,
    uri: 'file:///path/to/new.ts',
  }

  const result = await openUri(state, options)
  const tab = result.layout.groups[0].tabs[1]

  expect(result).toBeDefined()
  expect(result.layout.groups[0].tabs).toHaveLength(2)
  expect(mockRpc.invocations.filter(isSetupInvocation)).toStrictEqual([
    ['Layout.getModuleId', 'file:///path/to/new.ts', null, true],
    [
      'Layout.createViewlet',
      'editor.text',
      tab.editorUid,
      tab.id,
      { height: -35, width: 0, x: 0, y: 35 },
      'file:///path/to/new.ts',
      [{ deferLoadContentLater: true, focus: false }],
    ],
  ])
})

test('openUri should handle bounds calculation with different main area dimensions', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'editor.text',
  })

  const state: MainAreaState = {
    ...createDefaultState(),
    height: 1080,
    width: 1920,
    x: 0,
    y: 0,
  }
  const options: OpenUriOptions = {
    focus: false,
    preview: false,
    uri: 'file:///large-screen.ts',
  }

  const result = await openUri(state, options)
  const tab = result.layout.groups[0].tabs[0]

  expect(mockRpc.invocations.filter(isSetupInvocation)).toStrictEqual([
    ['Layout.getModuleId', 'file:///large-screen.ts', null, true],
    [
      'Layout.createViewlet',
      'editor.text',
      tab.editorUid,
      tab.id,
      { height: 1045, width: 1920, x: 0, y: 35 },
      'file:///large-screen.ts',
      [{ deferLoadContentLater: true, focus: false }],
    ],
  ])
})

test('openUri should use TAB_HEIGHT constant of 35 pixels', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'editor.markdown',
  })

  const state: MainAreaState = {
    ...createDefaultState(),
    height: 400,
    width: 500,
    x: 10,
    y: 50,
  }
  const options: OpenUriOptions = {
    focus: false,
    preview: false,
    uri: 'file:///document.md',
  }

  const result = await openUri(state, options)
  const tab = result.layout.groups[0].tabs[0]

  expect(mockRpc.invocations.filter(isSetupInvocation)).toStrictEqual([
    ['Layout.getModuleId', 'file:///document.md', null, true],
    [
      'Layout.createViewlet',
      'editor.markdown',
      tab.editorUid,
      tab.id,
      { height: 365, width: 500, x: 10, y: 85 },
      'file:///document.md',
      [{ deferLoadContentLater: true, focus: false }],
    ],
  ])
})
test('openUri should load and set file icon for new tab', async () => {
  const { IconThemeWorker } = await import('@lvce-editor/rpc-registry')
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'editor.text',
  })

  using mockIconRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': async () => ['file-icon-typescript'],
  })

  const state: MainAreaState = {
    ...createDefaultState(),
    fileIconCache: {},
  }
  const options: OpenUriOptions = {
    focus: false,
    preview: false,
    uri: 'file:///path/to/file.ts',
  }

  const result = await openUri(state, options)
  const tab = result.layout.groups[0].tabs[0]

  expect(result).toBeDefined()
  expect(tab.icon).toBe('file-icon-typescript')
  expect(mockRpc.invocations.filter(isSetupInvocation)).toStrictEqual([
    ['Layout.getModuleId', 'file:///path/to/file.ts', null, true],
    [
      'Layout.createViewlet',
      'editor.text',
      tab.editorUid,
      tab.id,
      { height: -35, width: 0, x: 0, y: 35 },
      'file:///path/to/file.ts',
      [{ deferLoadContentLater: true, focus: false }],
    ],
  ])
  expect(mockIconRpc.invocations).toContainEqual(['IconTheme.getIcons', expect.any(Array)])
})

test('openUri should preserve built-in tab metadata for cookie importer uri', async () => {
  const { IconThemeWorker } = await import('@lvce-editor/rpc-registry')
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'CookieImport',
  })
  using mockIconRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': async () => ['default-file-icon'],
  })

  const result = await openUri(createDefaultState(), {
    focus: false,
    preview: false,
    uri: 'cookie-import-view:///',
  })
  const tab = result.layout.groups[0].tabs[0]

  expect(tab.title).toBe('Import Firefox Cookies')
  expect(tab.icon).toBe('MaskIconRecordKey')
  expect(mockRpc.invocations.filter(isSetupInvocation)).toStrictEqual([
    ['Layout.getModuleId', 'cookie-import-view:///', null, true],
    [
      'Layout.createViewlet',
      'CookieImport',
      tab.editorUid,
      tab.id,
      { height: -35, width: 0, x: 0, y: 35 },
      'cookie-import-view:///',
      [{ deferLoadContentLater: true, focus: false }],
    ],
  ])
  expect(mockIconRpc.invocations).toStrictEqual([])
})

test('openUri should update fileIconCache with loaded icon', async () => {
  const { IconThemeWorker } = await import('@lvce-editor/rpc-registry')
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'editor.text',
  })

  using mockIconRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': async () => ['file-icon-text'],
  })

  const state: MainAreaState = {
    ...createDefaultState(),
    fileIconCache: {},
  }
  const options: OpenUriOptions = {
    focus: false,
    preview: false,
    uri: 'file:///path/to/file.txt',
  }

  const result = await openUri(state, options)
  const tab = result.layout.groups[0].tabs[0]

  expect(result.fileIconCache['file:///path/to/file.txt']).toBe('file-icon-text')
  expect(mockRpc.invocations.filter(isSetupInvocation)).toStrictEqual([
    ['Layout.getModuleId', 'file:///path/to/file.txt', null, true],
    [
      'Layout.createViewlet',
      'editor.text',
      tab.editorUid,
      tab.id,
      { height: -35, width: 0, x: 0, y: 35 },
      'file:///path/to/file.txt',
      [{ deferLoadContentLater: true, focus: false }],
    ],
  ])
  expect(mockIconRpc.invocations).toContainEqual(['IconTheme.getIcons', expect.any(Array)])
})

test('openUri should handle icon loading failure gracefully', async () => {
  const { IconThemeWorker } = await import('@lvce-editor/rpc-registry')
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'editor.text',
  })

  using mockIconRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': async () => {
      throw new Error('Icon loading failed')
    },
  })

  const state: MainAreaState = createDefaultState()
  const options: OpenUriOptions = {
    focus: false,
    preview: false,
    uri: 'file:///path/to/file.ts',
  }

  const result = await openUri(state, options)
  const tab = result.layout.groups[0].tabs[0]

  // Should still return valid result even if icon loading fails
  expect(result).toBeDefined()
  expect(result.layout.groups[0].tabs).toHaveLength(1)
  expect(result.layout.groups[0].tabs[0].uri).toBe('file:///path/to/file.ts')
  expect(mockRpc.invocations.filter(isSetupInvocation)).toStrictEqual([
    ['Layout.getModuleId', 'file:///path/to/file.ts', null, true],
    [
      'Layout.createViewlet',
      'editor.text',
      tab.editorUid,
      tab.id,
      { height: -35, width: 0, x: 0, y: 35 },
      'file:///path/to/file.ts',
      [{ deferLoadContentLater: true, focus: false }],
    ],
  ])
  expect(mockIconRpc.invocations).toContainEqual(['IconTheme.getIcons', expect.any(Array)])
})

// Race condition tests

test('openUri should handle race condition when second call starts while first awaits getViewletModuleId', async () => {
  const { IconThemeWorker } = await import('@lvce-editor/rpc-registry')
  let getModuleIdCallCount = 0
  const getModuleIdPromises: Array<PromiseWithResolvers<string>> = []
  const bothCallsWaiting = Promise.withResolvers<void>()

  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => {
      getModuleIdCallCount++
      const deferred = Promise.withResolvers<string>()
      getModuleIdPromises.push(deferred)
      if (getModuleIdCallCount === 2) {
        bothCallsWaiting.resolve()
      }
      return deferred.promise
    },
    'Viewlet.executeViewletCommand': async () => {},
  })

  using _mockIconRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': async () => ['file-icon-typescript'],
  })

  const state: MainAreaState = createDefaultState()

  // Start first openUri
  const promise1 = openUri(state, 'file:///path/to/file1.ts')

  // Start second openUri while first is still waiting
  const promise2 = openUri(state, 'file:///path/to/file2.ts')

  // Wait for both calls to reach getModuleId
  await bothCallsWaiting.promise

  expect(getModuleIdCallCount).toBe(2)

  // Resolve in reverse order (second request finishes first)
  getModuleIdPromises[1].resolve('editor.text')
  getModuleIdPromises[0].resolve('editor.text')

  const [_result1, result2] = await Promise.all([promise1, promise2])

  // Both tabs should exist
  expect(result2.layout.groups[0].tabs.length).toBeGreaterThanOrEqual(2)

  // Verify both URIs are present
  const allUris = result2.layout.groups[0].tabs.map((tab) => tab.uri)
  expect(allUris).toContain('file:///path/to/file1.ts')
  expect(allUris).toContain('file:///path/to/file2.ts')

  const getModuleIdInvocations = mockRpc.invocations.filter(([method]) => method === 'Layout.getModuleId')
  const createViewletInvocations = mockRpc.invocations.filter(([method]) => method === 'Layout.createViewlet')
  expect(getModuleIdInvocations).toHaveLength(2)
  expect(createViewletInvocations).toHaveLength(2)
  expect(getModuleIdInvocations).toContainEqual(['Layout.getModuleId', 'file:///path/to/file1.ts', null, true])
  expect(getModuleIdInvocations).toContainEqual(['Layout.getModuleId', 'file:///path/to/file2.ts', null, true])
})

test('openUri should not create duplicate tabs when the same URI is opened simultaneously', async () => {
  const { IconThemeWorker } = await import('@lvce-editor/rpc-registry')
  const moduleIdPromise = Promise.withResolvers<string>()

  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => moduleIdPromise.promise,
    'Viewlet.executeViewletCommand': async () => {},
    'Viewlet.focusSelector': async () => {},
  })

  using _mockIconRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': async () => ['file-icon-typescript'],
  })

  const state: MainAreaState = createDefaultState()

  const promise1 = openUri(state, 'file:///path/to/file.ts')
  const promise2 = openUri(state, 'file:///path/to/file.ts')

  moduleIdPromise.resolve('editor.text')

  const [result1, result2] = await Promise.all([promise1, promise2])

  expect(result1.layout.groups[0].tabs).toHaveLength(1)
  expect(result2.layout.groups[0].tabs).toHaveLength(1)
  expect(result2.layout.groups[0].tabs[0].uri).toBe('file:///path/to/file.ts')

  const getModuleIdInvocations = mockRpc.invocations.filter(([method]) => method === 'Layout.getModuleId')
  const createViewletInvocations = mockRpc.invocations.filter(([method]) => method === 'Layout.createViewlet')
  expect(getModuleIdInvocations).toHaveLength(1)
  expect(createViewletInvocations).toHaveLength(1)
  expect(getModuleIdInvocations).toContainEqual(['Layout.getModuleId', 'file:///path/to/file.ts', null, true])
})

test('openUri should handle race condition when second call starts while first awaits file icons', async () => {
  const { IconThemeWorker } = await import('@lvce-editor/rpc-registry')
  let iconCallCount = 0
  const iconPromises: Array<PromiseWithResolvers<string[]>> = []
  const bothCallsWaiting = Promise.withResolvers<void>()

  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'editor.text',
    'Viewlet.executeViewletCommand': async () => {},
    'Viewlet.focusSelector': async () => {},
  })

  using _mockIconRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': async () => {
      iconCallCount++
      const deferred = Promise.withResolvers<string[]>()
      iconPromises.push(deferred)
      if (iconCallCount === 2) {
        bothCallsWaiting.resolve()
      }
      return deferred.promise
    },
  })

  const state: MainAreaState = createDefaultState()

  // Start first openUri
  const promise1 = openUri(state, 'file:///path/to/file1.ts')

  // Start second openUri while first is loading icons
  const promise2 = openUri(state, 'file:///path/to/file2.ts')

  // Wait for both calls to reach icon loading
  await bothCallsWaiting.promise

  expect(iconCallCount).toBe(2)

  // Resolve in reverse order (second request finishes first)
  iconPromises[1].resolve(['file-icon-2'])
  iconPromises[0].resolve(['file-icon-1'])

  const [_result1, result2] = await Promise.all([promise1, promise2])

  // Both tabs should exist
  expect(result2.layout.groups[0].tabs).toHaveLength(2)

  // Verify both URIs are present
  const allUris = result2.layout.groups[0].tabs.map((tab) => tab.uri)
  expect(allUris).toContain('file:///path/to/file1.ts')
  expect(allUris).toContain('file:///path/to/file2.ts')

  // Verify icons are set correctly
  const tab1 = result2.layout.groups[0].tabs.find((tab) => tab.uri === 'file:///path/to/file1.ts')
  const tab2 = result2.layout.groups[0].tabs.find((tab) => tab.uri === 'file:///path/to/file2.ts')
  expect(tab1).toBeDefined()
  expect(tab2).toBeDefined()
  expect(tab1!.icon).toBe('file-icon-1')
  expect(tab2!.icon).toBe('file-icon-2')

  const getModuleIdInvocations = mockRpc.invocations.filter(([method]) => method === 'Layout.getModuleId')
  const createViewletInvocations = mockRpc.invocations.filter(([method]) => method === 'Layout.createViewlet')
  expect(getModuleIdInvocations).toHaveLength(2)
  expect(createViewletInvocations).toHaveLength(2)
  expect(getModuleIdInvocations).toContainEqual(['Layout.getModuleId', 'file:///path/to/file1.ts', null, true])
  expect(getModuleIdInvocations).toContainEqual(['Layout.getModuleId', 'file:///path/to/file2.ts', null, true])
})

test('openUri should handle multiple simultaneous calls without losing tabs', async () => {
  const { IconThemeWorker } = await import('@lvce-editor/rpc-registry')
  let getModuleIdCallCount = 0
  const getModuleIdResolvers: Array<PromiseWithResolvers<string>> = []
  const allCallsWaiting = Promise.withResolvers<void>()

  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => {
      getModuleIdCallCount++
      const deferred = Promise.withResolvers<string>()
      getModuleIdResolvers.push(deferred)
      if (getModuleIdCallCount === 4) {
        allCallsWaiting.resolve()
      }
      return deferred.promise
    },
    'Viewlet.executeViewletCommand': async () => {},
  })

  using _mockIconRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': async () => ['file-icon'],
  })

  const state: MainAreaState = createDefaultState()

  // Start multiple openUri calls simultaneously
  const promises = [
    openUri(state, 'file:///path/to/file1.ts'),
    openUri(state, 'file:///path/to/file2.ts'),
    openUri(state, 'file:///path/to/file3.ts'),
    openUri(state, 'file:///path/to/file4.ts'),
  ]

  // Wait for all 4 calls to reach getModuleId
  await allCallsWaiting.promise

  // Resolve all in order
  for (const deferred of getModuleIdResolvers) {
    deferred.resolve('editor.text')
  }

  const results = await Promise.all(promises)

  // Get the final result (last one)
  const finalResult = results.at(-1)!

  // All 4 tabs should exist
  expect(finalResult.layout.groups[0].tabs).toHaveLength(4)

  // Verify all URIs are present
  const allUris = finalResult.layout.groups[0].tabs.map((tab) => tab.uri)
  expect(allUris).toContain('file:///path/to/file1.ts')
  expect(allUris).toContain('file:///path/to/file2.ts')
  expect(allUris).toContain('file:///path/to/file3.ts')
  expect(allUris).toContain('file:///path/to/file4.ts')

  // No duplicate tabs
  const uniqueUris = [...new Set(allUris)]
  expect(uniqueUris).toHaveLength(4)

  const getModuleIdInvocations = mockRpc.invocations.filter(([method]) => method === 'Layout.getModuleId')
  const createViewletInvocations = mockRpc.invocations.filter(([method]) => method === 'Layout.createViewlet')
  expect(getModuleIdInvocations).toHaveLength(4)
  expect(createViewletInvocations).toHaveLength(4)
  expect(getModuleIdInvocations).toContainEqual(['Layout.getModuleId', 'file:///path/to/file1.ts', null, true])
  expect(getModuleIdInvocations).toContainEqual(['Layout.getModuleId', 'file:///path/to/file2.ts', null, true])
  expect(getModuleIdInvocations).toContainEqual(['Layout.getModuleId', 'file:///path/to/file3.ts', null, true])
  expect(getModuleIdInvocations).toContainEqual(['Layout.getModuleId', 'file:///path/to/file4.ts', null, true])
})

test('openUri should preserve existing tabs when race condition occurs', async () => {
  const { IconThemeWorker } = await import('@lvce-editor/rpc-registry')
  let moduleIdCallCount = 0
  const moduleIdResolvers: Array<PromiseWithResolvers<string>> = []
  const bothCallsWaiting = Promise.withResolvers<void>()

  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => {
      moduleIdCallCount++
      const deferred = Promise.withResolvers<string>()
      moduleIdResolvers.push(deferred)
      if (moduleIdCallCount === 2) {
        bothCallsWaiting.resolve()
      }
      return deferred.promise
    },
    'Viewlet.executeViewletCommand': async () => {},
  })

  using _mockIconRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': async () => ['file-icon'],
  })

  const state: MainAreaState = {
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
          tabs: [
            {
              editorUid: 5,
              errorMessage: '',
              icon: 'existing-icon',
              id: 1,
              isDirty: false,
              isPreview: false,
              language: 'typescript',
              loadingState: 1,
              title: 'Existing File',
              uri: 'file:///existing/file.ts',
            },
          ],
        },
      ],
    },
  }

  // Start two openUri calls
  const promise1 = openUri(state, 'file:///path/to/new1.ts')
  const promise2 = openUri(state, 'file:///path/to/new2.ts')

  // Wait for both to reach getModuleId
  await bothCallsWaiting.promise

  // Resolve in reverse order
  moduleIdResolvers[1].resolve('editor.text')
  moduleIdResolvers[0].resolve('editor.text')

  const [_result1, result2] = await Promise.all([promise1, promise2])

  // Should have 3 tabs: 1 existing + 2 new
  expect(result2.layout.groups[0].tabs).toHaveLength(3)

  // Existing tab should still be there
  const existingTab = result2.layout.groups[0].tabs.find((tab) => tab.uri === 'file:///existing/file.ts')
  expect(existingTab).toBeDefined()
  expect(existingTab!.icon).toBe('existing-icon')

  // New tabs should exist
  const allUris = result2.layout.groups[0].tabs.map((tab) => tab.uri)
  expect(allUris).toContain('file:///existing/file.ts')
  expect(allUris).toContain('file:///path/to/new1.ts')
  expect(allUris).toContain('file:///path/to/new2.ts')

  const getModuleIdInvocations = mockRpc.invocations.filter(([method]) => method === 'Layout.getModuleId')
  const createViewletInvocations = mockRpc.invocations.filter(([method]) => method === 'Layout.createViewlet')
  expect(getModuleIdInvocations).toHaveLength(2)
  expect(createViewletInvocations).toHaveLength(2)
  expect(getModuleIdInvocations).toContainEqual(['Layout.getModuleId', 'file:///path/to/new1.ts', null, true])
  expect(getModuleIdInvocations).toContainEqual(['Layout.getModuleId', 'file:///path/to/new2.ts', null, true])
})

test('openUri should handle race condition with createViewlet delays', async () => {
  const { IconThemeWorker } = await import('@lvce-editor/rpc-registry')
  let createViewletCallCount = 0
  const createViewletResolvers: Array<PromiseWithResolvers<void>> = []
  const bothCallsWaiting = Promise.withResolvers<void>()

  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {
      createViewletCallCount++
      const deferred = Promise.withResolvers<void>()
      createViewletResolvers.push(deferred)
      if (createViewletCallCount === 2) {
        bothCallsWaiting.resolve()
      }
      return deferred.promise
    },
    'Layout.getModuleId': async () => 'editor.text',
    'Viewlet.executeViewletCommand': async () => {},
  })

  using _mockIconRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': async () => ['file-icon'],
  })

  const state: MainAreaState = createDefaultState()

  // Start two openUri calls
  const promise1 = openUri(state, 'file:///path/to/file1.ts')
  const promise2 = openUri(state, 'file:///path/to/file2.ts')

  // Wait for both to be waiting on createViewlet
  await bothCallsWaiting.promise

  expect(createViewletResolvers).toHaveLength(2)

  // Resolve second one first
  createViewletResolvers[1].resolve()
  createViewletResolvers[0].resolve()

  const [_result1, result2] = await Promise.all([promise1, promise2])

  // Both tabs should exist in final state
  expect(result2.layout.groups[0].tabs).toHaveLength(2)

  const allUris = result2.layout.groups[0].tabs.map((tab) => tab.uri)
  expect(allUris).toContain('file:///path/to/file1.ts')
  expect(allUris).toContain('file:///path/to/file2.ts')

  const getModuleIdInvocations = mockRpc.invocations.filter(([method]) => method === 'Layout.getModuleId')
  const createViewletInvocations = mockRpc.invocations.filter(([method]) => method === 'Layout.createViewlet')
  expect(getModuleIdInvocations).toHaveLength(2)
  expect(createViewletInvocations).toHaveLength(2)
  expect(getModuleIdInvocations).toContainEqual(['Layout.getModuleId', 'file:///path/to/file1.ts', null, true])
  expect(getModuleIdInvocations).toContainEqual(['Layout.getModuleId', 'file:///path/to/file2.ts', null, true])
})
