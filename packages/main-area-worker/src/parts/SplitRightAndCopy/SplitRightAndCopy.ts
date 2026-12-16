import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import { getMenuTarget } from '../GetMenuTarget/GetMenuTarget.ts'
import * as GroupDirection from '../GroupDirection/GroupDirection.ts'
import { handleResize } from '../HandleResize/HandleResize.ts'
import { getCopyEditorInput, splitEditorInDirection } from '../SplitEditorInDirection/SplitEditorInDirection.ts'
import { splitRight } from '../SplitRight/SplitRight.ts'
import { withPendingEditorRenderCommands } from '../WithPendingEditorRenderCommands/WithPendingEditorRenderCommands.ts'

const getTargetGroupId = (state: MainAreaState, groupId?: number): number | undefined => {
  if (groupId !== undefined) {
    return groupId
  }
  const { activeGroupId, groups } = state.layout
  return activeGroupId === -1 ? groups[0]?.id : activeGroupId
}

const splitRightEmpty = async (context: AsyncCommandContext<MainAreaState>, groupId?: number): Promise<void> => {
  const state = context.getState()
  const splitState = await context.updateState((latestState) => splitRight(latestState, groupId))
  if (splitState === state) {
    return
  }
  const commands = await handleResize(splitState, splitState)
  await context.updateState((latestState) => withPendingEditorRenderCommands(latestState, commands))
}

// Splits the group to the right and opens a copy of its active tab (or the given tab) in the new group, like VS Code.
// Without a tab that can be copied, for example in an empty group, the new group stays empty.
export const splitRightAndCopy = async (context: AsyncCommandContext<MainAreaState>, groupId?: number, tabId?: number): Promise<void> => {
  const state = context.getState()
  const targetGroupId = getTargetGroupId(state, groupId)
  const target = targetGroupId === undefined ? undefined : getMenuTarget(state, targetGroupId, tabId)
  if (target && getCopyEditorInput(target.tab)) {
    await splitEditorInDirection(context, GroupDirection.Right, target.group.id, target.tab.id)
    return
  }
  await splitRightEmpty(context, groupId)
}
