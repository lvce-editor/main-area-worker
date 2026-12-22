import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import { afterEach, expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState, Tab } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as MainAreaStates from '../src/parts/MainAreaStates/MainAreaStates.ts'
import { splitRightAndCopy } from '../src/parts/SplitRightAndCopy/SplitRightAndCopy.ts'

afterEach(() => {
  MainAreaStates.clear()
  const defaultState = createDefaultState()
  MainAreaStates.set(0, defaultState, defaultState)
})

const createTab = (id: number, extra: Partial<Tab> = {}): Tab => {
  return {
    editorUid: -1,
    icon: '',
    id,
    isDirty: false,
    isPreview: false,
    title: `file${id}.ts`,
    uri: `file:///test/file${id}.ts`,
    ...extra,
  }
}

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

const createState = (tabs: readonly Tab[], activeTabId = tabs[0]?.id ?? -1): MainAreaState => {
  return {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [{ activeTabId, direction: 1, id: 1, isEmpty: tabs.length === 0, isFocused: true, size: 100, tabs }],
    },
  }
}

const createMockRpc = () => {
  return RendererWorker.registerMockRpc({
    'FileSystem.getFileSize': async () => 0,
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'Editor',
    'Layout.renderMainAreaPending': async () => {},
    'Preferences.get': async () => undefined,
    'Viewlet.getTitle': async () => '',
    'Viewlet.runLoadContentLater': async () => {},
  })
}

test('splitRightAndCopy opens a copy of the active tab in a new group on the right', async () => {
  using _mockRpc = createMockRpc()
  const context = createContext(createState([createTab(1), createTab(2)], 2))

  await splitRightAndCopy(context)

  const { activeGroupId, groups } = context.getState().layout
  expect(groups).toHaveLength(2)
  expect(groups[0].id).toBe(1)
  expect(groups[0].tabs.map((tab) => tab.uri)).toStrictEqual(['file:///test/file1.ts', 'file:///test/file2.ts'])
  expect(groups[1].tabs.map((tab) => tab.uri)).toStrictEqual(['file:///test/file2.ts'])
  expect(groups[1].tabs[0].id).not.toBe(2)
  expect(activeGroupId).toBe(groups[1].id)
  expect(groups[1].activeTabId).toBe(groups[1].tabs[0].id)
})

test('splitRightAndCopy copies the given tab of the given group', async () => {
  using _mockRpc = createMockRpc()
  const context = createContext(createState([createTab(1), createTab(2)], 2))

  await splitRightAndCopy(context, 1, 1)

  const { groups } = context.getState().layout
  expect(groups).toHaveLength(2)
  expect(groups[1].tabs.map((tab) => tab.uri)).toStrictEqual(['file:///test/file1.ts'])
})

test('splitRightAndCopy creates an empty group when the group has no tabs', async () => {
  using mockRpc = createMockRpc()
  const context = createContext(createState([]))

  await splitRightAndCopy(context)

  const { activeGroupId, groups } = context.getState().layout
  expect(groups).toHaveLength(2)
  expect(groups[1].tabs).toStrictEqual([])
  expect(activeGroupId).toBe(groups[1].id)
  expect(mockRpc.invocations).not.toContainEqual(expect.arrayContaining(['Layout.createViewlet']))
})

test('splitRightAndCopy creates an empty group for a terminal tab', async () => {
  using mockRpc = createMockRpc()
  const context = createContext(createState([createTab(1, { terminal: true, uri: undefined })]))

  await splitRightAndCopy(context)

  const { groups } = context.getState().layout
  expect(groups).toHaveLength(2)
  expect(groups[1].tabs).toStrictEqual([])
  expect(mockRpc.invocations).not.toContainEqual(expect.arrayContaining(['Layout.createViewlet']))
})

test('splitRightAndCopy creates the first two groups when there are no groups', async () => {
  using _mockRpc = createMockRpc()
  const context = createContext(createDefaultState())

  await splitRightAndCopy(context)

  expect(context.getState().layout.groups).toHaveLength(2)
})

test('splitRightAndCopy keeps the state when the group does not exist', async () => {
  using _mockRpc = createMockRpc()
  const state = createState([createTab(1)])
  const context = createContext(state)

  await splitRightAndCopy(context, 999)

  expect(context.getState()).toBe(state)
})
