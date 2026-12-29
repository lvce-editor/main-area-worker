import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import { findTabByEditorUid } from '../FindTabByEditorUid/FindTabByEditorUid.ts'
import { updateTab } from '../UpdateTab/UpdateTab.ts'

// Editors such as search editors change their title after creation, for example when
// their query changes. Only the tab owning editorUid is updated. A repeated or stale
// report with the same title returns the same state, so nothing re-renders.
export const handleEditorTitleChange = (state: MainAreaState, editorUid: number, title: string): MainAreaState => {
  const tab = findTabByEditorUid(state, editorUid)
  if (!tab || tab.title === title) {
    return state
  }
  return updateTab(state, tab.id, { title })
}

export const handleEditorTitleChangeWithContext = async (
  context: AsyncCommandContext<MainAreaState>,
  editorUid: number,
  title: string,
): Promise<void> => {
  await context.updateState((state) => handleEditorTitleChange(state, editorUid, title))
}
