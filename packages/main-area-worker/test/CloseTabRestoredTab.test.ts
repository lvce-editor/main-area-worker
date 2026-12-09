import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { MainAreaState, Tab } from '../src/parts/MainAreaState/MainAreaState.ts'
import { closeTabWithViewlet } from '../src/parts/CloseTabWithViewlet/CloseTabWithViewlet.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as LoadingState from '../src/parts/LoadingState/LoadingState.ts'

const createState = (tabs: readonly Tab[]): MainAreaState => {
  return {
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
          tabs,
        },
      ],
    },
  }
}

const registerRpcMocks = () => {
  return RendererWorker.registerMockRpc({
    'FileSystem.readFile': async () => 'file content',
    'Viewlet.attachToDom': async () => {},
    'Viewlet.create': async () => {},
    'Viewlet.dispose': async () => {},
    'Viewlet.setBounds': async () => {},
  })
}

// Restored tabs keep their uri but have no editor yet (editorUid -1) and no loading state.
test('closeTabWithViewlet should create editor for restored tab that becomes active after closing active tab', async () => {
  using _mockRpc = registerRpcMocks()

  const state = createState([
    {
      editorUid: 100,
      icon: '',
      id: 1,
      isDirty: false,
      isPreview: false,
      loadingState: LoadingState.Loaded,
      title: 'a.ts',
      uri: 'file:///a.ts',
    },
    {
      editorUid: -1,
      icon: '',
      id: 2,
      isDirty: false,
      isPreview: false,
      title: 'b.ts',
      uri: 'file:///b.ts',
    },
  ])

  const result = await closeTabWithViewlet(state, 1, 1)

  const newActiveTab = result.layout.groups[0].tabs.find((tab) => tab.id === 2)
  expect(result.layout.groups[0].activeTabId).toBe(2)
  expect(newActiveTab?.editorUid !== -1 || newActiveTab?.loadingState === LoadingState.Loading).toBe(true)
  // the closed tab's editor is still disposed
  expect(result.pendingViewletUpdate?.disposal).toBe(100)
})

test('closeTabWithViewlet should create editor for restored tab when closed active tab had no editor', async () => {
  using _mockRpc = registerRpcMocks()

  const state = createState([
    {
      editorUid: -1,
      icon: '',
      id: 1,
      isDirty: false,
      isPreview: false,
      title: 'a.ts',
      uri: 'file:///a.ts',
    },
    {
      editorUid: -1,
      icon: '',
      id: 2,
      isDirty: false,
      isPreview: false,
      title: 'b.ts',
      uri: 'file:///b.ts',
    },
  ])

  const result = await closeTabWithViewlet(state, 1, 1)

  const newActiveTab = result.layout.groups[0].tabs.find((tab) => tab.id === 2)
  expect(result.layout.groups[0].activeTabId).toBe(2)
  expect(newActiveTab?.editorUid !== -1 || newActiveTab?.loadingState === LoadingState.Loading).toBe(true)
})
