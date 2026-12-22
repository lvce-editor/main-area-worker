import { expect, test } from '@jest/globals'
import type { Tab } from '../src/parts/MainAreaState/MainAreaState.ts'
import { renderViewletReference } from '../src/parts/RenderEditor/RenderViewletReference/RenderViewletReference.ts'

test('renderViewletReference returns reference node with correct uid', () => {
  const tab: Tab = {
    editorUid: 42,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'Test',
  }

  const result = renderViewletReference(tab)

  expect(result).toStrictEqual([
    {
      childCount: 0,
      type: 100,
      uid: 42,
    },
  ])
})

test('renderViewletReference handles different uid values', () => {
  const tab: Tab = {
    editorUid: 999,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'Test',
  }

  const result = renderViewletReference(tab)

  expect(result[0]).toStrictEqual(
    expect.objectContaining({
      type: 100,
      uid: 999,
    }),
  )
})

test('renderViewletReference creates reference node for viewlet instance', () => {
  const tab: Tab = {
    editorUid: 1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'Test',
  }

  const result = renderViewletReference(tab)

  expect(result).toHaveLength(1)
  expect(result[0]).toStrictEqual({
    childCount: 0,
    type: 100,
    uid: 1,
  })
})
