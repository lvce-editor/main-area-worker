import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'

// Editor commands belong to the child editors, not to the main area transaction.
// Render2 applies them separately via takePendingEditorRenderCommands.
export const renderPendingEditorCommands = (oldState: MainAreaState, newState: MainAreaState): RenderCommand | readonly [] => {
  return []
}

export const takePendingEditorRenderCommands = (state: MainAreaState): readonly RenderCommand[] => {
  const commands = state.pendingEditorRenderCommands || []
  // eslint-disable-next-line virtual-dom/no-state-mutation -- Take-once queue: commands must be consumed so Render2 does not replay them.
  state.pendingEditorRenderCommands = undefined
  return commands
}
