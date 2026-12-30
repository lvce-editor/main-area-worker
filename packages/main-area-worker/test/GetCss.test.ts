import { expect, test } from '@jest/globals'
import type { MainAreaLayout } from '../src/parts/MainAreaLayout/MainAreaLayout.ts'
import { getCss } from '../src/parts/GetCss/GetCss.ts'
import * as LayoutDirection from '../src/parts/LayoutDirection/LayoutDirection.ts'

test('getCss should render the default editor group height without a layout', () => {
  const result = getCss()

  expect(result).toContain('--EditorGroupHeight: 35px;')
})

test('getCss should render the configured editor group height without a layout', () => {
  const result = getCss(undefined, 0, undefined, 42)

  expect(result).toContain('--EditorGroupHeight: 42px;')
})

test('getCss should position the sash corner at the grid intersection', () => {
  const layout: MainAreaLayout = {
    activeGroupId: 1,
    direction: LayoutDirection.Horizontal,
    groups: [
      {
        activeTabId: -1,
        direction: LayoutDirection.Vertical,
        id: 1,
        isEmpty: true,
        isFocused: true,
        segmentId: 1,
        size: 30,
        tabs: [],
      },
      {
        activeTabId: -1,
        direction: LayoutDirection.Vertical,
        id: 2,
        isEmpty: true,
        isFocused: false,
        segmentId: 1,
        size: 30,
        tabs: [],
      },
      {
        activeTabId: -1,
        direction: LayoutDirection.Vertical,
        id: 3,
        isEmpty: true,
        isFocused: false,
        segmentId: 2,
        size: 20,
        tabs: [],
      },
      {
        activeTabId: -1,
        direction: LayoutDirection.Vertical,
        id: 4,
        isEmpty: true,
        isFocused: false,
        segmentId: 2,
        size: 20,
        tabs: [],
      },
    ],
  }

  const result = getCss(layout)

  expect(result).toContain(`.SashCorner {
  left: 60%;
  top: 50%;
}`)
})

test('getCss should position the drag overlay', () => {
  const layout: MainAreaLayout = {
    activeGroupId: -1,
    direction: LayoutDirection.Horizontal,
    groups: [],
  }
  const result = getCss(layout, 800, {
    height: 300,
    width: 400,
    x: 0,
    y: 35,
  })

  expect(result).toContain(`.DragOverlay {
  --DragOverlayLeft: 0px;
  --DragOverlayTop: 35px;
  --DragOverlayWidth: 400px;
  --DragOverlayHeight: 300px;
}`)
})

test('getCss should paint the loading spinner from an embedded mask instead of the external progress icon', () => {
  const result = getCss()

  expect(result).toContain('.EditorLoadingIcon {')
  expect(result).toContain('data:image/svg+xml')
  expect(result).not.toContain('progress.svg')
})
