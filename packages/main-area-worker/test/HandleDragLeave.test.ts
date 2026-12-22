import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleDragLeave } from '../src/parts/HandleDragLeave/HandleDragLeave.ts'

test('handleDragLeave should return the same state when no overlay is visible', () => {
  const state = createDefaultState()
  expect(handleDragLeave(state)).toBe(state)
})

test('handleDragLeave should hide the overlay', () => {
  const state = {
    ...createDefaultState(),
    dragOverlay: {
      height: 300,
      width: 400,
      x: 0,
      y: 0,
    },
  }
  expect(handleDragLeave(state)).toStrictEqual({
    ...state,
    dragOverlay: undefined,
    tabDropIndicator: undefined,
  })
})

test('handleDragLeave should preserve unrelated main area state when cancelling a drag', () => {
  const state = {
    ...createDefaultState(),
    dragOverlay: {
      height: 150,
      width: 200,
      x: 200,
      y: 150,
    },
    height: 300,
    uid: 42,
    width: 400,
  }

  expect(handleDragLeave(state)).toStrictEqual({
    ...state,
    dragOverlay: undefined,
    tabDropIndicator: undefined,
  })
})

test('handleDragLeave should make a second drag cancellation a no-op', () => {
  const state = {
    ...createDefaultState(),
    dragOverlay: {
      height: 150,
      width: 200,
      x: 0,
      y: 0,
    },
  }

  const cancelledState = handleDragLeave(state)

  expect(handleDragLeave(cancelledState)).toBe(cancelledState)
})

test('handleDragLeave should clear a tab drop indicator', () => {
  const state = {
    ...createDefaultState(),
    tabDropIndicator: { groupId: 1, index: 2 },
  }

  expect(handleDragLeave(state)).toStrictEqual({
    ...state,
    dragOverlay: undefined,
    tabDropIndicator: undefined,
  })
})

test('handleDragLeave should keep the overlay when the pointer moves between child elements inside the main area', () => {
  const state = {
    ...createDefaultState(),
    dragOverlay: {
      height: 150,
      width: 200,
      x: 200,
      y: 150,
    },
    height: 300,
    width: 400,
    x: 50,
    y: 30,
  }

  expect(handleDragLeave(state, 250, 200)).toBe(state)
})

test('handleDragLeave should keep the tab drop indicator when the pointer moves between tabs', () => {
  const state = {
    ...createDefaultState(),
    height: 300,
    tabDropIndicator: { groupId: 1, index: 2 },
    width: 400,
    x: 50,
    y: 30,
  }

  expect(handleDragLeave(state, 100, 40)).toBe(state)
})

test.each([
  [49, 200],
  [50, 200],
  [450, 200],
  [451, 200],
  [250, 29],
  [250, 30],
  [250, 330],
  [250, 331],
  [0, 0],
])('handleDragLeave should hide the overlay when the pointer leaves the main area at %d,%d', (eventX, eventY) => {
  const state = {
    ...createDefaultState(),
    dragOverlay: {
      height: 150,
      width: 200,
      x: 200,
      y: 150,
    },
    height: 300,
    width: 400,
    x: 50,
    y: 30,
  }

  expect(handleDragLeave(state, eventX, eventY)).toStrictEqual({
    ...state,
    dragOverlay: undefined,
    tabDropIndicator: undefined,
  })
})
