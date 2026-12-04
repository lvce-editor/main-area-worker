import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'

export const resize = (state: MainAreaState, dimensions: Partial<MainAreaState>): MainAreaState => {
  return {
    ...state,
    ...dimensions,
  }
}
