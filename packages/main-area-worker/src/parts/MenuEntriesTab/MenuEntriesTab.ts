import { MenuItemFlags } from '@lvce-editor/constants'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import type { MenuEntry } from '../MenuEntry/MenuEntry.ts'
import { findGroupById } from '../FindGroupById/FindGroupById.ts'
import * as ViewletMainStrings from '../MainStrings/MainStrings.ts'
import * as MenuEntrySeparator from '../MenuEntrySeparator/MenuEntrySeparator.ts'
import { SplitAndMoveMenuId } from '../SplitAndMoveMenuId/SplitAndMoveMenuId.ts'

export const getMenuEntries = (state: MainAreaState, groupId?: number, tabId?: number): readonly MenuEntry[] => {
  const { layout } = state
  const { activeGroupId } = layout
  const group = findGroupById(state, groupId ?? activeGroupId)
  if (!group) {
    return []
  }
  const { activeTabId, tabs } = group
  const tab = tabs.find((t) => t.id === (tabId ?? activeTabId))
  if (!tab) {
    return []
  }
  const { uri: path } = tab
  const isLastTab = tabs.indexOf(tab) === tabs.length - 1
  return [
    {
      command: 'Main.closeFocusedTab',
      flags: MenuItemFlags.None,
      id: 'tabClose',
      label: ViewletMainStrings.close(),
    },
    {
      command: 'Main.closeOthers',
      flags: MenuItemFlags.None,
      id: 'tabCloseOthers',
      label: ViewletMainStrings.closeOthers(),
    },
    {
      args: [group.id, tab.id],
      command: 'Main.closeTabsRight',
      flags: isLastTab ? MenuItemFlags.Disabled : MenuItemFlags.None,
      id: 'tabCloseToTheRight',
      label: ViewletMainStrings.closeToTheRight(),
    },
    {
      command: 'Main.closeSaved',
      flags: MenuItemFlags.None,
      id: 'tabCloseSaved',
      label: ViewletMainStrings.closeSaved(),
    },
    {
      command: 'Main.closeAll',
      flags: MenuItemFlags.None,
      id: 'tabCloseAll',
      label: ViewletMainStrings.closeAll(),
    },
    MenuEntrySeparator.menuEntrySeparator,
    {
      args: [path],
      command: 'Main.copyPath',
      flags: MenuItemFlags.None,
      id: 'copyPath',
      label: ViewletMainStrings.copyPath(),
    },
    {
      args: [path],
      command: 'Main.copyRelativePath',
      flags: MenuItemFlags.None,
      id: 'copyRelativePath',
      label: ViewletMainStrings.copyRelativePath(),
    },
    {
      args: [path],
      command: 'Main.copyBreadcrumbsPath',
      flags: MenuItemFlags.None,
      id: 'copyBreadcrumbsPath',
      label: ViewletMainStrings.copyBreadcrumbsPath(),
    },
    MenuEntrySeparator.menuEntrySeparator,
    {
      command: 'Main.reopenEditorWith',
      flags: MenuItemFlags.None,
      id: 'reopenEditorWith',
      label: ViewletMainStrings.reopenEditorWith(),
    },
    MenuEntrySeparator.menuEntrySeparator,
    {
      command: '',
      flags: MenuItemFlags.None,
      id: 'share',
      label: ViewletMainStrings.share(),
    },
    MenuEntrySeparator.menuEntrySeparator,
    {
      command: '',
      flags: MenuItemFlags.None,
      id: 'addFileToChat',
      label: ViewletMainStrings.addFileToChat(),
    },
    MenuEntrySeparator.menuEntrySeparator,
    {
      command: '',
      flags: MenuItemFlags.None,
      id: 'openContainingFolder',
      label: ViewletMainStrings.openContainingFolder(),
    },
    {
      args: [path],
      command: 'RevealInExplorer.reveal',
      flags: MenuItemFlags.None,
      id: 'revealInExplorerView',
      label: ViewletMainStrings.revealInExplorerView(),
    },
    MenuEntrySeparator.menuEntrySeparator,
    {
      command: '',
      flags: MenuItemFlags.None,
      id: 'keepOpen',
      label: ViewletMainStrings.keepOpen(),
    },
    {
      args: [group.id, tab.id],
      command: tab.isPinned === true ? 'Main.unpinTab' : 'Main.pinTab',
      flags: MenuItemFlags.None,
      id: 'pin',
      label: tab.isPinned === true ? ViewletMainStrings.unpin() : ViewletMainStrings.pin(),
    },
    MenuEntrySeparator.menuEntrySeparator,
    {
      args: [group.id, tab.id],
      command: 'Main.splitRight',
      flags: MenuItemFlags.None,
      id: 'splitRight',
      label: ViewletMainStrings.splitRight(),
    },
    {
      args: [{ groupId: group.id, menuId: SplitAndMoveMenuId, tabId: tab.id }],
      command: '',
      flags: MenuItemFlags.SubMenu,
      id: SplitAndMoveMenuId,
      label: ViewletMainStrings.splitAndMove(),
    },
    {
      args: [group.id, tab.id],
      command: 'MainArea.moveIntoNewWindow',
      flags: MenuItemFlags.None,
      id: 'moveIntoNewWindow',
      label: ViewletMainStrings.moveIntoNewWindow(),
    },
    {
      args: [group.id, tab.id],
      command: 'MainArea.copyIntoNewWindow',
      flags: MenuItemFlags.None,
      id: 'copyIntoNewWindow',
      label: ViewletMainStrings.copyIntoNewWindow(),
    },
    MenuEntrySeparator.menuEntrySeparator,
    {
      args: [/* id */ 'References', /* focus */ true, path],
      command: 'Layout.openSideBarViewlet',
      flags: MenuItemFlags.None,
      id: 'findFileReferences',
      label: ViewletMainStrings.findFileReferences(),
    },
  ]
}
