import { expect, test } from '@jest/globals'
import * as EditorSplitDirection from '../src/parts/EditorSplitDirection/EditorSplitDirection.ts'
import { getOverlay } from '../src/parts/GetOverlay/GetOverlay.ts'

test('getOverlay should cover the full area when there is no split', () => {
  expect(getOverlay(10, 20, 800, 600, EditorSplitDirection.None)).toStrictEqual({
    height: 600,
    splitDirection: EditorSplitDirection.None,
    width: 800,
    x: 10,
    y: 20,
  })
})

test('getOverlay should cover the top half', () => {
  expect(getOverlay(10, 20, 800, 600, EditorSplitDirection.Up)).toStrictEqual({
    height: 300,
    splitDirection: EditorSplitDirection.Up,
    width: 800,
    x: 10,
    y: 20,
  })
})

test('getOverlay should cover the bottom half', () => {
  expect(getOverlay(10, 20, 800, 600, EditorSplitDirection.Down)).toStrictEqual({
    height: 300,
    splitDirection: EditorSplitDirection.Down,
    width: 800,
    x: 10,
    y: 320,
  })
})

test('getOverlay should cover the left half', () => {
  expect(getOverlay(10, 20, 800, 600, EditorSplitDirection.Left)).toStrictEqual({
    height: 600,
    splitDirection: EditorSplitDirection.Left,
    width: 400,
    x: 10,
    y: 20,
  })
})

test('getOverlay should cover the right half', () => {
  expect(getOverlay(10, 20, 800, 600, EditorSplitDirection.Right)).toStrictEqual({
    height: 600,
    splitDirection: EditorSplitDirection.Right,
    width: 400,
    x: 410,
    y: 20,
  })
})

test('getOverlay should preserve fractional dimensions for the top half', () => {
  expect(getOverlay(3, 7, 801, 601, EditorSplitDirection.Up)).toStrictEqual({
    height: 300.5,
    splitDirection: EditorSplitDirection.Up,
    width: 801,
    x: 3,
    y: 7,
  })
})

test('getOverlay should preserve fractional dimensions for the bottom half', () => {
  expect(getOverlay(3, 7, 801, 601, EditorSplitDirection.Down)).toStrictEqual({
    height: 300.5,
    splitDirection: EditorSplitDirection.Down,
    width: 801,
    x: 3,
    y: 307.5,
  })
})

test('getOverlay should preserve fractional dimensions for the left half', () => {
  expect(getOverlay(3, 7, 801, 601, EditorSplitDirection.Left)).toStrictEqual({
    height: 601,
    splitDirection: EditorSplitDirection.Left,
    width: 400.5,
    x: 3,
    y: 7,
  })
})

test('getOverlay should preserve fractional dimensions for the right half', () => {
  expect(getOverlay(3, 7, 801, 601, EditorSplitDirection.Right)).toStrictEqual({
    height: 601,
    splitDirection: EditorSplitDirection.Right,
    width: 400.5,
    x: 403.5,
    y: 7,
  })
})

test('getOverlay should preserve a zero-sized area', () => {
  expect(getOverlay(3, 7, 0, 0, EditorSplitDirection.None)).toStrictEqual({
    height: 0,
    splitDirection: EditorSplitDirection.None,
    width: 0,
    x: 3,
    y: 7,
  })
})

test('getOverlay should offset the lower overlay from a negative origin', () => {
  expect(getOverlay(-20, -10, 200, 100, EditorSplitDirection.Down)).toStrictEqual({
    height: 50,
    splitDirection: EditorSplitDirection.Down,
    width: 200,
    x: -20,
    y: 40,
  })
})
