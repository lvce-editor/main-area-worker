import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleClickTab } from '../src/parts/HandleClickTab/HandleClickTab.ts'

test.each([
  { groupIndex: '', name: 'empty group index', tabIndex: '0' },
  { groupIndex: '0', name: 'empty tab index', tabIndex: '' },
  { groupIndex: '', name: 'empty group and tab indices', tabIndex: '' },
] as const)('handleClickTab should leave state unchanged for $name', async ({ groupIndex, tabIndex }) => {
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
              title: 'File 1',
            },
          ],
        },
      ],
    },
  }

  const result = await handleClickTab(state, groupIndex, tabIndex)

  expect(result).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('handleClickTab should select tab when valid groupIndex and index are provided', async () => {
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

  const result = await handleClickTab(state, '0', '2')

  expect(result.layout.groups[0].activeTabId).toBe(3)
  expect(result.pointerDownGroupIndex).toBe(0)
  expect(result.pointerDownTabIndex).toBe(2)
  expect(result).not.toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('handleClickTab should select tab from second group', async () => {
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

  const result = await handleClickTab(state, '1', '1')

  expect(result.layout.groups[1].activeTabId).toBe(3)
  expect(result.layout.activeGroupId).toBe(2)
  expect(result.pointerDownGroupIndex).toBe(1)
  expect(result.pointerDownTabIndex).toBe(1)
  expect(result).not.toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

test.each([
  { description: 'handleClickTab should return state unchanged when groupIndex is out of bounds', groupIndex: '5', tabIndex: '0' },
  { description: 'handleClickTab should return state unchanged when tab index is out of bounds', groupIndex: '0', tabIndex: '10' },
  { description: 'handleClickTab should return state unchanged when groupIndex is negative', groupIndex: '-1', tabIndex: '0' },
  { description: 'handleClickTab should return state unchanged when tab index is negative', groupIndex: '0', tabIndex: '-1' },
] as const)('$description', async ({ groupIndex, tabIndex }) => {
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
              title: 'File 1',
            },
          ],
        },
      ],
    },
  }

  const result = await handleClickTab(state, groupIndex, tabIndex)

  expect(result).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('handleClickTab should parse string indexes correctly', async () => {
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
      ],
    },
  }

  const result = await handleClickTab(state, '0', '1')

  expect(result.layout.groups[0].activeTabId).toBe(2)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('handleClickTab should return state unchanged for secondary button clicks', async () => {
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
      ],
    },
  }

  const result = await handleClickTab(state, '0', '1', 2)

  expect(result).toBe(state)
  expect(result.layout.groups[0].activeTabId).toBe(1)
  expect(mockRpc.invocations).toStrictEqual([])
})
