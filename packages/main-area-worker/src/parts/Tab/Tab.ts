import type { EditorActions } from '../EditorActions/EditorActions.ts'
import type { EditorInput } from '../EditorInput/EditorInput.ts'
import type { LoadingState } from '../LoadingState/LoadingState.ts'

export interface Tab {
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
}
