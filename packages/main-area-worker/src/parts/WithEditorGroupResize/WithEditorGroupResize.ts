import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import { resizeChangedEditorGroups } from '../ResizeChangedEditorGroups/ResizeChangedEditorGroups.ts'
import { withPendingEditorRenderCommands } from '../WithPendingEditorRenderCommands/WithPendingEditorRenderCommands.ts'

type Command<Args extends readonly unknown[]> = (state: MainAreaState, ...args: Args) => Promise<MainAreaState>

export const withEditorGroupResize = <Args extends readonly unknown[]>(fn: Command<Args>): Command<Args> => {
  return async (state: MainAreaState, ...args: Args): Promise<MainAreaState> => {
    const newState = await fn(state, ...args)
    if (newState === state) {
      return state
    }
    const commands = await resizeChangedEditorGroups(state, newState)
    return withPendingEditorRenderCommands(newState, commands)
  }
}
