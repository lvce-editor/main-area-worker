import { type VirtualDomNode, mergeClassNames, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { EditorGroup, TabDropIndicator } from '../MainAreaState/MainAreaState.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getEditorGroupClassName } from '../GetEditorGroupClassName/GetEditorGroupClassName.ts'
import { renderEditor } from '../RenderEditor/RenderEditor.ts'
import { renderEditorGroupHeader } from '../RenderEditorGroupHeader/RenderEditorGroupHeader.ts'
import { renderEmptyEditorGroup } from '../RenderEmptyEditorGroup/RenderEmptyEditorGroup.ts'

const editorContainerNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.EditorContainer,
  type: VirtualDomElements.Div,
}

export const renderEditorGroup = (
  group: EditorGroup,
  groupIndex: number,
  {
    closeButtonEnabled = true,
    splitButtonEnabled = false,
    tabDropIndicator,
  }: { readonly splitButtonEnabled?: boolean; readonly closeButtonEnabled?: boolean; readonly tabDropIndicator?: TabDropIndicator } = {},
): readonly VirtualDomNode[] => {
  const activeTab = group.tabs.find((tab) => tab.id === group.activeTabId)
  const hasTabs = group.tabs.length > 0
  const hasEmptyGroupCloseButton = !hasTabs

  if (hasEmptyGroupCloseButton) {
    return renderEmptyEditorGroup(group, groupIndex, closeButtonEnabled)
  }

  return [
    {
      childCount: 2,
      className: mergeClassNames(ClassNames.EditorGroup, getEditorGroupClassName(group.id)),
      'data-groupId': String(group.id),
      onMouseDown: DomEventListenerFunctions.HandleGroupMouseDown,
      type: VirtualDomElements.Div,
    },
    ...renderEditorGroupHeader(group, groupIndex, splitButtonEnabled, tabDropIndicator),
    group.paintHold ? { ...editorContainerNode, inert: true } : editorContainerNode,
    ...renderEditor(group.paintHold?.tab ?? activeTab),
  ]
}
