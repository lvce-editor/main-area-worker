import { afterEach, expect, jest, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { selectTab } from '../src/parts/SelectTab/SelectTab.ts'

afterEach(() => {
  jest.useRealTimers()
})

test('selectTab should update active group and tab with valid indexes', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})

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
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: true,
              isPreview: false,
              title: 'File 2',
            },
          ],
        },
        {
          activeTabId: 3,
          direction: 1,
          id: 2,
          isEmpty: false,
          isFocused: false,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 3,
              isDirty: false,
              isPreview: false,
              title: 'File 3',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 0, 1)

  expect(
    mockRpc.invocations.filter(([command]) => !['Viewlet.getTitle', 'Viewlet.getActionsUid', 'Layout.renderMainAreaPending'].includes(command)),
  ).toStrictEqual([])

  const expectedLayout = {
    activeGroupId: 1,
    direction: 1,
    groups: [
      {
        activeTabId: 2,
        direction: 1,
        id: 1,
        isEmpty: false,
        isFocused: true,
        size: 50,
        tabs: [
          {
            editorUid: -1,
            icon: '',
            id: 1,
            isDirty: false,
            isPreview: false,
            title: 'File 1',
          },
          {
            editorUid: -1,
            icon: '',
            id: 2,
            isDirty: true,
            isPreview: false,
            title: 'File 2',
          },
        ],
      },
      {
        activeTabId: 3,
        direction: 1,
        id: 2,
        isEmpty: false,
        isFocused: false,
        size: 50,
        tabs: [
          {
            editorUid: -1,
            icon: '',
            id: 3,
            isDirty: false,
            isPreview: false,
            title: 'File 3',
          },
        ],
      },
    ],
  }

  expect(result.layout).toStrictEqual(expectedLayout)
})

test('selectTab should switch to different group', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})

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
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: true,
              isPreview: false,
              title: 'File 2',
            },
          ],
        },
        {
          activeTabId: 3,
          direction: 1,
          id: 2,
          isEmpty: false,
          isFocused: false,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 3,
              isDirty: false,
              isPreview: false,
              title: 'File 3',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 1, 0)

  expect(
    mockRpc.invocations.filter(([command]) => !['Viewlet.getTitle', 'Viewlet.getActionsUid', 'Layout.renderMainAreaPending'].includes(command)),
  ).toStrictEqual([])

  const expectedLayout = {
    activeGroupId: 2,
    direction: 1,
    groups: [
      {
        activeTabId: 1,
        direction: 1,
        id: 1,
        isEmpty: false,
        isFocused: false,
        size: 50,
        tabs: [
          {
            editorUid: -1,
            icon: '',
            id: 1,
            isDirty: false,
            isPreview: false,
            title: 'File 1',
          },
          {
            editorUid: -1,
            icon: '',
            id: 2,
            isDirty: true,
            isPreview: false,
            title: 'File 2',
          },
        ],
      },
      {
        activeTabId: 3,
        direction: 1,
        id: 2,
        isEmpty: false,
        isFocused: true,
        size: 50,
        tabs: [
          {
            editorUid: -1,
            icon: '',
            id: 3,
            isDirty: false,
            isPreview: false,
            title: 'File 3',
          },
        ],
      },
    ],
  }

  expect(result.layout).toStrictEqual(expectedLayout)
})

test('selectTab switches before the outgoing editor finishes blurring', async () => {
  jest.useFakeTimers()
  const { promise: blurPromise, resolve: resolveBlur } = Promise.withResolvers<void>()
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.executeViewletCommand': () => blurPromise,
    'Viewlet.focusSelector'() {},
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
              editorInput: { type: 'editor', uri: '/file1.txt' },
              editorUid: 42,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              loadingState: 3,
              title: 'file1.txt',
              uri: '/file1.txt',
            },
            {
              editorInput: { type: 'editor', uri: '/file2.txt' },
              editorUid: 43,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              loadingState: 3,
              title: 'file2.txt',
              uri: '/file2.txt',
            },
          ],
        },
      ],
    },
  }
  try {
    const select = async (): Promise<'selected'> => {
      await selectTab(state, 0, 1)
      return 'selected'
    }
    const selection = Promise.race([select(), new Promise<'waiting-for-blur'>((resolve) => setTimeout(resolve, 50, 'waiting-for-blur'))])
    await jest.advanceTimersByTimeAsync(50)
    const result = await selection
    expect(result).toBe('selected')
    expect(mockRpc.invocations).toContainEqual(['Viewlet.executeViewletCommand', 42, 'handleBlur'])
  } finally {
    resolveBlur()
  }
})

test('selectTab should return original state for invalid group index', async () => {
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
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: true,
              isPreview: false,
              title: 'File 2',
            },
          ],
        },
        {
          activeTabId: 3,
          direction: 1,
          id: 2,
          isEmpty: false,
          isFocused: false,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 3,
              isDirty: false,
              isPreview: false,
              title: 'File 3',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 2, 0)

  expect(result).toBe(state)
})

test('selectTab should return original state for negative group index', async () => {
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
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: true,
              isPreview: false,
              title: 'File 2',
            },
          ],
        },
        {
          activeTabId: 3,
          direction: 1,
          id: 2,
          isEmpty: false,
          isFocused: false,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 3,
              isDirty: false,
              isPreview: false,
              title: 'File 3',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, -1, 0)

  expect(result).toBe(state)
})

test('selectTab should return original state for invalid tab index', async () => {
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
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: true,
              isPreview: false,
              title: 'File 2',
            },
          ],
        },
        {
          activeTabId: 3,
          direction: 1,
          id: 2,
          isEmpty: false,
          isFocused: false,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 3,
              isDirty: false,
              isPreview: false,
              title: 'File 3',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 0, 2)

  expect(result).toBe(state)
})

test('selectTab should return original state for negative tab index', async () => {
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
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: true,
              isPreview: false,
              title: 'File 2',
            },
          ],
        },
        {
          activeTabId: 3,
          direction: 1,
          id: 2,
          isEmpty: false,
          isFocused: false,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 3,
              isDirty: false,
              isPreview: false,
              title: 'File 3',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 0, -1)

  expect(result).toBe(state)
})

test('selectTab should handle single group with single tab', async () => {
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
              isPreview: false,
              title: 'File',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 0, 0)

  const expectedLayout = {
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
            isPreview: false,
            title: 'File',
          },
        ],
      },
    ],
  }

  expect(result.layout).toStrictEqual(expectedLayout)
  expect(result).toBe(state) // Should return same state since it's already active
})

test('selectTab should handle empty groups array', async () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: -1,
      direction: 1,
      groups: [],
    },
  }

  const result = await selectTab(state, 0, 0)

  expect(result).toBe(state)
})

test('selectTab should handle group with empty tabs array', async () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: -1,
          direction: 1,
          id: 1,
          isEmpty: true,
          isFocused: true,
          size: 100,
          tabs: [],
        },
      ],
    },
  }

  const result = await selectTab(state, 0, 0)

  expect(result).toBe(state)
})

test('selectTab should preserve other groups state when switching focus', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})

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
          size: 33,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
          ],
        },
        {
          activeTabId: 3,
          direction: 1,
          id: 3,
          isEmpty: false,
          isFocused: false,
          size: 33,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 3,
              isDirty: false,
              isPreview: false,
              title: 'File 3',
            },
          ],
        },
        {
          activeTabId: 4,
          direction: 1,
          id: 4,
          isEmpty: false,
          isFocused: false,
          size: 34,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 4,
              isDirty: true,
              isPreview: false,
              title: 'File 4',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 2, 0)

  expect(
    mockRpc.invocations.filter(([command]) => !['Viewlet.getTitle', 'Viewlet.getActionsUid', 'Layout.renderMainAreaPending'].includes(command)),
  ).toStrictEqual([])

  const expectedLayout = {
    activeGroupId: 4,
    direction: 1,
    groups: [
      {
        activeTabId: 1,
        direction: 1,
        id: 1,
        isEmpty: false,
        isFocused: false,
        size: 33,
        tabs: [
          {
            editorUid: -1,
            icon: '',
            id: 1,
            isDirty: false,
            isPreview: false,
            title: 'File 1',
          },
        ],
      },
      {
        activeTabId: 3,
        direction: 1,
        id: 3,
        isEmpty: false,
        isFocused: false,
        size: 33,
        tabs: [
          {
            editorUid: -1,
            icon: '',
            id: 3,
            isDirty: false,
            isPreview: false,
            title: 'File 3',
          },
        ],
      },
      {
        activeTabId: 4,
        direction: 1,
        id: 4,
        isEmpty: false,
        isFocused: true,
        size: 34,
        tabs: [
          {
            editorUid: -1,
            icon: '',
            id: 4,
            isDirty: true,
            isPreview: false,
            title: 'File 4',
          },
        ],
      },
    ],
  }

  expect(result.layout).toStrictEqual(expectedLayout)
})

test('selectTab should handle custom editor tabs', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})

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
              isPreview: false,
              title: 'Text File',
            },
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              title: 'Custom Editor',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 0, 1)

  expect(
    mockRpc.invocations.filter(([command]) => !['Viewlet.getTitle', 'Viewlet.getActionsUid', 'Layout.renderMainAreaPending'].includes(command)),
  ).toStrictEqual([])

  const expectedLayout = {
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
            editorUid: -1,
            icon: '',
            id: 1,
            isDirty: false,
            isPreview: false,
            title: 'Text File',
          },
          {
            editorUid: -1,
            icon: '',
            id: 2,
            isDirty: false,
            isPreview: false,
            title: 'Custom Editor',
          },
        ],
      },
    ],
  }

  expect(result.layout).toStrictEqual(expectedLayout)
})

test('selectTab should normalize stale extension detail tabs before switching', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => {
      throw new Error('should not resolve stale extension detail tabs through Layout.getModuleId')
    },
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
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
              uri: '/path/to/file-1.ts',
            },
            {
              editorInput: {
                type: 'editor',
                uri: 'extension-detail:///chat',
              },
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              title: 'chat',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 0, 1)

  expect(result.layout.groups[0].activeTabId).toBe(2)
  expect(
    mockRpc.invocations.filter(([command]) => !['Viewlet.getTitle', 'Viewlet.getActionsUid', 'Layout.renderMainAreaPending'].includes(command)),
  ).toStrictEqual([
    [
      'Layout.createViewlet',
      'ExtensionDetail',
      result.layout.groups[0].tabs[1].editorUid,
      2,
      { height: -35, width: 0, x: 0, y: 35 },
      'extension-detail:///chat',
    ],
  ])
})

test('selectTab should recreate restored process explorer tabs without loading them as files', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Viewlet.executeViewletCommand'() {},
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
                type: 'process-explorer',
              },
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'Process Explorer',
              uri: 'process-explorer://',
            },
            {
              editorInput: {
                type: 'editor',
                uri: '/path/to/file.txt',
              },
              editorUid: 42,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              loadingState: 3,
              title: 'file.txt',
              uri: '/path/to/file.txt',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 0, 0)

  const processExplorerTab = result.layout.groups[0].tabs[0]
  expect(result.layout.groups[0].activeTabId).toBe(1)
  expect(processExplorerTab.editorUid).not.toBe(-1)
  expect(
    mockRpc.invocations.filter(([command]) => !['Viewlet.getTitle', 'Viewlet.getActionsUid', 'Layout.renderMainAreaPending'].includes(command)),
  ).toStrictEqual([
    ['Viewlet.executeViewletCommand', 42, 'handleBlur'],
    ['Layout.createViewlet', 'ProcessExplorer', processExplorerTab.editorUid, 1, { height: -35, width: 0, x: 0, y: 35 }, 'process-explorer://'],
  ])
})

test('selectTab should handle tabs with paths and languages', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.readFile': async () => 'file content',
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'Editor',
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
          isFocused: false,
          size: 100,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              language: 'javascript',
              title: 'script.ts',
              uri: '/path/to/script.ts',
            },
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              language: 'html',
              title: 'index.html',
              uri: '/path/to/index.html',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 0, 1)

  expect(
    mockRpc.invocations.filter(([command]) => !['Viewlet.getTitle', 'Viewlet.getActionsUid', 'Layout.renderMainAreaPending'].includes(command)),
  ).toStrictEqual([
    ['Layout.getModuleId', '/path/to/index.html'],
    ['Layout.createViewlet', 'Editor', expect.any(Number), 2, expect.any(Object), '/path/to/index.html'],
    ['FileSystem.readFile', '/path/to/index.html'],
  ])

  const expectedLayout = {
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
            editorUid: -1,
            icon: '',
            id: 1,
            isDirty: false,
            isPreview: false,
            language: 'javascript',
            title: 'script.ts',
            uri: '/path/to/script.ts',
          },
          {
            editorUid: expect.any(Number),
            errorMessage: '',
            icon: '',
            id: 2,
            isDirty: false,
            isPreview: false,
            language: 'html',
            loadingState: 3,
            title: 'index.html',
            uri: '/path/to/index.html',
            viewletModuleId: 'Editor',
          },
        ],
      },
    ],
  }

  expect(result.layout).toStrictEqual(expectedLayout)
})

test('selectTab should handle vertical layout direction', async () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 2,
      groups: [
        {
          activeTabId: 1,
          direction: 2,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
          ],
        },
        {
          activeTabId: 2,
          direction: 2,
          id: 2,
          isEmpty: false,
          isFocused: false,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              title: 'File 2',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 1, 0)

  const expectedLayout = {
    activeGroupId: 2,
    direction: 2,
    groups: [
      {
        activeTabId: 1,
        direction: 2,
        id: 1,
        isEmpty: false,
        isFocused: false,
        size: 50,
        tabs: [
          {
            editorUid: -1,
            icon: '',
            id: 1,
            isDirty: false,
            isPreview: false,
            title: 'File 1',
          },
        ],
      },
      {
        activeTabId: 2,
        direction: 2,
        id: 2,
        isEmpty: false,
        isFocused: true,
        size: 50,
        tabs: [
          {
            editorUid: -1,
            icon: '',
            id: 2,
            isDirty: false,
            isPreview: false,
            title: 'File 2',
          },
        ],
      },
    ],
  }

  expect(result.layout).toStrictEqual(expectedLayout)
})

test('selectTab should return same state when clicking same tab that is already active', async () => {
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
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              title: 'File 2',
            },
          ],
        },
        {
          activeTabId: 3,
          direction: 1,
          id: 2,
          isEmpty: false,
          isFocused: false,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 3,
              isDirty: false,
              isPreview: false,
              title: 'File 3',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 0, 0)

  const expectedLayout = {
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
            icon: '',
            id: 1,
            isDirty: false,
            isPreview: false,
            title: 'File 1',
          },
          {
            editorUid: -1,
            icon: '',
            id: 2,
            isDirty: false,
            isPreview: false,
            title: 'File 2',
          },
        ],
      },
      {
        activeTabId: 3,
        direction: 1,
        id: 2,
        isEmpty: false,
        isFocused: false,
        size: 50,
        tabs: [
          {
            editorUid: -1,
            icon: '',
            id: 3,
            isDirty: false,
            isPreview: false,
            title: 'File 3',
          },
        ],
      },
    ],
  }

  expect(result.layout).toStrictEqual(expectedLayout)
  expect(result).toBe(state) // Should return the same state object
})

test('selectTab should recover already active restored tab when editorUid is missing', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.readFile': async () => 'file content',
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'Editor',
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
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              loadingState: 3,
              title: 'File 1',
              uri: '/path/to/file-1.ts',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 0, 0)

  expect(
    mockRpc.invocations.filter(([command]) => !['Viewlet.getTitle', 'Viewlet.getActionsUid', 'Layout.renderMainAreaPending'].includes(command)),
  ).toStrictEqual([
    ['Layout.getModuleId', '/path/to/file-1.ts'],
    ['Layout.createViewlet', 'Editor', expect.any(Number), 1, expect.any(Object), '/path/to/file-1.ts'],
    ['FileSystem.readFile', '/path/to/file-1.ts'],
  ])
  expect(result).not.toBe(state)
  expect(result.layout.groups[0].activeTabId).toBe(1)
  expect(result.layout.groups[0].tabs[0].editorUid).not.toBe(-1)
  expect(result.layout.groups[0].tabs[0].loadingState).toBe(3)
})

test('selectTab should return new state when clicking different tab in same group', async () => {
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
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              title: 'File 2',
            },
          ],
        },
        {
          activeTabId: 3,
          direction: 1,
          id: 2,
          isEmpty: false,
          isFocused: false,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 3,
              isDirty: false,
              isPreview: false,
              title: 'File 3',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 0, 1)

  const expectedLayout = {
    activeGroupId: 1,
    direction: 1,
    groups: [
      {
        activeTabId: 2,
        direction: 1,
        id: 1,
        isEmpty: false,
        isFocused: true,
        size: 50,
        tabs: [
          {
            editorUid: -1,
            icon: '',
            id: 1,
            isDirty: false,
            isPreview: false,
            title: 'File 1',
          },
          {
            editorUid: -1,
            icon: '',
            id: 2,
            isDirty: false,
            isPreview: false,
            title: 'File 2',
          },
        ],
      },
      {
        activeTabId: 3,
        direction: 1,
        id: 2,
        isEmpty: false,
        isFocused: false,
        size: 50,
        tabs: [
          {
            editorUid: -1,
            icon: '',
            id: 3,
            isDirty: false,
            isPreview: false,
            title: 'File 3',
          },
        ],
      },
    ],
  }

  expect(result.layout).toStrictEqual(expectedLayout)
  expect(result).not.toBe(state) // Should return new state object
})

test('selectTab should return new state when clicking same tab index in different group', async () => {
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
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              title: 'File 2',
            },
          ],
        },
        {
          activeTabId: 3,
          direction: 1,
          id: 2,
          isEmpty: false,
          isFocused: false,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 3,
              isDirty: false,
              isPreview: false,
              title: 'File 3',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 1, 0)

  const expectedLayout = {
    activeGroupId: 2,
    direction: 1,
    groups: [
      {
        activeTabId: 1,
        direction: 1,
        id: 1,
        isEmpty: false,
        isFocused: false,
        size: 50,
        tabs: [
          {
            editorUid: -1,
            icon: '',
            id: 1,
            isDirty: false,
            isPreview: false,
            title: 'File 1',
          },
          {
            editorUid: -1,
            icon: '',
            id: 2,
            isDirty: false,
            isPreview: false,
            title: 'File 2',
          },
        ],
      },
      {
        activeTabId: 3,
        direction: 1,
        id: 2,
        isEmpty: false,
        isFocused: true,
        size: 50,
        tabs: [
          {
            editorUid: -1,
            icon: '',
            id: 3,
            isDirty: false,
            isPreview: false,
            title: 'File 3',
          },
        ],
      },
    ],
  }

  expect(result.layout).toStrictEqual(expectedLayout)
  expect(result).not.toBe(state) // Should return new state object
})

test('selectTab should return same state when activeGroupId is -1', async () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: -1,
      direction: 1,
      groups: [
        {
          activeTabId: -1,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: false,
          size: 100,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 0, 0)

  const expectedLayout = {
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
            isPreview: false,
            title: 'File',
          },
        ],
      },
    ],
  }

  expect(result.layout).toStrictEqual(expectedLayout)
  expect(result).not.toBe(state) // Should return new state object since nothing was active before
})

test('selectTab should not trigger loading when tab is already loading', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'Editor',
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
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              loadingState: 2,
              title: 'File 2',
              uri: '/path/to/file.ts',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 0, 1)

  expect(
    mockRpc.invocations.filter(([command]) => !['Viewlet.getTitle', 'Viewlet.getActionsUid', 'Layout.renderMainAreaPending'].includes(command)),
  ).toStrictEqual([
    ['Layout.getModuleId', '/path/to/file.ts'],
    ['Layout.createViewlet', 'Editor', expect.any(Number), 2, expect.any(Object), '/path/to/file.ts'],
  ])
  expect(result.layout.groups[0].activeTabId).toBe(2)
  expect(result.layout.groups[0].tabs[1].loadingState).toBe(3)
})

test('selectTab focuses a loaded tab without reloading its content', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.focusSelector'() {},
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
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
            {
              editorUid: 42,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              loadingState: 3,
              title: 'File 2',
              uri: '/path/to/file.ts',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 0, 1)

  expect(result.layout.groups[0].activeTabId).toBe(2)
  expect(result.layout.groups[0].tabs[1].loadingState).toBe(3)
  expect(mockRpc.invocations).toStrictEqual([['Viewlet.focusSelector', 42, '[name="editor"]']])
})

test('selectTab should recover restored tab when loadingState is loaded but editorUid is missing', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.readFile': async () => 'file content',
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'Editor',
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
              editorUid: 11,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              loadingState: 3,
              title: 'File 1',
              uri: '/path/to/file-1.ts',
            },
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              loadingState: 3,
              title: 'File 2',
              uri: '/path/to/file-2.ts',
            },
          ],
        },
      ],
    },
  }

  const result = await selectTab(state, 0, 1)

  expect(
    mockRpc.invocations.filter(([command]) => !['Viewlet.getTitle', 'Viewlet.getActionsUid', 'Layout.renderMainAreaPending'].includes(command)),
  ).toStrictEqual([
    ['Layout.getModuleId', '/path/to/file-2.ts'],
    ['Layout.createViewlet', 'Editor', expect.any(Number), 2, expect.any(Object), '/path/to/file-2.ts'],
    ['FileSystem.readFile', '/path/to/file-2.ts'],
  ])
  expect(result.layout.groups[0].activeTabId).toBe(2)
  expect(result.layout.groups[0].tabs[1].editorUid).not.toBe(-1)
  expect(result.layout.groups[0].tabs[1].loadingState).toBe(3)
})
