import { ViewletCommand } from '@lvce-editor/constants'
import { RendererProcess } from '@lvce-editor/rpc-registry'
import { VirtualDomElements, type VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as ApplyRender from '../ApplyRender/ApplyRender.ts'
import * as Diff from '../Diff/Diff.ts'
import * as MainAreaStates from '../MainAreaStates/MainAreaStates.ts'
import { normalizeMainAreaCommands } from '../NormalizeMainAreaCommands/NormalizeMainAreaCommands.ts'
import { renderItems } from '../RenderItems/RenderItems.ts'
import { takePendingEditorRenderCommands } from '../RenderPendingEditorCommands/RenderPendingEditorCommands.ts'

// Focus depends on what renderer worker does with other views, so it is applied when renderer worker commits it.
const isFocusCommand = (command: RenderCommand): boolean => command[0].toLowerCase().includes('focus')

// Lists the embedded viewlet references with their position in the virtual dom. When the lists of two
// trees are equal, a patch between them neither adds, removes, replaces nor moves a reference.
const getReferences = (dom: readonly VirtualDomNode[]): string => {
  const references: string[] = []
  let index = 0
  const visit = (childCount: number, path: string): void => {
    for (let i = 0; i < childCount && index < dom.length; i++) {
      const node = dom[index++]
      const nodePath = `${path}/${i}`
      if (node.type === VirtualDomElements.Reference) {
        references.push(`${nodePath}=${node.uid}`)
      }
      visit(node.childCount, nodePath)
    }
  }
  visit(dom.length, '')
  return references.join(' ')
}

// Only a content update of an already mounted main area that keeps its embedded viewlets in place is applied
// directly. The referenced editors are not ordered with renderer worker messages, so anything else is committed.
const canApplyIfMounted = (
  oldState: MainAreaState,
  newState: MainAreaState,
  editorCommands: readonly RenderCommand[],
  commands: readonly RenderCommand[],
): boolean => {
  if (oldState.initial || editorCommands.length > 0 || commands.some(isFocusCommand)) {
    return false
  }
  const oldReferences = getReferences(renderItems(oldState, oldState)[2])
  const newReferences = getReferences(renderItems(newState, newState)[2])
  return oldReferences === newReferences
}

export const render2 = (uid: number, _diffResult: readonly number[]): readonly RenderCommand[] | Promise<readonly RenderCommand[]> => {
  const { newState, oldState } = MainAreaStates.get(uid)
  // State can change between the caller's diff2 RPC and this render2 RPC.
  // Diff and render the same snapshot before marking it as rendered.
  const diffResult = Diff.diff(oldState, newState)
  // Child editor commands (for example from resizing) are not part of the main area transaction.
  const editorCommands = takePendingEditorRenderCommands(newState)
  MainAreaStates.set(uid, newState, newState)
  const commands = normalizeMainAreaCommands(oldState, ApplyRender.applyRender(oldState, newState, diffResult))
  if (commands.length === 0 || !RendererProcess.isConnected()) {
    return [...editorCommands, ...commands]
  }
  return renderDirect(uid, oldState, newState, commands, editorCommands)
}

const renderDirect = async (
  uid: number,
  oldState: MainAreaState,
  newState: MainAreaState,
  commands: readonly RenderCommand[],
  editorCommands: readonly RenderCommand[],
): Promise<readonly RenderCommand[]> => {
  const rendererWorkerCommands = commands.filter((command) => command[0] === ViewletCommand.SetFocusContext)
  const rendererProcessCommands = commands.filter((command) => command[0] !== ViewletCommand.SetFocusContext)
  if (rendererProcessCommands.length === 0) {
    // Nothing for renderer process: no transaction to queue or commit.
    return [...editorCommands, ...rendererWorkerCommands]
  }
  const applyIfMounted = canApplyIfMounted(oldState, newState, editorCommands, commands)
  const transactionId = await RendererProcess.invoke('Viewlet.queueCommands', uid, rendererProcessCommands, applyIfMounted)
  if (transactionId === 0) {
    // Already applied, or applied together with an earlier batch that is waiting for its commit.
    return [...editorCommands, ...rendererWorkerCommands]
  }
  return [...editorCommands, ...rendererWorkerCommands, ['Viewlet.commitPending', uid, transactionId]]
}
