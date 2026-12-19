import type { EditorGroup } from '../EditorGroup/EditorGroup.ts'
import type { MainAreaState, Tab } from '../MainAreaState/MainAreaState.ts'
import * as Assert from '../Assert/Assert.ts'
import { createEmptyGroup } from '../CreateEmptyGroup/CreateEmptyGroup.ts'
import { createUntitledUri } from '../CreateUntitledUri/CreateUntitledUri.ts'
import { createViewlet } from '../CreateViewlet/CreateViewlet.ts'
import { findTabById } from '../FindTabById/FindTabById.ts'
import { focus } from '../Focus/Focus.ts'
import { getActiveTabId } from '../GetActiveTabId/GetActiveTabId.ts'
import * as Id from '../Id/Id.ts'
import * as LoadingState from '../LoadingState/LoadingState.ts'
import { get, set } from '../MainAreaStates/MainAreaStates.ts'
import { openTab } from '../OpenTab/OpenTab.ts'
import { getSelectedTabBounds } from '../SelectTab/GetSelectedTabBounds/GetSelectedTabBounds.ts'
import * as ViewletLifecycle from '../ViewletLifecycle/ViewletLifecycle.ts'
import * as ViewletModuleId from '../ViewletModuleId/ViewletModuleId.ts'

export const newFile = async (state: MainAreaState): Promise<MainAreaState> => {
  Assert.object(state)

  const { layout, uid } = state
  const { activeGroupId, groups } = layout

  // Find the active group
  const matchesActiveGroup = (group: Readonly<EditorGroup>): boolean => (activeGroupId === -1 ? group.isFocused : group.id === activeGroupId)
  const activeGroup = groups.find(matchesActiveGroup)

  // Prepare initial state
  let newState = state
  let targetGroupId: number

  if (activeGroup) {
    targetGroupId = activeGroup.id
  } else {
    // No active group, create an empty one
    newState = createEmptyGroup(state, '', 0)
    const updatedActiveGroupId = newState.layout.activeGroupId
    if (!updatedActiveGroupId) {
      return state
    }
    targetGroupId = updatedActiveGroupId

    // Remove the tab that createEmptyGroup created, we'll add our own
    newState = {
      ...newState,
      layout: {
        ...newState.layout,
        groups: newState.layout.groups.map((group) => {
          if (group.id === targetGroupId) {
            return {
              ...group,
              activeTabId: -1,
              tabs: [],
            }
          }
          return group
        }),
      },
    }
  }

  // Get previous active tab ID for viewlet switching
  const previousTabId = getActiveTabId(newState)

  // Create a new empty tab
  const tabId = Id.create()
  const editorUid = Id.create()
  const uri = createUntitledUri(newState)
  const newTab: Tab = {
    editorInput: { type: 'editor', uri },
    editorUid,
    errorMessage: '',
    icon: '',
    id: tabId,
    isDirty: false,
    isPreview: false,
    language: 'plaintext',
    loadingState: LoadingState.Loading,
    title: 'Untitled',
    uri,
  }

  const stateWithNewTab = openTab(newState, targetGroupId, newTab)

  const bounds = getSelectedTabBounds(stateWithNewTab, targetGroupId)

  const viewletModuleId = ViewletModuleId.EditorText
  const stateWithViewlet = ViewletLifecycle.createViewletForTab(stateWithNewTab, tabId, viewletModuleId, bounds)
  let intermediateState = stateWithViewlet

  // Switch viewlet (detach old, attach new if ready)
  const { newState: switchedState } = await ViewletLifecycle.switchViewlet(intermediateState, previousTabId, tabId)
  intermediateState = switchedState

  set(uid, state, intermediateState)

  // Get the tab to extract editorUid
  const tabWithViewlet = findTabById(intermediateState, tabId)

  if (!tabWithViewlet) {
    return intermediateState
  }

  const { editorUid: actualEditorUid } = tabWithViewlet.tab

  if (actualEditorUid === -1) {
    throw new Error(`invalid editorUid`)
  }

  const { actionsUid, title } = await createViewlet(viewletModuleId, actualEditorUid, tabId, bounds, newTab.uri || '', undefined, state.applicationId)

  // After viewlet is created, get the latest state and mark it as ready
  const { newState: latestState } = get(uid)
  const readyState = ViewletLifecycle.handleViewletReady(latestState, actualEditorUid, title, actionsUid)

  return focus(readyState)
}
