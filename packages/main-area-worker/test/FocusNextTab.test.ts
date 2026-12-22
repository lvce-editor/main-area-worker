import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { focusNextTab } from '../src/parts/FocusNextTab/FocusNextTab.ts'

test.each([
  {
    expectedTabId: 2,
    name: 'focusNextTab should select the next tab in the active group',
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
    expectedTabId: 1,
    name: 'focusNextTab should cycle from last tab to first tab',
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
  {
    expectedTabId: 2,
    name: 'focusNextTab should move from first tab to second tab',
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
            ],
          },
        ],
      },
    }),
  },
  {
    expectedTabId: 1,
    name: 'focusNextTab should cycle from last tab to first tab 2',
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
  const result = await focusNextTab(state)

  expect(result.layout.groups[0].activeTabId).toBe(expectedTabId)
  expect(mockRpc.invocations).toStrictEqual([])
})

test.each([
  {
    name: 'focusNextTab should return state if there is no active group',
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
    name: 'focusNextTab should return state if active group is empty',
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
    name: 'focusNextTab should return state if active tab is not found',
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
  const result = await focusNextTab(state)

  expect(result).toBe(state)
})
