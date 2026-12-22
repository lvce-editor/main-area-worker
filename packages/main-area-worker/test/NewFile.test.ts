import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState } from '../src/parts/MainAreaState/MainAreaState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { newFile } from '../src/parts/NewFile/NewFile.ts'

const untitledUriRegex = /^untitled:\/\/\/\d+$/

test.each([1, -1])('newFile should create a new empty tab in the active or isFocused group (activeGroupId: %s)', async (activeGroupId) => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Viewlet.focusSelector': async () => {},
  })

  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId,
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
              editorUid: -1,
              errorMessage: '',
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              language: 'javascript',
              loadingState: 3,
              title: 'test.js',
              uri: 'file:///test.js',
            },
          ],
        },
      ],
    },
  }

  const result = await newFile(state)

  expect(result.layout.groups[0].tabs).toHaveLength(2)
  expect(result.layout.groups[0].tabs[1].title).toBe('Untitled')
  expect(result.layout.groups[0].tabs[1]).not.toHaveProperty('editorType')
  expect(result.layout.groups[0].tabs[1].editorInput).toStrictEqual({ type: 'editor', uri: expect.stringMatching(untitledUriRegex) })
  expect(result.layout.groups[0].tabs[1].isDirty).toBe(false)
  expect(result.layout.groups[0].tabs[1].language).not.toBeUndefined()
  expect(result.layout.groups[0].activeTabId).toBe(result.layout.groups[0].tabs[1].id)
  expect(mockRpc.invocations.length).toBeGreaterThan(0)
})

test('newFile should create a new group if no active group exists', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Viewlet.focusSelector': async () => {},
  })

  const state: MainAreaState = createDefaultState()

  const result = await newFile(state)

  expect(result.layout.groups).toHaveLength(1)
  expect(result.layout.groups[0].tabs).toHaveLength(1)
  expect(result.layout.groups[0].tabs[0].title).toBe('Untitled')
  expect(result.layout.groups[0].tabs[0]).not.toHaveProperty('editorType')
  expect(result.layout.groups[0].tabs[0].editorInput).toStrictEqual({ type: 'editor', uri: expect.stringMatching(untitledUriRegex) })
  expect(result.layout.groups[0].activeTabId).toBe(result.layout.groups[0].tabs[0].id)
  expect(mockRpc.invocations.length).toBeGreaterThan(0)
})

test('newFile should preserve existing tabs when creating new tab', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Viewlet.focusSelector': async () => {},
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
              editorUid: -1,
              errorMessage: '',
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              language: 'javascript',
              loadingState: 3,
              title: 'file1.js',
              uri: 'file:///file1.js',
            },
            {
              editorUid: -1,
              errorMessage: '',
              icon: '',
              id: 2,
              isDirty: false,
              isPreview: false,
              language: 'typescript',
              loadingState: 3,
              title: 'file2.ts',
              uri: 'file:///file2.ts',
            },
          ],
        },
      ],
    },
  }

  const result = await newFile(state)

  expect(result.layout.groups[0].tabs).toHaveLength(3)
  expect(result.layout.groups[0].tabs[0].title).toBe('file1.js')
  expect(result.layout.groups[0].tabs[1].title).toBe('file2.ts')
  expect(result.layout.groups[0].tabs[2].title).toBe('Untitled')
  expect(result.layout.groups[0].activeTabId).toBe(result.layout.groups[0].tabs[2].id)
  expect(mockRpc.invocations.length).toBeGreaterThan(0)
})

test('newFile should create a new tab with unique ID', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Viewlet.focusSelector': async () => {},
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
              editorUid: -1,
              errorMessage: '',
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              language: 'plaintext',
              loadingState: 1,
              title: 'Untitled',
            },
          ],
        },
      ],
    },
  }

  const result = await newFile(state)

  expect(result.layout.groups[0].tabs[0].id).not.toBe(result.layout.groups[0].tabs[1].id)
  expect(result.layout.groups[0].tabs[1].id).toBeGreaterThan(0)
  expect(mockRpc.invocations.length).toBeGreaterThan(0)
})

test('newFile should set active group to the group where tab was created', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Viewlet.focusSelector': async () => {},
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
              editorUid: -1,
              errorMessage: '',
              icon: '',
              id: 1,
              isDirty: false,
              isPreview: false,
              language: 'plaintext',
              loadingState: 1,
              title: 'test.txt',
            },
          ],
        },
      ],
    },
  }

  const result = await newFile(state)

  expect(result.layout.activeGroupId).toBe(1)
  expect(mockRpc.invocations.length).toBeGreaterThan(0)
})

test('newFile should create a group when existing groups are inactive', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Viewlet.focusSelector': async () => {},
  })
  const state: MainAreaState = {
    ...createDefaultState(),
    layout: {
      activeGroupId: 999,
      direction: 1,
      groups: [
        {
          activeTabId: -1,
          direction: 1,
          id: 1,
          isEmpty: true,
          isFocused: false,
          size: 100,
          tabs: [],
        },
      ],
    },
  }

  const result = await newFile(state)

  expect(result.layout.groups).toHaveLength(2)
  expect(result.layout.groups[0].tabs).toStrictEqual([])
  expect(result.layout.groups[1].tabs[0].title).toBe('Untitled')
  expect(mockRpc.invocations.length).toBeGreaterThan(0)
})

test('newFile gives every new file its own untitled uri', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Layout.createViewlet': async () => {},
    'Viewlet.executeViewletCommand': async () => {},
    'Viewlet.focusSelector': async () => {},
  })

  const first = await newFile(createDefaultState())
  const second = await newFile(first)

  const [firstTab, secondTab] = second.layout.groups[0].tabs
  expect(firstTab.uri).toMatch(untitledUriRegex)
  expect(secondTab.uri).toMatch(untitledUriRegex)
  expect(secondTab.uri).not.toBe(firstTab.uri)
  expect(secondTab.editorInput).toStrictEqual({ type: 'editor', uri: secondTab.uri })
  expect(mockRpc.invocations.length).toBeGreaterThan(0)
})
