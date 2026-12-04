import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import { isValidEditorGroup } from '../IsValidEditorGroup/IsValidEditorGroup.ts'
import { isLayoutDirection } from '../LayoutDirection/LayoutDirection.ts'

export const validateMainAreaState = (state: unknown): state is MainAreaState => {
  if (!state || typeof state !== 'object') {
    return false
  }
  const { assetDir, layout, platform, uid } = state as Partial<MainAreaState>
  if (typeof assetDir !== 'string' || typeof platform !== 'number' || !layout) {
    return false
  }
  const { activeGroupId, direction, groups } = layout
  return (
    Array.isArray(groups) &&
    groups.every(isValidEditorGroup) &&
    typeof activeGroupId === 'number' &&
    isLayoutDirection(direction) &&
    typeof uid === 'number'
  )
}
