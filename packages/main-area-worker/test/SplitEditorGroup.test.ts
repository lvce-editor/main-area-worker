import { expect, test } from '@jest/globals'
import type { EditorGroup, MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as GroupDirection from '../src/parts/GroupDirection/GroupDirection.ts'
import * as LayoutDirection from '../src/parts/LayoutDirection/LayoutDirection.ts'
import { splitEditorGroup } from '../src/parts/SplitEditorGroup/SplitEditorGroup.ts'

const createGroup = (id: number): EditorGroup => ({
  activeTabId: id,
  direction: LayoutDirection.Vertical,
  id,
  isEmpty: false,
  isFocused: id === 1,
  segmentId: 10,
  size: 50,
  tabs: [
    {
      editorUid: id,
      icon: '',
      id,
      isDirty: false,
      isPreview: false,
      title: `File ${id}`,
    },
  ],
})

test('splitEditorGroup should split editor group to the right', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 1,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
          ],
        },
      ],
    },
  }

  const result = splitEditorGroup(state, 1, GroupDirection.Right)

  expect(result.layout.groups).toHaveLength(2)
  expect(result.layout.groups[0].id).toBe(1)
  expect(result.layout.groups[0].isFocused).toBe(false)
  expect(result.layout.groups[0].size).toBe(50)
  expect(result.layout.groups[1].isFocused).toBe(true)
  expect(result.layout.groups[1].tabs).toHaveLength(0)
  expect(result.layout.activeGroupId).toBe(result.layout.groups[1].id)
  expect(result.layout.direction).toBe(1)
  expect(result).not.toBe(state)
})

test('splitEditorGroup should split editor group to the left', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 1,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
          ],
        },
      ],
    },
  }

  const result = splitEditorGroup(state, 1, GroupDirection.Left)

  expect(result.layout.groups).toHaveLength(2)
  expect(result.layout.groups[0].isFocused).toBe(true)
  expect(result.layout.groups[0].tabs).toHaveLength(0)
  expect(result.layout.groups[1].id).toBe(1)
  expect(result.layout.groups[1].isFocused).toBe(false)
  expect(result.layout.groups[1].size).toBe(50)
  expect(result.layout.activeGroupId).toBe(result.layout.groups[0].id)
  expect(result.layout.direction).toBe(1)
})

test('splitEditorGroup should split editor group down', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 2,
      groups: [
        {
          activeTabId: 1,
          direction: 2,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
          ],
        },
      ],
    },
  }

  const result = splitEditorGroup(state, 1, 'down')

  expect(result.layout.groups).toHaveLength(2)
  expect(result.layout.groups[0].id).toBe(1)
  expect(result.layout.groups[0].isFocused).toBe(false)
  expect(result.layout.groups[0].size).toBe(50)
  expect(result.layout.groups[1].isFocused).toBe(true)
  expect(result.layout.groups[1].tabs).toHaveLength(0)
  expect(result.layout.activeGroupId).toBe(result.layout.groups[1].id)
  expect(result.layout.direction).toBe(2)
})

test('splitEditorGroup should split editor group up', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 2,
      groups: [
        {
          activeTabId: 1,
          direction: 2,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
          ],
        },
      ],
    },
  }

  const result = splitEditorGroup(state, 1, 'up')

  expect(result.layout.groups).toHaveLength(2)
  expect(result.layout.groups[0].isFocused).toBe(true)
  expect(result.layout.groups[0].tabs).toHaveLength(0)
  expect(result.layout.groups[1].id).toBe(1)
  expect(result.layout.groups[1].isFocused).toBe(false)
  expect(result.layout.groups[1].size).toBe(50)
  expect(result.layout.activeGroupId).toBe(result.layout.groups[0].id)
  expect(result.layout.direction).toBe(2)
})

test('splitEditorGroup should return unchanged state if group not found', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 1,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
          ],
        },
      ],
    },
  }

  const result = splitEditorGroup(state, 999, GroupDirection.Right)

  expect(result).toBe(state)
  expect(result.layout.groups).toHaveLength(1)
})

test('splitEditorGroup should preserve tabs in source group', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 1,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              title: 'File 2',
            },
            {
              editorUid: -1,
              icon: '',
              id: 3,
              isDirty: false,
              isPreview: false,
              title: 'File 3',
            },
          ],
        },
      ],
    },
  }

  const result = splitEditorGroup(state, 1, GroupDirection.Right)

  expect(result.layout.groups[0].tabs).toHaveLength(3)
  expect(result.layout.groups[0].tabs[0].id).toBe(1)
  expect(result.layout.groups[0].tabs[1].id).toBe(2)
  expect(result.layout.groups[0].tabs[2].id).toBe(3)
  expect(result.layout.groups[1].tabs).toHaveLength(0)
})

test('splitEditorGroup should create new group with unique id', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 1,
          direction: 1,
          id: 1,
          isEmpty: true,
          isFocused: true,
          size: 100,
          tabs: [],
        },
      ],
    },
  }

  const result1 = splitEditorGroup(state, 1, GroupDirection.Right)
  const result2 = splitEditorGroup(result1, 1, GroupDirection.Right)

  expect(result1.layout.groups[1].id).not.toBe(result2.layout.groups[2].id)
  expect(result2.layout.groups).toHaveLength(3)
})

test('splitEditorGroup should set new group as isFocused', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 1,
          direction: 1,
          id: 1,
          isEmpty: true,
          isFocused: true,
          size: 100,
          tabs: [],
        },
      ],
    },
  }

  const result = splitEditorGroup(state, 1, GroupDirection.Right)

  expect(result.layout.groups[1].isFocused).toBe(true)
  expect(result.layout.groups[0].isFocused).toBe(false)
  expect(result.layout.activeGroupId).toBe(result.layout.groups[1].id)
})

test('splitEditorGroup should set new group activeTabId to -1', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 1,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
          ],
        },
      ],
    },
  }

  const result = splitEditorGroup(state, 1, GroupDirection.Right)

  expect(result.layout.groups[1].activeTabId).toBe(-1)
  expect(result.layout.groups[0].activeTabId).toBe(1)
})

test('splitEditorGroup should split multiple existing groups', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 1,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
          ],
        },
        {
          activeTabId: 2,
          direction: 1,
          id: 2,
          isEmpty: false,
          isFocused: false,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              title: 'File 2',
            },
          ],
        },
      ],
    },
  }

  const result = splitEditorGroup(state, 1, GroupDirection.Right)

  expect(result.layout.groups).toHaveLength(3)
  expect(result.layout.groups[0].id).toBe(1)
  expect(result.layout.groups[1].id).toBe(2)
  expect(result.layout.groups[0].isFocused).toBe(false)
  expect(result.layout.groups[1].isFocused).toBe(false)
  expect(result.layout.groups[2].isFocused).toBe(true)
  expect(result.layout.groups[0].size).toBeCloseTo(33.333333, 5)
  expect(result.layout.groups[1].size).toBeCloseTo(33.333333, 5)
  expect(result.layout.groups[2].size).toBeCloseTo(33.333334, 5)
  const totalSize = result.layout.groups.reduce((sum, group) => sum + group.size, 0)
  expect(totalSize).toBeCloseTo(100, 5)
})

test('splitEditorGroup should handle split of second group', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 1,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
          ],
        },
        {
          activeTabId: 2,
          direction: 1,
          id: 2,
          isEmpty: false,
          isFocused: false,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              title: 'File 2',
            },
          ],
        },
      ],
    },
  }

  const result = splitEditorGroup(state, 2, GroupDirection.Left)

  expect(result.layout.groups).toHaveLength(3)
  expect(result.layout.groups[0].id).toBe(1)
  expect(result.layout.groups[0].isFocused).toBe(true)
  expect(result.layout.groups[1].isFocused).toBe(true)
  expect(result.layout.groups[1].tabs).toHaveLength(0)
  expect(result.layout.groups[2].id).toBe(2)
  expect(result.layout.groups[2].isFocused).toBe(false)
  expect(result.layout.activeGroupId).toBe(result.layout.groups[1].id)
})

test('splitEditorGroup should preserve parent layout direction when splitting across axes', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 2,
      direction: 1,
      groups: [
        {
          activeTabId: 1,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: false,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
          ],
        },
        {
          activeTabId: -1,
          direction: 1,
          id: 2,
          isEmpty: true,
          isFocused: true,
          size: 50,
          tabs: [],
        },
      ],
    },
  }

  const result = splitEditorGroup(state, 2, 'down')

  expect(result.layout.direction).toBe(1)
  expect(result.layout.groups).toHaveLength(3)
  expect(result.layout.groups[0].size).toBe(50)
  expect(result.layout.groups[1].direction).toBe(2)
  expect(result.layout.groups[1].size).toBe(25)
  expect(result.layout.groups[1].isFocused).toBe(false)
  expect(result.layout.groups[2].direction).toBe(2)
  expect(result.layout.groups[2].size).toBe(25)
  expect(result.layout.groups[2].isFocused).toBe(true)
})

test('splitEditorGroup should set both source and new group size to 50', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 1,
          direction: 1,
          id: 1,
          isEmpty: true,
          isFocused: true,
          size: 100,
          tabs: [],
        },
      ],
    },
  }

  const result = splitEditorGroup(state, 1, GroupDirection.Right)

  expect(result.layout.groups[0].size).toBe(50)
  expect(result.layout.groups[1].size).toBe(50)
})

test('splitEditorGroup should preserve activeTabId in source group', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 42,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 42,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
          ],
        },
      ],
    },
  }

  const result = splitEditorGroup(state, 1, GroupDirection.Right)

  expect(result.layout.groups[0].activeTabId).toBe(42)
})

test('splitEditorGroup should handle vertical direction string correctly for right split', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 2,
      groups: [
        {
          activeTabId: 1,
          direction: 2,
          id: 1,
          isEmpty: true,
          isFocused: true,
          size: 100,
          tabs: [],
        },
      ],
    },
  }

  const result = splitEditorGroup(state, 1, GroupDirection.Right)

  // Right is horizontal, so direction should change to horizontal
  expect(result.layout.direction).toBe(1)
})

test('splitEditorGroup should handle horizontal direction string correctly for up split', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 1,
          direction: 1,
          id: 1,
          isEmpty: true,
          isFocused: true,
          size: 100,
          tabs: [],
        },
      ],
    },
  }

  const result = splitEditorGroup(state, 1, 'up')

  // Up is vertical, so direction should change to vertical
  expect(result.layout.direction).toBe(2)
})

test('splitEditorGroup should insert a trailing group within a matching nested segment', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: LayoutDirection.Horizontal,
      groups: [createGroup(1), createGroup(2)],
    },
  }

  const result = splitEditorGroup(state, 1, 'down')

  expect(result.layout.groups).toHaveLength(3)
  expect(result.layout.groups[0].id).toBe(1)
  expect(result.layout.groups[0].size).toBe(25)
  expect(result.layout.groups[1].isFocused).toBe(true)
  expect(result.layout.groups[1].direction).toBe(LayoutDirection.Vertical)
  expect(result.layout.groups[1].segmentId).toBe(10)
  expect(result.layout.groups[2].id).toBe(2)
})

test('splitEditorGroup should insert a leading group within a matching nested segment', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 2,
      direction: LayoutDirection.Horizontal,
      groups: [createGroup(1), createGroup(2)],
    },
  }

  const result = splitEditorGroup(state, 2, 'up')

  expect(result.layout.groups).toHaveLength(3)
  expect(result.layout.groups[0].id).toBe(1)
  expect(result.layout.groups[1].isFocused).toBe(true)
  expect(result.layout.groups[2].id).toBe(2)
  expect(result.layout.groups[2].size).toBe(25)
})

test('splitEditorGroup should split one group of a single nested segment across the segment', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: LayoutDirection.Horizontal,
      groups: [createGroup(1), createGroup(2)],
    },
  }

  const result = splitEditorGroup(state, 1, GroupDirection.Right)

  expect(result.layout.direction).toBe(LayoutDirection.Vertical)
  expect(result.layout.groups.map((group) => group.id)).toStrictEqual([1, result.layout.activeGroupId, 2])
  expect(result.layout.groups.map((group) => group.direction)).toStrictEqual([
    LayoutDirection.Horizontal,
    LayoutDirection.Horizontal,
    LayoutDirection.Vertical,
  ])
  expect(result.layout.groups.map((group) => group.size)).toStrictEqual([25, 25, 50])
  expect(result.layout.groups[0].segmentId).toBe(1)
  expect(result.layout.groups[1].segmentId).toBe(1)
  expect(result.layout.groups[2].segmentId).toBeUndefined()
  expect(result.layout.groups[1].isFocused).toBe(true)
  expect(result.layout.groups[1].tabs).toHaveLength(0)
})

test('splitEditorGroup should split a root group along the root direction next to a nested segment', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: LayoutDirection.Horizontal,
      groups: [
        { ...createGroup(1), direction: LayoutDirection.Horizontal, segmentId: undefined },
        { ...createGroup(2), size: 25 },
        { ...createGroup(3), size: 25 },
      ],
    },
  }

  const result = splitEditorGroup(state, 1, GroupDirection.Right)

  expect(result.layout.direction).toBe(LayoutDirection.Horizontal)
  expect(result.layout.groups.map((group) => group.id)).toStrictEqual([1, result.layout.activeGroupId, 2, 3])
  expect(result.layout.groups.map((group) => group.size)).toStrictEqual([25, 25, 25, 25])
  expect(result.layout.groups[1].direction).toBe(LayoutDirection.Horizontal)
  expect(result.layout.groups[2]).toBe(state.layout.groups[1])
  expect(result.layout.groups[3]).toBe(state.layout.groups[2])
})

test('splitEditorGroup should leave the layout unchanged when a nested split needs a third layout level', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: LayoutDirection.Horizontal,
      groups: [
        { ...createGroup(1), size: 25 },
        { ...createGroup(2), size: 25 },
        { ...createGroup(3), segmentId: 20, size: 25 },
        { ...createGroup(4), segmentId: 20, size: 25 },
      ],
    },
  }

  const result = splitEditorGroup(state, 2, GroupDirection.Right)

  expect(result).toBe(state)
})

test('splitEditorGroup should not mutate original state', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 1,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'File 1',
            },
          ],
        },
      ],
    },
  }

  const originalGroupsLength = state.layout.groups.length
  const originalGroupFocused = state.layout.groups[0].isFocused
  const originalGroupSize = state.layout.groups[0].size

  splitEditorGroup(state, 1, GroupDirection.Right)

  expect(state.layout.groups).toHaveLength(originalGroupsLength)
  expect(state.layout.groups[0].isFocused).toBe(originalGroupFocused)
  expect(state.layout.groups[0].size).toBe(originalGroupSize)
})

test('splitEditorGroup should return new state object', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 1,
          direction: 1,
          id: 1,
          isEmpty: true,
          isFocused: true,
          size: 100,
          tabs: [],
        },
      ],
    },
  }

  const result = splitEditorGroup(state, 1, GroupDirection.Right)

  expect(result).not.toBe(state)
  expect(result.layout).not.toBe(state.layout)
})

test('splitEditorGroup should update activeGroupId in result state', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 1,
          direction: 1,
          id: 1,
          isEmpty: true,
          isFocused: true,
          size: 100,
          tabs: [],
        },
      ],
    },
  }

  const result = splitEditorGroup(state, 1, GroupDirection.Right)
  const newGroupId = result.layout.groups[1].id

  expect(result.layout.activeGroupId).toBe(newGroupId)
})
