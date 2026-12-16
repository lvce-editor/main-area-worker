import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'

const isInsideMainArea = (state: MainAreaState, eventX: number | undefined, eventY: number | undefined): boolean => {
  if (eventX === undefined || eventY === undefined) {
    return false
  }
  const { height, width, x, y } = state
  return eventX > x && eventX < x + width && eventY > y && eventY < y + height
}

export const handleDragLeave = (state: MainAreaState, eventX?: number, eventY?: number): MainAreaState => {
  const { dragOverlay, tabDropIndicator } = state
  if (!dragOverlay && !tabDropIndicator) {
    return state
  }
  // dragleave bubbles from every child element the pointer crosses
  // (tabs, editor rows, tokens). Keep the highlight while the pointer
  // is still inside the main area, otherwise it flickers.
  if (isInsideMainArea(state, eventX, eventY)) {
    return state
  }
  return {
    ...state,
    dragOverlay: undefined,
    tabDropIndicator: undefined,
  }
}
