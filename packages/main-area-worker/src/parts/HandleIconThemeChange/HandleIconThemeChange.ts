import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import { loadFileIcons } from '../LoadContent/LoadFileIcons.ts'

export const handleIconThemeChange = async (state: MainAreaState): Promise<MainAreaState> => {
  const stateWithEmptyIconCache: MainAreaState = {
    ...state,
    fileIconCache: {},
  }
  const { fileIconCache, updatedLayout } = await loadFileIcons(stateWithEmptyIconCache)
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- Pure transform; the async command context applies the result to the latest state.
    ...state,
    fileIconCache,
    iconThemeVersion: (state.iconThemeVersion ?? 0) + 1,
    layout: updatedLayout,
  }
}
