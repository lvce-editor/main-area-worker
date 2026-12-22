import { expect, test } from '@jest/globals'
import { MenuItemFlags } from '@lvce-editor/constants'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as MenuEntriesTab from '../src/parts/MenuEntriesTab/MenuEntriesTab.ts'
import { SplitAndMoveMenuId } from '../src/parts/SplitAndMoveMenuId/SplitAndMoveMenuId.ts'

const getEntryById = (
  entries: ReturnType<typeof MenuEntriesTab.getMenuEntries>,
  id: string,
): ReturnType<typeof MenuEntriesTab.getMenuEntries>[number] | undefined => {
  return entries.find((entry) => entry.id === id)
}

test('getMenuEntries returns correct menu entries for active tab with path', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 0,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 0,
              isDirty: false,
              isPreview: false,
              title: 'file.txt',
              uri: '/home/user/file.txt',
            },
          ],
        },
      ],
    },
  }
  const result = MenuEntriesTab.getMenuEntries(state)
  expect(result).toHaveLength(28)
  expect(result.map((entry) => entry.label)).toStrictEqual([
    'Close',
    'Close Others',
    'Close To The Right',
    'Close Saved',
    'Close All',
    '',
    'Copy Path',
    'Copy Relative Path',
    'Copy Breadcrumbs Path',
    '',
    'Reopen Editor With...',
    '',
    'Share',
    '',
    'Add File to Chat',
    '',
    'Open Containing Folder',
    'Reveal in Explorer View',
    '',
    'Keep Open',
    'Pin',
    '',
    'Split Right',
    'Split & Move',
    'Move into New Window',
    'Copy into New Window',
    '',
    'Find File References',
  ])
  expect(result.filter((entry) => entry.flags === MenuItemFlags.Separator)).toHaveLength(8)
})

test('getMenuEntries includes correct path in args for reveal and find references', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 0,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 0,
              isDirty: false,
              isPreview: false,
              title: 'index.ts',
              uri: '/workspace/src/index.ts',
            },
          ],
        },
      ],
    },
  }
  const result = MenuEntriesTab.getMenuEntries(state)
  expect(getEntryById(result, 'revealInExplorerView')?.command).toBe('RevealInExplorer.reveal')
  expect(getEntryById(result, 'revealInExplorerView')?.args).toStrictEqual(['/workspace/src/index.ts'])
  expect(getEntryById(result, 'copyPath')?.args).toStrictEqual(['/workspace/src/index.ts'])
  expect(getEntryById(result, 'copyRelativePath')?.args).toStrictEqual(['/workspace/src/index.ts'])
  expect(getEntryById(result, 'reopenEditorWith')?.command).toBe('Main.reopenEditorWith')
  expect(getEntryById(result, 'moveIntoNewWindow')?.command).toBe('MainArea.moveIntoNewWindow')
  expect(getEntryById(result, 'copyIntoNewWindow')?.command).toBe('MainArea.copyIntoNewWindow')
  expect(getEntryById(result, 'moveIntoNewWindow')?.args).toStrictEqual([1, 0])
  expect(getEntryById(result, 'copyIntoNewWindow')?.args).toStrictEqual([1, 0])
  expect(getEntryById(result, 'findFileReferences')?.command).toBe('Layout.openSideBarViewlet')
  expect(getEntryById(result, 'findFileReferences')?.args).toStrictEqual(['References', true, '/workspace/src/index.ts'])
})

test('getMenuEntries handles tab without path', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 0,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 0,
              isDirty: false,
              isPreview: false,
              title: 'Untitled',
            },
          ],
        },
      ],
    },
  }
  const result = MenuEntriesTab.getMenuEntries(state)
  expect(getEntryById(result, 'revealInExplorerView')?.args).toStrictEqual([undefined])
  expect(getEntryById(result, 'copyPath')?.args).toStrictEqual([undefined])
  expect(getEntryById(result, 'copyRelativePath')?.args).toStrictEqual([undefined])
  expect(getEntryById(result, 'findFileReferences')?.args).toStrictEqual(['References', true, undefined])
})

test('getMenuEntries uses correct active tab from multiple tabs', () => {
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
              id: 0,
              isDirty: false,
              isPreview: false,
              title: 'file1.txt',
              uri: '/file1.txt',
            },
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'file2.txt',
              uri: '/file2.txt',
            },
          ],
        },
      ],
    },
  }
  const result = MenuEntriesTab.getMenuEntries(state)
  expect(getEntryById(result, 'revealInExplorerView')?.args).toStrictEqual(['/file2.txt'])
  expect(getEntryById(result, 'copyPath')?.args).toStrictEqual(['/file2.txt'])
  expect(getEntryById(result, 'copyRelativePath')?.args).toStrictEqual(['/file2.txt'])
  expect(getEntryById(result, 'findFileReferences')?.args).toStrictEqual(['References', true, '/file2.txt'])
})

test('getMenuEntries uses correct active group from multiple groups', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 2,
      direction: 1,
      groups: [
        {
          activeTabId: 0,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: false,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 0,
              isDirty: false,
              isPreview: false,
              title: 'file.txt',
              uri: '/group1/file.txt',
            },
          ],
        },
        {
          activeTabId: 0,
          direction: 1,
          id: 2,
          isEmpty: false,
          isFocused: true,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 0,
              isDirty: false,
              isPreview: false,
              title: 'file.txt',
              uri: '/group2/file.txt',
            },
          ],
        },
      ],
    },
  }
  const result = MenuEntriesTab.getMenuEntries(state)
  expect(getEntryById(result, 'revealInExplorerView')?.args).toStrictEqual(['/group2/file.txt'])
  expect(getEntryById(result, 'copyPath')?.args).toStrictEqual(['/group2/file.txt'])
  expect(getEntryById(result, 'copyRelativePath')?.args).toStrictEqual(['/group2/file.txt'])
  expect(getEntryById(result, 'findFileReferences')?.args).toStrictEqual(['References', true, '/group2/file.txt'])
})

test('getMenuEntries targets the tab that opened the context menu', () => {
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
          size: 100,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'target.txt',
              uri: '/target.txt',
            },
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              title: 'active.txt',
              uri: '/active.txt',
            },
          ],
        },
      ],
    },
  }

  const result = MenuEntriesTab.getMenuEntries(state, 1, 1)

  expect(getEntryById(result, 'tabCloseToTheRight')?.args).toStrictEqual([1, 1])
  expect(getEntryById(result, 'copyPath')?.args).toStrictEqual(['/target.txt'])
  expect(getEntryById(result, 'findFileReferences')?.args).toStrictEqual(['References', true, '/target.txt'])
})

test('getMenuEntries opens the split and move submenu for the tab that opened the context menu', () => {
  const result = MenuEntriesTab.getMenuEntries(createStateWithTabs([1, 2], 2), 1, 1)
  expect(result.find((entry) => entry.label === 'Split & Move')).toStrictEqual({
    args: [{ groupId: 1, menuId: SplitAndMoveMenuId, tabId: 1 }],
    command: '',
    flags: MenuItemFlags.SubMenu,
    id: SplitAndMoveMenuId,
    label: 'Split & Move',
  })
})

const createStateWithTabs = (tabIds: readonly number[], activeTabId: number): MainAreaState => {
  return {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: tabIds.map((id) => ({
            editorUid: -1,
            icon: '',
            id,
            isDirty: false,
            isPreview: false,
            title: `file-${id}.txt`,
            uri: `/file-${id}.txt`,
          })),
        },
      ],
    },
  }
}

test('getMenuEntries disables close to the right for the last tab of several', () => {
  const state = createStateWithTabs([0, 1, 2], 2)
  const result = MenuEntriesTab.getMenuEntries(state, 1, 2)
  expect(getEntryById(result, 'tabCloseToTheRight')?.flags).toBe(MenuItemFlags.Disabled)
})

test('getMenuEntries enables close to the right for the first and middle tabs', () => {
  const state = createStateWithTabs([0, 1, 2], 0)
  expect(getEntryById(MenuEntriesTab.getMenuEntries(state, 1, 0), 'tabCloseToTheRight')?.flags).toBe(MenuItemFlags.None)
  expect(getEntryById(MenuEntriesTab.getMenuEntries(state, 1, 1), 'tabCloseToTheRight')?.flags).toBe(MenuItemFlags.None)
})

test('getMenuEntries disables close to the right for the only tab in a group', () => {
  const state = createStateWithTabs([5], 5)
  const result = MenuEntriesTab.getMenuEntries(state, 1, 5)
  expect(getEntryById(result, 'tabCloseToTheRight')?.flags).toBe(MenuItemFlags.Disabled)
  expect(getEntryById(result, 'tabCloseToTheRight')?.args).toStrictEqual([1, 5])
})
