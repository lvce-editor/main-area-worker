import { expect, test } from '@jest/globals'
import { VirtualDomElements, text } from '@lvce-editor/virtual-dom-worker'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { renderError } from '../src/parts/RenderEditor/RenderError/RenderError.ts'

test('renderError returns error state virtual dom nodes', () => {
  const errorMessage = 'Test error message'
  const result = renderError(errorMessage)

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
    text(`Error: ${errorMessage}`),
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

test('renderError handles empty error message', () => {
  const result = renderError('')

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
    text('Error: '),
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

test('renderError handles multiline error message', () => {
  const errorMessage = 'Line 1\nLine 2\nLine 3'
  const result = renderError(errorMessage)

  expect(result[3]).toStrictEqual(text(`Error: ${errorMessage}`))
})
