import { MenuEntryId } from '@lvce-editor/constants'
import type { ContextMenuProps } from '../ContextMenuProps/ContextMenuProps.ts'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import type { MenuEntry } from '../MenuEntry/MenuEntry.ts'
import * as MenuEntriesMain from '../MenuEntriesMain/MenuEntriesMain.ts'
import * as MenuEntriesSplitAndMove from '../MenuEntriesSplitAndMove/MenuEntriesSplitAndMove.ts'
import * as MenuEntriesTab from '../MenuEntriesTab/MenuEntriesTab.ts'
import { SplitAndMoveMenuId } from '../SplitAndMoveMenuId/SplitAndMoveMenuId.ts'

export const getMenuEntries = async (state: MainAreaState, props: ContextMenuProps): Promise<readonly MenuEntry[]> => {
  switch (props.menuId) {
    case MenuEntryId.Main:
      return MenuEntriesMain.getMenuEntries(state, props.groupId)
    case MenuEntryId.Tab:
      return MenuEntriesTab.getMenuEntries(state, props.groupId, props.tabId)
    case SplitAndMoveMenuId:
      return MenuEntriesSplitAndMove.getMenuEntries(state, props.groupId, props.tabId)
    default:
      return []
  }
}
