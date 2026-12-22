import { expect, test } from '@jest/globals'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { ensureActiveGroup } from '../src/parts/EnsureActiveGroup/EnsureActiveGroup.ts'

test('ensureActiveGroup should add tab to existing active group', () => {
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

  const newState = ensureActiveGroup(state, '/test/file.ts')
  const tabId = newState.layout.groups[0].tabs[0].id

  expect(tabId).toBeGreaterThan(0)
  expect(newState.layout.groups[0].tabs).toHaveLength(1)
  expect(newState.layout.groups[0].tabs[0].id).toBe(tabId)
  expect(newState.layout.groups[0].tabs[0].uri).toBe('/test/file.ts')
  expect(newState.layout.groups[0].tabs[0].loadingState).toBe(2)
  expect(newState.layout.groups[0].tabs[0].title).toBe('file.ts')
  expect(newState.layout.groups[0].activeTabId).toBe(tabId)
  expect(newState).not.toBe(state)
})

test('ensureActiveGroup should create new group when no active group exists', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: -1,
      direction: 1,
      groups: [],
    },
  }

  const newState = ensureActiveGroup(state, '/test/file.ts')
  const tabId = newState.layout.groups[0].tabs[0].id
  const groupId = newState.layout.groups[0].id
  const { editorUid } = newState.layout.groups[0].tabs[0]

  expect(newState.layout).toStrictEqual({
    activeGroupId: groupId,
    direction: 1,
    groups: [
      {
        activeTabId: tabId,
        direction: 1,
        id: groupId,
        isEmpty: false,
        isFocused: true,
        size: 100,
        tabs: [
          {
            editorInput: { type: 'editor', uri: '/test/file.ts' },
            editorUid,
            errorMessage: '',
            icon: '',
            id: tabId,
            isDirty: false,
            isPreview: false,
            language: '',
            loadingState: 2,
            title: 'file.ts',
            uri: '/test/file.ts',
            uriTitle: undefined,
          },
        ],
      },
    ],
  })
  expect(editorUid).toBeGreaterThan(0)
})

test('ensureActiveGroup should use isFocused group when activeGroupId is -1', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: -1,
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
          id: 2,
          isEmpty: true,
          isFocused: true,
          size: 50,
          tabs: [],
        },
      ],
    },
  }

  const newState = ensureActiveGroup(state, '/test/file.ts')
  const tabId = newState.layout.groups[1].tabs[0].id

  expect(newState.layout.groups[1].tabs).toHaveLength(1)
  expect(newState.layout.groups[1].tabs[0].id).toBe(tabId)
  expect(newState.layout.groups[1].tabs[0].uri).toBe('/test/file.ts')
  expect(newState.layout.groups[1].tabs[0].title).toBe('file.ts')
  expect(newState.layout.groups[1].activeTabId).toBe(tabId)
  expect(newState.layout.groups[0].tabs).toHaveLength(0)
})

test('ensureActiveGroup should preserve existing tabs when adding new tab', () => {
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
              editorInput: { type: 'editor', uri: '/existing/file.ts' },
              editorUid: -1,
              errorMessage: '',
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              language: '',
              loadingState: 2,
              title: 'File 1',
              uri: '/existing/file.ts',
            },
          ],
        },
      ],
    },
  }

  const newState = ensureActiveGroup(state, '/test/file.ts')
  const tabId = newState.layout.groups[0].tabs[1].id
  const { editorUid } = newState.layout.groups[0].tabs[1]

  expect(newState.layout).toStrictEqual({
    activeGroupId: 1,
    direction: 1,
    groups: [
      {
        activeTabId: tabId,
        direction: 1,
        id: 1,
        isEmpty: false,
        isFocused: true,
        size: 100,
        tabs: [
          {
            editorInput: { type: 'editor', uri: '/existing/file.ts' },
            editorUid: -1,
            errorMessage: '',
            icon: '',
            id: 1,
            isDirty: false,
            isPreview: false,
            language: '',
            loadingState: 2,
            title: 'File 1',
            uri: '/existing/file.ts',
          },
          {
            editorInput: { type: 'editor', uri: '/test/file.ts' },
            editorUid,
            errorMessage: '',
            icon: '',
            id: tabId,
            isDirty: false,
            isPreview: false,
            language: '',
            loadingState: 2,
            title: 'file.ts',
            uri: '/test/file.ts',
            uriTitle: undefined,
          },
        ],
      },
    ],
  })
  expect(editorUid).toBeGreaterThan(0)
})

test('ensureActiveGroup should replace the active preview tab', () => {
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
              editorInput: { type: 'editor', uri: '/test/old.ts' },
              editorUid: 42,
              icon: 'old-icon',
              id: 1,
              isDirty: false,
              isPreview: true,
              loadingState: 3,
              title: 'old.ts',
              uri: '/test/old.ts',
            },
          ],
        },
      ],
    },
  }

  const result = ensureActiveGroup(state, '/test/new.ts', { preview: true })
  const [tab] = result.layout.groups[0].tabs

  expect(result.layout.groups[0].tabs).toHaveLength(1)
  expect(tab.id).not.toBe(1)
  expect(tab.editorUid).toBeGreaterThan(0)
  expect(tab.editorUid).not.toBe(42)
  expect(tab.icon).toBe('')
  expect(tab.isPreview).toBe(true)
  expect(tab.loadingState).toBe(2)
  expect(tab.title).toBe('new.ts')
  expect(tab.uri).toBe('/test/new.ts')
  expect(result.layout.groups[0].activeTabId).toBe(tab.id)
})

test('ensureActiveGroup should keep pinned tabs when opening a preview', () => {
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
              editorInput: { type: 'editor', uri: '/test/pinned.ts' },
              editorUid: 42,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'pinned.ts',
              uri: '/test/pinned.ts',
            },
          ],
        },
      ],
    },
  }

  const result = ensureActiveGroup(state, '/test/preview.ts', { preview: true })

  expect(result.layout.groups[0].tabs).toHaveLength(2)
  expect(result.layout.groups[0].tabs[0].uri).toBe('/test/pinned.ts')
  expect(result.layout.groups[0].tabs[0].isPreview).toBe(false)
  expect(result.layout.groups[0].tabs[1].uri).toBe('/test/preview.ts')
  expect(result.layout.groups[0].tabs[1].isPreview).toBe(true)
})

test('ensureActiveGroup replaces a text preview with an image input without changing other groups', () => {
  const initialState = ensureActiveGroup(createDefaultState(), '/test/old.ts', { preview: true })
  const activeGroup = initialState.layout.groups[0]
  const otherGroup = {
    ...activeGroup,
    activeTabId: -1,
    id: activeGroup.id + 1,
    isEmpty: true,
    isFocused: false,
    tabs: [],
  }
  const state = {
    ...initialState,
    layout: { ...initialState.layout, groups: [activeGroup, otherGroup] },
  }

  const editorInput = { type: 'image', uri: '/test/image.png' } as const
  const result = ensureActiveGroup(state, editorInput.uri, { editorInput, preview: true, title: 'image.png' })

  expect(result.layout.groups[0].tabs).toHaveLength(1)
  expect(result.layout.groups[0].tabs[0].editorInput).toStrictEqual(editorInput)
  expect(result.layout.groups[0].tabs[0]).not.toHaveProperty('editorType')
  expect(result.layout.groups[1]).toBe(otherGroup)
  expect(activeGroup.tabs[0].editorInput).toStrictEqual({ type: 'editor', uri: '/test/old.ts' })
})
