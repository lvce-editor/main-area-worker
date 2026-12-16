import { expect, test } from '@jest/globals'
import type { EditorGroup, MainAreaLayout } from '../src/parts/MainAreaState/MainAreaState.ts'
import { findGroupInDirection } from '../src/parts/FindGroupInDirection/FindGroupInDirection.ts'

const createGroup = (id: number, direction: 1 | 2, size: number, segmentId?: number): EditorGroup => {
  return {
    activeTabId: -1,
    direction,
    id,
    isEmpty: true,
    isFocused: false,
    size,
    tabs: [],
    ...(segmentId !== undefined && { segmentId }),
  }
}

test('findGroupInDirection finds left and right neighbors in a row', () => {
  const layout: MainAreaLayout = {
    activeGroupId: 2,
    direction: 1,
    groups: [createGroup(1, 1, 33.333333), createGroup(2, 1, 33.333333), createGroup(3, 1, 33.333334)],
  }
  expect(findGroupInDirection(layout, 2, 'left')?.id).toBe(1)
  expect(findGroupInDirection(layout, 2, 'right')?.id).toBe(3)
  expect(findGroupInDirection(layout, 2, 'up')).toBeUndefined()
  expect(findGroupInDirection(layout, 2, 'down')).toBeUndefined()
  expect(findGroupInDirection(layout, 1, 'left')).toBeUndefined()
})

test('findGroupInDirection finds neighbors above and below in a column', () => {
  const layout: MainAreaLayout = {
    activeGroupId: 1,
    direction: 2,
    groups: [createGroup(1, 2, 50), createGroup(2, 2, 50)],
  }
  expect(findGroupInDirection(layout, 1, 'down')?.id).toBe(2)
  expect(findGroupInDirection(layout, 2, 'up')?.id).toBe(1)
  expect(findGroupInDirection(layout, 1, 'up')).toBeUndefined()
  expect(findGroupInDirection(layout, 1, 'right')).toBeUndefined()
})

test('findGroupInDirection finds neighbors across nested segments', () => {
  // Left column with groups 1 (top) and 2 (bottom), right group 3.
  const layout: MainAreaLayout = {
    activeGroupId: 1,
    direction: 1,
    groups: [createGroup(1, 2, 25, 1), createGroup(2, 2, 25, 1), createGroup(3, 1, 50)],
  }
  expect(findGroupInDirection(layout, 1, 'down')?.id).toBe(2)
  expect(findGroupInDirection(layout, 2, 'up')?.id).toBe(1)
  expect(findGroupInDirection(layout, 1, 'right')?.id).toBe(3)
  expect(findGroupInDirection(layout, 2, 'right')?.id).toBe(3)
  expect(findGroupInDirection(layout, 3, 'left')?.id).toBe(1)
})

test('findGroupInDirection returns undefined for an unknown group', () => {
  const layout: MainAreaLayout = {
    activeGroupId: 1,
    direction: 1,
    groups: [createGroup(1, 1, 100)],
  }
  expect(findGroupInDirection(layout, 9, 'left')).toBeUndefined()
})
