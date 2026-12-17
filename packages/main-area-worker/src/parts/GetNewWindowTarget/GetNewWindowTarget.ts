import type { EditorInput } from '../EditorInput/EditorInput.ts'
import type { EditorGroup, MainAreaState, Tab } from '../MainAreaState/MainAreaState.ts'
import { findGroupById } from '../FindGroupById/FindGroupById.ts'
import { normalizeTabEditorInput } from '../NormalizeTabEditorInput/NormalizeTabEditorInput.ts'

export interface NewWindowTarget {
  readonly editorInput: EditorInput
  readonly group: EditorGroup
  readonly tab: Tab
}

// Resolves the tab that "Move/Copy into New Window" applies to: the right-clicked tab
// when the context menu passes its ids, otherwise the active tab of the active group.
export const getNewWindowTarget = (
  state: MainAreaState,
  groupId: number = state.layout.activeGroupId,
  tabId?: number,
): NewWindowTarget | undefined => {
  const group = findGroupById(state, groupId)
  if (!group) {
    return undefined
  }
  const targetTabId = tabId ?? group.activeTabId
  if (targetTabId === -1) {
    return undefined
  }
  const tab = group.tabs.find((candidate) => candidate.id === targetTabId)
  if (!tab || tab.terminal) {
    return undefined
  }
  const editorInput = tab.editorInput ?? normalizeTabEditorInput(tab).editorInput
  if (!editorInput) {
    return undefined
  }
  return { editorInput, group, tab }
}
