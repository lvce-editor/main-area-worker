import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { EditorGroup } from '../src/parts/MainAreaState/MainAreaState.ts'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { renderEditorGroupActions } from '../src/parts/RenderEditorGroupActions/RenderEditorGroupActions.ts'

test('renderEditorGroupActions should return empty array when splitButtonEnabled is false and no HTML file', () => {
  const group: EditorGroup = {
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
        title: 'test.ts',
        uri: '/path/to/test.ts',
      },
    ],
  }

  const result = renderEditorGroupActions(group, 0, false)

  expect(result).toStrictEqual([])
})

test('renderEditorGroupActions should render split button when splitButtonEnabled is true', () => {
  const group: EditorGroup = {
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
        title: 'test.ts',
        uri: '/path/to/test.ts',
      },
    ],
  }

  const result = renderEditorGroupActions(group, 0, true)

  const expectedArray = [
    {
      childCount: 1,
      className: 'EditorGroupActions',
      role: 'toolbar',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: 'EditorGroupActionButton SplitEditorGroupButton',
      'data-action': 'split-right',
      'data-groupId': '1',
      name: 'split-right',
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Split Editor Group',
      type: VirtualDomElements.Button,
    },
    {
      childCount: 0,
      text: 'split',
      type: 12,
    },
  ]

  expect(result).toStrictEqual(expectedArray)
})

test('renderEditorGroupActions should render toggle preview button for HTML files', () => {
  const group: EditorGroup = {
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
        title: 'test.html',
        uri: '/path/to/test.html',
      },
    ],
  }

  const result = renderEditorGroupActions(group, 0, false)

  const expectedArray = [
    {
      childCount: 1,
      className: 'EditorGroupActions',
      role: 'toolbar',
      type: VirtualDomElements.Div,
    },
    {
      ariaLabel: 'Preview',
      childCount: 1,
      className: 'IconButton',
      'data-action': 'toggle-preview',
      'data-groupId': '1',
      name: 'toggle-preview',
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Toggle Preview',
      type: VirtualDomElements.Button,
    },
    {
      childCount: 0,
      className: 'MaskIcon MaskIconPreview',
      type: VirtualDomElements.Div,
    },
  ]

  expect(result).toStrictEqual(expectedArray)
})

test('renderEditorGroupActions should not render toggle preview button for non-HTML files', () => {
  const group: EditorGroup = {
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
        title: 'test.ts',
        uri: '/path/to/test.ts',
      },
    ],
  }

  const result = renderEditorGroupActions(group, 0, false)

  expect(result).toStrictEqual([])
})

test('renderEditorGroupActions should render both buttons when HTML file and splitButtonEnabled is true', () => {
  const group: EditorGroup = {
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
        title: 'test.html',
        uri: '/path/to/test.html',
      },
    ],
  }

  const result = renderEditorGroupActions(group, 0, true)

  const expectedArray = [
    {
      childCount: 2,
      className: 'EditorGroupActions',
      role: 'toolbar',
      type: VirtualDomElements.Div,
    },
    {
      ariaLabel: 'Preview',
      childCount: 1,
      className: 'IconButton',
      'data-action': 'toggle-preview',
      'data-groupId': '1',
      name: 'toggle-preview',
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Toggle Preview',
      type: VirtualDomElements.Button,
    },
    {
      childCount: 0,
      className: 'MaskIcon MaskIconPreview',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: 'EditorGroupActionButton SplitEditorGroupButton',
      'data-action': 'split-right',
      'data-groupId': '1',
      name: 'split-right',
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Split Editor Group',
      type: VirtualDomElements.Button,
    },
    {
      childCount: 0,
      text: 'split',
      type: 12,
    },
  ]

  expect(result).toStrictEqual(expectedArray)
})

test('renderEditorGroupActions should not render toggle preview button when tab has no uri', () => {
  const group: EditorGroup = {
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
        title: 'Untitled',
      },
    ],
  }

  const result = renderEditorGroupActions(group, 0, false)

  expect(result).toStrictEqual([])
})

test('renderEditorGroupActions should not render toggle preview button when no active tab', () => {
  const group: EditorGroup = {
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
        id: 1,
        isDirty: false,
        isPreview: false,
        title: 'test.html',
        uri: '/path/to/test.html',
      },
    ],
  }

  const result = renderEditorGroupActions(group, 0, false)

  expect(result).toStrictEqual([])
})

test('renderEditorGroupActions should handle empty tabs array', () => {
  const group: EditorGroup = {
    activeTabId: -1,
    direction: 1,
    id: 1,
    isEmpty: true,
    isFocused: true,
    size: 100,
    tabs: [],
  }

  const result = renderEditorGroupActions(group, 0, false)

  expect(result).toStrictEqual([])
})

const createDiffGroup = (editorActions?: { readonly editorUid: number; readonly uid: number }, editorUid = 5): EditorGroup => {
  return {
    activeTabId: 1,
    direction: 1,
    id: 1,
    isEmpty: false,
    isFocused: true,
    size: 100,
    tabs: [
      {
        editorUid,
        icon: '',
        id: 1,
        isDirty: false,
        isPreview: false,
        title: 'a.txt ↔ b.txt',
        uri: 'diff://memfs:///a.txt<->memfs:///b.txt',
        ...(editorActions && { editorActions }),
      },
    ],
  }
}

test('renderEditorGroupActions should reference the actions root of the active editor', () => {
  const group = createDiffGroup({ editorUid: 5, uid: 77 })

  const result = renderEditorGroupActions(group, 0, false)

  expect(result).toStrictEqual([
    {
      childCount: 1,
      className: 'EditorGroupActions',
      role: 'toolbar',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 0,
      type: VirtualDomElements.Reference,
      uid: 77,
    },
  ])
})

test('renderEditorGroupActions should render editor actions before the split button', () => {
  const group = createDiffGroup({ editorUid: 5, uid: 77 })

  const result = renderEditorGroupActions(group, 0, true)

  expect(result[0]).toStrictEqual({
    childCount: 2,
    className: 'EditorGroupActions',
    role: 'toolbar',
    type: VirtualDomElements.Div,
  })
  expect(result[1]).toStrictEqual({
    childCount: 0,
    type: VirtualDomElements.Reference,
    uid: 77,
  })
  expect(result[2]).toStrictEqual(expect.objectContaining({ name: 'split-right', type: VirtualDomElements.Button }))
})

test('renderEditorGroupActions should ignore actions of a previous editor of the tab', () => {
  const group = createDiffGroup({ editorUid: 4, uid: 77 }, 5)

  const result = renderEditorGroupActions(group, 0, false)

  expect(result).toStrictEqual([])
})

test('renderEditorGroupActions should ignore actions while the tab has no editor', () => {
  const group = createDiffGroup({ editorUid: -1, uid: 77 }, -1)

  const result = renderEditorGroupActions(group, 0, false)

  expect(result).toStrictEqual([])
})
