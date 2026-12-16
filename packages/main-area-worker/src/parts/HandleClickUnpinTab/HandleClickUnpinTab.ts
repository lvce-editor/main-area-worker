import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import { setTabPinned } from '../SetTabPinned/SetTabPinned.ts'

export const handleClickUnpinTab = (state: MainAreaState, rawGroupIndex: string, rawIndex: string): MainAreaState => {
  if (!rawGroupIndex || !rawIndex) {
    return state
  }
  const groupIndex = Number.parseInt(rawGroupIndex)
  const index = Number.parseInt(rawIndex)
  const { groups } = state.layout
  if (groupIndex < 0 || groupIndex >= groups.length) {
    return state
  }
  const group = groups[groupIndex]
  if (index < 0 || index >= group.tabs.length) {
    return state
  }
  return setTabPinned(state, group.id, group.tabs[index].id, false)
}
