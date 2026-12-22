import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { EditorGroup } from '../src/parts/MainAreaState/MainAreaState.ts'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import * as MainStrings from '../src/parts/MainStrings/MainStrings.ts'
import { renderEmptyEditorGroup } from '../src/parts/RenderEmptyEditorGroup/RenderEmptyEditorGroup.ts'

test('renderEmptyEditorGroup should return empty group and close button', () => {
  const group: EditorGroup = {
    activeTabId: -1,
    direction: 1,
    id: 1,
    isEmpty: true,
    isFocused: false,
    size: 100,
    tabs: [],
  }

  const result = renderEmptyEditorGroup(group, 0)

  expect(result).toStrictEqual([
    {
      childCount: 2,
      className: `${ClassNames.EditorGroupEmpty} EditorGroup-1`,
      'data-groupId': '1',
      onContextMenu: DomEventListenerFunctions.HandleContextMenu,
      onFocus: DomEventListenerFunctions.HandleFocus,
      tabIndex: 0,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.EmptyGroupHeader,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.EmptyGroupCloseButton,
      'data-groupId': '1',
      name: 'close-group',
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: MainStrings.closeEditorGroup(),
      type: VirtualDomElements.Button,
    },
    {
      childCount: 0,
      className: ClassNames.MaskIconClose,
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

test('renderEmptyEditorGroup should expose a unique group class for CSS targeting', () => {
  const group: EditorGroup = {
    activeTabId: -1,
    direction: 1,
    id: 2,
    isEmpty: true,
    isFocused: false,
    size: 50,
    tabs: [],
  }

  const result = renderEmptyEditorGroup(group, 0)

  expect(result[0]).toStrictEqual({
    childCount: 2,
    className: `${ClassNames.EditorGroupEmpty} EditorGroup-2`,
    'data-groupId': '2',
    onContextMenu: DomEventListenerFunctions.HandleContextMenu,
    onFocus: DomEventListenerFunctions.HandleFocus,
    tabIndex: 0,
    type: VirtualDomElements.Div,
  })
})
