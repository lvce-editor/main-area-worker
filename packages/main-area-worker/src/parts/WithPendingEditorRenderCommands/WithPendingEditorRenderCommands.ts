import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'

// Queues render commands of child editors (for example after resizing them),
// so that they are applied together with the next main area render.
export const withPendingEditorRenderCommands = (state: MainAreaState, commands: readonly RenderCommand[]): MainAreaState => {
  if (commands.length === 0) {
    return state
  }
  return {
    ...state,
    pendingEditorRenderCommands: [...(state.pendingEditorRenderCommands || []), ...commands],
  }
}
