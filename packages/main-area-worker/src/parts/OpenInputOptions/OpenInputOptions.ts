import type { CursorPosition } from '../CursorPosition/CursorPosition.ts'
import type { EditorInput } from '../EditorInput/EditorInput.ts'

export interface OpenInputOptions {
  readonly args?: readonly unknown[]
  readonly editorInput: EditorInput
  readonly focus: boolean
  readonly forceOpen?: boolean
  readonly icon?: string
  readonly initialCursorPosition?: CursorPosition
  readonly preview?: boolean
  readonly reuseExisting?: boolean
  // Tab label. Without it, the label is derived from the editor input.
  readonly title?: string
}
