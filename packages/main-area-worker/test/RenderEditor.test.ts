import { expect, test } from '@jest/globals'
import { VirtualDomElements, text } from '@lvce-editor/virtual-dom-worker'
import type { Tab } from '../src/parts/Tab/Tab.ts'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { renderEditor } from '../src/parts/RenderEditor/RenderEditor.ts'

test('renderEditor should return empty editor container for undefined tab', () => {
  const result = renderEditor(undefined)

  expect(result).toStrictEqual([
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

test('renderEditor should return custom editor structure', () => {
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'Custom Tab',
  }
  const result = renderEditor(tab)

  // Custom editors without a loaded loading state render as text content
  expect(result).toStrictEqual([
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

test('renderEditor should return text editor structure with content', () => {
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'Test File',
  }
  const result = renderEditor(tab)

  expect(result).toStrictEqual([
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

test('renderEditor should handle text editor with empty content', () => {
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'Empty File',
  }
  const result = renderEditor(tab)

  expect(result).toHaveLength(3)
  expect(result[2].text).toBe('')
})

test('renderEditor should handle text editor with undefined content', () => {
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'Undefined File',
  }
  const result = renderEditor(tab)

  expect(result).toHaveLength(3)
  expect(result[2].text).toBe('')
})

test.each([
  [undefined, 'Loading...'],
  ['file:///workspace/file.txt', 'Loading...'],
  ['heapnapshot-strings:///file%3A%2F%2F%2Fworkspace%2Ftest.heapsnapshot.json', 'Loading Heapsnapshot Strings'],
  ['heapnapshot-strings:///file/workspace/test.heapsnapshot.json', 'Loading Heapsnapshot Strings'],
])('renderEditor should show the loading message for %s', (uri, message) => {
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    loadingState: 2,
    title: 'Loading File',
    uri,
  }
  const result = renderEditor(tab)

  expect(result).toStrictEqual([
    {
      childCount: 1,
      className: 'TextEditor TextEditor--loading',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 2,
      className: 'EditorContent EditorContent--loading',
      type: VirtualDomElements.Div,
    },
    {
      ariaHidden: true,
      childCount: 0,
      className: 'MaskIcon MaskIconProgress EditorLoadingIcon',
      type: VirtualDomElements.Div,
    },
    text(message),
  ])
})

test('renderEditor should show a binary file placeholder', () => {
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    loadingState: 4,
    title: 'archive.zip',
  }

  expect(renderEditor(tab)).toStrictEqual([
    {
      childCount: 1,
      className: 'TextEditor TextEditorError TextEditorBinary',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 2,
      className: 'EditorContent EditorContentError EditorContentBinary',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      type: VirtualDomElements.P,
    },
    text('The file is not displayed in the text editor because its contents are binary.'),
    {
      childCount: 1,
      className: 'Button ButtonSecondary',
      'data-action': 'open-in-text-editor',
      name: 'open-in-text-editor',
      onClick: DomEventListenerFunctions.HandleClickAction,
      type: VirtualDomElements.Button,
    },
    text('Reopen with Text Editor'),
  ])
})

test('renderEditor should show a large file warning', () => {
  const tab: Tab = {
    editorUid: -1,
    fileSize: 84.39 * 1024 * 1024,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    loadingState: 6,
    title: 'large.txt',
  }

  const result = renderEditor(tab)
  expect(result.map((node) => node.text).filter(Boolean)).toStrictEqual([
    'The file is not displayed in the text editor because it is very large (84.39 MB).',
    'Open Anyway',
    'Configure Limit',
  ])
  expect(result).toContainEqual(expect.objectContaining({ 'data-action': 'open-large-file' }))
  expect(result).toContainEqual(expect.objectContaining({ 'data-action': 'configure-large-file-limit' }))
})

test('renderEditor should show error state', () => {
  const tab: Tab = {
    editorUid: -1,
    errorMessage: 'File not found',
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    loadingState: 5,
    title: 'Error File',
  }
  const result = renderEditor(tab)

  expect(result).toStrictEqual([
    {
      childCount: 1,
      className: 'TextEditor TextEditorError',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 2,
      className: 'EditorContent EditorContentError',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      type: VirtualDomElements.P,
    },
    text('Error: File not found'),
    {
      childCount: 1,
      className: 'Button ButtonSecondary',
      'data-action': 'retry-open',
      name: 'retry-open',
      onClick: DomEventListenerFunctions.HandleClickAction,
      type: VirtualDomElements.Button,
    },
    text('Retry'),
  ])
})

test('renderEditor should show content when loadingState is loaded', () => {
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    loadingState: 3,
    title: 'Loaded File',
  }
  const result = renderEditor(tab)

  expect(result).toStrictEqual([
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

test('renderEditor should show content when loadingState is idle', () => {
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    loadingState: 1,
    title: 'Idle File',
  }
  const result = renderEditor(tab)

  expect(result).toStrictEqual([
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

test('renderEditor should show error state even when content exists', () => {
  const tab: Tab = {
    editorUid: -1,
    errorMessage: 'Permission denied',
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    loadingState: 5,
    title: 'Error File',
  }
  const result = renderEditor(tab)

  expect(result[3]).toStrictEqual(text('Error: Permission denied'))
})
