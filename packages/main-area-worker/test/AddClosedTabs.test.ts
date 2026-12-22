import { afterEach, expect, jest, test } from '@jest/globals'
import type { ClosedTabEntry, EditorGroup, Tab } from '../src/parts/MainAreaState/MainAreaState.ts'
import { addClosedTabs } from '../src/parts/AddClosedTabs/AddClosedTabs.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { mockCacheStorage } from '../test-support/MockCacheStorage.ts'

const closedTabsKeyRegex = /^https:\/\/lvce-editor\.invalid\/closed-tabs\/session-.+\/7$/

afterEach(() => {
  jest.useRealTimers()
})

test('addClosedTabs stores compact entries outside of main area component state', async () => {
  jest.useFakeTimers()
  using mockRpc = mockCacheStorage({
    getJson: () => [],
    setJson: () => undefined,
  })
  const state = { ...createDefaultState(), uid: 7 }
  const tab: Tab = {
    editorUid: -1,
    icon: '',
    id: 1,
    isDirty: false,
    isPreview: false,
    title: 'file.ts',
    uri: '/file.ts',
  }
  const group: EditorGroup = {
    activeTabId: 1,
    direction: 1 as const,
    id: 1,
    isEmpty: false,
    isFocused: true,
    size: 100,
    tabs: [tab],
  }
  const entries: readonly ClosedTabEntry[] = [{ group, groupIndex: 0, tab, tabIndex: 0 }]

  const result = addClosedTabs(state, entries)
  await jest.advanceTimersByTimeAsync(0)

  expect(result).toBe(state)
  expect(result).not.toHaveProperty('closedTabs')
  const key = mockRpc.invocations[0][1]
  expect(key).toMatch(closedTabsKeyRegex)
  expect(mockRpc.invocations.map(([command]) => command)).toStrictEqual(['Cache.getCacheStorageItem', 'Cache.setCacheStorageItem'])
  expect(JSON.parse(mockRpc.invocations[1][2] as string)).toStrictEqual([
    {
      ...entries[0],
      group: {
        ...group,
        tabs: [],
      },
    },
  ])
})
