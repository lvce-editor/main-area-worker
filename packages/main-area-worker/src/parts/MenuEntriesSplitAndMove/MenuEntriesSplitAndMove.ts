import { MenuItemFlags } from '@lvce-editor/constants'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import type { MenuEntry } from '../MenuEntry/MenuEntry.ts'
import { getMenuTarget } from '../GetMenuTarget/GetMenuTarget.ts'
import * as ViewletMainStrings from '../MainStrings/MainStrings.ts'
import * as MenuEntrySeparator from '../MenuEntrySeparator/MenuEntrySeparator.ts'
import { getCopyEditorInput } from '../SplitEditorInDirection/SplitEditorInDirection.ts'

export const getMenuEntries = (state: MainAreaState, groupId?: number, tabId?: number): readonly MenuEntry[] => {
  const target = getMenuTarget(state, groupId, tabId)
  if (!target) {
    return []
  }
  const { group, tab } = target
  const args = [group.id, tab.id]
  const splitFlags = getCopyEditorInput(tab) ? MenuItemFlags.None : MenuItemFlags.Disabled
  return [
    {
      args,
      command: 'Main.splitEditorUp',
      flags: splitFlags,
      id: 'splitEditorUp',
      label: ViewletMainStrings.splitUp(),
    },
    {
      args,
      command: 'Main.splitEditorDown',
      flags: splitFlags,
      id: 'splitEditorDown',
      label: ViewletMainStrings.splitDown(),
    },
    {
      args,
      command: 'Main.splitEditorLeft',
      flags: splitFlags,
      id: 'splitEditorLeft',
      label: ViewletMainStrings.splitLeft(),
    },
    {
      args,
      command: 'Main.splitEditorRight',
      flags: splitFlags,
      id: 'splitEditorRight',
      label: ViewletMainStrings.splitRight(),
    },
    MenuEntrySeparator.menuEntrySeparator,
    {
      args,
      command: 'Main.moveEditorAbove',
      flags: MenuItemFlags.None,
      id: 'moveEditorAbove',
      label: ViewletMainStrings.moveAbove(),
    },
    {
      args,
      command: 'Main.moveEditorBelow',
      flags: MenuItemFlags.None,
      id: 'moveEditorBelow',
      label: ViewletMainStrings.moveBelow(),
    },
    {
      args,
      command: 'Main.moveEditorLeft',
      flags: MenuItemFlags.None,
      id: 'moveEditorLeft',
      label: ViewletMainStrings.moveLeft(),
    },
    {
      args,
      command: 'Main.moveEditorRight',
      flags: MenuItemFlags.None,
      id: 'moveEditorRight',
      label: ViewletMainStrings.moveRight(),
    },
  ]
}
