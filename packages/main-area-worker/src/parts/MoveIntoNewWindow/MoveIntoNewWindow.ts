import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import { closeTabWithViewlet } from '../CloseTabWithViewlet/CloseTabWithViewlet.ts'
import { getNewWindowTarget } from '../GetNewWindowTarget/GetNewWindowTarget.ts'

export const moveIntoNewWindow = async (state: MainAreaState, groupId?: number, tabId?: number): Promise<MainAreaState> => {
  const target = getNewWindowTarget(state, groupId, tabId)
  if (!target) {
    return state
  }
  const { editorInput, group, tab } = target
  await RendererWorker.invoke('ElectronWindow.openNewWithEditorInput', editorInput, tab.editorUid, tab.isDirty)
  return closeTabWithViewlet(state, group.id, tab.id)
}
