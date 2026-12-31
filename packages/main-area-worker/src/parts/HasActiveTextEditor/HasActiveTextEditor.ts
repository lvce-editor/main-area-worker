import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import { getActiveTab } from '../GetActiveTab/GetActiveTab.ts'
import * as LoadingState from '../LoadingState/LoadingState.ts'
import * as ViewletModuleId from '../ViewletModuleId/ViewletModuleId.ts'

// Tabs in these states show a message instead of an editor.
const messageStates: readonly unknown[] = [LoadingState.Binary, LoadingState.Error, LoadingState.Large]

export const hasActiveTextEditor = (state: MainAreaState): boolean => {
  const tab = getActiveTab(state)?.tab
  if (!tab || tab.terminal || messageStates.includes(tab.loadingState)) {
    return false
  }
  // Other views, for example webviews and settings, can also be opened with an 'editor' input.
  if (tab.viewletModuleId) {
    return tab.viewletModuleId === ViewletModuleId.EditorText
  }
  return tab.editorInput?.type === 'editor'
}
