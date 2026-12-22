import { expect, test } from '@jest/globals'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { closeEditorGroup } from '../src/parts/CloseEditorGroup/CloseEditorGroup.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getGroupSegments } from '../src/parts/GetGroupSegments/GetGroupSegments.ts'

test('closeEditorGroup should return state unchanged for an invalid group id', () => {
  const state = createDefaultState()

  expect(closeEditorGroup(state, NaN)).toBe(state)
})

test('closeEditorGroup should return state unchanged when group does not exist', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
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
          size: 50,
          tabs: [],
        },
        {
          activeTabId: -1,
          direction: 1,
          id: 2,
          isEmpty: true,
          isFocused: false,
          size: 50,
          tabs: [],
        },
      ],
    },
  }

  const result = closeEditorGroup(state, 999)

  expect(result.layout).toStrictEqual(state.layout)
})

test('closeEditorGroup should return state unchanged when there is only one group', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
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
          size: 100,
          tabs: [],
        },
      ],
    },
  }

  const result = closeEditorGroup(state, 1)

  expect(result.layout).toStrictEqual(state.layout)
})

test('closeEditorGroup should close non-active group and redistribute sizes', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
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
          size: 50,
          tabs: [],
        },
        {
          activeTabId: -1,
          direction: 1,
          id: 2,
          isEmpty: true,
          isFocused: false,
          size: 50,
          tabs: [],
        },
      ],
    },
  }

  const result = closeEditorGroup(state, 2)

  const expectedLayout = {
    activeGroupId: 1,
    direction: 1,
    groups: [
      {
        activeTabId: -1,
        direction: 1,
        id: 1,
        isEmpty: true,
        isFocused: true,
        size: 100,
        tabs: [],
      },
    ],
  }

  expect(result.layout).toStrictEqual(expectedLayout)
})

test('closeEditorGroup should close active group and switch to first remaining group', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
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
          size: 50,
          tabs: [],
        },
        {
          activeTabId: -1,
          direction: 1,
          id: 2,
          isEmpty: true,
          isFocused: false,
          size: 50,
          tabs: [],
        },
      ],
    },
  }

  const result = closeEditorGroup(state, 1)

  const expectedLayout = {
    activeGroupId: 2,
    direction: 1,
    groups: [
      {
        activeTabId: -1,
        direction: 1,
        id: 2,
        isEmpty: true,
        isFocused: false,
        size: 100,
        tabs: [],
      },
    ],
  }

  expect(result.layout).toStrictEqual(expectedLayout)
})

test('closeEditorGroup should redistribute sizes evenly when closing one of three groups', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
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
          size: 33,
          tabs: [],
        },
        {
          activeTabId: -1,
          direction: 1,
          id: 2,
          isEmpty: true,
          isFocused: false,
          size: 33,
          tabs: [],
        },
        {
          activeTabId: -1,
          direction: 1,
          id: 3,
          isEmpty: true,
          isFocused: false,
          size: 34,
          tabs: [],
        },
      ],
    },
  }

  const result = closeEditorGroup(state, 2)

  const expectedLayout = {
    activeGroupId: 1,
    direction: 1,
    groups: [
      {
        activeTabId: -1,
        direction: 1,
        id: 1,
        isEmpty: true,
        isFocused: true,
        size: 50,
        tabs: [],
      },
      {
        activeTabId: -1,
        direction: 1,
        id: 3,
        isEmpty: true,
        isFocused: false,
        size: 50,
        tabs: [],
      },
    ],
  }

  expect(result.layout).toStrictEqual(expectedLayout)
})

test('closeEditorGroup should redistribute sizes evenly when closing one of four groups', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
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
          size: 25,
          tabs: [],
        },
        {
          activeTabId: -1,
          direction: 1,
          id: 2,
          isEmpty: true,
          isFocused: false,
          size: 25,
          tabs: [],
        },
        {
          activeTabId: -1,
          direction: 1,
          id: 3,
          isEmpty: true,
          isFocused: false,
          size: 25,
          tabs: [],
        },
        {
          activeTabId: -1,
          direction: 1,
          id: 4,
          isEmpty: true,
          isFocused: false,
          size: 25,
          tabs: [],
        },
      ],
    },
  }

  const result = closeEditorGroup(state, 3)

  const expectedLayout = {
    activeGroupId: 1,
    direction: 1,
    groups: [
      {
        activeTabId: -1,
        direction: 1,
        id: 1,
        isEmpty: true,
        isFocused: true,
        size: 33,
        tabs: [],
      },
      {
        activeTabId: -1,
        direction: 1,
        id: 2,
        isEmpty: true,
        isFocused: false,
        size: 33,
        tabs: [],
      },
      {
        activeTabId: -1,
        direction: 1,
        id: 4,
        isEmpty: true,
        isFocused: false,
        size: 34,
        tabs: [],
      },
    ],
  }

  expect(result.layout).toStrictEqual(expectedLayout)
})

test('closeEditorGroup should preserve other state properties', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    assetDir: '/test',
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
          direction: 2,
          id: 2,
          isEmpty: true,
          isFocused: false,
          size: 50,
          tabs: [],
        },
      ],
    },
    platform: 1,
    uid: 123,
  }

  const result = closeEditorGroup(state, 2)

  const expectedLayout = {
    activeGroupId: 1,
    direction: 2,
    groups: [
      {
        activeTabId: -1,
        direction: 2,
        id: 1,
        isEmpty: true,
        isFocused: true,
        size: 100,
        tabs: [],
      },
    ],
  }

  expect(result.assetDir).toBe('/test')
  expect(result.platform).toBe(1)
  expect(result.uid).toBe(123)
  expect(result.layout).toStrictEqual(expectedLayout)
})

test('closeEditorGroup should render a remaining nested group in the root layout', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 3,
      direction: 1,
      groups: [
        {
          activeTabId: -1,
          direction: 1,
          id: 1,
          isEmpty: true,
          isFocused: false,
          size: 50,
          tabs: [],
        },
        {
          activeTabId: -1,
          direction: 2,
          id: 2,
          isEmpty: true,
          isFocused: false,
          segmentId: 2,
          size: 25,
          tabs: [],
        },
        {
          activeTabId: -1,
          direction: 2,
          id: 3,
          isEmpty: true,
          isFocused: true,
          segmentId: 2,
          size: 25,
          tabs: [],
        },
      ],
    },
  }

  const result = closeEditorGroup(state, 3)

  expect(result.layout.groups.map(({ size }) => size)).toStrictEqual([50, 50])
  expect(getGroupSegments(result.layout.groups, result.layout.direction).map(({ direction }) => direction)).toStrictEqual([undefined, undefined])
})

test('closeEditorGroup should handle closing middle group in three groups', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 2,
      direction: 1,
      groups: [
        {
          activeTabId: -1,
          direction: 1,
          id: 1,
          isEmpty: true,
          isFocused: false,
          size: 33,
          tabs: [],
        },
        {
          activeTabId: -1,
          direction: 1,
          id: 2,
          isEmpty: true,
          isFocused: true,
          size: 33,
          tabs: [],
        },
        {
          activeTabId: -1,
          direction: 1,
          id: 3,
          isEmpty: true,
          isFocused: false,
          size: 34,
          tabs: [],
        },
      ],
    },
  }

  const result = closeEditorGroup(state, 2)

  const expectedLayout = {
    activeGroupId: 1,
    direction: 1,
    groups: [
      {
        activeTabId: -1,
        direction: 1,
        id: 1,
        isEmpty: true,
        isFocused: false,
        size: 50,
        tabs: [],
      },
      {
        activeTabId: -1,
        direction: 1,
        id: 3,
        isEmpty: true,
        isFocused: false,
        size: 50,
        tabs: [],
      },
    ],
  }

  expect(result.layout).toStrictEqual(expectedLayout)
})

test('closeEditorGroup should handle closing last group in three groups', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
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
          size: 33,
          tabs: [],
        },
        {
          activeTabId: -1,
          direction: 1,
          id: 2,
          isEmpty: true,
          isFocused: false,
          size: 33,
          tabs: [],
        },
        {
          activeTabId: -1,
          direction: 1,
          id: 3,
          isEmpty: true,
          isFocused: false,
          size: 34,
          tabs: [],
        },
      ],
    },
  }

  const result = closeEditorGroup(state, 3)

  const expectedLayout = {
    activeGroupId: 1,
    direction: 1,
    groups: [
      {
        activeTabId: -1,
        direction: 1,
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
        size: 50,
        tabs: [],
      },
    ],
  }

  expect(result.layout).toStrictEqual(expectedLayout)
})
