import type { MenuEntryId } from '@lvce-editor/constants'
import type { SplitAndMoveMenuId } from '../SplitAndMoveMenuId/SplitAndMoveMenuId.ts'

interface ContextMenuPropsBase {
  readonly menuId: number
}

interface ContextMenuPropsTab extends ContextMenuPropsBase {
  readonly groupId?: number
  readonly menuId: typeof MenuEntryId.Tab
  readonly tabId?: number
}

interface ContextMenuPropsMain extends ContextMenuPropsBase {
  readonly groupId: number
  readonly menuId: typeof MenuEntryId.Main
}

interface ContextMenuPropsSplitAndMove extends ContextMenuPropsBase {
  readonly groupId?: number
  readonly menuId: typeof SplitAndMoveMenuId
  readonly tabId?: number
}

export type ContextMenuProps = ContextMenuPropsTab | ContextMenuPropsMain | ContextMenuPropsSplitAndMove
