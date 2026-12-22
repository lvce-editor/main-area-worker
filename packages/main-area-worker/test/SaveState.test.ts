import { expect, test } from '@jest/globals'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import type { SavedState } from '../src/parts/SavedState/SavedState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { saveState } from '../src/parts/SaveState/SaveState.ts'
import { tryRestoreLayout } from '../src/parts/TryRestoreLayout/TryRestoreLayout.ts'

test('saveState should save layout from default state', () => {
  const state: MainAreaState = createDefaultState()
  const result: SavedState = saveState(state)
  expect(result.layout).toStrictEqual(state.layout)
  expect(result.layout.activeGroupId).toBe(-1)
  expect(result.layout.direction).toBe(1)
  expect(result.layout.groups).toStrictEqual([])
})

test('saveState should save layout with custom configuration', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 2,
      direction: 2,
      groups: [
        {
          activeTabId: 1,
          direction: 2,
          id: 2,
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
              title: 'Test File',
            },
          ],
        },
      ],
    },
  }
  const result: SavedState = saveState(state)
  expect(result.layout).toStrictEqual(state.layout)
  expect(result.layout.activeGroupId).toBe(2)
  expect(result.layout.direction).toBe(2)
  expect(result.layout.groups).toHaveLength(1)
  expect(result.layout.groups[0].isFocused).toBe(true)
  expect(result.layout.groups[0]).not.toHaveProperty('focused')
})

test('saveState should preserve isFocused through a restore round trip', () => {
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

  const savedState = saveState(state)
  const restoredLayout = tryRestoreLayout(savedState)

  expect(restoredLayout?.groups[0].isFocused).toBe(true)
  expect(restoredLayout?.groups[0]).not.toHaveProperty('focused')
})

test('saveState should only save layout, not other state properties', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    assetDir: '/custom/path',
    disposed: true,
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [],
    },
    platform: 5,
    uid: 999,
  }
  const result: SavedState = saveState(state)
  expect(result.layout.direction).toStrictEqual(state.layout.direction)
  expect(result.layout.groups).toStrictEqual(state.layout.groups)
  expect(result).not.toHaveProperty('assetDir')
  expect(result).not.toHaveProperty('disposed')
  expect(result).not.toHaveProperty('platform')
  expect(result).not.toHaveProperty('uid')
})

test('saveState should save layout with multiple groups', () => {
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
              isDirty: true,
              isPreview: false,
              title: 'File 2',
            },
          ],
        },
      ],
    },
  }
  const result: SavedState = saveState(state)
  expect(result.layout.groups).toHaveLength(2)
  expect(result.layout.groups[0].tabs).toHaveLength(1)
  expect(result.layout.groups[1].tabs).toHaveLength(1)
  expect(result.layout.groups[0].tabs[0].title).toBe('File 1')
  expect(result.layout.groups[1].tabs[0].title).toBe('File 2')
})

test('saveState should save layout with custom editor tabs', () => {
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
              title: 'Custom Editor',
            },
          ],
        },
      ],
    },
  }
  const result: SavedState = saveState(state)
  expect(result.layout.groups[0].tabs[0]).not.toHaveProperty('editorType')
})

test('saveState should save layout with tabs containing paths and languages', () => {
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
              language: 'javascript',
              title: 'script.ts',
              uri: '/path/to/script.ts',
            },
          ],
        },
      ],
    },
  }
  const result: SavedState = saveState(state)
  expect(result.layout.groups[0].tabs[0].uri).toBe('/path/to/script.ts')
  expect(result.layout.groups[0].tabs[0].language).toBe('javascript')
})

test('saveState should preserve editorInput for custom tabs', () => {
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
              editorInput: {
                type: 'diff-editor',
                uriLeft: 'file:///left.ts',
                uriRight: 'file:///right.ts',
              },
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'left.ts - right.ts',
              uri: 'diff://?left=file%3A%2F%2F%2Fleft.ts&right=file%3A%2F%2F%2Fright.ts',
            },
          ],
        },
      ],
    },
  }

  const result: SavedState = saveState(state)

  expect(result.layout.groups[0].tabs[0].editorInput).toStrictEqual({
    type: 'diff-editor',
    uriLeft: 'file:///left.ts',
    uriRight: 'file:///right.ts',
  })
})

test('saveState should preserve process explorer editor input', () => {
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
              editorInput: {
                type: 'process-explorer',
              },
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'Process Explorer',
              uri: 'process-explorer://',
            },
          ],
        },
      ],
    },
  }

  const result: SavedState = saveState(state)

  expect(result.layout.groups[0].tabs[0].editorInput).toStrictEqual({
    type: 'process-explorer',
  })
})

test('saveState should normalize extension detail tabs based on URI', () => {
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
              editorInput: {
                type: 'editor',
                uri: 'extension-detail:///chat',
              },
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'chat',
              uri: 'extension-detail:///chat',
            },
          ],
        },
      ],
    },
  }

  const result: SavedState = saveState(state)

  expect(result.layout.groups[0].tabs[0]).not.toHaveProperty('editorType')
  expect(result.layout.groups[0].tabs[0].editorInput).toStrictEqual({
    extensionId: 'chat',
    type: 'extension-detail-view',
  })
})

test('saveState should save layout with activeGroupId -1', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: -1,
      direction: 1,
      groups: [],
    },
  }
  const result: SavedState = saveState(state)
  expect(result.layout.activeGroupId).toBe(-1)
  expect(result.layout.groups).toHaveLength(0)
})

test('saveState should save layout with empty groups', () => {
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
          isFocused: false,
          size: 100,
          tabs: [],
        },
      ],
    },
  }
  const result: SavedState = saveState(state)
  expect(result.layout.groups).toHaveLength(1)
  expect(result.layout.groups[0]).toStrictEqual({
    activeTabId: -1,
    direction: 1,
    id: 1,
    isEmpty: true,
    isFocused: false,
    size: 100,
    tabs: [],
  })
  expect(result.layout.activeGroupId).toBe(1)
})

test('saveState should return a new object, not mutate the original state', () => {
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
              uri: '/path/to/file1.ts',
            },
          ],
        },
      ],
    },
  }
  const result: SavedState = saveState(state)
  expect(result).not.toBe(state)
  expect(result.layout).not.toBe(state.layout)
})
test('saveState should filter out untitled editors from tabs', () => {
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
              uri: '/path/to/file1.ts',
            },
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: true,
              isPreview: false,
              title: 'Untitled 1',
              uri: 'untitled://1',
            },
            {
              editorUid: -1,
              icon: '',
              id: 3,
              isDirty: false,
              isPreview: false,
              title: 'File 2',
              uri: '/path/to/file2.ts',
            },
          ],
        },
      ],
    },
  }
  const result: SavedState = saveState(state)
  expect(result.layout.groups).toHaveLength(1)
  expect(result.layout.groups[0].tabs).toHaveLength(2)
  expect(result.layout.groups[0].tabs[0].title).toBe('File 1')
  expect(result.layout.groups[0].tabs[1].title).toBe('File 2')
})

test('saveState should preserve groups that become empty after filtering untitled editors', () => {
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
              uri: '/path/to/file1.ts',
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
              isDirty: true,
              isPreview: false,
              title: 'Untitled 1',
              uri: 'untitled://1',
            },
            {
              editorUid: -1,
              icon: '',
              id: 3,
              isDirty: true,
              isPreview: false,
              title: 'Untitled 2',
              uri: 'untitled://2',
            },
          ],
        },
      ],
    },
  }
  const result: SavedState = saveState(state)
  expect(result.layout.groups).toHaveLength(2)
  expect(result.layout.groups[0].id).toBe(1)
  expect(result.layout.groups[0].tabs[0].title).toBe('File 1')
  expect(result.layout.groups[1]).toStrictEqual({
    activeTabId: -1,
    direction: 1,
    id: 2,
    isEmpty: true,
    isFocused: false,
    size: 50,
    tabs: [],
  })
})

test('saveState should preserve activeGroupId when active group becomes empty after filtering', () => {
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
              isDirty: true,
              isPreview: false,
              title: 'Untitled 1',
              uri: 'untitled://1',
            },
          ],
        },
      ],
    },
  }
  const result: SavedState = saveState(state)
  expect(result.layout.groups).toHaveLength(1)
  expect(result.layout.groups[0]).toStrictEqual({
    activeTabId: -1,
    direction: 1,
    id: 1,
    isEmpty: true,
    isFocused: true,
    size: 100,
    tabs: [],
  })
  expect(result.layout.activeGroupId).toBe(1)
})

test('saveState should preserve activeGroupId if active group still has tabs after filtering', () => {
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
              uri: '/path/to/file1.ts',
            },
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: true,
              isPreview: false,
              title: 'Untitled 1',
              uri: 'untitled://1',
            },
          ],
        },
        {
          activeTabId: 3,
          direction: 1,
          id: 2,
          isEmpty: false,
          isFocused: false,
          size: 50,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 3,
              isDirty: false,
              isPreview: false,
              title: 'File 2',
              uri: '/path/to/file2.ts',
            },
          ],
        },
      ],
    },
  }
  const result: SavedState = saveState(state)
  expect(result.layout.groups).toHaveLength(2)
  expect(result.layout.activeGroupId).toBe(1)
  expect(result.layout.groups[0].tabs).toHaveLength(1)
  expect(result.layout.groups[0].tabs[0].title).toBe('File 1')
})

test('saveState should handle complex scenario with multiple groups and mixed tabs', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 2,
      direction: 2,
      groups: [
        {
          activeTabId: 1,
          direction: 2,
          id: 1,
          isEmpty: false,
          isFocused: false,
          size: 33,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'Untitled A',
              uri: 'untitled://a',
            },
            {
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              title: 'Untitled B',
              uri: 'untitled://b',
            },
          ],
        },
        {
          activeTabId: 3,
          direction: 2,
          id: 2,
          isEmpty: false,
          isFocused: true,
          size: 34,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 3,
              isDirty: false,
              isPreview: false,
              title: 'File A',
              uri: '/path/to/fileA.ts',
            },
            {
              editorUid: -1,
              icon: '',
              id: 4,
              isDirty: true,
              isPreview: false,
              title: 'Untitled C',
              uri: 'untitled://c',
            },
          ],
        },
        {
          activeTabId: 5,
          direction: 2,
          id: 3,
          isEmpty: false,
          isFocused: false,
          size: 33,
          tabs: [
            {
              editorUid: -1,
              icon: '',
              id: 5,
              isDirty: false,
              isPreview: false,
              title: 'File B',
              uri: '/path/to/fileB.ts',
            },
            {
              editorUid: -1,
              icon: '',
              id: 6,
              isDirty: false,
              isPreview: false,
              title: 'File C',
              uri: '/path/to/fileC.ts',
            },
          ],
        },
      ],
    },
  }
  const result: SavedState = saveState(state)
  expect(result.layout.groups).toHaveLength(3)
  expect(result.layout.groups[0]).toStrictEqual({
    activeTabId: -1,
    direction: 2,
    id: 1,
    isEmpty: true,
    isFocused: false,
    size: 33,
    tabs: [],
  })
  expect(result.layout.groups[1].id).toBe(2)
  expect(result.layout.groups[1].tabs).toHaveLength(1)
  expect(result.layout.groups[1].tabs[0].title).toBe('File A')
  expect(result.layout.groups[2].id).toBe(3)
  expect(result.layout.groups[2].tabs).toHaveLength(2)
  expect(result.layout.activeGroupId).toBe(2)
})

test('saveState should not persist transient closed tab history', () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [],
    },
  }

  const result = saveState(state)

  expect(result).not.toHaveProperty('closedTabs')
})

test('saveState should not persist live editor instance state', () => {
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
              editorInput: {
                type: 'editor',
                uri: '/tmp/active.ts',
              },
              editorUid: 0.123,
              errorMessage: 'stale error',
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              loadingState: 3,
              title: 'active.ts',
              uri: '/tmp/active.ts',
            },
          ],
        },
      ],
    },
  }

  const result = saveState(state)
  const savedTab = result.layout.groups[0].tabs[0]

  expect(savedTab.editorUid).toBe(-1)
  expect(savedTab.loadingState).toBeUndefined()
  expect(savedTab.errorMessage).toBeUndefined()
  expect(savedTab.editorInput).toStrictEqual({
    type: 'editor',
    uri: '/tmp/active.ts',
  })
})
