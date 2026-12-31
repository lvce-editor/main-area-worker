import type { EditorActions } from '../EditorActions/EditorActions.ts'
import type { EditorInput } from '../EditorInput/EditorInput.ts'
import type { LoadingState } from '../LoadingState/LoadingState.ts'

export interface Tab {
  // Set by the opener of the tab (openUri, setTabIcon). It takes precedence over the icon of the icon theme.
  readonly customIcon?: string
  readonly editorActions?: EditorActions
  readonly editorInput?: EditorInput
  readonly editorUid: number
  readonly errorMessage?: string
  readonly fileSize?: number
  readonly icon: string
  readonly id: number
  readonly isDeleted?: boolean
  readonly isDirty: boolean
  readonly isPinned?: boolean
  readonly isPreview: boolean
  readonly language?: string
  readonly largeFileLimit?: number
  readonly loadingState?: LoadingState
  readonly terminal?: boolean
  readonly title: string
  readonly uri?: string
  readonly uriTitle?: string
  // The viewlet that shows the editor input, undefined until it has been resolved.
  readonly viewletModuleId?: string
}
