import { type VirtualDomNode, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'

const dirtyIconNode: VirtualDomNode = {
  childCount: 0,
  className: ClassNames.MaskIconCircleFilled,
  type: VirtualDomElements.Div,
}

const closeIconNode: VirtualDomNode = {
  childCount: 0,
  className: ClassNames.MaskIconClose,
  type: VirtualDomElements.Div,
}

const pinIconNode: VirtualDomNode = {
  childCount: 0,
  className: ClassNames.MaskIconPinned,
  type: VirtualDomElements.Div,
}

// A pinned tab replaces its close button with an unpin button that shows the pin glyph.
const renderUnpinButton = (tabIndex: number, groupIndex: number): readonly VirtualDomNode[] => {
  return [
    {
      'aria-label': 'Unpin',
      childCount: 1,
      className: ClassNames.EditorTabCloseButton,
      'data-groupIndex': groupIndex,
      'data-index': tabIndex,
      onClick: DomEventListenerFunctions.HandleClickUnpinTab,
      onMouseDown: DomEventListenerFunctions.HandleCloseButtonMouseDown,
      type: VirtualDomElements.Button,
    },
    pinIconNode,
  ]
}

export const renderTabActions = (isDirty: boolean, tabIndex: number, groupIndex: number, isPinned = false): readonly VirtualDomNode[] => {
  if (isPinned) {
    return renderUnpinButton(tabIndex, groupIndex)
  }
  if (isDirty) {
    return [
      {
        'aria-label': 'Close',
        childCount: 1,
        className: ClassNames.EditorTabCloseButton,
        'data-groupIndex': groupIndex,
        'data-index': tabIndex,
        onClick: DomEventListenerFunctions.HandleClickClose,
        onMouseDown: DomEventListenerFunctions.HandleCloseButtonMouseDown,
        type: VirtualDomElements.Button,
      },
      dirtyIconNode,
    ]
  }

  return [
    {
      'aria-label': 'Close',
      childCount: 1,
      className: ClassNames.EditorTabCloseButton,
      'data-groupIndex': groupIndex,
      'data-index': tabIndex,
      onClick: DomEventListenerFunctions.HandleClickClose,
      onMouseDown: DomEventListenerFunctions.HandleCloseButtonMouseDown,
      type: VirtualDomElements.Button,
    },
    closeIconNode,
  ]
}
