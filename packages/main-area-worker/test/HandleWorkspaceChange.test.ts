import { expect, test } from '@jest/globals'
import { IconThemeWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleWorkspaceChange } from '../src/parts/HandleWorkspaceChange/HandleWorkspaceChange.ts'
import { mockCacheStorage } from '../test-support/MockCacheStorage.ts'

test('handleWorkspaceChange should clear activeGroupId and groups', async () => {
  const initialState: MainAreaState = {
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
          ],
        },
      ],
    },
  }

  const result = await handleWorkspaceChange(initialState)

  expect(result.layout.activeGroupId).toBe(-1)
  expect(result.layout.groups).toStrictEqual([])
  expect(result.layout.direction).toBe(1)
})

test('handleWorkspaceChange should preserve other state properties', async () => {
  const initialState: MainAreaState = {
    ...createDefaultState(),
    assetDir: '/assets',
    height: 800,
    layout: {
      activeGroupId: 2,
      direction: 2,
      groups: [
        {
          activeTabId: 1,
          direction: 2,
          id: 2,
          isEmpty: true,
          isFocused: true,
          size: 50,
          tabs: [],
        },
      ],
    },
    tabHeight: 40,
    width: 1200,
  }

  const result = await handleWorkspaceChange(initialState)

  expect(result.assetDir).toBe('/assets')
  expect(result.height).toBe(800)
  expect(result.width).toBe(1200)
  expect(result.tabHeight).toBe(40)
})

test('handleWorkspaceChange should handle empty groups', async () => {
  const initialState: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: -1,
      direction: 1,
      groups: [],
    },
  }

  const result = await handleWorkspaceChange(initialState)

  expect(result.layout.activeGroupId).toBe(-1)
  expect(result.layout.groups).toStrictEqual([])
})

test('handleWorkspaceChange should clear the file icon cache for an empty workspace', async () => {
  const initialState: MainAreaState = {
    ...createDefaultState(),
    fileIconCache: {
      '/old-workspace/file.ts': 'old-file-icon',
    },
  }

  const result = await handleWorkspaceChange(initialState)

  expect(result.fileIconCache).toStrictEqual({})
  expect(initialState.fileIconCache).toStrictEqual({
    '/old-workspace/file.ts': 'old-file-icon',
  })
})

test('handleWorkspaceChange should restore saved editor groups', async () => {
  const initialState = createDefaultState()
  const savedState = {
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

  const result = await handleWorkspaceChange(initialState, '/restored/workspace', savedState)

  expect(result.layout.activeGroupId).toBe(1)
  expect(result.layout.groups).toHaveLength(1)
  expect(result.layout.groups[0].id).toBe(1)
})

test('handleWorkspaceChange should rebuild the file icon cache for restored tabs', async () => {
  using mockRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': async () => ['new-file-icon'],
  })

  const initialState: MainAreaState = {
    ...createDefaultState(),
    fileIconCache: {
      '/old-workspace/file.ts': 'old-file-icon',
    },
  }
  const savedState = {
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
              title: 'new-file.ts',
              uri: '/new-workspace/new-file.ts',
            },
          ],
        },
      ],
    },
  }

  const result = await handleWorkspaceChange(initialState, '/new-workspace', savedState)

  expect(mockRpc.invocations).toStrictEqual([['IconTheme.getIcons', [{ name: 'new-file.ts', type: 1 }]]])
  expect(result.fileIconCache).toStrictEqual({
    '/new-workspace/new-file.ts': 'new-file-icon',
  })
  expect(result.layout.groups[0].tabs[0].icon).toBe('new-file-icon')
  expect(initialState.fileIconCache).toStrictEqual({
    '/old-workspace/file.ts': 'old-file-icon',
  })
})

test('handleWorkspaceChange should clear closed tab history', async () => {
  using mockRpc = mockCacheStorage({
    setJson: () => undefined,
  })
  const initialState = createDefaultState()

  await handleWorkspaceChange(initialState, '/new-workspace')

  expect(mockRpc.invocations).toContainEqual(['Cache.removeCacheStorageItem', expect.stringContaining('/closed-tabs/'), 'lvce-main-area-tabs'])
})
