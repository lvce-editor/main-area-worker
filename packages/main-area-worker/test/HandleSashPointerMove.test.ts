import { expect, test } from '@jest/globals'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleSashPointerDown } from '../src/parts/HandleSashPointerDown/HandleSashPointerDown.ts'
import { handleSashPointerMove } from '../src/parts/HandleSashPointerMove/HandleSashPointerMove.ts'

const createBaseState = (): MainAreaState => {
  return {
    ...createDefaultState(),
    height: 800,
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: -1,
          direction: 1,
          id: 1,
          isEmpty: true,
          isFocused: true,
          size: 40,
          tabs: [],
        },
        {
          activeTabId: -1,
          direction: 1,
          id: 2,
          isEmpty: true,
          isFocused: false,
          size: 40,
          tabs: [],
        },
        {
          activeTabId: -1,
          direction: 1,
          id: 3,
          isEmpty: true,
          isFocused: false,
          size: 20,
          tabs: [],
        },
      ],
    },
    width: 1000,
  }
}

test('handleSashPointerMove should return original state when sash drag is missing', async () => {
  const state = createBaseState()

  const result = await handleSashPointerMove(state, 200, 100)

  expect(result).toBe(state)
})

test('handleSashPointerMove should return original state for invalid pointer values', async () => {
  const state: MainAreaState = {
    ...createBaseState(),
    sashDrag: {
      afterGroupId: 2,
      afterSize: 40,
      beforeGroupId: 1,
      beforeSize: 40,
      sashId: '1:2',
      startClientX: 100,
      startClientY: 200,
    },
  }

  const result = await handleSashPointerMove(state, NaN, 200)

  expect(result).toBe(state)
})

test('handleSashPointerMove should return original state when axis size is zero', async () => {
  const state: MainAreaState = {
    ...createBaseState(),
    sashDrag: {
      afterGroupId: 2,
      afterSize: 40,
      beforeGroupId: 1,
      beforeSize: 40,
      sashId: '1:2',
      startClientX: 100,
      startClientY: 200,
    },
    width: 0,
  }

  const result = await handleSashPointerMove(state, 300, 200)

  expect(result).toBe(state)
})

test('handleSashPointerMove should resize horizontal neighbor groups and preserve unrelated groups', async () => {
  const state: MainAreaState = {
    ...createBaseState(),
    sashDrag: {
      afterGroupId: 2,
      afterSize: 40,
      beforeGroupId: 1,
      beforeSize: 40,
      sashId: '1:2',
      startClientX: 100,
      startClientY: 200,
    },
  }

  const result = await handleSashPointerMove(state, 300, 200)

  expect(result).not.toBe(state)
  expect(result.layout.groups[0].size).toBe(55)
  expect(result.layout.groups[1].size).toBe(25)
  expect(result.layout.groups[2].size).toBe(20)
})

test('handleSashPointerMove should clamp before group to minimum size', async () => {
  const state: MainAreaState = {
    ...createBaseState(),
    sashDrag: {
      afterGroupId: 2,
      afterSize: 40,
      beforeGroupId: 1,
      beforeSize: 40,
      sashId: '1:2',
      startClientX: 100,
      startClientY: 200,
    },
  }

  const result = await handleSashPointerMove(state, -900, 200)

  expect(result.layout.groups[0].size).toBe(25)
  expect(result.layout.groups[1].size).toBe(55)
})

test('handleSashPointerMove should clamp after group to minimum size', async () => {
  const state: MainAreaState = {
    ...createBaseState(),
    sashDrag: {
      afterGroupId: 2,
      afterSize: 40,
      beforeGroupId: 1,
      beforeSize: 40,
      sashId: '1:2',
      startClientX: 100,
      startClientY: 200,
    },
  }

  const result = await handleSashPointerMove(state, 1200, 200)

  expect(result.layout.groups[0].size).toBe(55)
  expect(result.layout.groups[1].size).toBe(25)
})

test('handleSashPointerMove should use vertical axis and round group sizes', async () => {
  const state: MainAreaState = {
    ...createBaseState(),
    height: 333,
    layout: {
      ...createBaseState().layout,
      direction: 2,
      groups: createBaseState().layout.groups.map((group) => ({ ...group, direction: 2 })),
    },
    sashDrag: {
      afterGroupId: 2,
      afterSize: 40,
      beforeGroupId: 1,
      beforeSize: 40,
      sashId: '1:2',
      startClientX: 100,
      startClientY: 100,
    },
  }

  const result = await handleSashPointerMove(state, 100, 101)

  expect(result.layout.groups[0].size).toBeCloseTo(40.3)
  expect(result.layout.groups[1].size).toBeCloseTo(39.7)
})

test('handleSashPointerMove should clamp vertical groups to the minimum height', async () => {
  const state: MainAreaState = {
    ...createBaseState(),
    layout: {
      ...createBaseState().layout,
      direction: 2,
      groups: createBaseState().layout.groups.map((group) => ({ ...group, direction: 2 })),
    },
    sashDrag: {
      afterGroupId: 2,
      afterSize: 40,
      beforeGroupId: 1,
      beforeSize: 40,
      sashId: '1:2',
      startClientX: 100,
      startClientY: 200,
    },
  }

  const result = await handleSashPointerMove(state, 100, -1000)

  expect(result.layout.groups[0].size).toBe(10)
  expect(result.layout.groups[1].size).toBe(70)
})

test('handleSashPointerMove should preserve nested horizontal group widths during vertical resize', async () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    height: 800,
    layout: {
      activeGroupId: 1,
      direction: 2,
      groups: [
        {
          activeTabId: -1,
          direction: 2,
          id: 1,
          isEmpty: true,
          isFocused: true,
          size: 50,
          tabs: [],
        },
        {
          activeTabId: -1,
          direction: 1,
          id: 2,
          isEmpty: true,
          isFocused: false,
          segmentId: 2,
          size: 20,
          tabs: [],
        },
        {
          activeTabId: -1,
          direction: 1,
          id: 3,
          isEmpty: true,
          isFocused: false,
          segmentId: 2,
          size: 30,
          tabs: [],
        },
      ],
    },
    width: 1000,
  }

  const draggingState = await handleSashPointerDown(state, '1:2', 500, 400)
  expect(draggingState.sashDrag?.beforeSize).toBe(50)
  expect(draggingState.sashDrag?.afterSize).toBe(50)
  const smallerNestedSegment = await handleSashPointerMove(draggingState, 500, 480)
  const largerNestedSegment = await handleSashPointerMove(draggingState, 500, 320)

  expect(smallerNestedSegment.layout.groups.map((group) => group.size)).toStrictEqual([60, 16, 24])
  expect(largerNestedSegment.layout.groups.map((group) => group.size)).toStrictEqual([40, 24, 36])
})

test.each([
  { direction: 1, end: [520, 500], nestedDirection: 2 },
  { direction: 2, end: [600, 420], nestedDirection: 1 },
] as const)(
  'handleSashPointerMove should resize nested grid groups along the nested axis (root direction $direction)',
  async ({ direction, end, nestedDirection }) => {
    const createGroup = (id: number, segmentId: number) => ({
      activeTabId: -1,
      direction: nestedDirection,
      id,
      isEmpty: true,
      isFocused: false,
      segmentId,
      size: 25,
      tabs: [],
    })
    const state: MainAreaState = {
      ...createDefaultState(),
      height: 800,
      layout: {
        activeGroupId: 1,
        direction,
        groups: [createGroup(1, 1), createGroup(2, 1), createGroup(3, 3), createGroup(4, 3)],
      },
      width: 1000,
    }

    const draggingState = await handleSashPointerDown(state, '1:2', 500, 400)
    const result = await handleSashPointerMove(draggingState, end[0], end[1])

    // 100px along the nested axis is 12.5% of the 800px height or 10% of the 1000px width.
    // Each nested group covers half the main area, so this moves 6.25 or 5 area percent.
    const expectedDelta = nestedDirection === 2 ? 6.25 : 5
    expect(result.layout.groups.map((group) => group.size)).toStrictEqual([25 + expectedDelta, 25 - expectedDelta, 25, 25])
  },
)
