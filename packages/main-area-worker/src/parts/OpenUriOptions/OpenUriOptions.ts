import type { CursorPosition } from '../CursorPosition/CursorPosition.ts'

export interface OpenUriOptions {
  readonly focus?: boolean
  readonly icon?: string
  readonly initialCursorPosition?: CursorPosition
  readonly preview?: boolean
  readonly reuseExisting?: boolean
  readonly selections?: ArrayLike<number>
  readonly shouldFocus?: boolean
  readonly uri: string
}
