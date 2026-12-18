import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import * as ClosedTabsStorage from '../ClosedTabsStorage/ClosedTabsStorage.ts'
import * as LoadContent from '../LoadContent/LoadContent.ts'

export const handleWorkspaceChange = async (state: MainAreaState, _workspacePath?: string, savedState?: unknown): Promise<MainAreaState> => {
  await ClosedTabsStorage.clear(state.uid)
  const stateWithEmptyIconCache: MainAreaState = {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- The workspace change replaces the whole main area state; nothing earlier must be kept.
    ...state,
    fileIconCache: {},
  }
  return LoadContent.loadContent(stateWithEmptyIconCache, savedState)
}
