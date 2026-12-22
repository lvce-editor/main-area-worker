import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { focusPreviousTab } from '../src/parts/FocusPreviousTab/FocusPreviousTab.ts'

test.each([
  {
    expectedTabId: 1,
    name: 'focusPreviousTab should select the previous tab in the active group',
    state: (): MainAreaState => ({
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
    }),
  },
  {
    expectedTabId: 3,
    name: 'focusPreviousTab should cycle from first tab to last tab',
    state: (): MainAreaState => ({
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
    }),
  },
  {
    expectedTabId: 2,
    name: 'focusPreviousTab should move from last tab to second-to-last tab',
    state: (): MainAreaState => ({
      ...createDefaultState(),
      layout: {
        activeGroupId: 1,
        direction: 1,
        groups: [
          {
            activeTabId: 3,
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
    }),
  },
] as const)('$name', async ({ expectedTabId, state: createState }) => {
  using mockRpc = RendererWorker.registerMockRpc({})

  const state = createState()
  const result = await focusPreviousTab(state)

  expect(result.layout.groups[0].activeTabId).toBe(expectedTabId)
  expect(mockRpc.invocations).toStrictEqual([])
})

test.each([
  {
    name: 'focusPreviousTab should return state if there is no active group',
    state: (): MainAreaState => ({
      ...createDefaultState(),
      layout: {
        activeGroupId: -1,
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
    }),
  },
  {
    name: 'focusPreviousTab should return state if active group is empty',
    state: (): MainAreaState => ({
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
    }),
  },
  {
    name: 'focusPreviousTab should return state if active tab is not found',
    state: (): MainAreaState => ({
      ...createDefaultState(),
      layout: {
        activeGroupId: 1,
        direction: 1,
        groups: [
          {
            activeTabId: 999,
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
    }),
  },
] as const)('$name', async ({ state: createState }) => {
  const state = createState()
  const result = await focusPreviousTab(state)

  expect(result).toBe(state)
})

test('focusPreviousTab should work with multiple groups, only affecting active group', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})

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
          activeTabId: 4,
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
            {
              editorUid: -1,
              icon: '',
              id: 4,
              isDirty: false,
              isPreview: false,
              title: 'File 4',
            },
          ],
        },
      ],
    },
  }

  const result = await focusPreviousTab(state)

  expect(result.layout.groups[0].activeTabId).toBe(1)
  expect(result.layout.groups[1].activeTabId).toBe(4) // Should remain unchanged
  expect(mockRpc.invocations).toStrictEqual([])
})
