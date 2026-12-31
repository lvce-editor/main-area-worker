import type { MainAreaState } from '../../MainAreaState/MainAreaState.ts'
import type { Bounds } from '../../ViewletCommand/ViewletCommand.ts'
import * as Id from '../../Id/Id.ts'
import { findTab, updateTab } from '../../LoadTabContent/LoadTabContent.ts'

/**
SAFE: Create viewlet for a tab (no visible side effects)
Can be called eagerly when tab is opened - the viewlet loads in the background.
*/
export const createViewletForTab = (state: MainAreaState, tabId: number, viewletModuleId: string, bounds: Bounds): MainAreaState => {
  const tab = findTab(state, tabId)
  if (!tab) {
    return state
  }
  // Restored tabs can be marked as loaded before the renderer is recreated.
  const needsEditorUid = tab.editorUid === -1
  if (!needsEditorUid && tab.viewletModuleId === viewletModuleId) {
    return state
  }

  return updateTab(state, tabId, {
    viewletModuleId,
    ...(needsEditorUid && { editorUid: Id.create() }),
  })
}
