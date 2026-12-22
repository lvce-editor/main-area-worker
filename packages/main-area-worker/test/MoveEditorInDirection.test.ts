import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState, Tab } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { moveEditorInDirection, moveEditorInDirectionAndResize } from '../src/parts/MoveEditorInDirection/MoveEditorInDirection.ts'

const createTab = (id: number): Tab => {
  return {
    editorUid: -1,
    icon: '',
    id,
    isDirty: false,
    isPreview: false,
    title: `file${id}.ts`,
    uri: `/test/file${id}.ts`,
  }
}

const createSingleGroupState = (tabIds: readonly number[]): MainAreaState => {
  return {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: tabIds[0],
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: tabIds.map(createTab),
        },
      ],
    },
  }
}

const getTabIds = (state: MainAreaState): readonly (readonly number[])[] => {
  return state.layout.groups.map((group) => group.tabs.map((tab) => tab.id))
}

test('moveEditorInDirection creates a new group to the right when there is no neighbor', () => {
  const state = createSingleGroupState([1, 2])
  const result = moveEditorInDirection(state, 'right', 1, 2)
  expect(getTabIds(result)).toStrictEqual([[1], [2]])
  expect(result.layout.direction).toBe(1)
  const newGroup = result.layout.groups[1]
  expect(result.layout.activeGroupId).toBe(newGroup.id)
  expect(newGroup.activeTabId).toBe(2)
  expect(newGroup.isFocused).toBe(true)
  expect(result.layout.groups[0].isFocused).toBe(false)
})

test('moveEditorInDirection creates new groups in every direction', () => {
  const state = createSingleGroupState([1, 2])
  expect(getTabIds(moveEditorInDirection(state, 'left', 1, 2))).toStrictEqual([[2], [1]])
  expect(getTabIds(moveEditorInDirection(state, 'up', 1, 2))).toStrictEqual([[2], [1]])
  expect(getTabIds(moveEditorInDirection(state, 'down', 1, 2))).toStrictEqual([[1], [2]])
  expect(moveEditorInDirection(state, 'up', 1, 2).layout.direction).toBe(2)
})

test('moveEditorInDirection moves into an existing neighbor group', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 2,
      direction: 1,
      groups: [
        { activeTabId: 1, direction: 1, id: 1, isEmpty: false, isFocused: false, size: 50, tabs: [createTab(1)] },
        { activeTabId: 2, direction: 1, id: 2, isEmpty: false, isFocused: true, size: 50, tabs: [createTab(2), createTab(3)] },
      ],
    },
  }
  const result = moveEditorInDirection(state, 'left', 2, 2)
  expect(getTabIds(result)).toStrictEqual([[1, 2], [3]])
  expect(result.layout.activeGroupId).toBe(1)
  expect(result.layout.groups[0].activeTabId).toBe(2)
  expect(result.layout.groups[0].isFocused).toBe(true)
  expect(result.layout.groups[1].activeTabId).toBe(3)
})

test('moveEditorInDirection closes the source group when its last tab moves to a neighbor', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 2,
      direction: 1,
      groups: [
        { activeTabId: 1, direction: 1, id: 1, isEmpty: false, isFocused: false, size: 50, tabs: [createTab(1)] },
        { activeTabId: 2, direction: 1, id: 2, isEmpty: false, isFocused: true, size: 50, tabs: [createTab(2)] },
      ],
    },
  }
  const result = moveEditorInDirection(state, 'left', 2, 2)
  expect(getTabIds(result)).toStrictEqual([[1, 2]])
})

test('moveEditorInDirection keeps the layout when the only tab of a group has nowhere to go', () => {
  const state = createSingleGroupState([1])
  expect(moveEditorInDirection(state, 'right', 1, 1)).toBe(state)
})

test('moveEditorInDirection ignores unknown tabs', () => {
  const state = createSingleGroupState([1, 2])
  expect(moveEditorInDirection(state, 'right', 1, 99)).toBe(state)
})

test('moveEditorInDirection defaults to the active tab', () => {
  const state = createSingleGroupState([1, 2])
  expect(getTabIds(moveEditorInDirection(state, 'right'))).toStrictEqual([[2], [1]])
})

test('moveEditorInDirectionAndResize returns the same state when nothing moves', async () => {
  const state = createSingleGroupState([1])
  expect(await moveEditorInDirectionAndResize(state, 'down', 1, 1)).toBe(state)
})

test('moveEditorInDirection keeps the layout when the split cannot be represented', () => {
  // Groups 1 and 2 are stacked in a nested column next to group 3.
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        { activeTabId: 1, direction: 2, id: 1, isEmpty: false, isFocused: true, segmentId: 1, size: 25, tabs: [createTab(1), createTab(2)] },
        { activeTabId: 3, direction: 2, id: 2, isEmpty: false, isFocused: false, segmentId: 1, size: 25, tabs: [createTab(3)] },
        { activeTabId: 4, direction: 1, id: 3, isEmpty: false, isFocused: false, size: 50, tabs: [createTab(4)] },
      ],
    },
  }
  expect(moveEditorInDirection(state, 'left', 1, 1)).toBe(state)
})

test('moveEditorInDirectionAndResize resizes the editors of the new layout', async () => {
  const state: MainAreaState = {
    ...createSingleGroupState([1, 2]),
    height: 600,
    tabHeight: 40,
    width: 800,
    x: 0,
    y: 0,
  }
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.resize': async () => [['Viewlet.commitPending', 2, 1]],
  })
  const tabWithEditor = { ...createTab(2), editorUid: 20 }
  const stateWithEditor: MainAreaState = {
    ...state,
    layout: {
      ...state.layout,
      groups: [{ ...state.layout.groups[0], tabs: [createTab(1), tabWithEditor] }],
    },
  }
  const result = await moveEditorInDirectionAndResize(stateWithEditor, 'right', 1, 2)
  expect(getTabIds(result)).toStrictEqual([[1], [2]])
  expect(mockRpc.invocations).toStrictEqual([['Viewlet.resize', 20, { height: 560, width: 400, x: 400, y: 40 }]])
  expect(result.pendingEditorRenderCommands).toStrictEqual([['Viewlet.commitPending', 2, 1]])
})
