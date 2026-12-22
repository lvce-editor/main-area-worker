import { expect, test } from '@jest/globals'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { closeFocusedTab } from '../src/parts/CloseFocusedTab/CloseFocusedTab.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'

test('closeFocusedTab should close the isFocused tab', async () => {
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
          ],
        },
      ],
    },
  }

  const result = await closeFocusedTab(state)

  const expectedLayout = {
    activeGroupId: 1,
    direction: 1,
    groups: [
      {
        activeTabId: 2,
        direction: 1,
        id: 1,
        isEmpty: false,
        isFocused: true,
        size: 100,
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
  }

  expect(result.layout).toStrictEqual(expectedLayout)
  expect(result).not.toBe(state)
})

test('closeFocusedTab should return same state when no isFocused group', async () => {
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
          isFocused: false,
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

  const result = await closeFocusedTab(state)

  expect(result).toBe(state)
})

test('closeFocusedTab should return same state when no active tab in isFocused group', async () => {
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

  const result = await closeFocusedTab(state)

  expect(result).toBe(state)
})

test('closeFocusedTab should return same state when no groups', async () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: -1,
      direction: 1,
      groups: [],
    },
  }

  const result = await closeFocusedTab(state)

  expect(result).toBe(state)
})

test('closeFocusedTab should remove group when closing the last tab in isFocused group', async () => {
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

  const result = await closeFocusedTab(state)

  const expectedLayout = {
    activeGroupId: -1,
    direction: 1,
    groups: [],
  }

  expect(result.layout).toStrictEqual(expectedLayout)
  expect(result).not.toBe(state)
})

test('closeFocusedTab should close tab in isFocused group when multiple groups exist', async () => {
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
          activeTabId: 2,
          direction: 1,
          id: 2,
          isEmpty: false,
          isFocused: true,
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

  const result = await closeFocusedTab(state)

  const expectedLayout = {
    activeGroupId: 1,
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
        activeTabId: 3,
        direction: 1,
        id: 2,
        isEmpty: false,
        isFocused: true,
        size: 50,
        tabs: [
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
  }

  expect(result.layout).toStrictEqual(expectedLayout)
  expect(result).not.toBe(state)
})

test('closeFocusedTab should remove group when closing last tab with multiple groups', async () => {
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

  const result = await closeFocusedTab(state)

  const expectedLayout = {
    activeGroupId: 2,
    direction: 1,
    groups: [
      {
        activeTabId: 2,
        direction: 1,
        id: 2,
        isEmpty: false,
        isFocused: false,
        size: 100,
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
  }

  expect(result.layout).toStrictEqual(expectedLayout)
  expect(result).not.toBe(state)
})
