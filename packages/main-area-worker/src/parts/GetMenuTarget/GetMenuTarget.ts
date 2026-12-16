import type { EditorGroup, MainAreaState, Tab } from '../MainAreaState/MainAreaState.ts'
import { findGroupById } from '../FindGroupById/FindGroupById.ts'

export interface MenuTarget {
  readonly group: EditorGroup
  readonly tab: Tab
}

// Resolves the tab a tab context menu was opened for, falling back to the active tab of the active group.
export const getMenuTarget = (state: MainAreaState, groupId?: number, tabId?: number): MenuTarget | undefined => {
  const group = findGroupById(state, groupId ?? state.layout.activeGroupId)
  if (!group) {
    return undefined
  }
  const tab = group.tabs.find((item) => item.id === (tabId ?? group.activeTabId))
  if (!tab) {
    return undefined
  }
  return { group, tab }
}
