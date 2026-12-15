import type { MainAreaState, SplitDirection } from '../MainAreaState/MainAreaState.ts'
import { findGroupInDirection } from '../FindGroupInDirection/FindGroupInDirection.ts'
import { focusEditorGroup } from '../FocusEditorGroup/FocusEditorGroup.ts'
import { getMenuTarget } from '../GetMenuTarget/GetMenuTarget.ts'
import { handleResize } from '../HandleResize/HandleResize.ts'
import { moveTabToGroup } from '../MoveTabToGroup/MoveTabToGroup.ts'
import { splitEditorGroup } from '../SplitEditorGroup/SplitEditorGroup.ts'
import { withPendingEditorRenderCommands } from '../WithPendingEditorRenderCommands/WithPendingEditorRenderCommands.ts'

// Moves a tab into the neighboring group in the given direction. Like VS Code, a new group is created
// in that direction when there is no neighboring group yet.
export const moveEditorInDirection = (state: MainAreaState, direction: SplitDirection, groupId?: number, tabId?: number): MainAreaState => {
  const target = getMenuTarget(state, groupId, tabId)
  if (!target) {
    return state
  }
  const { group, tab } = target
  const neighbor = findGroupInDirection(state.layout, group.id, direction)
  if (neighbor) {
    return focusEditorGroup(moveTabToGroup(state, group.id, neighbor.id, tab.id), neighbor.id)
  }
  if (group.tabs.length === 1) {
    // Moving the only tab into a new group would leave the same layout behind.
    return state
  }
  const splitState = splitEditorGroup(state, group.id, direction)
  if (splitState === state) {
    return state
  }
  const newGroupId = splitState.layout.activeGroupId
  return focusEditorGroup(moveTabToGroup(splitState, group.id, newGroupId, tab.id), newGroupId)
}

export const moveEditorInDirectionAndResize = async (
  state: MainAreaState,
  direction: SplitDirection,
  groupId?: number,
  tabId?: number,
): Promise<MainAreaState> => {
  const newState = moveEditorInDirection(state, direction, groupId, tabId)
  if (newState === state) {
    return state
  }
  // The moved editor changes its group, so its bounds can change even when no group was resized.
  const commands = await handleResize(newState, newState)
  return withPendingEditorRenderCommands(newState, commands)
}
