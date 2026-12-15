import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import { handleResize } from '../HandleResize/HandleResize.ts'
import { withPendingEditorRenderCommands } from '../WithPendingEditorRenderCommands/WithPendingEditorRenderCommands.ts'

type Split = (state: MainAreaState, groupId?: number) => MainAreaState

export const splitEditorGroupAndResize = async (state: MainAreaState, split: Split, groupId?: number): Promise<MainAreaState> => {
  const newState = split(state, groupId)
  if (newState === state) {
    return state
  }
  const commands = await handleResize(newState, newState)
  return withPendingEditorRenderCommands(newState, commands)
}
