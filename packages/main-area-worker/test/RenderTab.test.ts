import { expect, test } from '@jest/globals'
import { VirtualDomElements, text } from '@lvce-editor/virtual-dom-worker'
import type { Tab } from '../src/parts/Tab/Tab.ts'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { renderTab } from '../src/parts/RenderTab/RenderTab.ts'

test('renderTab should return correct structure for clean tab', () => {
  const tab: Tab = {
    editorUid: -1,
    errorMessage: '',
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    language: '',
    loadingState: 1,
    title: 'Test File',
    uri: '/path/to/Test File',
  }
  const result = renderTab(tab, false, 0, 0)

  expect(result).toStrictEqual([
    {
      'aria-selected': false,
      childCount: 3,
      className: 'MainTab',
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
      tabIndex: -1,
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
  ])
})

test('renderTab should reserve the file icon slot before the icon is loaded', () => {
  const tab: Tab = {
    editorUid: -1,
    errorMessage: '',
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    language: '',
    loadingState: 1,
    title: 'Test File',
    uri: '/path/to/Test File',
  }

  const result = renderTab(tab, false, 0, 0)

  expect(result[0].childCount).toBe(3)
  expect(result[1]).toStrictEqual({
    childCount: 0,
    className: 'TabIcon',
    role: 'none',
    type: VirtualDomElements.Div,
  })
  expect(result.some((node) => node.className === 'TabIcon' && node.type === VirtualDomElements.Img)).toBe(false)
})

test('renderTab should render a white drop indicator before the tab', () => {
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'Test File',
    uri: '/path/to/Test File',
  }

  const result = renderTab(tab, false, 0, 0, 'before')

  expect(result[0].style).toBe('box-shadow:inset 2px 0 0 white;')
})

test('renderTab should render a white drop indicator after the tab', () => {
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'Test File',
    uri: '/path/to/Test File',
  }

  const result = renderTab(tab, false, 0, 0, 'after')

  expect(result[0].style).toBe('box-shadow:inset -2px 0 0 white;')
})

test('renderTab should use the extensions mask icon for running extensions', () => {
  const tab: Tab = {
    editorUid: -1,
    errorMessage: '',
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    language: '',
    loadingState: 1,
    title: 'Running Extensions',
    uri: 'running-extensions://',
  }

  const result = renderTab(tab, true, 0, 0)

  expect(result[1]).toStrictEqual({
    childCount: 1,
    className: 'TabIcon',
    role: 'none',
    type: VirtualDomElements.Div,
  })
  expect(result[2]).toStrictEqual({
    childCount: 0,
    className: 'MaskIcon MaskIconExtensions',
    type: VirtualDomElements.Div,
  })
})

test('renderTab should use the debug mask icon for Process Explorer tabs without a tab icon', () => {
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'Process Explorer',
    uri: 'process-explorer://main',
  }

  const result = renderTab(tab, true, 0, 0)

  expect(result[0].childCount).toBe(3)
  expect(result[1]).toStrictEqual({
    childCount: 1,
    className: 'TabIcon',
    role: 'none',
    type: VirtualDomElements.Div,
  })
  expect(result[2]).toStrictEqual({
    childCount: 0,
    className: 'MaskIcon MaskIconDebugAlt2',
    type: VirtualDomElements.Div,
  })
})

test('renderTab should use the debug mask icon for Workers tabs', () => {
  const tab: Tab = {
    editorUid: -1,
    icon: 'MaskIconDebugAlt2',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'Workers',
    uri: 'workers:///1',
  }

  const result = renderTab(tab, true, 0, 0)

  expect(result[1]).toStrictEqual({
    childCount: 1,
    className: 'TabIcon',
    role: 'none',
    type: VirtualDomElements.Div,
  })
  expect(result[2]).toStrictEqual({
    childCount: 0,
    className: 'MaskIcon MaskIconDebugAlt2',
    type: VirtualDomElements.Div,
  })
})

test('renderTab should use the search mask icon for search editors', () => {
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'Search',
    uri: 'search-editor://42-123/Search',
  }

  const result = renderTab(tab, true, 0, 0)

  expect(result[1]).toStrictEqual({
    childCount: 1,
    className: 'TabIcon',
    role: 'none',
    type: VirtualDomElements.Div,
  })
  expect(result[2]).toStrictEqual({
    childCount: 0,
    className: 'MaskIcon MaskIconSearch',
    type: VirtualDomElements.Div,
  })
})

test('renderTab should show dirty indicator for dirty tab', () => {
  const tab: Tab = {
    editorUid: -1,
    errorMessage: '',
    icon: '',
    id: 1,
    isDirty: true,
    isPreview: false,
    language: '',
    loadingState: 1,
    title: 'Test File',
    uri: '/path/to/Test File',
  }
  const result = renderTab(tab, false, 0, 0)

  expect(result).toStrictEqual([
    {
      'aria-selected': false,
      childCount: 3,
      className: 'MainTab MainTabModified',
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
      tabIndex: -1,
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
      className: 'MaskIcon MaskIconCircleFilled',
      type: VirtualDomElements.Div,
    },
  ])
})

test('renderTab should handle empty title', () => {
  const tab: Tab = {
    editorUid: -1,
    errorMessage: '',
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    language: '',
    loadingState: 1,
    title: '',
    uri: '/path/to/file',
  }
  const result = renderTab(tab, false, 0, 0)

  expect(result[3].text).toBe('')
})

test('renderTab should put the active tab in the keyboard tab sequence', () => {
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'Test File',
  }

  const result = renderTab(tab, true, 0, 0)

  expect(result[0].tabIndex).toBe(0)
})

test('renderTab should handle dirty tab with empty title', () => {
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: true,
    isPreview: false,
    title: '',
    uri: '/path/to/file',
  }
  const result = renderTab(tab, false, 0, 0)

  expect(result[3].text).toBe('')
  expect(result[5].className).toBe('MaskIcon MaskIconCircleFilled')
})

test('renderTab should use title as fallback when path is undefined', () => {
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'Untitled',
  }
  const result = renderTab(tab, false, 0, 0)

  expect(result[0].title).toBe('Untitled')
})

test('renderTab should prefer uriTitle for the tab tooltip', () => {
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'file.md',
    uri: 'file:///home/user/file.md',
    uriTitle: '~/file.md',
  }
  const result = renderTab(tab, false, 0, 0)

  expect(result[0].title).toBe('~/file.md')
  expect(result[3].text).toBe('file.md')
})

test('renderTab should add preview class for preview tabs', () => {
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: true,
    title: 'Preview File',
    uri: '/path/to/preview',
  }
  const result = renderTab(tab, false, 0, 0)

  expect(result[0].className).toBe('MainTab MainTabPreview')
})

test('renderTab should use the built-in keyboard icon for the Keyboard Shortcuts tab', () => {
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'Keyboard Shortcuts',
    uri: 'app://keybindings',
  }
  const result = renderTab(tab, false, 0, 0)

  expect(result[1]).toStrictEqual({
    childCount: 1,
    className: 'TabIcon',
    role: 'none',
    type: VirtualDomElements.Div,
  })
  expect(result[2]).toStrictEqual({
    childCount: 0,
    className: 'MaskIcon MaskIconRecordKey',
    type: VirtualDomElements.Div,
  })
})

test('renderTab should use the built-in extensions icon for extension detail tabs', () => {
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'builtin.theme-ayu',
    uri: 'extension-detail:///builtin.theme-ayu',
  }
  const result = renderTab(tab, false, 0, 0)

  expect(result[1]).toStrictEqual({
    childCount: 1,
    className: 'TabIcon',
    role: 'none',
    type: VirtualDomElements.Div,
  })
  expect(result[2]).toStrictEqual({
    childCount: 0,
    className: 'MaskIcon MaskIconExtensions',
    type: VirtualDomElements.Div,
  })
})

test('renderTab should strike through and label tabs whose file was deleted', () => {
  const tab: Tab = {
    editorUid: 41,
    icon: '',
    id: 1,
    isDeleted: true,
    isDirty: false,
    isPreview: false,
    loadingState: 3,
    title: 'deleted.ts',
    uri: '/workspace/deleted.ts',
  }
  const result = renderTab(tab, false, 0, 0)

  expect(result[0]).toMatchObject({ className: 'MainTab MainTabDeleted', title: '/workspace/deleted.ts' })
  expect(result[3]).toStrictEqual(text('deleted.ts (Deleted)'))
})
