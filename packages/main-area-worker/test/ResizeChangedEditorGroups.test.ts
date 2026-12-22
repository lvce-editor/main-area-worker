import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { EditorGroup } from '../src/parts/EditorGroup/EditorGroup.ts'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as LayoutDirection from '../src/parts/LayoutDirection/LayoutDirection.ts'
import { resizeChangedEditorGroups } from '../src/parts/ResizeChangedEditorGroups/ResizeChangedEditorGroups.ts'

const createGroup = (id: number, size: number, editorUids: readonly number[]): EditorGroup => {
  return {
    activeTabId: editorUids.length > 0 ? 1 : -1,
    direction: LayoutDirection.Horizontal,
    id,
    isEmpty: editorUids.length === 0,
    isFocused: id === 1,
    size,
    tabs: editorUids.map((editorUid, index) => ({
      editorUid,
      icon: 'file',
      id: index + 1,
      isDirty: false,
      isPreview: false,
      title: `file-${editorUid}.txt`,
    })),
  }
}

const createState = (groups: readonly EditorGroup[]): MainAreaState => {
  return {
    ...createDefaultState(),
    height: 600,
    layout: {
      activeGroupId: 1,
      direction: LayoutDirection.Horizontal,
      groups,
    },
    tabHeight: 40,
    width: 1000,
  }
}

test('resizeChangedEditorGroups resizes editors in groups whose bounds changed and returns their render commands', async () => {
  const oldState = createState([createGroup(1, 50, [10, 11]), createGroup(2, 50, [20])])
  const newState = createState([createGroup(1, 25, [10, 11]), createGroup(2, 75, [20])])

  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.resize': async (uid: number) => [['Viewlet.commitPending', uid, uid + 100]],
  })

  const commands = await resizeChangedEditorGroups(oldState, newState)

  expect(mockRpc.invocations).toStrictEqual([
    ['Viewlet.resize', 10, { height: 560, width: 250, x: 0, y: 40 }],
    ['Viewlet.resize', 11, { height: 560, width: 250, x: 0, y: 40 }],
    ['Viewlet.resize', 20, { height: 560, width: 750, x: 250, y: 40 }],
  ])
  expect(commands).toStrictEqual([
    ['Viewlet.commitPending', 10, 110],
    ['Viewlet.commitPending', 11, 111],
    ['Viewlet.commitPending', 20, 120],
  ])
})

test('resizeChangedEditorGroups skips groups whose bounds did not change', async () => {
  const oldState = createState([createGroup(1, 50, [10]), createGroup(2, 25, [20]), createGroup(3, 25, [30])])
  const newState = createState([createGroup(1, 50, [10]), createGroup(2, 10, [20]), createGroup(3, 40, [30])])

  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.resize': async () => [],
  })

  const commands = await resizeChangedEditorGroups(oldState, newState)

  expect(mockRpc.invocations).toStrictEqual([
    ['Viewlet.resize', 20, { height: 560, width: 100, x: 500, y: 40 }],
    ['Viewlet.resize', 30, { height: 560, width: 400, x: 600, y: 40 }],
  ])
  expect(commands).toStrictEqual([])
})

test('resizeChangedEditorGroups ignores tabs without editors', async () => {
  const oldState = createState([createGroup(1, 50, [-1]), createGroup(2, 50, [])])
  const newState = createState([createGroup(1, 30, [-1]), createGroup(2, 70, [])])

  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.resize': async () => [],
  })

  const commands = await resizeChangedEditorGroups(oldState, newState)

  expect(mockRpc.invocations).toStrictEqual([])
  expect(commands).toStrictEqual([])
})

test('resizeChangedEditorGroups ignores editors whose resize failed', async () => {
  const oldState = createState([createGroup(1, 50, [10]), createGroup(2, 50, [20])])
  const newState = createState([createGroup(1, 40, [10]), createGroup(2, 60, [20])])

  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.resize': async (uid: number) => {
      if (uid === 10) {
        throw new Error('editor disposed')
      }
      return [['Viewlet.commitPending', uid, 1]]
    },
  })

  const commands = await resizeChangedEditorGroups(oldState, newState)

  expect(mockRpc.invocations).toStrictEqual([
    ['Viewlet.resize', 10, { height: 560, width: 400, x: 0, y: 40 }],
    ['Viewlet.resize', 20, { height: 560, width: 600, x: 400, y: 40 }],
  ])
  expect(commands).toStrictEqual([['Viewlet.commitPending', 20, 1]])
})

test('resizeChangedEditorGroups resizes an editor that moved into a group whose bounds did not change', async () => {
  const oldState = createState([createGroup(1, 50, [10, 11]), createGroup(2, 50, [20])])
  const newState = createState([createGroup(1, 50, [10]), createGroup(2, 50, [20, 11])])

  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.resize': async () => [],
  })

  await resizeChangedEditorGroups(oldState, newState)

  expect(mockRpc.invocations).toStrictEqual([['Viewlet.resize', 11, { height: 560, width: 500, x: 500, y: 40 }]])
})
