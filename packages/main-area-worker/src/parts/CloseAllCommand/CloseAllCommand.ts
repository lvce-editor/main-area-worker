import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import * as ApplicationRpc from '../ApplicationRpc/ApplicationRpc.ts'
import { get, set } from '../MainAreaStates/MainAreaStates.ts'

type CloseFunction = (state: MainAreaState) => MainAreaState | Promise<MainAreaState>

export const closeAllCommand = async (close: CloseFunction, state: MainAreaState): Promise<MainAreaState> => {
  const editorUids = state.layout.groups.flatMap((group) => group.tabs.map((tab) => tab.editorUid)).filter((uid) => uid !== -1)
  const newState = await close(state)
  if (newState === state) {
    return newState
  }
  const storedState = get(state.uid)
  set(state.uid, storedState?.oldState ?? state, newState)
  try {
    await ApplicationRpc.invoke(state.applicationId, 'Layout.renderMainAreaPending', state.uid)
  } catch {
    // Older renderer workers render the final state when the command completes.
  }
  // Pinned tabs can survive the close, so only dispose editors whose tabs were removed.
  const remainingEditorUids = new Set(newState.layout.groups.flatMap((group) => group.tabs.map((tab) => tab.editorUid)))
  const removedEditorUids = editorUids.filter((editorUid) => !remainingEditorUids.has(editorUid))
  await Promise.all(
    removedEditorUids.map(async (editorUid) => {
      try {
        await RendererWorker.disposeEditor(editorUid)
      } catch {
        // Ignore missing or already disposed viewlets.
      }
    }),
  )
  return newState
}
