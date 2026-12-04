import { i18nString } from '@lvce-editor/i18n'
import { AriaRoles, text, type VirtualDomNode, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { EditorGroup, Tab } from '../MainAreaState/MainAreaState.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import * as InputName from '../InputName/InputName.ts'
import { isHtmlFile } from '../IsHtmlFile/IsHtmlFile.ts'
import * as MainStrings from '../MainStrings/MainStrings.ts'
import { PreviewAction, SplitActionText } from '../UiStrings/UiStrings.ts'

const previewIconNode: VirtualDomNode = {
  childCount: 0,
  className: ClassNames.MaskIconPreview,
  type: VirtualDomElements.Div,
}

export const renderEditorGroupActions = (group: EditorGroup, groupIndex: number, splitButtonEnabled: boolean): readonly VirtualDomNode[] => {
  const activeTab = group.tabs.find((tab: Tab) => tab.id === group.activeTabId)
  const showTogglePreview = isHtmlFile(activeTab)

  if (!splitButtonEnabled && !showTogglePreview) {
    return []
  }

  const buttons: VirtualDomNode[] = []

  if (showTogglePreview) {
    buttons.push(
      {
        ariaLabel: i18nString(PreviewAction),
        childCount: 1,
        className: ClassNames.IconButton,
        'data-action': InputName.TogglePreview,
        'data-groupId': String(group.id),
        name: InputName.TogglePreview,
        onClick: DomEventListenerFunctions.HandleClickAction,
        title: MainStrings.togglePreview(),
        type: VirtualDomElements.Button,
      },
      previewIconNode,
    )
  }

  if (splitButtonEnabled) {
    buttons.push(
      {
        childCount: 1,
        className: ClassNames.SplitEditorGroupButton,
        'data-action': InputName.SplitRight,
        'data-groupId': String(group.id),
        name: InputName.SplitRight,
        onClick: DomEventListenerFunctions.HandleClickAction,
        title: MainStrings.splitEditorGroup(),
        type: VirtualDomElements.Button,
      },
      text(i18nString(SplitActionText)),
    )
  }

  return [
    {
      childCount: buttons.length / 2, // Each button has 2 nodes (button + text)
      className: ClassNames.EditorGroupActions,
      role: AriaRoles.ToolBar,
      type: VirtualDomElements.Div,
    },
    ...buttons,
  ]
}
