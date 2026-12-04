import type { MainAreaLayout } from '../MainAreaState/MainAreaState.ts'
import type { Tab } from '../Tab/Tab.ts'
import { isValidMainAreaLayout } from '../IsValidMainAreaLayout/IsValidMainAreaLayout.ts'
import { normalizeLayoutDirection } from '../LayoutDirection/LayoutDirection.ts'
import { normalizeTabEditorInput } from '../NormalizeTabEditorInput/NormalizeTabEditorInput.ts'

const normalizeRestoredTab = (tab: Partial<Tab> | undefined, hotReload: boolean): Partial<Tab> => {
  const { errorMessage: _errorMessage, loadingState: _loadingState, ...rest } = tab ?? {}
  const normalizedTab = normalizeTabEditorInput(rest)
  return {
    ...normalizedTab,
    editorUid: -1,
    isDirty: hotReload && tab?.isDirty === true,
    isPreview: typeof tab?.isPreview === 'boolean' ? tab.isPreview : false,
  }
}

const normalizeGroupDirection = (group: unknown, layoutDirection: MainAreaLayout['direction']): MainAreaLayout['direction'] | undefined => {
  if (!group || typeof group !== 'object' || !Object.hasOwn(group, 'direction')) {
    return layoutDirection
  }
  return normalizeLayoutDirection((group as { readonly direction?: unknown }).direction)
}

export const tryRestoreLayout = (savedState: unknown): MainAreaLayout | undefined => {
  if (
    savedState === undefined ||
    savedState === null ||
    typeof savedState !== 'object' ||
    (savedState as Record<string, unknown>).restore === false
  ) {
    return undefined
  }
  const { hotReload, layout } = savedState as Record<string, unknown>
  if (!layout || typeof layout !== 'object') {
    return undefined
  }

  const rawLayout = layout as Record<string, unknown>
  if (!Array.isArray(rawLayout.groups)) {
    return undefined
  }

  const layoutDirection = normalizeLayoutDirection(rawLayout.direction)
  if (layoutDirection === undefined) {
    return undefined
  }

  // Normalize all tabs to have editorUid: -1 so SelectTab will create viewlets
  // Preserve dirty flags only when restoring after a hot reload.
  const normalizedLayout = {
    ...rawLayout,
    activeGroupId: rawLayout.activeGroupId === undefined ? -1 : rawLayout.activeGroupId,
    direction: layoutDirection,
    groups: rawLayout.groups.map((value: unknown) => {
      const group = value as
        { readonly activeTabId?: unknown; readonly focused?: unknown; readonly isFocused?: unknown; readonly tabs?: unknown } | undefined
      const groupDirection = normalizeGroupDirection(group, layoutDirection)
      const { focused: legacyIsFocused, ...groupWithoutLegacyFocus } = group ?? {}
      return {
        ...groupWithoutLegacyFocus,
        activeTabId: group?.activeTabId === undefined ? -1 : group.activeTabId,
        direction: groupDirection,
        isFocused: typeof group?.isFocused === 'boolean' ? group.isFocused : legacyIsFocused,
        tabs: Array.isArray(group?.tabs) ? group.tabs.map((tab: Partial<Tab>) => normalizeRestoredTab(tab, hotReload === true)) : [],
      }
    }),
  }

  if (!isValidMainAreaLayout(normalizedLayout)) {
    return undefined
  }

  return normalizedLayout
}
