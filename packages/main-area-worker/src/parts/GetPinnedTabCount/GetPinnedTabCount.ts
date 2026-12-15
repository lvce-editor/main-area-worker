import type { Tab } from '../MainAreaState/MainAreaState.ts'

export const getPinnedTabCount = (tabs: readonly Tab[]): number => {
  return tabs.filter((tab) => tab.isPinned === true).length
}
