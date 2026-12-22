import { expect, test } from '@jest/globals'
import { VirtualDomElements, text } from '@lvce-editor/virtual-dom-worker'
import { renderLoading } from '../src/parts/RenderEditor/RenderLoading/RenderLoading.ts'

test('renderLoading returns loading state virtual dom nodes', () => {
  const result = renderLoading('Loading file')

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
    text('Loading file'),
  ])
})
