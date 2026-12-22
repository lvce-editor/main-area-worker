import { expect, test } from '@jest/globals'
import { VirtualDomElements, text } from '@lvce-editor/virtual-dom-worker'
import type { MainAreaLayout } from '../src/parts/MainAreaLayout/MainAreaLayout.ts'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getMainAreaVirtualDom } from '../src/parts/GetMainAreaVirtualDom/GetMainAreaVirtualDom.ts'
import * as TryRestoreLayout from '../src/parts/TryRestoreLayout/TryRestoreLayout.ts'

test('getMainAreaVirtualDom should return correct structure for single group', () => {
  const layout: MainAreaLayout = {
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
            title: 'Test File',
            uri: '/path/to/Test File',
          },
        ],
      },
    ],
  }
  const result = getMainAreaVirtualDom(layout, { splitButtonEnabled: true })

  expect(result).toStrictEqual([
    {
      childCount: 1,
      className: 'Main',
      onDragLeave: DomEventListenerFunctions.HandleDragLeave,
      onDragOver: DomEventListenerFunctions.HandleDragOver,
      onDrop: DomEventListenerFunctions.HandleDrop,
      type: VirtualDomElements.Div,
    },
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

test('getMainAreaVirtualDom should hide the close button for a single empty group', () => {
  const layout: MainAreaLayout = {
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

  const result = getMainAreaVirtualDom(layout, { splitButtonEnabled: true })

  expect(result).toStrictEqual([
    {
      childCount: 1,
      className: 'Main',
      onDragLeave: DomEventListenerFunctions.HandleDragLeave,
      onDragOver: DomEventListenerFunctions.HandleDragOver,
      onDrop: DomEventListenerFunctions.HandleDrop,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: 'EditorGroup EditorGroupEmpty EditorGroup-1',
      'data-groupId': '1',
      onContextMenu: DomEventListenerFunctions.HandleContextMenu,
      onFocus: DomEventListenerFunctions.HandleFocus,
      tabIndex: 0,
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

test('getMainAreaVirtualDom should handle multiple groups', () => {
  const layout: MainAreaLayout = {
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
            uri: '/path/to/File 1',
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
            uri: '/path/to/File 2',
          },
        ],
      },
    ],
  }
  const result = getMainAreaVirtualDom(layout, { splitButtonEnabled: true })

  // Find sash node
  const sashNode = result.find((node) => node.className === 'Sash SashVertical')
  expect(sashNode).toBeDefined()
  expect(sashNode?.['data-sashId']).toBe('1:2')
  const sashBorder = result.find((node) => node.className === 'SashBorder SashBorderVertical')
  expect(sashBorder?.['data-sashId']).toBe('1:2')
  expect(sashNode?.role).toBe('none')
  expect(sashNode?.type).toBe(VirtualDomElements.Button)
  expect(result[1].childCount).toBe(3) // direct children: group 1 + sash + group 2
  const editorGroupsContainer = result.find((node) => node.className === `${ClassNames.EDITOR_GROUPS_CONTAINER} EditorGroupsVertical`)
  expect(editorGroupsContainer).toBeDefined()
})

test('getMainAreaVirtualDom should add vertical class for split-down layout', () => {
  const layout: MainAreaLayout = {
    activeGroupId: 1,
    direction: 2,
    groups: [
      {
        activeTabId: -1,
        direction: 2,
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
        size: 50,
        tabs: [],
      },
    ],
  }
  const result = getMainAreaVirtualDom(layout)

  const editorGroupsContainer = result.find((node) => node.className === `${ClassNames.EDITOR_GROUPS_CONTAINER} EditorGroupsHorizontal`)
  expect(editorGroupsContainer).toBeDefined()
  const editorGroupNodes = result.filter((node) => node.className?.startsWith(ClassNames.EditorGroupEmpty))
  expect(editorGroupNodes).toHaveLength(2)
  expect(editorGroupNodes[0]['data-groupId']).toBe('1')
  expect(editorGroupNodes[1]['data-groupId']).toBe('2')
  expect(editorGroupNodes[0].style).toBeUndefined()
  expect(editorGroupNodes[1].style).toBeUndefined()
})

test('getMainAreaVirtualDom should render nested split groups without flattening the parent axis', () => {
  const layout: MainAreaLayout = {
    activeGroupId: 3,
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
            uri: '/path/to/File 1',
          },
        ],
      },
      {
        activeTabId: -1,
        direction: 2,
        id: 2,
        isEmpty: true,
        isFocused: false,
        size: 25,
        tabs: [],
      },
      {
        activeTabId: -1,
        direction: 2,
        id: 3,
        isEmpty: true,
        isFocused: true,
        size: 25,
        tabs: [],
      },
    ],
  }

  const result = getMainAreaVirtualDom(layout)

  const verticalSashes = result.filter((node) => node.className === 'Sash SashVertical')
  const horizontalSashes = result.filter((node) => node.className === 'Sash SashHorizontal')
  const nestedSegment = result.find((node) => node.className?.endsWith('-Segment'))

  expect(verticalSashes).toHaveLength(1)
  expect(horizontalSashes).toHaveLength(1)
  expect(result[1].childCount).toBe(3) // one group, one sash, and one nested segment
  expect(nestedSegment?.childCount).toBe(3) // two groups and their sash
})

test('getMainAreaVirtualDom should preserve direct child counts for a restored nested layout', () => {
  const layout: MainAreaLayout = {
    activeGroupId: 3,
    direction: 1,
    groups: [
      {
        activeTabId: 1,
        direction: 1,
        id: 1,
        isEmpty: false,
        isFocused: false,
        size: 50,
        tabs: [{ editorUid: -1, icon: '', id: 1, isDirty: false, isPreview: false, title: 'Top', uri: '/top.ts' }],
      },
      {
        activeTabId: 2,
        direction: 2,
        id: 2,
        isEmpty: false,
        isFocused: false,
        size: 25,
        tabs: [{ editorUid: -1, icon: '', id: 2, isDirty: false, isPreview: false, title: 'Middle', uri: '/middle.ts' }],
      },
      {
        activeTabId: 3,
        direction: 2,
        id: 3,
        isEmpty: false,
        isFocused: true,
        size: 25,
        tabs: [{ editorUid: -1, icon: '', id: 3, isDirty: false, isPreview: false, title: 'Bottom', uri: '/bottom.ts' }],
      },
    ],
  }
  const restoredLayout = TryRestoreLayout.tryRestoreLayout({ layout })

  expect(restoredLayout).toBeDefined()
  if (!restoredLayout) {
    throw new Error('Expected the saved split layout to restore')
  }

  const result = getMainAreaVirtualDom(restoredLayout)
  const nestedSegment = result.find((node) => node.className?.endsWith('-Segment'))

  expect(result[1].childCount).toBe(3)
  expect(nestedSegment?.childCount).toBe(3)
  expect(restoredLayout.groups.map((group) => group.size)).toStrictEqual([50, 25, 25])
  expect(result.some((node) => node.text === 'undefined')).toBe(false)
})

test('getMainAreaVirtualDom should render a sash corner for an aligned grid', () => {
  const layout: MainAreaLayout = {
    activeGroupId: 1,
    direction: 1,
    groups: [
      {
        activeTabId: -1,
        direction: 2,
        id: 1,
        isEmpty: true,
        isFocused: true,
        segmentId: 1,
        size: 25,
        tabs: [],
      },
      {
        activeTabId: -1,
        direction: 2,
        id: 2,
        isEmpty: true,
        isFocused: false,
        segmentId: 1,
        size: 25,
        tabs: [],
      },
      {
        activeTabId: -1,
        direction: 2,
        id: 3,
        isEmpty: true,
        isFocused: false,
        segmentId: 2,
        size: 25,
        tabs: [],
      },
      {
        activeTabId: -1,
        direction: 2,
        id: 4,
        isEmpty: true,
        isFocused: false,
        segmentId: 2,
        size: 25,
        tabs: [],
      },
    ],
  }

  const result = getMainAreaVirtualDom(layout)
  const sashCorner = result.find((node) => node.className === 'SashCorner')
  const nestedSegments = result.filter((node) => node.className?.endsWith('-Segment'))

  expect(sashCorner).toStrictEqual({
    childCount: 0,
    className: 'SashCorner',
    onPointerDown: DomEventListenerFunctions.HandleSashCornerPointerDown,
    role: 'none',
    type: VirtualDomElements.Button,
  })
  expect(result[1].childCount).toBe(4) // two nested segments, one sash, and the corner
  expect(nestedSegments.map((node) => node.childCount)).toStrictEqual([3, 3])
})

test('getMainAreaVirtualDom should handle empty groups array', () => {
  const layout: MainAreaLayout = {
    activeGroupId: -1,
    direction: 1,
    groups: [],
  }
  const result = getMainAreaVirtualDom(layout)

  expect(result).toHaveLength(2) // 1 (Main) + 1 (EditorGroupsContainer)
  expect(result[1]).toStrictEqual({
    childCount: 0,
    className: ClassNames.EDITOR_GROUPS_CONTAINER,
    'data-groupId': '',
    onContextMenu: DomEventListenerFunctions.HandleContextMenu,
    role: 'none',
    type: VirtualDomElements.Div,
  })
})

test('getMainAreaVirtualDom should render a drag overlay', () => {
  const layout: MainAreaLayout = {
    activeGroupId: -1,
    direction: 1,
    groups: [],
  }

  const result = getMainAreaVirtualDom(layout, {
    dragOverlay: {
      height: 300,
      width: 400,
      x: 0,
      y: 0,
    },
    splitButtonEnabled: false,
  })

  expect(result[0].childCount).toBe(2)
  expect(result[1].childCount).toBe(0)
  expect(result.at(-1)).toStrictEqual({
    childCount: 0,
    className: 'DragOverlay',
    type: VirtualDomElements.Div,
  })
})

test('getMainAreaVirtualDom should position sashes at one-third and two-thirds', () => {
  const layout: MainAreaLayout = {
    activeGroupId: 1,
    direction: 1,
    groups: [
      {
        activeTabId: -1,
        direction: 1,
        id: 1,
        isEmpty: true,
        isFocused: false,
        size: 33.333333,
        tabs: [],
      },
      {
        activeTabId: -1,
        direction: 1,
        id: 2,
        isEmpty: true,
        isFocused: false,
        size: 33.333333,
        tabs: [],
      },
      {
        activeTabId: -1,
        direction: 1,
        id: 3,
        isEmpty: true,
        isFocused: false,
        size: 33.333334,
        tabs: [],
      },
    ],
  }

  const result = getMainAreaVirtualDom(layout)

  const sashNodes = result.filter((node) => node.className === 'Sash SashVertical')
  expect(sashNodes).toHaveLength(2)
  expect(sashNodes[0]['data-sashId']).toBe('1:2')
  expect(sashNodes[1]['data-sashId']).toBe('2:3')
})

test('getMainAreaVirtualDom should render horizontal sashes without inline styles', () => {
  const layout: MainAreaLayout = {
    activeGroupId: 1,
    direction: 1,
    groups: [
      {
        activeTabId: -1,
        direction: 1,
        id: 1,
        isEmpty: true,
        isFocused: false,
        size: 33.333333,
        tabs: [],
      },
      {
        activeTabId: -1,
        direction: 1,
        id: 2,
        isEmpty: true,
        isFocused: false,
        size: 33.333333,
        tabs: [],
      },
      {
        activeTabId: -1,
        direction: 1,
        id: 3,
        isEmpty: true,
        isFocused: false,
        size: 33.333334,
        tabs: [],
      },
    ],
  }

  const result = getMainAreaVirtualDom(layout, { splitButtonEnabled: false })

  const sashNodes = result.filter((node) => node.className === 'Sash SashVertical')
  expect(sashNodes).toHaveLength(2)
  expect(sashNodes[0].style).toBeUndefined()
  expect(sashNodes[1].style).toBeUndefined()
})
