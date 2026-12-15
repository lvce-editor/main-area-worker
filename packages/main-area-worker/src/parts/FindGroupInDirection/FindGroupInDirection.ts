import type { Bounds } from '../GetEditorGroupBounds/GetEditorGroupBounds.ts'
import type { EditorGroup, MainAreaLayout, SplitDirection } from '../MainAreaState/MainAreaState.ts'
import { getEditorGroupBounds } from '../GetEditorGroupBounds/GetEditorGroupBounds.ts'

const epsilon = 1e-6

const isClose = (a: number, b: number): boolean => {
  return Math.abs(a - b) < epsilon
}

const isAdjacent = (source: Bounds, candidate: Bounds, direction: SplitDirection): boolean => {
  switch (direction) {
    case 'down':
      return isClose(source.y + source.height, candidate.y)
    case 'left':
      return isClose(candidate.x + candidate.width, source.x)
    case 'right':
      return isClose(source.x + source.width, candidate.x)
    case 'up':
      return isClose(candidate.y + candidate.height, source.y)
  }
}

const getOverlap = (startA: number, sizeA: number, startB: number, sizeB: number): number => {
  return Math.min(startA + sizeA, startB + sizeB) - Math.max(startA, startB)
}

const getSharedEdgeLength = (source: Bounds, candidate: Bounds, direction: SplitDirection): number => {
  if (direction === 'up' || direction === 'down') {
    return getOverlap(source.x, source.width, candidate.x, candidate.width)
  }
  return getOverlap(source.y, source.height, candidate.y, candidate.height)
}

// Returns the group directly next to the given group in the given direction.
// When several groups touch that side, the one sharing the longest edge wins.
export const findGroupInDirection = (layout: MainAreaLayout, groupId: number, direction: SplitDirection): EditorGroup | undefined => {
  const allBounds = getEditorGroupBounds(layout, 1, 1)
  const source = allBounds.find((bounds) => bounds.group.id === groupId)
  if (!source) {
    return undefined
  }
  let best: EditorGroup | undefined
  let bestEdgeLength = epsilon
  for (const candidate of allBounds) {
    if (candidate.group.id === groupId || !isAdjacent(source, candidate, direction)) {
      continue
    }
    const edgeLength = getSharedEdgeLength(source, candidate, direction)
    if (edgeLength <= bestEdgeLength) {
      continue
    }
    best = candidate.group
    bestEdgeLength = edgeLength
  }
  return best
}
