import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleClickAction } from '../src/parts/HandleClickAction/HandleClickAction.ts'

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

test('handleClickAction should split editor group right when action is "split-right"', async () => {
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

  const result = await handleClickAction(state, 'split-right')

  expect(result.layout.groups).toHaveLength(2)
  expect(result.layout.groups[0].id).toBe(1)
  expect(result.layout.groups[0].size).toBe(50)
  expect(result.layout.groups[1].size).toBe(50)
  expect(result.layout.activeGroupId).toBe(result.layout.groups[1].id)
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
  expect(mockRpc.invocations).toEqual([['Layout.showPreview', '/path/to/test.html']])
})
