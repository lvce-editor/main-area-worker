import type { EditorGroup } from '../MainAreaState/MainAreaState.ts'
import { isValidTab } from '../IsValidTab/IsValidTab.ts'
import { isLayoutDirection } from '../LayoutDirection/LayoutDirection.ts'

export const isValidEditorGroup = (value: unknown): value is EditorGroup => {
  if (!value || typeof value !== 'object') {
    return false
  }
  const group = value as Readonly<Record<string, unknown>>
  return (
    typeof group.id === 'number' &&
    Array.isArray(group.tabs) &&
    group.tabs.every(isValidTab) &&
    typeof group.activeTabId === 'number' &&
    isLayoutDirection(group.direction) &&
    typeof group.isFocused === 'boolean' &&
    (group.segmentId === undefined || typeof group.segmentId === 'number') &&
    typeof group.size === 'number' &&
    group.size > 0 &&
    typeof group.isEmpty === 'boolean'
  )
}
