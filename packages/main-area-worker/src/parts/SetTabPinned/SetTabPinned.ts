import type { MainAreaState, Tab } from '../MainAreaState/MainAreaState.ts'
import { getPinnedTabCount } from '../GetPinnedTabCount/GetPinnedTabCount.ts'

// Pinned tabs always form the leading block of a group's tab list. Pinning and unpinning
// both insert the tab at the boundary of that block: the end of the pinned block when pinning,
// the first unpinned slot when unpinning. Pinning makes the tab permanent (not a preview).
export const setTabPinned = (state: MainAreaState, groupId: number, tabId: number, isPinned: boolean): MainAreaState => {
  const { layout } = state
  const { groups } = layout
  const group = groups.find((candidate) => candidate.id === groupId)
  const tab = group?.tabs.find((candidate) => candidate.id === tabId)
  if (!group || !tab || (tab.isPinned === true) === isPinned) {
    return state
  }
  const otherTabs = group.tabs.filter((candidate) => candidate.id !== tabId)
  const insertIndex = getPinnedTabCount(otherTabs)
  const updatedTab: Tab = isPinned ? { ...tab, isPinned: true, isPreview: false } : { ...tab, isPinned: false }
  const tabs = [...otherTabs.slice(0, insertIndex), updatedTab, ...otherTabs.slice(insertIndex)]
  return {
    ...state,
    layout: {
      ...layout,
      groups: groups.map((candidate) => (candidate.id === groupId ? { ...candidate, tabs } : candidate)),
    },
  }
}
