import type { EditorGroup, MainAreaState, Tab } from '../MainAreaState/MainAreaState.ts'
import { addClosedTabs } from '../AddClosedTabs/AddClosedTabs.ts'
import { withGroups } from '../WithGroups/WithGroups.ts'

const getNextActiveTabId = (tabs: readonly Tab[], newTabs: readonly Tab[], activeTabId: number): number => {
  if (activeTabId === -1) {
    return -1
  }
  if (newTabs.some((tab) => tab.id === activeTabId)) {
    return activeTabId
  }
  const activeTabIndex = tabs.findIndex((tab) => tab.id === activeTabId)
  if (activeTabIndex === -1 || newTabs.length === 0) {
    return -1
  }
  return newTabs[Math.min(activeTabIndex, newTabs.length - 1)].id
}

const closeSavedInGroup = (group: EditorGroup): EditorGroup => {
  const { activeTabId, tabs } = group
  const newTabs = tabs.filter((tab) => tab.isDirty || tab.isPinned === true)
  if (newTabs.length === tabs.length) {
    return group
  }
  const newActiveTabId = getNextActiveTabId(tabs, newTabs, activeTabId)
  return {
    ...group,
    activeTabId: newActiveTabId,
    isEmpty: newTabs.length === 0,
    tabs: newTabs,
  }
}

export const closeSaved = (state: MainAreaState): MainAreaState => {
  const { layout } = state
  const { groups } = layout
  const closedTabs = groups.flatMap((group, groupIndex) => {
    return group.tabs
      .map((tab, tabIndex) => ({
        group,
        groupIndex,
        tab,
        tabIndex,
      }))
      .filter((entry) => !entry.tab.isDirty && entry.tab.isPinned !== true)
  })
  const newGroups = groups.map(closeSavedInGroup)
  return withGroups(addClosedTabs(state, closedTabs), newGroups)
}
