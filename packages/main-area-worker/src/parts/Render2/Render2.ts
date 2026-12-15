import { ViewletCommand } from '@lvce-editor/constants'
import { RendererProcess } from '@lvce-editor/rpc-registry'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as ApplyRender from '../ApplyRender/ApplyRender.ts'
import * as Diff from '../Diff/Diff.ts'
import * as SourceControlStates from '../MainAreaStates/MainAreaStates.ts'
import { takePendingEditorRenderCommands } from '../RenderPendingEditorCommands/RenderPendingEditorCommands.ts'

export const render2 = (uid: number, _diffResult: readonly number[]): readonly RenderCommand[] | Promise<readonly RenderCommand[]> => {
  const { newState, oldState } = SourceControlStates.get(uid)
  // State can change between the caller's diff2 RPC and this render2 RPC.
  // Diff and render the same snapshot before marking it as rendered.
  const diffResult = Diff.diff(oldState, newState)
  // Child editor commands (for example from resizing) are not part of the main area transaction.
  const editorCommands = takePendingEditorRenderCommands(newState)
  SourceControlStates.set(uid, newState, newState)
  const commands = ApplyRender.applyRender(oldState, newState, diffResult)
  if (commands.length === 0 || !RendererProcess.isConnected()) {
    return [...editorCommands, ...commands]
  }
  return renderDirect(uid, commands, editorCommands)
}

const renderDirect = async (
  uid: number,
  commands: readonly RenderCommand[],
  editorCommands: readonly RenderCommand[],
): Promise<readonly RenderCommand[]> => {
  const rendererWorkerCommands = commands.filter((command) => command[0] === ViewletCommand.SetFocusContext)
  const rendererProcessCommands = commands.filter((command) => command[0] !== ViewletCommand.SetFocusContext)
  const transactionId = await RendererProcess.invoke('Viewlet.queueCommands', uid, rendererProcessCommands)
  return [...editorCommands, ...rendererWorkerCommands, ['Viewlet.commitPending', uid, transactionId]]
}
