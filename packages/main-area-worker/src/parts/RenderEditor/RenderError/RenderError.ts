import { i18nString } from '@lvce-editor/i18n'
import { type VirtualDomNode, mergeClassNames, text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import * as InputName from '../../InputName/InputName.ts'
import * as MainStrings from '../../MainStrings/MainStrings.ts'
import { EditorErrorMessage } from '../../UiStrings/UiStrings.ts'

const textEditorErrorNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.TextEditorError,
  type: VirtualDomElements.Div,
}

const editorContentErrorNode: VirtualDomNode = {
  childCount: 2,
  className: ClassNames.EditorContentError,
  type: VirtualDomElements.Div,
}

const paragraphNode: VirtualDomNode = {
  childCount: 1,
  type: VirtualDomElements.P,
}

const retryButtonNode: VirtualDomNode = {
  childCount: 1,
  className: mergeClassNames(ClassNames.Button, ClassNames.ButtonSecondary),
  'data-action': InputName.RetryOpen,
  name: InputName.RetryOpen,
  onClick: DomEventListenerFunctions.HandleClickAction,
  type: VirtualDomElements.Button,
}

export const renderError = (errorMessage: string): readonly VirtualDomNode[] => {
  return [
    textEditorErrorNode,
    editorContentErrorNode,
    paragraphNode,
    text(i18nString(EditorErrorMessage).replace('{message}', () => errorMessage)),
    retryButtonNode,
    text(MainStrings.retry()),
  ]
}
