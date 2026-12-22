import { expect, test } from '@jest/globals'
import { VirtualDomElements, text } from '@lvce-editor/virtual-dom-worker'
import type { EditorGroup } from '../src/parts/EditorGroup/EditorGroup.ts'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { renderEditorGroup } from '../src/parts/RenderEditorGroup/RenderEditorGroup.ts'

test('renderEditorGroup should return correct structure for group with active tab', () => {
  const group: EditorGroup = {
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
        title: 'Test File',
        uri: '/path/to/Test File',
      },
    ],
  }
  const result = renderEditorGroup(group, 0, { splitButtonEnabled: true })

  expect(result).toStrictEqual([
    {
      childCount: 2,
      className: 'EditorGroup EditorGroup-1',
      'data-groupId': '1',
      onMouseDown: DomEventListenerFunctions.HandleGroupMouseDown,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 2,
      className: 'EditorGroupHeader',
      onDblClick: DomEventListenerFunctions.HandleHeaderDoubleClick,
      role: 'none',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: 'MainTabs',
      'data-groupIndex': 0,
      onDragOver: DomEventListenerFunctions.HandleTabsDragOver,
      onWheel: DomEventListenerFunctions.HandleTabsWheel,
      role: 'tablist',
      type: VirtualDomElements.Div,
    },
    {
      'aria-selected': true,
      childCount: 3,
      className: 'MainTab MainTabSelected',
      'data-groupIndex': 0,
      'data-index': 0,
      draggable: true,
      onContextMenu: DomEventListenerFunctions.HandleTabContextMenu,
      onDblClick: DomEventListenerFunctions.HandleDoubleClick,
      onDragEnd: DomEventListenerFunctions.HandleDragEnd,
      onDragOver: DomEventListenerFunctions.HandleTabDragOver,
      onDragStart: DomEventListenerFunctions.HandleDragStart,
      onKeyDown: DomEventListenerFunctions.HandleTabKeyDown,
      onMouseDown: DomEventListenerFunctions.HandleClickTab,
      onMouseUp: DomEventListenerFunctions.HandleTabMouseUp,
      role: 'tab',
      tabIndex: 0,
      title: '/path/to/Test File',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 0,
      className: 'TabIcon',
      role: 'none',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: 'TabTitle',
      type: VirtualDomElements.Span,
    },
    text('Test File'),
    {
      'aria-label': 'Close',
      childCount: 1,
      className: 'EditorTabCloseButton',
      'data-groupIndex': 0,
      'data-index': 0,
      onClick: DomEventListenerFunctions.HandleClickClose,
      onMouseDown: DomEventListenerFunctions.HandleCloseButtonMouseDown,
      type: VirtualDomElements.Button,
    },
    {
      childCount: 0,
      className: 'MaskIcon MaskIconClose',
      type: VirtualDomElements.Div,
    },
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
    text('split'),
    {
      childCount: 1,
      className: 'EditorContainer',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: 'TextEditor',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: 'EditorContent',
      type: VirtualDomElements.Pre,
    },
    text(''),
  ])
})

test('renderEditorGroup should handle group with no active tab', () => {
  const group: EditorGroup = {
    activeTabId: 999,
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
        title: 'Test File',
        uri: '/path/to/Test File',
      },
    ],
  }
  const result = renderEditorGroup(group, 0, { splitButtonEnabled: true })

  expect(result).toHaveLength(16) // Includes the reserved tab icon slot
})

test('renderEditorGroup should handle group with custom editor', () => {
  const group: EditorGroup = {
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
        title: 'Custom Tab',
        uri: '/path/to/Custom Tab',
      },
    ],
  }
  const result = renderEditorGroup(group, 0, { splitButtonEnabled: true })

  expect(result).toHaveLength(16) // Includes the reserved tab icon slot
})

test('renderEditorGroup should handle empty tabs array', () => {
  const group: EditorGroup = {
    activeTabId: -1,
    direction: 1,
    id: 1,
    isEmpty: true,
    isFocused: false,
    size: 100,
    tabs: [],
  }
  const result = renderEditorGroup(group, 0, { splitButtonEnabled: true })

  expect(result).toStrictEqual([
    {
      childCount: 2,
      className: 'EditorGroup EditorGroupEmpty EditorGroup-1',
      'data-groupId': '1',
      onContextMenu: DomEventListenerFunctions.HandleContextMenu,
      onFocus: DomEventListenerFunctions.HandleFocus,
      tabIndex: 0,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: 'EmptyGroupHeader',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: 'EmptyGroupCloseButton',
      'data-groupId': '1',
      name: 'close-group',
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Close Editor Group',
      type: VirtualDomElements.Button,
    },
    {
      childCount: 0,
      className: 'MaskIcon MaskIconClose',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: 'WaterMarkWrapper',
      'data-groupId': '1',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 0,
      className: 'WaterMark',
      'data-groupId': '1',
      type: VirtualDomElements.Div,
    },
  ])
})

test('renderEditorGroup should expose a unique group class for CSS targeting', () => {
  const group: EditorGroup = {
    activeTabId: -1,
    direction: 1,
    id: 1,
    isEmpty: true,
    isFocused: false,
    size: 50,
    tabs: [],
  }
  const result = renderEditorGroup(group, 0, { splitButtonEnabled: true })

  expect(result[0]).toStrictEqual({
    childCount: 2,
    className: 'EditorGroup EditorGroupEmpty EditorGroup-1',
    'data-groupId': '1',
    onContextMenu: DomEventListenerFunctions.HandleContextMenu,
    onFocus: DomEventListenerFunctions.HandleFocus,
    tabIndex: 0,
    type: VirtualDomElements.Div,
  })
})
