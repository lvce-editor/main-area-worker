import { expect, test } from '@jest/globals'
import { PatchType, ViewletCommand } from '@lvce-editor/constants'
import type { RenderCommand } from '../src/parts/RenderCommand/RenderCommand.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getCss } from '../src/parts/GetCss/GetCss.ts'
import { normalizeMainAreaCommands } from '../src/parts/NormalizeMainAreaCommands/NormalizeMainAreaCommands.ts'

const state = { ...createDefaultState(), uid: 7 }
const css = (value = state): string => getCss(value.layout, value.width, value.dragOverlay, value.tabHeight)
const setCss = (value: string): RenderCommand => [ViewletCommand.SetCss, 7, value]
const setPatches = (patches: readonly unknown[]): RenderCommand => [ViewletCommand.SetPatches, 7, patches]
const focus: RenderCommand = ['Viewlet.setFocusContext', 7, 1, 0, 7, 'Editor']
const scroll: RenderCommand = ['Viewlet.scrollSelectorIntoView', 7]

test('an empty patch list is not sent', () => {
  expect(normalizeMainAreaCommands(state, [setPatches([])])).toStrictEqual([])
})

test('a non-empty patch list is still sent', () => {
  const command = setPatches([{ index: 1, type: PatchType.NavigateChild }])
  expect(normalizeMainAreaCommands(state, [command])).toStrictEqual([command])
})

test('css equal to the rendered css is not sent', () => {
  const newState = { ...state, layout: { ...state.layout } }
  const command = setCss(css(newState))
  expect(normalizeMainAreaCommands(state, [command])).toStrictEqual([])
})

test('css that differs from the rendered css is sent', () => {
  const command = setCss(css({ ...state, tabHeight: state.tabHeight + 1 }))
  expect(normalizeMainAreaCommands(state, [command])).toStrictEqual([command])
})

test('css is sent when the drag overlay changes', () => {
  const command = setCss(css({ ...state, dragOverlay: { height: 10, width: 10, x: 0, y: 0 } }))
  expect(normalizeMainAreaCommands(state, [command])).toStrictEqual([command])
})

test('css is always sent when the old state has not been rendered yet', () => {
  const initialState = { ...state, initial: true }
  const command = setCss(css(initialState))
  expect(normalizeMainAreaCommands(initialState, [command])).toStrictEqual([command])
})

test('other commands and their order are kept', () => {
  const commands: RenderCommand[] = [setPatches([]), focus, scroll, setCss(css())]
  expect(normalizeMainAreaCommands(state, commands)).toStrictEqual([focus, scroll])
})
