import type { EditorInput } from '../EditorInput/EditorInput.ts'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import type { MainAreaLayout } from '../MainAreaState/MainAreaState.ts'
import { isValidMainAreaLayout } from '../IsValidMainAreaLayout/IsValidMainAreaLayout.ts'
import { normalizeTabEditorInput } from '../NormalizeTabEditorInput/NormalizeTabEditorInput.ts'

interface SavedMainAreaState {
  layout: MainAreaState['layout']
  version: string
}

interface StoredTab {
  readonly editorInput?: EditorInput
  readonly editorType?: unknown
  readonly errorMessage?: unknown
  readonly isPreview?: boolean
  readonly loadingState?: unknown
  readonly uri?: unknown
}

const normalizeRestoredTab = (tab: StoredTab | null | undefined): StoredTab & { readonly editorUid: number; readonly isDirty: boolean } => {
  const { errorMessage: _errorMessage, loadingState: _loadingState, ...rest } = tab ?? {}
  const normalizedTab = normalizeTabEditorInput(rest)
  return {
    ...normalizedTab,
    editorUid: -1,
    isDirty: false,
    isPreview: typeof tab?.isPreview === 'boolean' ? tab.isPreview : false,
  }
}

const normalizeLayoutTabsForRestore = (layout: unknown): unknown => {
  if (!layout || typeof layout !== 'object') {
    return layout
  }
  const value = layout as Record<string, unknown>
  if (!Array.isArray(value.groups)) {
    return layout
  }
  return {
    ...value,
    activeGroupId: value.activeGroupId === undefined ? -1 : value.activeGroupId,
    groups: value.groups.map((rawGroup: unknown) => {
      if (!rawGroup || typeof rawGroup !== 'object') {
        return rawGroup
      }
      const group = rawGroup as { readonly activeTabId?: unknown; readonly direction?: unknown; readonly tabs?: readonly StoredTab[] }
      if (!Array.isArray(group.tabs)) {
        return group
      }
      const { direction } = Object.hasOwn(group, 'direction') ? group : value
      return {
        ...group,
        activeTabId: group.activeTabId === undefined ? -1 : group.activeTabId,
        direction,
        tabs: group.tabs.map(normalizeRestoredTab),
      }
    }),
  }
}

export const restoreMainState = (value: unknown): MainAreaLayout => {
  const normalizedValue = normalizeLayoutTabsForRestore(value)
  if (!isValidMainAreaLayout(normalizedValue)) {
    throw new Error('Invalid layout: value does not match MainAreaLayout type')
  }
  return normalizedValue
}

export const restoreMainAreaState = (savedState: string, currentState: MainAreaState): MainAreaState => {
  try {
    const parsed: SavedMainAreaState = JSON.parse(savedState)

    // Normalize all tabs to have editorUid: -1 so SelectTab will create viewlets
    // Mark all restored tabs as not dirty
    // Only normalize if the layout structure is valid
    const normalizedLayout = normalizeLayoutTabsForRestore(parsed.layout)

    return {
      ...currentState,
      layout: normalizedLayout as MainAreaLayout,
    }
  } catch (error) {
    console.error('Failed to restore main area state:', error)
    return currentState
  }
}
