import type { MainAreaState, Tab } from '../../MainAreaState/MainAreaState.ts'
import { createViewlet } from '../../CreateViewlet/CreateViewlet.ts'
import * as ExecuteViewletCommands from '../../ExecuteViewletCommands/ExecuteViewletCommands.ts'
import { findTabById } from '../../FindTabById/FindTabById.ts'
import * as MainAreaStates from '../../MainAreaStates/MainAreaStates.ts'
import { normalizeTabEditorInput } from '../../NormalizeTabEditorInput/NormalizeTabEditorInput.ts'
import * as ViewletLifecycle from '../../ViewletLifecycle/ViewletLifecycle.ts'
import { getSelectedTabBounds } from '../GetSelectedTabBounds/GetSelectedTabBounds.ts'
import { getViewletModuleId } from '../GetViewletModuleId/GetViewletModuleId.ts'
import { maybeStartLoading } from '../MaybeStartLoading/MaybeStartLoading.ts'
import { shouldCreateViewletForSelectedTab } from '../ShouldCreateViewletForSelectedTab/ShouldCreateViewletForSelectedTab.ts'

export const maybeCreateViewletForSelectedTab = async (
  state: MainAreaState,
  newState: MainAreaState,
  groupIndex: number,
  index: number,
  tabId: number,
  tab: Tab,
  uid: number,
  needsLoading: boolean,
  requestId: number,
  switchCommands: Parameters<typeof ExecuteViewletCommands.executeViewletCommands>[0],
): Promise<MainAreaState | undefined> => {
  const selectedTab = normalizeTabEditorInput(newState.layout.groups[groupIndex].tabs[index])
  if (!shouldCreateViewletForSelectedTab(selectedTab)) {
    return undefined
  }

  const viewletModuleId = await getViewletModuleId(selectedTab, state.applicationId)
  if (!viewletModuleId) {
    return undefined
  }

  const bounds = getSelectedTabBounds(newState, newState.layout.groups[groupIndex].id)
  let stateWithViewlet = ViewletLifecycle.createViewletForTab(newState, tabId, viewletModuleId, bounds)
  MainAreaStates.set(uid, state, stateWithViewlet)

  if (switchCommands.length > 0) {
    await ExecuteViewletCommands.executeViewletCommands(switchCommands)
  }

  const tabWithViewlet = findTabById(stateWithViewlet, tabId)
  if (tabWithViewlet) {
    const { editorUid } = tabWithViewlet.tab
    if (editorUid !== -1 && selectedTab.uri) {
      const { actionsUid, title } = await createViewlet(viewletModuleId, editorUid, tabId, bounds, selectedTab.uri, undefined, state.applicationId)
      stateWithViewlet = ViewletLifecycle.handleViewletReady(stateWithViewlet, editorUid, title, actionsUid)
      MainAreaStates.set(uid, state, stateWithViewlet)
    }
  }

  return maybeStartLoading(state, stateWithViewlet, tabId, tab, needsLoading, requestId)
}
