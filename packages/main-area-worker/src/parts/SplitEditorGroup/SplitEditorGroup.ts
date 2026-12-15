import type { EditorGroup } from '../EditorGroup/EditorGroup.ts'
import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'
import type { SplitDirection } from '../MainAreaState/MainAreaState.ts'
import { getGroupSegment, getGroupSegments } from '../GetGroupSegments/GetGroupSegments.ts'
import * as GroupDirection from '../GroupDirection/GroupDirection.ts'
import * as Id from '../Id/Id.ts'
import * as LayoutDirection from '../LayoutDirection/LayoutDirection.ts'

const rebalanceGroupSizes = <T extends { size: number }>(groups: readonly T[]): T[] => {
  const groupCount = groups.length
  if (groupCount === 0) {
    return []
  }
  const evenSize = Number((100 / groupCount).toFixed(6))
  const assignedSize = Number((evenSize * (groupCount - 1)).toFixed(6))
  const lastSize = Number((100 - assignedSize).toFixed(6))
  return groups.map((group, index) => ({
    ...group,
    size: index === groupCount - 1 ? lastSize : evenSize,
  }))
}

const isTrailingSplit = (direction: SplitDirection): boolean => {
  return direction === GroupDirection.Right || direction === 'down'
}

const getSplitLayoutDirection = (direction: SplitDirection): LayoutDirection.LayoutDirection => {
  return direction === GroupDirection.Left || direction === GroupDirection.Right ? LayoutDirection.Horizontal : LayoutDirection.Vertical
}

const createNextState = (state: MainAreaState, activeGroupId: number, groups: readonly EditorGroup[]): MainAreaState => {
  const { layout } = state
  const { direction } = layout
  return {
    ...state,
    layout: {
      activeGroupId,
      direction,
      groups,
    },
  }
}

const splitOnlyGroup = (
  state: MainAreaState,
  groups: readonly EditorGroup[],
  groupId: number,
  newGroupId: number,
  direction: SplitDirection,
  splitLayoutDirection: LayoutDirection.LayoutDirection,
  baseNewGroup: EditorGroup,
): MainAreaState => {
  const updatedGroups = groups.map((group) => {
    if (group.id === groupId) {
      return {
        ...group,
        direction: splitLayoutDirection,
        isFocused: false,
        size: 50,
      }
    }
    return group
  })
  const newGroup = {
    ...baseNewGroup,
    direction: splitLayoutDirection,
    size: 50,
  }
  const reorderedGroups = isTrailingSplit(direction) ? [...updatedGroups, newGroup] : [newGroup, ...updatedGroups]
  return {
    ...state,
    layout: {
      activeGroupId: newGroupId,
      direction: splitLayoutDirection,
      groups: reorderedGroups,
    },
  }
}

const splitWithinMatchingNestedDirection = (
  state: MainAreaState,
  groups: readonly EditorGroup[],
  sourceGroup: EditorGroup,
  groupId: number,
  newGroupId: number,
  direction: SplitDirection,
  splitLayoutDirection: LayoutDirection.LayoutDirection,
  baseNewGroup: EditorGroup,
): MainAreaState => {
  const sourceIndex = groups.findIndex((group) => group.id === groupId)
  const updatedGroups = groups.map((group) => {
    if (group.id === groupId) {
      return {
        ...group,
        isFocused: false,
        size: Number((group.size / 2).toFixed(6)),
      }
    }
    return group
  })
  const newGroup = {
    ...baseNewGroup,
    direction: splitLayoutDirection,
    segmentId: sourceGroup.segmentId,
    size: Number((sourceGroup.size / 2).toFixed(6)),
  }
  const insertIndex = isTrailingSplit(direction) ? sourceIndex + 1 : sourceIndex
  const reorderedGroups = [...updatedGroups.slice(0, insertIndex), newGroup, ...updatedGroups.slice(insertIndex)]
  return createNextState(state, newGroupId, reorderedGroups)
}

const splitStandaloneSourceIntoNestedDirection = (
  state: MainAreaState,
  groups: readonly EditorGroup[],
  sourceGroup: EditorGroup,
  groupId: number,
  newGroupId: number,
  direction: SplitDirection,
  splitLayoutDirection: LayoutDirection.LayoutDirection,
  baseNewGroup: EditorGroup,
): MainAreaState => {
  const sourceIndex = groups.findIndex((group) => group.id === groupId)
  const halfSize = Number((sourceGroup.size / 2).toFixed(6))
  const segmentId = sourceGroup.segmentId ?? sourceGroup.id
  const updatedSourceGroup: EditorGroup = {
    ...sourceGroup,
    direction: splitLayoutDirection,
    isFocused: false,
    segmentId,
    size: halfSize,
  }
  const newGroup: EditorGroup = {
    ...baseNewGroup,
    direction: splitLayoutDirection,
    segmentId,
    size: Number((sourceGroup.size - halfSize).toFixed(6)),
  }
  const replacementGroups = isTrailingSplit(direction) ? [updatedSourceGroup, newGroup] : [newGroup, updatedSourceGroup]
  const reorderedGroups = [...groups.slice(0, sourceIndex), ...replacementGroups, ...groups.slice(sourceIndex + 1)]
  return createNextState(state, newGroupId, reorderedGroups)
}

const splitAtRootLevel = (
  state: MainAreaState,
  groups: readonly EditorGroup[],
  groupId: number,
  newGroupId: number,
  direction: SplitDirection,
  baseNewGroup: EditorGroup,
): MainAreaState => {
  const updatedGroups = groups.map((group) => {
    if (group.id === groupId) {
      return {
        ...group,
        direction: state.layout.direction,
        isFocused: false,
        size: 50,
      }
    }
    return group
  })
  const newGroup = {
    ...baseNewGroup,
    direction: state.layout.direction,
    size: 50,
  }

  const reorderedGroups = isTrailingSplit(direction)
    ? [...updatedGroups, newGroup]
    : (() => {
        const sourceIndex = updatedGroups.findIndex((group) => group.id === groupId)
        return [...updatedGroups.slice(0, sourceIndex), newGroup, ...updatedGroups.slice(sourceIndex)]
      })()

  return createNextState(state, newGroupId, rebalanceGroupSizes(reorderedGroups))
}

const splitRootGroupAlongRoot = (
  state: MainAreaState,
  groups: readonly EditorGroup[],
  sourceGroup: EditorGroup,
  groupId: number,
  newGroupId: number,
  direction: SplitDirection,
  baseNewGroup: EditorGroup,
): MainAreaState => {
  const { direction: layoutDirection } = state.layout
  const sourceIndex = groups.findIndex((group) => group.id === groupId)
  const halfSize = Number((sourceGroup.size / 2).toFixed(6))
  const { segmentId: _segmentId, ...sourceGroupWithoutSegment } = sourceGroup
  const updatedSourceGroup: EditorGroup = {
    ...sourceGroupWithoutSegment,
    direction: layoutDirection,
    isFocused: false,
    size: halfSize,
  }
  const newGroup: EditorGroup = {
    ...baseNewGroup,
    direction: layoutDirection,
    size: Number((sourceGroup.size - halfSize).toFixed(6)),
  }
  const replacementGroups = isTrailingSplit(direction) ? [updatedSourceGroup, newGroup] : [newGroup, updatedSourceGroup]
  const reorderedGroups = [...groups.slice(0, sourceIndex), ...replacementGroups, ...groups.slice(sourceIndex + 1)]
  return createNextState(state, newGroupId, reorderedGroups)
}

// When every group belongs to one nested segment (for example after the sibling of a nested column was closed),
// the nested direction is effectively the root direction. Promote it so that a split across it can nest again.
const promoteSingleNestedSegment = (state: MainAreaState): MainAreaState => {
  const { layout } = state
  const { direction: layoutDirection, groups } = layout
  const segments = getGroupSegments(groups, layoutDirection)
  if (segments.length !== 1) {
    return state
  }
  const [segment] = segments
  if (segment.direction === undefined) {
    return state
  }
  const { direction: segmentDirection } = segment
  return {
    ...state,
    layout: {
      ...layout,
      direction: segmentDirection,
      groups: groups.map(({ segmentId: _segmentId, ...group }) => ({
        ...group,
        direction: segmentDirection,
      })),
    },
  }
}

export const splitEditorGroup = (state: MainAreaState, groupId: number, direction: SplitDirection): MainAreaState => {
  if (state.layout.groups.every((group) => group.id !== groupId)) {
    return state
  }
  const splitLayoutDirection = getSplitLayoutDirection(direction)
  const normalizedState = splitLayoutDirection === state.layout.direction ? promoteSingleNestedSegment(state) : state
  return splitEditorGroupInLayout(normalizedState, state, groupId, direction, splitLayoutDirection)
}

const splitEditorGroupInLayout = (
  state: MainAreaState,
  originalState: MainAreaState,
  groupId: number,
  direction: SplitDirection,
  splitLayoutDirection: LayoutDirection.LayoutDirection,
): MainAreaState => {
  const { layout } = state
  const { direction: layoutDirection, groups } = layout
  const sourceGroup = groups.find((group) => group.id === groupId)
  if (!sourceGroup) {
    return originalState
  }

  const newGroupId = Id.create()

  const baseNewGroup: EditorGroup = {
    activeTabId: -1,
    direction: sourceGroup.direction,
    id: newGroupId,
    isEmpty: true,
    isFocused: true,
    size: sourceGroup.size / 2,
    tabs: [],
  }

  if (groups.length === 1) {
    return splitOnlyGroup(state, groups, groupId, newGroupId, direction, splitLayoutDirection, baseNewGroup)
  }

  if (sourceGroup.direction !== layoutDirection && sourceGroup.direction === splitLayoutDirection) {
    return splitWithinMatchingNestedDirection(state, groups, sourceGroup, groupId, newGroupId, direction, splitLayoutDirection, baseNewGroup)
  }

  if (splitLayoutDirection !== layoutDirection && sourceGroup.direction === layoutDirection) {
    return splitStandaloneSourceIntoNestedDirection(state, groups, sourceGroup, groupId, newGroupId, direction, splitLayoutDirection, baseNewGroup)
  }

  const segments = getGroupSegments(groups, layoutDirection)
  const hasNestedSegments = segments.some((segment) => segment.direction !== undefined)
  if (splitLayoutDirection === layoutDirection && !hasNestedSegments) {
    return splitAtRootLevel(state, groups, groupId, newGroupId, direction, baseNewGroup)
  }

  const sourceSegment = getGroupSegment(segments, groupId)
  if (splitLayoutDirection === layoutDirection && sourceSegment?.direction === undefined) {
    return splitRootGroupAlongRoot(state, groups, sourceGroup, groupId, newGroupId, direction, baseNewGroup)
  }

  // Splitting a nested group across its segment would need a third layout level, which the layout model cannot represent.
  return originalState
}
