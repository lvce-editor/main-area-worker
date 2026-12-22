import { expect, test } from '@jest/globals'
import type { EditorGroup } from '../src/parts/EditorGroup/EditorGroup.ts'
import { getFilteredGroups } from '../src/parts/GetFilteredGroups/GetFilteredGroups.ts'

test('getFilteredGroups should remove untitled tabs and preserve empty groups', () => {
  const groups: readonly EditorGroup[] = [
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
          title: 'untitled',
          uri: 'untitled://Untitled-1',
        },
        {
          editorInput: { type: 'editor', uri: 'file:///workspace/file.ts' },
          editorUid: -1,
          icon: '',
          id: 2,
          isDirty: false,
          isPreview: false,
          title: 'file.ts',
          uri: 'file:///workspace/file.ts',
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
          title: 'untitled-2',
          uri: 'untitled://Untitled-2',
        },
      ],
    },
  ]

  const result = getFilteredGroups(groups)

  expect(result).toStrictEqual([
    {
      activeTabId: 2,
      direction: 1,
      id: 1,
      isEmpty: false,
      isFocused: true,
      size: 50,
      tabs: [
        {
          editorInput: { type: 'editor', uri: 'file:///workspace/file.ts' },
          editorUid: -1,
          icon: '',
          id: 2,
          isDirty: false,
          isPreview: false,
          title: 'file.ts',
          uri: 'file:///workspace/file.ts',
        },
      ],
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
  ])
})
