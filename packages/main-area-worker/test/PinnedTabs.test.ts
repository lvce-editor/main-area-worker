import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { EditorGroup, MainAreaState, Tab } from '../src/parts/MainAreaState/MainAreaState.ts'
import { closeAll } from '../src/parts/CloseAll/CloseAll.ts'
import { closeOtherTabs } from '../src/parts/CloseOtherTabs/CloseOtherTabs.ts'
import { closeSaved } from '../src/parts/CloseSaved/CloseSaved.ts'
import { closeTabsRight } from '../src/parts/CloseTabsRight/CloseTabsRight.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import * as MenuEntriesTab from '../src/parts/MenuEntriesTab/MenuEntriesTab.ts'
import { moveTabToGroup } from '../src/parts/MoveTabToGroup/MoveTabToGroup.ts'
import { renderTab } from '../src/parts/RenderTab/RenderTab.ts'
import { renderTabActions } from '../src/parts/RenderTabActions/RenderTabActions.ts'

const createTab = (id: number, extra: Partial<Tab> = {}): Tab => ({
  editorUid: -1,
  icon: '',
  id,
  isDirty: false,
  isPreview: false,
  title: `file-${id}.ts`,
  ...extra,
})

const createGroup = (id: number, tabs: readonly Tab[], extra: Partial<EditorGroup> = {}): EditorGroup => ({
  activeTabId: tabs[0]?.id ?? -1,
  direction: 1,
  id,
  isEmpty: false,
  isFocused: id === 1,
  size: 100,
  tabs,
  ...extra,
})

const createState = (groups: readonly EditorGroup[], activeGroupId = 1): MainAreaState => ({
  ...createDefaultState(),
  layout: {
    activeGroupId,
    direction: 1,
    groups,
  },
})

const getTabIds = (group: EditorGroup | undefined): number[] => group?.tabs.map((tab) => tab.id) ?? []

test('closeOtherTabs keeps pinned tabs together with the active tab', () => {
  const state = createState([createGroup(1, [createTab(1, { isPinned: true }), createTab(2), createTab(3), createTab(4)], { activeTabId: 3 })])

  const result = closeOtherTabs(state, 1)

  expect(getTabIds(result.layout.groups[0])).toStrictEqual([1, 3])
  expect(result.layout.groups[0].activeTabId).toBe(3)
})

test('closeTabsRight keeps pinned tabs to the right of the target', () => {
  const state = createState([createGroup(1, [createTab(1), createTab(2, { isPinned: true }), createTab(3), createTab(4)], { activeTabId: 1 })])

  const result = closeTabsRight(state, 1, 1)

  expect(getTabIds(result.layout.groups[0])).toStrictEqual([1, 2])
})

test('closeTabsRight keeps every pinned tab when only pinned tabs are to the right', () => {
  const state = createState([createGroup(1, [createTab(1, { isPinned: true }), createTab(2, { isPinned: true }), createTab(3)], { activeTabId: 1 })])

  const result = closeTabsRight(state, 1, 1)

  expect(getTabIds(result.layout.groups[0])).toStrictEqual([1, 2])
})

test('closeSaved keeps pinned tabs even when they are not dirty', () => {
  const state = createState([createGroup(1, [createTab(1, { isPinned: true }), createTab(2), createTab(3, { isDirty: true })], { activeTabId: 2 })])

  const result = closeSaved(state)

  expect(getTabIds(result.layout.groups[0])).toStrictEqual([1, 3])
  expect(result.layout.groups[0].activeTabId).toBe(3)
})

test('closeAll without pinned tabs empties every group', async () => {
  const state = createState([createGroup(1, [createTab(1), createTab(2)]), createGroup(2, [createTab(3)], { isFocused: false })])

  const result = await closeAll(state)

  expect(result.layout.groups).toStrictEqual([])
  expect(result.layout.activeGroupId).toBe(-1)
})

test('closeAll keeps pinned tabs and drops groups without pinned tabs', async () => {
  const state = createState(
    [createGroup(1, [createTab(1, { isPinned: true }), createTab(2)], { activeTabId: 2 }), createGroup(2, [createTab(3)], { isFocused: false })],
    2,
  )

  const result = await closeAll(state)

  expect(result.layout.groups).toHaveLength(1)
  expect(getTabIds(result.layout.groups[0])).toStrictEqual([1])
  expect(result.layout.groups[0].activeTabId).toBe(1)
  expect(result.layout.groups[0].isFocused).toBe(true)
  expect(result.layout.groups[0].size).toBe(100)
  expect(result.layout.activeGroupId).toBe(1)
})

test('closeAll moves the active group to the first kept group when its group is removed', async () => {
  const state = createState(
    [createGroup(1, [createTab(1)]), createGroup(2, [createTab(2, { isPinned: true }), createTab(3)], { activeTabId: 3, isFocused: false })],
    1,
  )

  const result = await closeAll(state)

  expect(result.layout.groups.map((group) => group.id)).toStrictEqual([2])
  expect(getTabIds(result.layout.groups[0])).toStrictEqual([2])
  expect(result.layout.groups[0].activeTabId).toBe(2)
  expect(result.layout.activeGroupId).toBe(2)
})

test('closeAll keeps group sizes when every group keeps a pinned tab', async () => {
  const state = createState([
    createGroup(1, [createTab(1, { isPinned: true }), createTab(2)]),
    createGroup(2, [createTab(3, { isPinned: true })], { isFocused: false, size: 50 }),
  ])

  const result = await closeAll(state)

  expect(result.layout.groups.map((group) => group.id)).toStrictEqual([1, 2])
  expect(result.layout.groups[1].size).toBe(50)
})

test('moveTabToGroup keeps a pinned tab inside the pinned block of its group', () => {
  const state = createState([createGroup(1, [createTab(1, { isPinned: true }), createTab(2), createTab(3)])])

  const result = moveTabToGroup(state, 1, 1, 1, 3)

  expect(result).toBe(state)
})

test('moveTabToGroup keeps an unpinned tab after the pinned block', () => {
  const state = createState([createGroup(1, [createTab(1, { isPinned: true }), createTab(2), createTab(3)])])

  const result = moveTabToGroup(state, 1, 1, 2, 0)

  expect(result).toBe(state)
})

test('moveTabToGroup moves an unpinned tab to the first unpinned slot in the same group', () => {
  const state = createState([createGroup(1, [createTab(1, { isPinned: true }), createTab(2), createTab(3)])])

  const result = moveTabToGroup(state, 1, 1, 3, 0)

  expect(getTabIds(result.layout.groups[0])).toStrictEqual([1, 3, 2])
})

test('moveTabToGroup clamps a cross-group drop into the target pinned or unpinned block', () => {
  const state = createState([
    createGroup(1, [createTab(1, { isPinned: true }), createTab(2)]),
    createGroup(2, [createTab(3, { isPinned: true }), createTab(4)], { isFocused: false }),
  ])

  const unpinnedDrop = moveTabToGroup(state, 1, 2, 2, 0)
  expect(getTabIds(unpinnedDrop.layout.groups[1])).toStrictEqual([3, 2, 4])

  const pinnedDrop = moveTabToGroup(state, 1, 2, 1, 2)
  expect(getTabIds(pinnedDrop.layout.groups[1])).toStrictEqual([3, 1, 4])
})

test('moveTabToGroup appends to a target group without a drop index', () => {
  const state = createState([createGroup(1, [createTab(1), createTab(2)]), createGroup(2, [createTab(3, { isPinned: true })], { isFocused: false })])

  const result = moveTabToGroup(state, 1, 2, 2)

  expect(getTabIds(result.layout.groups[1])).toStrictEqual([3, 2])
})

test('renderTabActions shows an unpin button with the pin icon instead of the close button', () => {
  const result = renderTabActions(false, 2, 1, true)

  expect(result).toStrictEqual([
    {
      'aria-label': 'Unpin',
      childCount: 1,
      className: 'EditorTabCloseButton',
      'data-groupIndex': 1,
      'data-index': 2,
      onClick: DomEventListenerFunctions.HandleClickUnpinTab,
      onMouseDown: DomEventListenerFunctions.HandleCloseButtonMouseDown,
      type: VirtualDomElements.Button,
    },
    {
      childCount: 0,
      className: 'MaskIcon MaskIconPinned',
      type: VirtualDomElements.Div,
    },
  ])
})

test('renderTab marks a pinned tab and renders its unpin button', () => {
  const result = renderTab(createTab(1, { isPinned: true }), false, 0, 0)

  expect(result[0]).toMatchObject({ className: 'MainTab MainTabPinned' })
  expect(result).toContainEqual(expect.objectContaining({ 'aria-label': 'Unpin', onClick: DomEventListenerFunctions.HandleClickUnpinTab }))
  expect(result).not.toContainEqual(expect.objectContaining({ 'aria-label': 'Close' }))
})

test('getMenuEntries offers Pin for an unpinned tab and Unpin for a pinned tab', () => {
  const unpinned = createState([createGroup(1, [createTab(1)])])
  const pinned = createState([createGroup(1, [createTab(1, { isPinned: true })])])

  const pinEntry = MenuEntriesTab.getMenuEntries(unpinned, 1, 1).find((entry) => entry.id === 'pin')
  const unpinEntry = MenuEntriesTab.getMenuEntries(pinned, 1, 1).find((entry) => entry.id === 'pin')

  expect(pinEntry).toMatchObject({ args: [1, 1], command: 'Main.pinTab', label: 'Pin' })
  expect(unpinEntry).toMatchObject({ args: [1, 1], command: 'Main.unpinTab', label: 'Unpin' })
})
