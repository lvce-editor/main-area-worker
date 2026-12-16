import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import { getNewWindowTarget } from '../GetNewWindowTarget/GetNewWindowTarget.ts'

// Opens the tab, including unsaved text and selections, in a detached editor window
// and keeps the source tab open.
export const copyIntoNewWindow = async (state: MainAreaState, groupId?: number, tabId?: number): Promise<MainAreaState> => {
  const target = getNewWindowTarget(state, groupId, tabId)
  if (!target) {
    return state
  }
  const { editorInput, tab } = target
  await RendererWorker.invoke('ElectronWindow.openNewWithEditorInput', editorInput, tab.editorUid, tab.isDirty, { copy: true })
  return state
}
