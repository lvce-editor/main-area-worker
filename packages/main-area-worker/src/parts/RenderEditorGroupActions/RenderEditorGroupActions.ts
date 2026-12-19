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

const getEditorActionsUid = (tab: Tab | undefined): number => {
  const editorActions = tab?.editorActions
  // The actions root is disposed together with its editor, so only reference the root of the current editor.
  if (!tab || !editorActions || editorActions.editorUid !== tab.editorUid || tab.editorUid === -1) {
    return 0
  }
  return editorActions.uid
}

export const renderEditorGroupActions = (group: EditorGroup, groupIndex: number, splitButtonEnabled: boolean): readonly VirtualDomNode[] => {
  const activeTab = group.tabs.find((tab: Tab) => tab.id === group.activeTabId)
  const showTogglePreview = isHtmlFile(activeTab)
  const editorActionsUid = getEditorActionsUid(activeTab)

  if (!splitButtonEnabled && !showTogglePreview && !editorActionsUid) {
    return []
  }

  const buttons: VirtualDomNode[] = []
  let childCount = 0

  if (editorActionsUid) {
    // The active editor renders its own actions, like the diff editor's toggles.
    buttons.push({
      childCount: 0,
      type: VirtualDomElements.Reference,
      uid: editorActionsUid,
    })
    childCount++
  }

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
    childCount++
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
    childCount++
  }

  return [
    {
      childCount,
      className: ClassNames.EditorGroupActions,
      role: AriaRoles.ToolBar,
      type: VirtualDomElements.Div,
    },
    ...buttons,
  ]
}
