import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import { expect, test } from '@jest/globals'
import type { MainAreaState, Tab } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getCopyEditorInput, splitEditorInDirection } from '../src/parts/SplitEditorInDirection/SplitEditorInDirection.ts'

const createTab = (id: number, extra: Partial<Tab> = {}): Tab => {
  return {
    editorUid: -1,
    icon: '',
    id,
    isDirty: false,
    isPreview: false,
    title: `file${id}.ts`,
    uri: `/test/file${id}.ts`,
    ...extra,
  }
}

const createContext = (initialState: MainAreaState): AsyncCommandContext<MainAreaState> & { readonly updates: MainAreaState[] } => {
  let state = initialState
  const updates: MainAreaState[] = []
  return {
    getState: () => state,
    updates,
    updateState: async (updater) => {
      state = updater(state)
      updates.push(state)
      return state
    },
  }
}

const createState = (tabs: readonly Tab[]): MainAreaState => {
  return {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [{ activeTabId: tabs[0].id, direction: 1, id: 1, isEmpty: false, isFocused: true, size: 100, tabs }],
    },
  }
}

test('getCopyEditorInput prefers the editor input of the tab', () => {
  const editorInput = { type: 'image', uri: '/test/image.png' } as const
  expect(getCopyEditorInput(createTab(1, { editorInput }))).toBe(editorInput)
})

test('getCopyEditorInput falls back to the uri of the tab', () => {
  expect(getCopyEditorInput(createTab(1))).toStrictEqual({ type: 'editor', uri: '/test/file1.ts' })
})

test('getCopyEditorInput does not copy terminals or tabs without input', () => {
  expect(getCopyEditorInput(createTab(1, { terminal: true }))).toBeUndefined()
  expect(getCopyEditorInput(createTab(1, { uri: undefined }))).toBeUndefined()
})

test('splitEditorInDirection ignores unknown tabs', async () => {
  const context = createContext(createState([createTab(1)]))
  await splitEditorInDirection(context, 'right', 1, 99)
  expect(context.updates).toStrictEqual([])
})

test('splitEditorInDirection does not split terminals', async () => {
  const context = createContext(createState([createTab(1, { terminal: true, uri: undefined })]))
  await splitEditorInDirection(context, 'right', 1, 1)
  expect(context.updates).toStrictEqual([])
})

test('splitEditorInDirection keeps the layout when the split cannot be represented', async () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        { activeTabId: 1, direction: 2, id: 1, isEmpty: false, isFocused: true, segmentId: 1, size: 25, tabs: [createTab(1)] },
        { activeTabId: 2, direction: 2, id: 2, isEmpty: false, isFocused: false, segmentId: 1, size: 25, tabs: [createTab(2)] },
        { activeTabId: 3, direction: 1, id: 3, isEmpty: false, isFocused: false, size: 50, tabs: [createTab(3)] },
      ],
    },
  }
  const context = createContext(state)
  await splitEditorInDirection(context, 'left', 1, 1)
  expect(context.getState().layout.groups).toHaveLength(3)
  expect(context.updates).toHaveLength(1)
})
