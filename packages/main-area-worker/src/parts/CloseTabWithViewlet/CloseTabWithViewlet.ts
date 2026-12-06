import type { MainAreaState, Tab } from '../MainAreaState/MainAreaState.ts'
import type { ViewletCommand } from '../ViewletCommand/ViewletCommand.ts'
import * as CloseTab from '../CloseTab/CloseTab.ts'
import * as ExecuteViewletCommands from '../ExecuteViewletCommands/ExecuteViewletCommands.ts'
import * as FindTabInState from '../FindTabInState/FindTabInState.ts'
import * as GetNextRequestId from '../GetNextRequestId/GetNextRequestId.ts'
import * as MainAreaStates from '../MainAreaStates/MainAreaStates.ts'
import { normalizeTabEditorInput } from '../NormalizeTabEditorInput/NormalizeTabEditorInput.ts'
import { getUpdatedGroups } from '../SelectTab/GetUpdatedGroups/GetUpdatedGroups.ts'
import { maybeCreateViewletForSelectedTab } from '../SelectTab/MaybeCreateViewletForSelectedTab/MaybeCreateViewletForSelectedTab.ts'
import { maybeStartLoading } from '../SelectTab/MaybeStartLoading/MaybeStartLoading.ts'
import { shouldLoadContentForTab } from '../ShouldLoadContentForTab/ShouldLoadContentForTab.ts'
import { disposeViewletForTab } from '../ViewletLifecycle/DisposeViewletForTab/DisposeViewletForTab.ts'

// A tab restored after a reload has a uri but no editor yet. When closing the previous active tab
// makes it active, it needs the same editor creation and content loading that selectTab performs.
const needsActivation = (tab: Tab): boolean => {
  const normalizedTab = normalizeTabEditorInput(tab)
  return normalizedTab.editorUid === -1 && Boolean(normalizedTab.uri)
}

const activateTabAfterClose = async (
  state: MainAreaState,
  newState: MainAreaState,
  groupIndex: number,
  index: number,
  tab: Tab,
): Promise<MainAreaState> => {
  const normalizedTab = normalizeTabEditorInput(tab)
  const needsLoading = shouldLoadContentForTab(normalizedTab)
  const requestId = needsLoading ? GetNextRequestId.getNextRequestId() : 0
  const updatedNewState: MainAreaState = {
    ...newState,
    layout: {
      ...newState.layout,
      groups: getUpdatedGroups(newState.layout.groups, groupIndex, needsLoading, tab.id),
    },
  }
  const createdState = await maybeCreateViewletForSelectedTab(
    state,
    updatedNewState,
    groupIndex,
    index,
    tab.id,
    normalizedTab,
    state.uid,
    needsLoading,
    requestId,
    [],
  )
  if (createdState) {
    return createdState
  }
  MainAreaStates.set(state.uid, state, updatedNewState)
  return maybeStartLoading(state, updatedNewState, tab.id, normalizedTab, needsLoading, requestId)
}

const getEditorUid = (state: MainAreaState, groupId: number, tabId: number): number | undefined => {
  const editorUid = FindTabInState.findTabInState(state, groupId, tabId)?.editorUid
  return editorUid === -1 ? undefined : editorUid
}

const withPendingViewletUpdate = (state: MainAreaState, disposal: number | undefined, focus: number | undefined): MainAreaState => {
  if (disposal === undefined && focus === undefined) {
    return state
  }
  return {
    ...state,
    pendingViewletUpdate: {
      disposal,
      focus,
    },
  }
}

export const closeTabWithViewlet = async (state: MainAreaState, groupId: number, tabId: number): Promise<MainAreaState> => {
  const tab = FindTabInState.findTabInState(state, groupId, tabId)
  const commands: ViewletCommand[] = []

  if (tab && tab.editorUid !== -1) {
    const { commands: disposeCommands } = disposeViewletForTab(state, tabId)
    commands.push(...disposeCommands)
  }

  const newState = CloseTab.closeTab(state, groupId, tabId)
  const disposal = commands.length > 0 ? tab?.editorUid : undefined

  const group = state.layout.groups.find((g) => g.id === groupId)
  const wasActiveTab = group?.activeTabId === tabId
  const newGroup = wasActiveTab ? newState.layout.groups.find((candidate) => candidate.id === groupId) : undefined
  const newActiveTabId = newGroup?.activeTabId
  const newActiveTab = newGroup && newActiveTabId !== undefined ? newGroup.tabs.find((candidate) => candidate.id === newActiveTabId) : undefined

  if (newGroup && newActiveTab && needsActivation(newActiveTab)) {
    const activatedState = await activateTabAfterClose(
      state,
      newState,
      newState.layout.groups.indexOf(newGroup),
      newGroup.tabs.indexOf(newActiveTab),
      newActiveTab,
    )
    return withPendingViewletUpdate(activatedState, disposal, getEditorUid(activatedState, groupId, newActiveTab.id))
  }

  if (wasActiveTab && commands.length > 0) {
    return withPendingViewletUpdate(newState, disposal, newActiveTabId === undefined ? undefined : getEditorUid(newState, groupId, newActiveTabId))
  }

  if (commands.length > 0) {
    await ExecuteViewletCommands.executeViewletCommands(commands)
  }
  return newState
}
