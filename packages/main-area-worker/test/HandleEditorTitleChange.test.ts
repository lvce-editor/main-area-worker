import { expect, test } from '@jest/globals'
import type { MainAreaState, Tab } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleEditorTitleChange } from '../src/parts/HandleEditorTitleChange/HandleEditorTitleChange.ts'

const createTab = (overrides: Partial<Tab>): Tab => ({
  editorUid: 1,
  icon: '',
  id: 1,
  isDirty: false,
  isPreview: false,
  title: 'Search',
  uri: 'search-editor://1-uuid/Search',
  ...overrides,
})

const createStateWithTabs = (tabs: Tab[]): MainAreaState => ({
  ...createDefaultState(),
  layout: {
    activeGroupId: 1,
    direction: 1,
    groups: [{ activeTabId: tabs[0].id, direction: 1, id: 1, isEmpty: false, isFocused: true, size: 100, tabs: [...tabs] }],
  },
  uid: 1,
})

const getTabs = (state: MainAreaState): readonly Tab[] => state.layout.groups[0].tabs

test('updates the title of the tab owning the editor', () => {
  const state = createStateWithTabs([createTab({ editorUid: 7, id: 1 })])
  const newState = handleEditorTitleChange(state, 7, 'Search: clipboard')
  expect(getTabs(newState)[0].title).toBe('Search: clipboard')
})

test('returns the same state when the title is unchanged', () => {
  const state = createStateWithTabs([createTab({ editorUid: 7, title: 'Search: clipboard' })])
  expect(handleEditorTitleChange(state, 7, 'Search: clipboard')).toBe(state)
})

test('returns the same state when no tab owns the editor', () => {
  const state = createStateWithTabs([createTab({ editorUid: 7 })])
  expect(handleEditorTitleChange(state, 99, 'Search: clipboard')).toBe(state)
})

test('keeps other tabs unchanged when two search editors have different queries', () => {
  const state = createStateWithTabs([
    createTab({ editorUid: 7, id: 1, title: 'Search: clipboard' }),
    createTab({ editorUid: 8, id: 2, title: 'Search: other', uri: 'search-editor://2-uuid/Search' }),
  ])
  const newState = handleEditorTitleChange(state, 7, 'Search')
  expect(getTabs(newState)[0].title).toBe('Search')
  expect(getTabs(newState)[1].title).toBe('Search: other')
})
