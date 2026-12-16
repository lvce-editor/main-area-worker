import { MenuEntryId } from '@lvce-editor/constants'
import { SplitAndMoveMenuId } from '../SplitAndMoveMenuId/SplitAndMoveMenuId.ts'

export const getMenuIds = (): readonly number[] => {
  return [MenuEntryId.Main, MenuEntryId.Tab, SplitAndMoveMenuId]
}
