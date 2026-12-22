import { expect, test } from '@jest/globals'
import type { ClosedTabEntry, EditorGroup, Tab } from '../src/parts/MainAreaState/MainAreaState.ts'
import * as ClosedTabsStorage from '../src/parts/ClosedTabsStorage/ClosedTabsStorage.ts'
import { mockCacheStorage } from '../test-support/MockCacheStorage.ts'

const closedTabsKeyRegex = /^https:\/\/lvce-editor\.invalid\/closed-tabs\/session-.+\/7$/

const createEntry = (id: number): ClosedTabEntry => {
  const tab: Tab = {
    editorUid: id,
    icon: '',
    id,
    isDirty: false,
    isPreview: false,
    title: `file-${id}.ts`,
    uri: `/file-${id}.ts`,
  }
  const group: EditorGroup = {
    activeTabId: id,
    direction: 1,
    id: 1,
    isEmpty: false,
    isFocused: true,
    size: 100,
    tabs: [tab],
  }
  return { group, groupIndex: 0, tab, tabIndex: 0 }
}

test('add does nothing for an empty entry list', async () => {
  using mockRpc = mockCacheStorage({})

  await expect(ClosedTabsStorage.add(1, [])).resolves.toBeUndefined()

  expect(mockRpc.invocations).toStrictEqual([])
})

test('add appends compact entries and retains the twenty most recent tabs', async () => {
  const existing = Array.from({ length: 20 }, (_, index) => createEntry(index))
  using mockRpc = mockCacheStorage({
    getJson: () => existing,
    setJson: () => undefined,
  })

  await ClosedTabsStorage.add(7, [createEntry(20), createEntry(21)])

  const [, key] = mockRpc.invocations[0]
  const stored = JSON.parse(mockRpc.invocations[1][2] as string) as readonly ClosedTabEntry[]
  expect(key).toMatch(closedTabsKeyRegex)
  expect(stored.map((entry) => entry.tab.id)).toStrictEqual(Array.from({ length: 20 }, (_, index) => index + 2))
  expect(stored.at(-1)?.group.tabs).toStrictEqual([])
})

test('takeLast reads and consumes the most recently cached entry', async () => {
  const first = createEntry(1)
  const last = createEntry(2)
  using mockRpc = mockCacheStorage({
    getJson: () => [first, last],
    remove: () => true,
  })

  await expect(ClosedTabsStorage.takeLast(3)).resolves.toStrictEqual(last)

  const key = mockRpc.invocations[0][1]
  expect(mockRpc.invocations[0]).toStrictEqual(['Cache.getCacheStorageItem', key, 'lvce-main-area-tabs'])
  expect(mockRpc.invocations[1][0]).toBe('Cache.setCacheStorageItem')
  expect(JSON.parse(mockRpc.invocations[1][2] as string)).toStrictEqual([first])
})

test('takeLast removes exhausted history before reporting the final entry', async () => {
  const entry = createEntry(1)
  using mockRpc = mockCacheStorage({
    getJson: () => [entry],
    remove: () => true,
  })

  await expect(ClosedTabsStorage.takeLast(3)).resolves.toStrictEqual(entry)

  expect(mockRpc.invocations.map(([command]) => command)).toStrictEqual(['Cache.getCacheStorageItem', 'Cache.removeCacheStorageItem'])
})

test('operations for the same main area are serialized', async () => {
  let storedEntries: readonly ClosedTabEntry[] = []
  using _mockRpc = mockCacheStorage({
    getJson: () => storedEntries,
    setJson: (_key: string, value: unknown) => {
      storedEntries = value as readonly ClosedTabEntry[]
    },
  })

  await Promise.all([ClosedTabsStorage.add(1, [createEntry(1)]), ClosedTabsStorage.add(1, [createEntry(2)])])

  expect(storedEntries.map((entry) => entry.tab.id)).toStrictEqual([1, 2])
})

test('invalid cached data is treated as an empty history', async () => {
  using mockRpc = mockCacheStorage({
    getJson: () => ({ invalid: true }),
  })

  await expect(ClosedTabsStorage.takeLast(1)).resolves.toBeUndefined()

  expect(mockRpc.invocations).toHaveLength(2)
})

test('invalid entries do not prevent restoring a valid cached tab', async () => {
  const entry = createEntry(1)
  using mockRpc = mockCacheStorage({
    getJson: () => [entry, { invalid: true }],
    remove: () => true,
  })

  await expect(ClosedTabsStorage.takeLast(1)).resolves.toStrictEqual(entry)

  expect(mockRpc.invocations[1][0]).toBe('Cache.removeCacheStorageItem')
})

test('cache read errors are ignored', async () => {
  using _mockRpc = mockCacheStorage({
    getJson: () => {
      throw new Error('cache unavailable')
    },
  })

  await expect(ClosedTabsStorage.add(1, [createEntry(1)])).resolves.toBeUndefined()
  await expect(ClosedTabsStorage.takeLast(1)).resolves.toBeUndefined()
})

test('cache quota errors are ignored', async () => {
  using _mockRpc = mockCacheStorage({
    getJson: () => [createEntry(1)],
    remove: () => false,
    setJson: () => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError')
    },
  })

  await expect(ClosedTabsStorage.add(1, [createEntry(2)])).resolves.toBeUndefined()
  await expect(ClosedTabsStorage.clear(1)).resolves.toBeUndefined()
  await expect(ClosedTabsStorage.takeLast(1)).resolves.toBeUndefined()
})

test('failed cache writes do not report a closed tab as restored', async () => {
  const first = createEntry(1)
  const last = createEntry(2)
  using mockRpc = mockCacheStorage({
    getJson: () => [first, last],
    setJson: () => ({ errorCode: 'CACHE_STORAGE_WRITE_FAILED', errorMessage: 'write failed', success: false }),
  })

  await expect(ClosedTabsStorage.takeLast(1)).resolves.toBeUndefined()

  expect(mockRpc.invocations[1][0]).toBe('Cache.setCacheStorageItem')
})

test('missing cache entries are treated as an empty history', async () => {
  using mockCache = mockCacheStorage({})

  await expect(ClosedTabsStorage.takeLast(1)).resolves.toBeUndefined()

  expect(mockCache.invocations).toHaveLength(2)
})

test('main areas keep separate histories and clearing one preserves the other', async () => {
  const entries = new Map<string, unknown>()
  using _mockCache = mockCacheStorage({
    getJson: (key) => entries.get(key),
    remove: (key) => entries.delete(key),
    setJson: (key, value) => entries.set(key, value),
  })

  await ClosedTabsStorage.add(1, [createEntry(1)])
  await ClosedTabsStorage.add(2, [createEntry(2)])
  await ClosedTabsStorage.clear(1)

  await expect(ClosedTabsStorage.takeLast(1)).resolves.toBeUndefined()
  const restored = await ClosedTabsStorage.takeLast(2)
  expect(restored?.tab.id).toBe(2)
  await expect(ClosedTabsStorage.takeLast(2)).resolves.toBeUndefined()
})

test('unavailable cache storage does not break editor commands', async () => {
  await expect(ClosedTabsStorage.add(1, [createEntry(1)])).resolves.toBeUndefined()
  await expect(ClosedTabsStorage.clear(1)).resolves.toBeUndefined()
  await expect(ClosedTabsStorage.takeLast(1)).resolves.toBeUndefined()
})

const createEntryWithUri = (id: number, uri: string): ClosedTabEntry => {
  const entry = createEntry(id)
  const tab: Tab = {
    ...entry.tab,
    editorInput: { type: 'editor', uri },
    uri,
  }
  return { ...entry, tab }
}

test('removeUris removes deleted files and files inside deleted folders', async () => {
  let storedEntries: readonly ClosedTabEntry[] = [
    createEntryWithUri(1, '/workspace/deleted.ts'),
    createEntryWithUri(2, '/workspace/kept.ts'),
    createEntryWithUri(3, '/workspace/folder/nested.ts'),
    createEntryWithUri(4, '/workspace/folder-sibling.ts'),
    createEntryWithUri(5, '/workspace/deleted.ts'),
  ]
  using _mockRpc = mockCacheStorage({
    getJson: () => storedEntries,
    setJson: (_key: string, value: unknown) => {
      storedEntries = value as readonly ClosedTabEntry[]
    },
  })

  await ClosedTabsStorage.removeUris(1, ['/workspace/deleted.ts', '/workspace/folder'])

  expect(storedEntries.map((entry) => entry.tab.id)).toStrictEqual([2, 4])
})

test('removeUris removes diff editor entries that reference a deleted file', async () => {
  const diffEntry = createEntry(1)
  const diffTab: Tab = {
    ...diffEntry.tab,
    editorInput: { type: 'diff-editor', uriLeft: '/workspace/left.ts', uriRight: '/workspace/right.ts' },
    uri: 'diff://workspace/left.ts<->right.ts',
  }
  let storedEntries: readonly ClosedTabEntry[] = [{ ...diffEntry, tab: diffTab }, createEntryWithUri(2, '/workspace/kept.ts')]
  using _mockRpc = mockCacheStorage({
    getJson: () => storedEntries,
    setJson: (_key: string, value: unknown) => {
      storedEntries = value as readonly ClosedTabEntry[]
    },
  })

  await ClosedTabsStorage.removeUris(1, ['/workspace/right.ts'])

  expect(storedEntries.map((entry) => entry.tab.id)).toStrictEqual([2])
})

test('removeUris clears the history when every entry was deleted', async () => {
  using mockRpc = mockCacheStorage({
    getJson: () => [createEntryWithUri(1, '/workspace/deleted.ts')],
    remove: () => true,
  })

  await ClosedTabsStorage.removeUris(1, ['/workspace/deleted.ts'])

  expect(mockRpc.invocations.map(([command]) => command)).toStrictEqual(['Cache.getCacheStorageItem', 'Cache.removeCacheStorageItem'])
})

test('removeUris does not write when no entry references a deleted file', async () => {
  using mockRpc = mockCacheStorage({
    getJson: () => [createEntryWithUri(1, '/workspace/kept.ts')],
  })

  await ClosedTabsStorage.removeUris(1, ['/workspace/deleted.ts'])

  expect(mockRpc.invocations.map(([command]) => command)).toStrictEqual(['Cache.getCacheStorageItem'])
})

test('removeUris does nothing without deleted uris', async () => {
  using mockRpc = mockCacheStorage({})

  await ClosedTabsStorage.removeUris(1, [])

  expect(mockRpc.invocations).toStrictEqual([])
})

test('removeUris runs after pending additions and before a later restore', async () => {
  let storedEntries: readonly ClosedTabEntry[] = []
  using _mockRpc = mockCacheStorage({
    getJson: () => (storedEntries.length === 0 ? undefined : storedEntries),
    remove: () => {
      storedEntries = []
      return true
    },
    setJson: (_key: string, value: unknown) => {
      storedEntries = value as readonly ClosedTabEntry[]
    },
  })

  void ClosedTabsStorage.add(1, [createEntryWithUri(1, '/workspace/kept.ts')])
  void ClosedTabsStorage.add(1, [createEntryWithUri(2, '/workspace/deleted.ts')])
  void ClosedTabsStorage.removeUris(1, ['/workspace/deleted.ts'])
  const restored = await ClosedTabsStorage.takeLast(1)

  expect(restored?.tab.id).toBe(1)
  await expect(ClosedTabsStorage.takeLast(1)).resolves.toBeUndefined()
})

test('removeUris ignores unavailable cache storage', async () => {
  await expect(ClosedTabsStorage.removeUris(1, ['/workspace/deleted.ts'])).resolves.toBeUndefined()
})
