import type { CursorPosition } from '../CursorPosition/CursorPosition.ts'

export interface OpenUriOptions {
  readonly focus?: boolean
  readonly icon?: string
  readonly initialCursorPosition?: CursorPosition
  readonly preview?: boolean
  readonly reuseExisting?: boolean
  readonly selections?: ArrayLike<number>
  readonly shouldFocus?: boolean
  // Tab label. Without it, the label is derived from the uri.
  readonly title?: string
  readonly uri: string
}
