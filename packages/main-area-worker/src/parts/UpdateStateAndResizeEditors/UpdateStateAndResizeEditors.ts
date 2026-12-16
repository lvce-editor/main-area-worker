import type { AsyncCommandContext, StateUpdater } from '@lvce-editor/viewlet-registry'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import { resizeChangedEditorGroups } from '../ResizeChangedEditorGroups/ResizeChangedEditorGroups.ts'
import { withPendingEditorRenderCommands } from '../WithPendingEditorRenderCommands/WithPendingEditorRenderCommands.ts'

// Updates the state and resizes the editors whose bounds changed, for example when a drop
// moves a tab into another group, splits a group or closes the group the tab was dragged from.
export const updateStateAndResizeEditors = async (
  context: AsyncCommandContext<MainAreaState>,
  updater: StateUpdater<MainAreaState>,
): Promise<MainAreaState> => {
  const oldState = context.getState()
  const newState = await context.updateState(updater)
  if (newState === oldState) {
    return newState
  }
  const commands = await resizeChangedEditorGroups(oldState, newState)
  if (commands.length === 0) {
    return newState
  }
  return context.updateState((latestState) => withPendingEditorRenderCommands(latestState, commands))
}
