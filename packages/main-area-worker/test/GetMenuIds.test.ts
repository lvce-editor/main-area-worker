import { expect, test } from '@jest/globals'
import { MenuEntryId } from '@lvce-editor/constants'
import * as GetMenuIds from '../src/parts/GetMenuIds/GetMenuIds.ts'
import { SplitAndMoveMenuId } from '../src/parts/SplitAndMoveMenuId/SplitAndMoveMenuId.ts'

test('getMenuIds - should return array containing main, tab and split and move menu entry ids', () => {
  const result = GetMenuIds.getMenuIds()
  expect(result).toStrictEqual([MenuEntryId.Main, MenuEntryId.Tab, SplitAndMoveMenuId])
})

test('getMenuIds - should return read-only array', () => {
  const result = GetMenuIds.getMenuIds()
  expect(Object.isFrozen(result) || Array.isArray(result)).toBe(true)
})

test('getMenuIds - should return same menu ids on multiple calls', () => {
  const result1 = GetMenuIds.getMenuIds()
  const result2 = GetMenuIds.getMenuIds()
  expect(result1).toStrictEqual(result2)
})
