import type { EditorGroup } from '../EditorGroup/EditorGroup.ts'
import type { EditorInput } from '../EditorInput/EditorInput.ts'
import type { MainAreaState, Tab } from '../MainAreaState/MainAreaState.ts'
import { createEmptyGroup } from '../CreateEmptyGroup/CreateEmptyGroup.ts'
import * as GetNextRequestId from '../GetNextRequestId/GetNextRequestId.ts'
import * as Id from '../Id/Id.ts'
import * as LoadingState from '../LoadingState/LoadingState.ts'
import { openTab } from '../OpenTab/OpenTab.ts'
import * as PathDisplay from '../PathDisplay/PathDisplay.ts'
import { getUriTitle } from '../UpdateTabUriTitles/UpdateTabUriTitles.ts'

export const ensureActiveGroup = (
  state: MainAreaState,
  uri: string,
  {
    editorInput: resolvedEditorInput = { type: 'editor', uri },
    preview = false,
    title = PathDisplay.getLabel(uri),
  }: { readonly preview?: boolean; readonly title?: string; readonly editorInput?: EditorInput } = {},
): MainAreaState => {
  // Find the active group (by activeGroupId or isFocused flag)
  const { homeDirUri = '', layout } = state
  const { activeGroupId, groups } = layout
  const matchesActiveGroup = (group: Readonly<EditorGroup>): boolean => (activeGroupId === -1 ? group.isFocused : group.id === activeGroupId)
  const activeGroup = groups.find(matchesActiveGroup)

  // Generate a request ID for content loading
  const requestId = GetNextRequestId.getNextRequestId()

  // If no active group exists, create one
  let newState: MainAreaState
  if (activeGroup) {
    const activeTab = activeGroup.tabs.find((tab) => tab.id === activeGroup.activeTabId)
    if (activeTab?.isPreview) {
      const tabId = Id.create()
      const updatedGroups = groups.map((group) => {
        if (group.id !== activeGroup.id) {
          return group
        }
        const updatedTabs: readonly Tab[] = group.tabs.map((tab): Tab => {
          if (tab.id !== activeTab.id) {
            return tab
          }
          return {
            ...tab,
            customIcon: undefined,
            editorInput: resolvedEditorInput,
            editorUid: Id.create(),
            errorMessage: '',
            icon: '',
            id: tabId,
            isDirty: false,
            isPreview: preview,
            language: '',
            loadingState: LoadingState.Loading,
            title,
            uri,
            uriTitle: getUriTitle(uri, homeDirUri),
            viewletModuleId: undefined,
          }
        })
        return {
          ...group,
          activeTabId: tabId,
          tabs: updatedTabs,
        }
      })
      return {
        ...state,
        layout: {
          ...layout,
          activeGroupId: activeGroup.id,
          groups: updatedGroups,
        },
      }
    }

    // Create a new tab with the URI in the active group
    const tabId = Id.create()
    const editorUid = Id.create()
    const newTab: Tab = {
      editorInput: resolvedEditorInput,
      editorUid,
      errorMessage: '',
      icon: '',
      id: tabId,
      isDirty: false,
      isPreview: preview,
      language: '',
      loadingState: LoadingState.Loading,
      title,
      uri: uri,
      uriTitle: getUriTitle(uri, homeDirUri),
    }
    newState = openTab(state, activeGroup.id, newTab)
  } else {
    newState = createEmptyGroup(state, uri, requestId, { editorInput: resolvedEditorInput, preview, title })
  }

  return newState
}
