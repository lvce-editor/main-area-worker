import { expect, test } from '@jest/globals'
import { PatchType, VirtualDomElements } from '@lvce-editor/constants'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { renderIncremental } from '../src/parts/RenderIncremental/RenderIncremental.ts'

const state = {
  ...createDefaultState(),
  height: 600,
  uid: 2,
  width: 800,
}

const stateWithOverlay = {
  ...state,
  dragOverlay: {
    height: 600,
    width: 800,
    x: 0,
    y: 0,
  },
}

test('renderIncremental should add the drag overlay to the main area', () => {
  expect(renderIncremental(state, stateWithOverlay)).toStrictEqual([
    'Viewlet.setPatches',
    2,
    [
      { index: 0, type: PatchType.NavigateChild },
      { type: PatchType.NavigateParent },
      {
        nodes: [
          {
            childCount: 0,
            className: 'DragOverlay',
            type: 4,
          },
        ],
        type: 6,
      },
    ],
  ])
})

test('renderIncremental should remove the drag overlay from the main area', () => {
  expect(renderIncremental(stateWithOverlay, state)).toStrictEqual(['Viewlet.setPatches', 2, [{ index: 1, type: 9 }]])
})

const createTabState = (icon: string) => ({
  ...state,
  layout: {
    activeGroupId: 1,
    direction: 1 as const,
    groups: [
      {
        activeTabId: 1,
        direction: 1 as const,
        id: 1,
        isEmpty: false,
        isFocused: true,
        size: 100,
        tabs: [{ editorUid: 2, icon, id: 1, isDirty: false, isPreview: false, loadingState: 3 as const, title: 'test', uri: 'file:///test' }],
      },
    ],
  },
})

test('renderIncremental should replace the tab icon so that the previous picture is not painted while the new one loads', () => {
  const patches = renderIncremental(createTabState('/markdown.svg'), createTabState('/default.svg'))[2]
  expect(patches.at(-1)).toStrictEqual({
    nodes: [{ childCount: 0, className: 'TabIcon', role: 'none', src: '/default.svg', type: VirtualDomElements.Img }],
    type: PatchType.Replace,
  })
  expect(patches.some((patch) => patch.type === PatchType.SetAttribute)).toBe(false)
})
