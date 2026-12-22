import { expect, test } from '@jest/globals'
import { MenuEntryId, PlatformType } from '@lvce-editor/constants'
import type { ContextMenuProps } from '../src/parts/ContextMenuProps/ContextMenuProps.ts'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as MenuEntries from '../src/parts/MenuEntries/MenuEntries.ts'
import { SplitAndMoveMenuId } from '../src/parts/SplitAndMoveMenuId/SplitAndMoveMenuId.ts'

test('getMenuEntries returns tab menu entries when menuId is Tab', async () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 0,
      direction: 1,
      groups: [
        {
          activeTabId: 0,
          direction: 1,
          id: 0,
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

  const props: ContextMenuProps = {
    menuId: MenuEntryId.Tab,
  }

  const result = await MenuEntries.getMenuEntries(state, props)
  expect(result).toBeDefined()
  expect(Array.isArray(result)).toBe(true)
  expect(result.length).toBeGreaterThan(0)
})

test('getMenuEntries returns main menu entries when menuId is Main', async () => {
  const state: MainAreaState = createDefaultState()

  const props: ContextMenuProps = {
    groupId: 7,
    menuId: MenuEntryId.Main,
  }

  const result = await MenuEntries.getMenuEntries(state, props)
  expect(result).toBeDefined()
  expect(Array.isArray(result)).toBe(true)
  expect(result.length).toBeGreaterThan(0)
  expect(result.find((entry) => entry.id === 'newTextFile')).toStrictEqual({
    command: 'Main.newFile',
    flags: 0,
    id: 'newTextFile',
    label: 'New Text File',
  })
  expect(result.find((entry) => entry.id === 'splitRight')).toStrictEqual({
    args: [7],
    command: 'Main.splitRight',
    flags: 0,
    id: 'splitRight',
    label: 'Split Right',
  })
  expect(result.filter((entry) => String(entry.id).startsWith('split')).map((entry) => entry.command)).toStrictEqual([
    'Main.splitUp',
    'Main.splitDown',
    'Main.splitLeft',
    'Main.splitRight',
  ])
  expect(result.find((entry) => entry.id === 'closeGroup')).toStrictEqual({
    args: [7],
    command: 'MainArea.closeEditorGroup',
    flags: 0,
    id: 'closeGroup',
    label: 'Close Editor Group',
  })
  expect(result.find((entry) => entry.id === 'newWindow')).toBeUndefined()
})

test('getMenuEntries omits group-specific entries for empty main area sentinel', async () => {
  const state: MainAreaState = createDefaultState()

  const props: ContextMenuProps = {
    groupId: -1,
    menuId: MenuEntryId.Main,
  }

  const result = await MenuEntries.getMenuEntries(state, props)

  expect(result.find((entry) => entry.id === 'newTextFile')).toStrictEqual({
    command: 'Main.newFile',
    flags: 0,
    id: 'newTextFile',
    label: 'New Text File',
  })
  expect(result.find((entry) => entry.id === 'splitRight')).toStrictEqual({
    args: undefined,
    command: 'Main.splitRight',
    flags: 0,
    id: 'splitRight',
    label: 'Split Right',
  })
  expect(result.filter((entry) => String(entry.id).startsWith('split')).map((entry) => entry.command)).toStrictEqual([
    'Main.splitUp',
    'Main.splitDown',
    'Main.splitLeft',
    'Main.splitRight',
  ])
  expect(result.find((entry) => entry.id === 'closeGroup')).toBeUndefined()
  expect(result.find((entry) => entry.id === 'newWindow')).toBeUndefined()
})

test('getMenuEntries includes new window for electron', async () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    platform: PlatformType.Electron,
  }

  const props: ContextMenuProps = {
    groupId: 7,
    menuId: MenuEntryId.Main,
  }

  const result = await MenuEntries.getMenuEntries(state, props)

  expect(result.find((entry) => entry.id === 'newTextFile')).toStrictEqual({
    command: 'Main.newFile',
    flags: 0,
    id: 'newTextFile',
    label: 'New Text File',
  })
  expect(result.find((entry) => entry.id === 'newWindow')).toStrictEqual({
    command: 'MainArea.newWindow',
    flags: 0,
    id: 'newWindow',
    label: 'New Window',
  })
})

test('getMenuEntries returns empty array for unknown menuId', async () => {
  const state: MainAreaState = createDefaultState()

  const props = {
    menuId: 999,
  } as unknown as ContextMenuProps

  const result = await MenuEntries.getMenuEntries(state, props)
  expect(result).toStrictEqual([])
})

test('getMenuEntries handles state with no tabs', async () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 0,
      direction: 1,
      groups: [
        {
          activeTabId: -1,
          direction: 1,
          id: 0,
          isEmpty: true,
          isFocused: true,
          size: 100,
          tabs: [],
        },
      ],
    },
  }

  const props: ContextMenuProps = {
    menuId: MenuEntryId.Tab,
  }

  const result = await MenuEntries.getMenuEntries(state, props)
  expect(result).toStrictEqual([])
})

test('getMenuEntries handles state with multiple tabs', async () => {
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
              title: 'file1.txt',
              uri: '/home/user/file1.txt',
            },
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: true,
              isPreview: false,
              title: 'file2.txt',
              uri: '/home/user/file2.txt',
            },
          ],
        },
      ],
    },
  }

  const props: ContextMenuProps = {
    menuId: MenuEntryId.Tab,
  }

  const result = await MenuEntries.getMenuEntries(state, props)
  expect(result).toBeDefined()
  expect(Array.isArray(result)).toBe(true)
  expect(result.length).toBeGreaterThan(0)
})

test('getMenuEntries handles state with multiple groups', async () => {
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
              title: 'file1.txt',
              uri: '/home/user/file1.txt',
            },
          ],
        },
        {
          activeTabId: 1,
          direction: 1,
          id: 2,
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
              title: 'file2.txt',
              uri: '/home/user/file2.txt',
            },
          ],
        },
      ],
    },
  }

  const props: ContextMenuProps = {
    menuId: MenuEntryId.Tab,
  }

  const result = await MenuEntries.getMenuEntries(state, props)
  expect(result).toBeDefined()
  expect(Array.isArray(result)).toBe(true)
  expect(result.length).toBeGreaterThan(0)
})

test('getMenuEntries returns consistent result for same input', async () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 0,
      direction: 1,
      groups: [
        {
          activeTabId: 0,
          direction: 1,
          id: 0,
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

  const props: ContextMenuProps = {
    menuId: MenuEntryId.Tab,
  }

  const result1 = await MenuEntries.getMenuEntries(state, props)
  const result2 = await MenuEntries.getMenuEntries(state, props)
  expect(result1).toStrictEqual(result2)
})

test('getMenuEntries handles tab without uri', async () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 0,
      direction: 1,
      groups: [
        {
          activeTabId: 0,
          direction: 1,
          id: 0,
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

  const props: ContextMenuProps = {
    menuId: MenuEntryId.Tab,
  }

  const result = await MenuEntries.getMenuEntries(state, props)
  expect(result).toBeDefined()
  expect(Array.isArray(result)).toBe(true)
})

test('getMenuEntries returns split and move submenu entries for the given tab', async () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 3,
      direction: 1,
      groups: [
        {
          activeTabId: 5,
          direction: 1,
          id: 3,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: [
            { editorUid: -1, icon: '', id: 4, isDirty: false, isPreview: false, title: 'a.txt', uri: '/a.txt' },
            { editorUid: -1, icon: '', id: 5, isDirty: false, isPreview: false, title: 'b.txt', uri: '/b.txt' },
          ],
        },
      ],
    },
  }
  const props: ContextMenuProps = {
    groupId: 3,
    menuId: SplitAndMoveMenuId,
    tabId: 4,
  }
  const result = await MenuEntries.getMenuEntries(state, props)
  expect(result.find((entry) => entry.label === 'Move Below')).toStrictEqual({
    args: [3, 4],
    command: 'Main.moveEditorBelow',
    flags: 0,
    id: 'moveEditorBelow',
    label: 'Move Below',
  })
})
