import { expect, test } from '@jest/globals'
import type { MainAreaState, Tab } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { setTabPinned } from '../src/parts/SetTabPinned/SetTabPinned.ts'

const createTab = (id: number, extra: Partial<Tab> = {}): Tab => ({
  editorUid: -1,
  icon: '',
  id,
  isDirty: false,
  isPreview: false,
  title: `file-${id}.ts`,
  ...extra,
})

const createState = (tabs: readonly Tab[]): MainAreaState => ({
  ...createDefaultState(),
  layout: {
    activeGroupId: 1,
    direction: 1,
    groups: [{ activeTabId: tabs[0]?.id ?? -1, direction: 1, id: 1, isEmpty: false, isFocused: true, size: 100, tabs }],
  },
})

const getTabIds = (state: MainAreaState): number[] => state.layout.groups[0].tabs.map((tab) => tab.id)

test('setTabPinned pins a tab, clears preview and moves it to the end of the pinned block', () => {
  const state = createState([createTab(1, { isPinned: true }), createTab(2), createTab(3, { isPreview: true })])

  const result = setTabPinned(state, 1, 3, true)

  expect(getTabIds(result)).toStrictEqual([1, 3, 2])
  expect(result.layout.groups[0].tabs[1]).toStrictEqual(createTab(3, { isPinned: true, isPreview: false }))
})

test('setTabPinned unpins a tab and moves it to the first unpinned slot', () => {
  const state = createState([createTab(1, { isPinned: true }), createTab(2, { isPinned: true }), createTab(3)])

  const result = setTabPinned(state, 1, 1, false)

  expect(getTabIds(result)).toStrictEqual([2, 1, 3])
  expect(result.layout.groups[0].tabs[1]).toStrictEqual(createTab(1, { isPinned: false }))
})

test('setTabPinned keeps the active tab and other groups unchanged', () => {
  const state = createState([createTab(1), createTab(2)])

  const result = setTabPinned(state, 1, 2, true)

  expect(result.layout.groups[0].activeTabId).toBe(1)
  expect(result.layout.activeGroupId).toBe(1)
})

test('setTabPinned returns the same state when the tab is already in the requested pin state', () => {
  const state = createState([createTab(1, { isPinned: true }), createTab(2)])

  expect(setTabPinned(state, 1, 1, true)).toBe(state)
  expect(setTabPinned(state, 1, 2, false)).toBe(state)
})

test('setTabPinned returns the same state for a missing group or tab', () => {
  const state = createState([createTab(1)])

  expect(setTabPinned(state, 99, 1, true)).toBe(state)
  expect(setTabPinned(state, 1, 99, true)).toBe(state)
})
