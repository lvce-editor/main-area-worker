import type { EditorGroup, MainAreaState } from '../MainAreaState/MainAreaState.ts'
import { addClosedTabs } from '../AddClosedTabs/AddClosedTabs.ts'
import { redistributeSizesWithRounding } from '../RedistributeSizesWithRounding/RedistributeSizesWithRounding.ts'
import { withEmptyGroups } from '../WithEmptyGroups/WithEmptyGroups.ts'
import { withGroupsAndActiveGroup } from '../WithGroupsAndActiveGroup/WithGroupsAndActiveGroup.ts'

// Pinned tabs survive Close All. Groups without pinned tabs are removed; the rest keep only their pinned tabs.
const keepPinnedTabs = (state: MainAreaState): MainAreaState => {
  const { layout } = state
  const { activeGroupId, groups } = layout
  const keptGroups: EditorGroup[] = groups
    .map((group) => ({ ...group, tabs: group.tabs.filter((tab) => tab.isPinned === true) }))
    .filter((group) => group.tabs.length > 0)
  const nextActiveGroupId = keptGroups.some((group) => group.id === activeGroupId) ? activeGroupId : keptGroups[0].id
  const finalGroups = keptGroups.map((group) => ({
    ...group,
    activeTabId: group.tabs.some((tab) => tab.id === group.activeTabId) ? group.activeTabId : group.tabs[0].id,
    isEmpty: false,
    isFocused: group.id === nextActiveGroupId,
  }))
  const sizedGroups = finalGroups.length === groups.length ? finalGroups : redistributeSizesWithRounding(finalGroups)
  return withGroupsAndActiveGroup(state, sizedGroups, nextActiveGroupId)
}

export const closeAll = async (state: MainAreaState): Promise<MainAreaState> => {
  const { layout } = state
  const { groups } = layout
  const entries = groups.flatMap((group, groupIndex) => {
    return group.tabs
      .map((tab, tabIndex) => ({
        group,
        groupIndex,
        tab,
        tabIndex,
      }))
      .filter((entry) => entry.tab.isPinned !== true)
  })
  const hasPinnedTabs = groups.some((group) => group.tabs.some((tab) => tab.isPinned === true))
  if (!hasPinnedTabs) {
    return withEmptyGroups(addClosedTabs(state, entries))
  }
  return keepPinnedTabs(addClosedTabs(state, entries))
}
