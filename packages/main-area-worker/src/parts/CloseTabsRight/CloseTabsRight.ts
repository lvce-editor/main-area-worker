import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import { addClosedTabs } from '../AddClosedTabs/AddClosedTabs.ts'
import { getGroupById } from '../GetGroupById/GetGroupById.ts'
import { withGroups } from '../WithGroups/WithGroups.ts'

export const closeTabsRight = (state: MainAreaState, groupId?: number, tabId?: number): MainAreaState => {
  const { layout } = state
  const { activeGroupId, groups } = layout

  const targetGroupId = groupId ?? activeGroupId
  if (targetGroupId === -1) {
    return state
  }

  const group = getGroupById(state, targetGroupId)
  if (!group) {
    return state
  }

  const { activeTabId, tabs } = group
  const targetTabId = tabId ?? activeTabId
  if (targetTabId === -1) {
    return state
  }

  const targetTabIndex = tabs.findIndex((tab) => tab.id === targetTabId)
  if (targetTabIndex === -1) {
    return state
  }

  const newTabs = tabs.filter((tab, index) => index <= targetTabIndex || tab.isPinned === true)

  if (newTabs.length === tabs.length) {
    return state
  }

  const groupIndex = groups.findIndex((g) => g.id === targetGroupId)
  const closedTabs = tabs
    .map((tab, index) => ({
      group,
      groupIndex,
      tab,
      tabIndex: index,
    }))
    .filter((entry) => entry.tabIndex > targetTabIndex && entry.tab.isPinned !== true)

  const newGroups = groups.map((g) => {
    if (g.id === targetGroupId) {
      return {
        ...g,
        activeTabId: newTabs.some((tab) => tab.id === activeTabId) ? activeTabId : targetTabId,
        isEmpty: newTabs.length === 0,
        tabs: newTabs,
      }
    }
    return g
  })

  return withGroups(addClosedTabs(state, closedTabs), newGroups)
}
