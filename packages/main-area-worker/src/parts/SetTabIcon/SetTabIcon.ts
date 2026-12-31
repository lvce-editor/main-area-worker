import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'

// Sets the icon of the tabs that show the uri, for example the icon of a webview.
// It replaces the icon of the icon theme until it is set to an empty string.
export const setTabIcon = (state: MainAreaState, uri: string, icon: string): MainAreaState => {
  const customIcon = icon || undefined
  const { layout } = state
  const { groups } = layout
  if (groups.every((group) => group.tabs.every((tab) => tab.uri !== uri || tab.customIcon === customIcon))) {
    return state
  }
  return {
    ...state,
    layout: {
      ...layout,
      groups: groups.map((group) => ({
        ...group,
        tabs: group.tabs.map((tab) => (tab.uri === uri ? { ...tab, customIcon } : tab)),
      })),
    },
  }
}
