import { expect, test } from '@jest/globals'
import * as TryRestoreLayout from '../src/parts/TryRestoreLayout/TryRestoreLayout.ts'

test('tryRestoreLayout should return undefined when savedState is undefined', () => {
  const result = TryRestoreLayout.tryRestoreLayout(undefined)

  expect(result).toBeUndefined()
})

test('tryRestoreLayout should return undefined when savedState is null', () => {
  const result = TryRestoreLayout.tryRestoreLayout(null)

  expect(result).toBeUndefined()
})

test('tryRestoreLayout should return undefined when savedState is not an object', () => {
  const result = TryRestoreLayout.tryRestoreLayout('string')

  expect(result).toBeUndefined()
})

test('tryRestoreLayout should return undefined when layout is missing', () => {
  const result = TryRestoreLayout.tryRestoreLayout({})

  expect(result).toBeUndefined()
})

test('tryRestoreLayout should return undefined when layout is null', () => {
  const result = TryRestoreLayout.tryRestoreLayout({ layout: null })

  expect(result).toBeUndefined()
})

test('tryRestoreLayout should return undefined when layout is not an object', () => {
  const result = TryRestoreLayout.tryRestoreLayout({ layout: 'string' })

  expect(result).toBeUndefined()
})

test('tryRestoreLayout should return undefined when groups is not an array', () => {
  const result = TryRestoreLayout.tryRestoreLayout({ layout: { groups: 'not-array' } })

  expect(result).toBeUndefined()
})

test('tryRestoreLayout should return undefined when direction is invalid', () => {
  const result = TryRestoreLayout.tryRestoreLayout({
    layout: {
      direction: 999,
      groups: [],
    },
  })

  expect(result).toBeUndefined()
})

test('tryRestoreLayout should restore a legacy layout with empty groups', () => {
  const result = TryRestoreLayout.tryRestoreLayout({
    layout: {
      direction: 1,
      groups: [],
    },
  })

  expect(result).toBeDefined()
  expect(result?.activeGroupId).toBe(-1)
  expect(result?.groups).toHaveLength(0)
})

test('tryRestoreLayout should restore layout with horizontal direction', () => {
  const result = TryRestoreLayout.tryRestoreLayout({
    layout: {
      direction: 1,
      groups: [],
    },
  })

  expect(result).toBeDefined()
  expect(result?.direction).toBe(1)
})

test('tryRestoreLayout should restore layout with vertical direction', () => {
  const result = TryRestoreLayout.tryRestoreLayout({
    layout: {
      direction: 2,
      groups: [],
    },
  })

  expect(result).toBeDefined()
  expect(result?.direction).toBe(2)
})

test('tryRestoreLayout should handle multiple groups', () => {
  const result = TryRestoreLayout.tryRestoreLayout({
    layout: {
      direction: 1,
      groups: [
        {
          id: 1,
          isEmpty: true,
          isFocused: true,
          size: 50,
          tabs: [],
        },
        {
          activeTabId: -1,
          id: 2,
          isEmpty: true,
          isFocused: false,
          size: 50,
          tabs: [],
        },
      ],
    },
  })

  expect(result).toBeDefined()
  expect(result?.groups).toHaveLength(2)
  expect(result?.groups[0].activeTabId).toBe(-1)
  expect(result?.groups.map((group) => group.direction)).toStrictEqual([1, 1])
  expect(result?.groups.map((group) => group.isFocused)).toStrictEqual([true, false])
  expect(result?.groups[0]).not.toHaveProperty('focused')
})

test('tryRestoreLayout should normalize the legacy focused property', () => {
  const result = TryRestoreLayout.tryRestoreLayout({
    layout: {
      direction: 1,
      groups: [
        {
          activeTabId: -1,
          focused: true,
          id: 1,
          isEmpty: true,
          size: 100,
          tabs: [],
        },
      ],
    },
  })

  expect(result?.groups[0].isFocused).toBe(true)
  expect(result?.groups[0]).not.toHaveProperty('focused')
})

test('tryRestoreLayout should reject an invalid explicit group direction', () => {
  const result = TryRestoreLayout.tryRestoreLayout({
    layout: {
      direction: 1,
      groups: [
        {
          activeTabId: -1,
          direction: 999,
          id: 1,
          isEmpty: true,
          isFocused: true,
          size: 100,
          tabs: [],
        },
      ],
    },
  })

  expect(result).toBeUndefined()
})

test('tryRestoreLayout should normalize group directions', () => {
  const result = TryRestoreLayout.tryRestoreLayout({
    layout: {
      direction: 1,
      groups: [
        {
          activeTabId: -1,
          direction: 2,
          id: 1,
          isEmpty: true,
          isFocused: true,
          size: 100,
          tabs: [],
        },
      ],
    },
  })

  expect(result?.groups[0].direction).toBe(2)
})

test('only hotreload retains dirty flags while replacing stale worker editor IDs', () => {
  const layout = {
    activeGroupId: 1,
    direction: 1,
    groups: [
      {
        activeTabId: 2,
        direction: 1,
        focused: true,
        id: 1,
        isEmpty: false,
        size: 100,
        tabs: [{ editorUid: 100, icon: '', id: 2, isDirty: true, isPreview: false, title: 'Draft', uri: 'untitled://1' }],
      },
    ],
  }
  expect(TryRestoreLayout.tryRestoreLayout({ hotReload: true, layout })?.groups[0].tabs[0]).toMatchObject({ editorUid: -1, isDirty: true })
  expect(TryRestoreLayout.tryRestoreLayout({ layout })?.groups[0].tabs[0]).toMatchObject({ editorUid: -1, isDirty: false })
})

test('tryRestoreLayout keeps the pinned state of restored tabs', () => {
  const result = TryRestoreLayout.tryRestoreLayout({
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 1,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: [
            { editorUid: 1, icon: '', id: 1, isDirty: false, isPinned: true, isPreview: false, title: 'pinned.ts', uri: 'file:///pinned.ts' },
            { editorUid: 2, icon: '', id: 2, isDirty: false, isPreview: false, title: 'plain.ts', uri: 'file:///plain.ts' },
          ],
        },
      ],
    },
  })

  expect(result?.groups[0].tabs.map((tab) => tab.isPinned)).toStrictEqual([true, undefined])
})
