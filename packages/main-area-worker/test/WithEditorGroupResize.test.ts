import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleSashPointerMove } from '../src/parts/HandleSashPointerMove/HandleSashPointerMove.ts'
import * as LayoutDirection from '../src/parts/LayoutDirection/LayoutDirection.ts'
import { withEditorGroupResize } from '../src/parts/WithEditorGroupResize/WithEditorGroupResize.ts'

const createState = (): MainAreaState => {
  return {
    ...createDefaultState(),
    height: 600,
    layout: {
      activeGroupId: 1,
      direction: LayoutDirection.Horizontal,
      groups: [
        {
          activeTabId: 1,
          direction: LayoutDirection.Horizontal,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 50,
          tabs: [{ editorUid: 10, icon: 'file', id: 1, isDirty: false, isPreview: false, title: 'extension-detail' }],
        },
        {
          activeTabId: -1,
          direction: LayoutDirection.Horizontal,
          id: 2,
          isEmpty: true,
          isFocused: false,
          size: 50,
          tabs: [],
        },
      ],
    },
    tabHeight: 40,
    width: 1000,
  }
}

test('withEditorGroupResize resizes editors after dragging a sash', async () => {
  const state: MainAreaState = {
    ...createState(),
    sashDrag: {
      afterGroupId: 2,
      afterSize: 50,
      beforeGroupId: 1,
      beforeSize: 50,
      sashId: '1:2',
      startClientX: 500,
      startClientY: 200,
    },
  }

  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.resize': async () => [['Viewlet.commitPending', 10, 7]],
  })

  const newState = await withEditorGroupResize(handleSashPointerMove)(state, 300, 200)

  expect(newState.layout.groups.map((group) => group.size)).toStrictEqual([30, 70])
  expect(mockRpc.invocations).toStrictEqual([['Viewlet.resize', 10, { height: 560, width: 300, x: 0, y: 40 }]])
  expect(newState.pendingEditorRenderCommands).toStrictEqual([['Viewlet.commitPending', 10, 7]])
})

test('withEditorGroupResize does not resize editors when the state is unchanged', async () => {
  const state = createState()

  using mockRpc = RendererWorker.registerMockRpc({})

  const newState = await withEditorGroupResize(handleSashPointerMove)(state, 300, 200)

  expect(newState).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('withEditorGroupResize keeps the state without pending commands when editors return no commands', async () => {
  const state: MainAreaState = {
    ...createState(),
    sashDrag: {
      afterGroupId: 2,
      afterSize: 50,
      beforeGroupId: 1,
      beforeSize: 50,
      sashId: '1:2',
      startClientX: 500,
      startClientY: 200,
    },
  }

  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.resize': async () => [],
  })

  const newState = await withEditorGroupResize(handleSashPointerMove)(state, 300, 200)

  expect(mockRpc.invocations).toStrictEqual([['Viewlet.resize', 10, { height: 560, width: 300, x: 0, y: 40 }]])
  expect(newState.pendingEditorRenderCommands).toBeUndefined()
})
