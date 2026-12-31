import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import * as ApplicationRpc from '../ApplicationRpc/ApplicationRpc.ts'
import { getActiveFileUri } from '../GetActiveFileUri/GetActiveFileUri.ts'
import { getActiveTab } from '../GetActiveTab/GetActiveTab.ts'
import { hasActiveTextEditor } from '../HasActiveTextEditor/HasActiveTextEditor.ts'
import * as LoadingState from '../LoadingState/LoadingState.ts'

// Other views learn about a new active editor when its command completes. A view that is not a text editor can
// take seconds to load, so they are told as soon as its loading tab is painted. Otherwise the status bar would
// keep describing the previous text editor. Text editors must exist before other views can query them.
export const notifyPendingEditor = async (state: MainAreaState, tabId: number): Promise<void> => {
  const tab = getActiveTab(state)?.tab
  if (tab?.id !== tabId || tab.loadingState !== LoadingState.Loading || hasActiveTextEditor(state)) {
    return
  }
  try {
    await ApplicationRpc.invoke(state.applicationId, 'Layout.handleActiveEditorChange', getActiveFileUri(state), false)
  } catch (error) {
    console.warn('Failed to notify viewlets about pending editor', error)
  }
}
