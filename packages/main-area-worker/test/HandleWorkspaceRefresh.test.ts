import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { EditorInput } from '../src/parts/EditorInput/EditorInput.ts'
import type { ClosedTabEntry, EditorGroup, MainAreaState, Tab } from '../src/parts/MainAreaState/MainAreaState.ts'
import * as ClosedTabsStorage from '../src/parts/ClosedTabsStorage/ClosedTabsStorage.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleWorkspaceRefresh, handleWorkspaceRefreshWithContext } from '../src/parts/HandleWorkspaceRefresh/HandleWorkspaceRefresh.ts'
import { mockCacheStorage } from '../test-support/MockCacheStorage.ts'

const createTab = (id: number, editorInput: EditorInput, uri: string, editorUid = id): Tab => ({
  editorInput,
  editorUid,
  icon: '',
  id,
  isDirty: false,
  isPreview: false,
  loadingState: 3,
  title: uri,
  uri,
})

test('closes missing text file tabs and preserves existing tabs', async () => {
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 2,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: [
            {
              editorInput: {
                type: 'editor' as const,
                uri: '/workspace/deleted.ts',
              },
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'deleted.ts',
              uri: '/workspace/deleted.ts',
            },
            {
              editorInput: {
                type: 'editor' as const,
                uri: '/workspace/existing.ts',
              },
              editorUid: -1,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              title: 'existing.ts',
              uri: '/workspace/existing.ts',
            },
          ],
        },
      ],
    },
  }

  const result = await handleWorkspaceRefresh(state, {
    deleted: ['/workspace/deleted.ts'],
  })

  expect(result.layout.groups[0].tabs.map((tab) => tab.id)).toStrictEqual([2])
})

test('ignores non-text editor inputs', async () => {
  const state: MainAreaState = {
    ...createDefaultState(),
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
            {
              editorInput: {
                type: 'image' as const,
                uri: '/workspace/image.png',
              },
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'image.png',
              uri: '/workspace/image.png',
            },
          ],
        },
      ],
    },
  }

  const result = await handleWorkspaceRefresh(state, ['/workspace/image.png'])

  expect(result).toBe(state)
})

test('preserves text file tabs when no files were deleted', async () => {
  const state: MainAreaState = {
    ...createDefaultState(),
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
            {
              editorInput: {
                type: 'editor' as const,
                uri: '/workspace/file.ts',
              },
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'file.ts',
              uri: '/workspace/file.ts',
            },
          ],
        },
      ],
    },
  }

  const result = await handleWorkspaceRefresh(state)

  expect(result).toBe(state)
})

test('reloads all open editors when the changed files are unknown', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.exists'(_uri: string) {
      return true
    },
    'Viewlet.reload'(_editorUid: number) {},
  })
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [
        {
          activeTabId: 2,
          direction: 1,
          id: 1,
          isEmpty: false,
          isFocused: true,
          size: 100,
          tabs: [
            createTab(1, { type: 'editor', uri: '/workspace/one.ts' }, '/workspace/one.ts', 41),
            createTab(2, { type: 'image', uri: '/workspace/two.png' }, '/workspace/two.png', 42),
            createTab(3, { type: 'editor', uri: '/workspace/unloaded.ts' }, '/workspace/unloaded.ts', -1),
          ],
        },
      ],
    },
  }

  await handleWorkspaceRefresh(state, { reloadAll: true })

  expect(mockRpc.invocations).toStrictEqual([
    ['FileSystem.exists', '/workspace/one.ts'],
    ['Viewlet.reload', 41],
    ['Viewlet.reload', 42],
  ])
})

test('supports the legacy deleted uri array', async () => {
  const state: MainAreaState = {
    ...createDefaultState(),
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
            {
              editorInput: {
                type: 'editor',
                uri: '/workspace/deleted.ts',
              },
              editorUid: -1,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'deleted.ts',
              uri: '/workspace/deleted.ts',
            },
          ],
        },
      ],
    },
  }

  const result = await handleWorkspaceRefresh(state, ['/workspace/deleted.ts'])

  expect(result.layout.groups).toStrictEqual([])
})

test('retargets open files below a renamed folder', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Editor.handleUriChange'() {},
  })
  const state: MainAreaState = {
    ...createDefaultState(),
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
            {
              editorInput: {
                type: 'editor',
                uri: '/workspace/old/src/file.ts',
              },
              editorUid: 42,
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              title: 'file.ts',
              uri: '/workspace/old/src/file.ts',
            },
            {
              editorInput: {
                type: 'editor',
                uri: '/workspace/old-sibling/file.ts',
              },
              editorUid: 43,
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              title: 'file.ts',
              uri: '/workspace/old-sibling/file.ts',
            },
          ],
        },
      ],
    },
  }

  const result = await handleWorkspaceRefresh(state, {
    renamed: [['/workspace/old', '/workspace/new']],
  })

  expect(result.layout.groups[0].tabs[0].uri).toBe('/workspace/new/src/file.ts')
  expect(result.layout.groups[0].tabs[0].editorInput).toStrictEqual({
    type: 'editor',
    uri: '/workspace/new/src/file.ts',
  })
  expect(result.layout.groups[0].tabs[1].uri).toBe('/workspace/old-sibling/file.ts')
  expect(mockRpc.invocations).toStrictEqual([['Editor.handleUriChange', 42, '/workspace/new/src/file.ts']])
})

test('reloads matching text, diff, image, video, and webview editors', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.exists'(_uri: string) {
      return true
    },
    'Viewlet.reload'() {},
  })
  const state: MainAreaState = {
    ...createDefaultState(),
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
            createTab(1, { type: 'editor', uri: '/workspace/file.ts' }, '/workspace/file.ts'),
            createTab(2, { type: 'diff-editor', uriLeft: '/workspace/left.ts', uriRight: '/workspace/right.ts' }, 'diff://left-and-right'),
            createTab(3, { type: 'image', uri: '/workspace/image.png' }, '/workspace/image.png'),
            createTab(4, { type: 'video', uri: '/workspace/video.mp4' }, '/workspace/video.mp4'),
            createTab(5, { providerId: 'preview', type: 'webview', uri: '/workspace/document.md' }, '/workspace/document.md'),
            createTab(6, { type: 'editor', uri: '/workspace/unchanged.ts' }, '/workspace/unchanged.ts'),
          ],
        },
      ],
    },
  }

  const result = await handleWorkspaceRefresh(state, {
    changed: ['/workspace/file.ts', '/workspace/right.ts', '/workspace/image.png', '/workspace/video.mp4', '/workspace/document.md'],
  })

  expect(result).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([
    ['FileSystem.exists', '/workspace/file.ts'],
    ['FileSystem.exists', 'file:///workspace/right.ts'],
    ['Viewlet.reload', 1],
    ['Viewlet.reload', 2],
    ['Viewlet.reload', 3],
    ['Viewlet.reload', 4],
    ['Viewlet.reload', 5],
  ])
})

test('does not reload an editor that has no renderer instance', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.reload'() {},
  })
  const state: MainAreaState = {
    ...createDefaultState(),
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
          tabs: [createTab(1, { type: 'editor', uri: '/workspace/file.ts' }, '/workspace/file.ts', -1)],
        },
      ],
    },
  }

  await handleWorkspaceRefresh(state, {
    changed: ['/workspace/file.ts'],
  })

  expect(mockRpc.invocations).toStrictEqual([])
})

test('preserves a rename when an overlapping refresh finishes later', async () => {
  const editorUriChangeStarted = Promise.withResolvers<void>()
  const releaseEditorUriChange = Promise.withResolvers<void>()
  const reloadStarted = Promise.withResolvers<void>()
  const releaseReload = Promise.withResolvers<void>()
  using _mockRpc = RendererWorker.registerMockRpc({
    async 'Editor.handleUriChange'() {
      editorUriChangeStarted.resolve()
      await releaseEditorUriChange.promise
    },
    async 'Viewlet.reload'() {
      reloadStarted.resolve()
      await releaseReload.promise
    },
  })
  let currentState: MainAreaState = {
    ...createDefaultState(),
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
          tabs: [createTab(1, { type: 'editor', uri: '/workspace/original.txt' }, '/workspace/original.txt', 42)],
        },
      ],
    },
    uid: 1,
  }
  const context = {
    getState() {
      return currentState
    },
    async updateState(updater: (state: MainAreaState) => MainAreaState) {
      currentState = updater(currentState)
      return currentState
    },
  }

  const rename = handleWorkspaceRefreshWithContext(context, {
    renamed: [['/workspace/original.txt', '/workspace/renamed.txt']],
  })
  await editorUriChangeStarted.promise
  const reload = handleWorkspaceRefreshWithContext(context, {
    changed: ['/workspace/original.txt'],
  })
  await reloadStarted.promise
  releaseEditorUriChange.resolve()
  await rename
  releaseReload.resolve()
  await reload

  expect(currentState.layout.groups[0].tabs[0].uri).toBe('/workspace/renamed.txt')
})

test('removes deleted files from the closed tab history so they cannot be restored', async () => {
  const uid = 4242
  const deletedTab = createTab(1, { type: 'editor', uri: '/workspace/deleted.ts' }, '/workspace/deleted.ts', -1)
  const existingTab = createTab(2, { type: 'editor', uri: '/workspace/existing.ts' }, '/workspace/existing.ts', -1)
  const closedTab = createTab(3, { type: 'editor', uri: '/workspace/closed.ts' }, '/workspace/closed.ts', -1)
  const group: EditorGroup = {
    activeTabId: 2,
    direction: 1,
    id: 1,
    isEmpty: false,
    isFocused: true,
    size: 100,
    tabs: [deletedTab, existingTab],
  }
  const createEntry = (tab: Tab): ClosedTabEntry => ({ group: { ...group, tabs: [] }, groupIndex: 0, tab, tabIndex: 0 })
  let storedEntries: readonly ClosedTabEntry[] = [createEntry(closedTab), createEntry(deletedTab)]
  using _mockCache = mockCacheStorage({
    getJson: () => (storedEntries.length === 0 ? undefined : storedEntries),
    remove: () => {
      storedEntries = []
      return true
    },
    setJson: (_key: string, value: unknown) => {
      storedEntries = value as readonly ClosedTabEntry[]
    },
  })
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 1,
      direction: 1,
      groups: [group],
    },
    uid,
  }

  const result = await handleWorkspaceRefresh(state, { deleted: ['/workspace/deleted.ts'] })

  expect(result.layout.groups[0].tabs.map((tab) => tab.uri)).toStrictEqual(['/workspace/existing.ts'])
  const restored = await ClosedTabsStorage.takeLast(uid)
  expect(restored?.tab.uri).toBe('/workspace/closed.ts')
  await expect(ClosedTabsStorage.takeLast(uid)).resolves.toBeUndefined()
})

test('reloads source control diffs when their working tree file changed', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.reload'() {},
  })
  const state: MainAreaState = {
    ...createDefaultState(),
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
            createTab(1, { type: 'editor', uri: 'inline-diff://data://before<->/workspace/a.txt' }, 'inline-diff://data://before<->/workspace/a.txt'),
            createTab(2, { type: 'editor', uri: 'diff://data://before<->/workspace/b.txt' }, 'diff://data://before<->/workspace/b.txt'),
            createTab(3, { type: 'editor', uri: 'diff://data://before<->/workspace/c.txt' }, 'diff://data://before<->/workspace/c.txt'),
          ],
        },
      ],
    },
  }

  await handleWorkspaceRefresh(state, {
    changed: ['/workspace/a.txt', 'file:///workspace/b.txt'],
  })

  expect(mockRpc.invocations).toStrictEqual([
    ['FileSystem.exists', 'file:///workspace/a.txt'],
    ['FileSystem.exists', 'file:///workspace/b.txt'],
    ['Viewlet.reload', 1],
    ['Viewlet.reload', 2],
  ])
})

test('shows a normal editor when a source control diff has no changes left', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string) => (uri === 'file:///workspace/discarded.txt' ? 'before' : 'changed'),
    'Layout.createViewlet': async () => {},
    'Layout.getModuleId': async () => 'EditorText',
    'Viewlet.dispose': async () => {},
    'Viewlet.getTitle': async () => undefined,
    'Viewlet.reload'() {},
  })
  let currentState: MainAreaState = {
    ...createDefaultState(),
    height: 600,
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
            createTab(
              1,
              { type: 'editor', uri: 'inline-diff://data://before<->/workspace/discarded.txt' },
              'inline-diff://data://before<->/workspace/discarded.txt',
              41,
            ),
            createTab(
              2,
              { type: 'editor', uri: 'diff://data://before<->/workspace/changed.txt' },
              'diff://data://before<->/workspace/changed.txt',
              42,
            ),
          ],
        },
      ],
    },
    width: 800,
  }
  const context = {
    getState() {
      return currentState
    },
    async updateState(updater: (state: MainAreaState) => MainAreaState) {
      currentState = updater(currentState)
      return currentState
    },
  }

  await handleWorkspaceRefreshWithContext(context, {
    changed: ['/workspace/discarded.txt', '/workspace/changed.txt'],
  })

  const [discardedTab, changedTab] = currentState.layout.groups[0].tabs
  expect(discardedTab).toMatchObject({
    editorInput: { type: 'editor', uri: 'file:///workspace/discarded.txt' },
    title: 'discarded.txt',
    uri: 'file:///workspace/discarded.txt',
  })
  expect(discardedTab.editorUid).not.toBe(41)
  expect(changedTab.editorInput).toStrictEqual({ type: 'editor', uri: 'diff://data://before<->/workspace/changed.txt' })
  expect(mockRpc.invocations).toStrictEqual([
    ['FileSystem.readFile', 'file:///workspace/discarded.txt'],
    ['FileSystem.readFile', 'file:///workspace/changed.txt'],
    ['FileSystem.exists', 'file:///workspace/changed.txt'],
    ['Viewlet.reload', 42],
    ['Layout.getModuleId', 'file:///workspace/discarded.txt'],
    ['Layout.createViewlet', 'EditorText', discardedTab.editorUid, 1, { height: 565, width: 800, x: 0, y: 35 }, 'file:///workspace/discarded.txt'],
    ['Viewlet.getTitle', discardedTab.editorUid],
    ['Viewlet.getActionsUid', discardedTab.editorUid],
    ['Viewlet.dispose', 41],
  ])
})

test('matches encoded file uris of changed files with plain diff paths', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Viewlet.reload'() {},
  })
  const state: MainAreaState = {
    ...createDefaultState(),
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
            createTab(1, { type: 'editor', uri: 'diff://data://before<->/workspace/my file.txt' }, 'diff://data://before<->/workspace/my file.txt'),
            createTab(
              2,
              { type: 'editor', uri: 'diff://data://before<->file:///workspace/other.txt' },
              'diff://data://before<->file:///workspace/other.txt',
            ),
          ],
        },
      ],
    },
  }

  await handleWorkspaceRefresh(state, {
    changed: ['file:///workspace/my%20file.txt', 'file:///workspace/%E0%A4%A'],
  })

  expect(mockRpc.invocations).toStrictEqual([
    ['FileSystem.exists', 'file:///workspace/my file.txt'],
    ['Viewlet.reload', 1],
  ])
})

test('matches file uris of changed files with plain windows diff paths', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.exists'(_uri: string) {
      return true
    },
    'Viewlet.reload'(_editorUid: number) {},
  })
  const uri = String.raw`diff://data://before<->D:\workspace/src/my file.txt`
  const state: MainAreaState = {
    ...createDefaultState(),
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
          tabs: [createTab(1, { type: 'editor', uri }, uri, 41)],
        },
      ],
    },
  }

  await handleWorkspaceRefresh(state, { changed: ['file:///D:/workspace/src/my%20file.txt'] })

  expect(mockRpc.invocations).toStrictEqual([
    ['FileSystem.exists', 'file:///D:/workspace/src/my file.txt'],
    ['Viewlet.reload', 41],
  ])
})

test('keeps source control diffs as deleted instead of reloading them when their working tree file is gone', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.exists'(_uri: string) {
      return false
    },
    'Viewlet.reload'(_editorUid: number) {},
  })
  const uri = 'diff://scm://?provider=git&group=working-tree&ref=HEAD&root=%2Fworkspace&file=new.ts<->/workspace/new.ts'
  const deletedDiffUri = 'diff://scm://?provider=git&group=working-tree&ref=HEAD&root=%2Fworkspace&file=old.ts<->untitled://'
  const state: MainAreaState = {
    ...createDefaultState(),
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
          tabs: [createTab(1, { type: 'editor', uri }, uri, 41), createTab(2, { type: 'editor', uri: deletedDiffUri }, deletedDiffUri, 42)],
        },
      ],
    },
  }

  const result = await handleWorkspaceRefresh(state, { reloadAll: true })

  expect(result.layout.groups[0].tabs.map((tab) => tab.isDeleted)).toStrictEqual([true, undefined])
  expect(mockRpc.invocations).toStrictEqual([
    ['FileSystem.exists', 'file:///workspace/new.ts'],
    ['Viewlet.reload', 42],
  ])
})

test('keeps an open file tab as deleted instead of reloading it when the file is gone', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.exists'(_uri: string) {
      return false
    },
    'Viewlet.reload'(_editorUid: number) {},
  })
  const state: MainAreaState = {
    ...createDefaultState(),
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
          tabs: [createTab(1, { type: 'editor', uri: '/workspace/my file.ts' }, '/workspace/my file.ts', 41)],
        },
      ],
    },
  }

  const result = await handleWorkspaceRefresh(state, { changed: ['file:///workspace/my%20file.ts'] })

  expect(result.layout.groups[0].tabs).toHaveLength(1)
  expect(result.layout.groups[0].tabs[0].isDeleted).toBe(true)
  expect(result.layout.groups[0].tabs[0].title).toBe('/workspace/my file.ts')
  expect(mockRpc.invocations).toStrictEqual([['FileSystem.exists', '/workspace/my file.ts']])
})

test('reloads an open file that exists again and clears its deleted state', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.exists'(_uri: string) {
      return true
    },
    'Viewlet.reload'(_editorUid: number) {},
  })
  const state: MainAreaState = {
    ...createDefaultState(),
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
          tabs: [{ ...createTab(1, { type: 'editor', uri: '/workspace/back.ts' }, '/workspace/back.ts', 41), isDeleted: true }],
        },
      ],
    },
  }

  const result = await handleWorkspaceRefresh(state, { changed: ['/workspace/back.ts'] })

  expect(result.layout.groups[0].tabs[0].isDeleted).toBe(false)
  expect(mockRpc.invocations).toStrictEqual([
    ['FileSystem.exists', '/workspace/back.ts'],
    ['Viewlet.reload', 41],
  ])
})

test('reloads an open file when checking whether it exists fails', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'FileSystem.exists'(_uri: string) {
      throw new Error('unavailable')
    },
    'Viewlet.reload'(_editorUid: number) {},
  })
  const state: MainAreaState = {
    ...createDefaultState(),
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
          tabs: [createTab(1, { type: 'editor', uri: '/workspace/file.ts' }, '/workspace/file.ts', 41)],
        },
      ],
    },
  }

  const result = await handleWorkspaceRefresh(state, { changed: ['/workspace/file.ts'] })

  expect(result.layout.groups[0].tabs[0].isDeleted).toBeUndefined()
  expect(mockRpc.invocations).toStrictEqual([
    ['FileSystem.exists', '/workspace/file.ts'],
    ['Viewlet.reload', 41],
  ])
})
