import { expect, test } from '@jest/globals'
import type { MainAreaState, Tab } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleClickUnpinTab } from '../src/parts/HandleClickUnpinTab/HandleClickUnpinTab.ts'

const createTab = (id: number, extra: Partial<Tab> = {}): Tab => ({
  editorUid: -1,
  icon: '',
  id,
  isDirty: false,
  isPreview: false,
  title: `file-${id}.ts`,
  ...extra,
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
        tabs: [createTab(1, { isPinned: true }), createTab(2)],
      },
    ],
  },
}

test('handleClickUnpinTab returns the state when an index is missing', () => {
  expect(handleClickUnpinTab(state, '', '0')).toBe(state)
  expect(handleClickUnpinTab(state, '0', '')).toBe(state)
})

test('handleClickUnpinTab returns the state for an out-of-range group or tab', () => {
  expect(handleClickUnpinTab(state, '5', '0')).toBe(state)
  expect(handleClickUnpinTab(state, '0', '5')).toBe(state)
  expect(handleClickUnpinTab(state, '0', '-1')).toBe(state)
})

test('handleClickUnpinTab unpins the tab at the given group and index', () => {
  const result = handleClickUnpinTab(state, '0', '0')

  expect(result.layout.groups[0].tabs[0].isPinned).toBe(false)
  expect(result.layout.groups[0].tabs[0].id).toBe(1)
})
