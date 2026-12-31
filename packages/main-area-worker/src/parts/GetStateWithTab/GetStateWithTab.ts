import type { EditorInput } from '../EditorInput/EditorInput.ts'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import { ensureActiveGroup } from '../EnsureActiveGroup/EnsureActiveGroup.ts'
import { focusEditorGroup } from '../FocusEditorGroup/FocusEditorGroup.ts'
import { getActiveTabId } from '../GetActiveTabId/GetActiveTabId.ts'
import * as LoadingState from '../LoadingState/LoadingState.ts'
import { updateTab } from '../UpdateTab/UpdateTab.ts'
import { getUriTitle } from '../UpdateTabUriTitles/UpdateTabUriTitles.ts'

export const getStateWithTab = (
  currentState: MainAreaState,
  editorInput: EditorInput,
  existingTab: { tab: { id: number }; groupId: number } | undefined,
  shouldRetryExistingTab: boolean,
  uri: string,
  preview: boolean,
  title: string,
): { stateWithTab: MainAreaState; tabId: number } => {
  if (shouldRetryExistingTab && existingTab) {
    const focusedState = focusEditorGroup(currentState, existingTab.groupId)
    return {
      stateWithTab: updateTab(focusedState, existingTab.tab.id, {
        editorInput,
        errorMessage: '',
        fileSize: undefined,
        largeFileLimit: undefined,
        loadingState: LoadingState.Loading,
        title,
        uri,
        uriTitle: getUriTitle(uri, currentState.homeDirUri || ''),
        viewletModuleId: undefined,
      }),
      tabId: existingTab.tab.id,
    }
  }

  const stateWithTab = ensureActiveGroup(currentState, uri, { editorInput, preview, title })
  return {
    stateWithTab,
    tabId: getActiveTabId(stateWithTab)!,
  }
}
