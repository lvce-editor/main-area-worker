import { expect, test } from '@jest/globals'
import { MenuItemFlags } from '@lvce-editor/constants'
import type { MainAreaState, Tab } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as MenuEntriesSplitAndMove from '../src/parts/MenuEntriesSplitAndMove/MenuEntriesSplitAndMove.ts'

const createTab = (id: number, extra: Partial<Tab> = {}): Tab => {
  return {
    editorUid: -1,
    icon: '',
    id,
    isDirty: false,
    isPreview: false,
    title: `file${id}.ts`,
    uri: `/test/file${id}.ts`,
    ...extra,
  }
}

const createState = (tabs: readonly Tab[]): MainAreaState => {
  return {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: tabs[0].id,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs,
        },
      ],
    },
  }
}

test('getMenuEntries returns the split and move entries like VS Code', () => {
  const state = createState([createTab(1), createTab(2)])
  const result = MenuEntriesSplitAndMove.getMenuEntries(state, 1, 2)
  expect(result.map((entry) => entry.label)).toStrictEqual([
    'Split Up',
    'Split Down',
    'Split Left',
    'Split Right',
    '',
    'Move Above',
    'Move Below',
    'Move Left',
    'Move Right',
  ])
  expect(result.filter((entry) => entry.flags !== MenuItemFlags.Separator).map((entry) => [entry.command, entry.args, entry.flags])).toStrictEqual([
    ['Main.splitEditorUp', [1, 2], MenuItemFlags.None],
    ['Main.splitEditorDown', [1, 2], MenuItemFlags.None],
    ['Main.splitEditorLeft', [1, 2], MenuItemFlags.None],
    ['Main.splitEditorRight', [1, 2], MenuItemFlags.None],
    ['Main.moveEditorAbove', [1, 2], MenuItemFlags.None],
    ['Main.moveEditorBelow', [1, 2], MenuItemFlags.None],
    ['Main.moveEditorLeft', [1, 2], MenuItemFlags.None],
    ['Main.moveEditorRight', [1, 2], MenuItemFlags.None],
  ])
})

test('getMenuEntries targets the active tab when no tab is given', () => {
  const state = createState([createTab(1), createTab(2)])
  const result = MenuEntriesSplitAndMove.getMenuEntries(state)
  expect(result[0].args).toStrictEqual([1, 1])
})

test('getMenuEntries disables splitting terminals', () => {
  const state = createState([createTab(1, { terminal: true, uri: undefined })])
  const result = MenuEntriesSplitAndMove.getMenuEntries(state, 1, 1)
  expect(result.slice(0, 4).every((entry) => entry.flags === MenuItemFlags.Disabled)).toBe(true)
  expect(result.slice(5).every((entry) => entry.flags === MenuItemFlags.None)).toBe(true)
})

test('getMenuEntries returns no entries for an unknown tab', () => {
  const state = createState([createTab(1)])
  expect(MenuEntriesSplitAndMove.getMenuEntries(state, 1, 99)).toStrictEqual([])
  expect(MenuEntriesSplitAndMove.getMenuEntries(state, 99, 1)).toStrictEqual([])
})
