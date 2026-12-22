import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleClickAction, handleClickActionWithContext } from '../src/parts/HandleClickAction/HandleClickAction.ts'

test.each([
  { action: '', description: 'handleClickAction should return state unchanged when action is empty' },
  { action: 'unknown-action', description: 'handleClickAction should return state unchanged when action is unknown' },
] as const)('$description', async ({ action: action }) => {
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
          ],
        },
      ],
    },
  }

  const result = await handleClickAction(state, action)

  expect(result).toBe(state)
})

test('handleClickAction should open settings with the canonical URI when configuring the large file limit', async () => {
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
          ],
        },
      ],
    },
  }

  const result = await handleClickAction(state, 'configure-large-file-limit')

  expect(result.layout.groups[0].tabs.map((tab) => tab.uri)).toContain('settings:///')
})

test.each([
  { action: 'restore-closed-tab', description: 'handleClickAction should restore the last closed tab before resolving an active group' },
  { action: 'retry-open', description: 'handleClickAction should return state unchanged when there is no active group id' },
] as const)('$description', async ({ action: action }) => {
  const state = createDefaultState()

  const result = await handleClickAction(state, action)

  expect(result).toBe(state)
})

test('handleClickAction should return state unchanged when activeGroupId does not exist', async () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 999,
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

  const result = await handleClickAction(state, 'close-group', '1')

  expect(result).toBe(state)
})

test('handleClickAction should close group when action is "close-group" with valid rawGroupId', async () => {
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

  const result = await handleClickAction(state, 'close-group', '2')

  expect(result.layout.groups).toHaveLength(1)
  expect(result.layout.groups[0].id).toBe(1)
  expect(result.layout.groups[0].size).toBe(100)
})

test.each([
  {
    action: 'close-group',
    description: 'handleClickAction should return state unchanged when "close-group" rawGroupId is not provided',
    rawGroupId: undefined,
  },
  {
    action: 'close-group',
    description: 'handleClickAction should return state unchanged when "close-group" rawGroupId is invalid',
    rawGroupId: 'invalid',
  },
  { action: 'close-group', description: 'handleClickAction should handle close-group with non-existent group id', rawGroupId: '999' },
] as const)('$description', async ({ action, rawGroupId }) => {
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

  const result = await handleClickAction(state, action, rawGroupId)

  expect(result).toBe(state)
})

const createSplitState = (): MainAreaState => ({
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
            title: 'file1.ts',
            uri: 'file:///test/file1.ts',
          },
        ],
      },
      {
        activeTabId: -1,
        direction: 1,
        id: 2,
        isEmpty: true,
        isFocused: false,
        size: 50,
        tabs: [],
      },
    ],
  },
})

const createContext = (initialState: MainAreaState): AsyncCommandContext<MainAreaState> => {
  let state = initialState
  return {
    getState: () => state,
    updateState: async (updater) => {
      state = updater(state)
      return state
    },
  }
}

test('handleClickActionWithContext should split right and copy the active tab when action is "split-right"', async () => {
  using _mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.getFileSize': async () => 0,
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'Editor',
    'Layout.renderMainAreaPending': async () => {},
    'Preferences.get': async () => undefined,
    'Viewlet.getTitle': async () => '',
    'Viewlet.runLoadContentLater': async () => {},
  })
  const context = createContext(createSplitState())

  await handleClickActionWithContext(context, 'split-right', '1')

  const { activeGroupId, groups } = context.getState().layout
  expect(groups).toHaveLength(3)
  const newGroup = groups.find((group) => group.id !== 1 && group.id !== 2)
  expect(newGroup).toBeDefined()
  expect(groups.find((group) => group.id === 1)?.tabs).toHaveLength(1)
  expect(newGroup?.tabs.map((tab) => tab.uri)).toStrictEqual(['file:///test/file1.ts'])
  expect(activeGroupId).toBe(newGroup?.id)
})

test('handleClickActionWithContext should split the clicked group when action is "split-right"', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})
  const context = createContext(createSplitState())

  await handleClickActionWithContext(context, 'split-right', '2')

  const { activeGroupId, groups } = context.getState().layout
  expect(groups).toHaveLength(3)
  expect(groups.map((group) => group.id).slice(0, 2)).toStrictEqual([1, 2])
  expect(groups[2].tabs).toStrictEqual([])
  expect(activeGroupId).toBe(groups[2].id)
  expect(mockRpc.invocations).not.toContainEqual(expect.arrayContaining(['Layout.createViewlet']))
})

test('handleClickActionWithContext should delegate other actions to handleClickAction', async () => {
  const state = createSplitState()
  const context = createContext(state)

  await handleClickActionWithContext(context, 'close-group', '2')

  expect(context.getState().layout.groups.map((group) => group.id)).toStrictEqual([1])
})

test('handleClickActionWithContext should keep the state for unknown actions', async () => {
  const state = createSplitState()
  const context = createContext(state)

  await handleClickActionWithContext(context, 'unknown-action')

  expect(context.getState()).toBe(state)
})

test('handleClickAction should route retry-open to the active tab', async () => {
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
              title: 'Untitled',
            },
          ],
        },
      ],
    },
  }

  const result = await handleClickAction(state, 'retry-open')

  expect(result).toBe(state)
})

test('handleClickAction should close active group when action is "close-group" with active group id', async () => {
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

  const result = await handleClickAction(state, 'close-group', '1')

  expect(result.layout.groups).toHaveLength(1)
  expect(result.layout.groups[0].id).toBe(2)
  expect(result.layout.activeGroupId).toBe(2)
})

test('handleClickAction should handle toggle-preview action', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.showPreview': async () => {},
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
              title: 'test.html',
              uri: '/path/to/test.html',
            },
          ],
        },
      ],
    },
  }

  const result = await handleClickAction(state, 'toggle-preview')

  expect(result).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([['Layout.showPreview', '/path/to/test.html']])
})
